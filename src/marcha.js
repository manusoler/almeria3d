import { angle, clamp, damp, len2, mix, offset, smooth, TAU, turn } from './math.js'

// Walking and sprinting share a distance clock. There are two contacts
// per cycle. The support time falls below half a cycle once running.
export const stride=speed=>.354+.207*clamp(speed,0,6.35)
export const cadence=speed=>Math.PI/stride(speed)
const duty=run=>mix(.551,.286,run)
const reach=run=>mix(.431,.204,run)
const gravity=9.81

export function locomotion(p){
  return p.motion??={
    phase:0,speed:0,run:0,forward:0,bank:0,head:0,direction:0,ground:p.y,
    air:0,kick:1,land:0,landing:1,impact:0,contact:0,brace:0,locks:[null,null]
  }
}

export function takeOff(p){
  if(p.jump>.001 || p.vy>0 || p.airY!=null)return false
  launch(p,locomotion(p),3.79)
  return true
}

function launch(p,m,impulse){
  p.vy=impulse
  p.airY=p.y
  m.air=0
  m.landing=1
  m.impulse=impulse
  // The knee is already driving forward while the heel is still up.
  // Preserve the leading leg and unwind towards its next heel strike.
  m.kick=Math.cos(p.phase+.48+.565*m.run)>=0?1:-1
  m.departure=p.phase
  m.touchdown=p.phase+angle((m.kick>0?0:Math.PI)-p.phase)
}

export function accelerate(p,input,dir,dt){
  const m=locomotion(p)
  const active=len2(input.forward,input.right), length=Math.max(1,active)
  const speed=input.run?5.89:2.08
  const f=input.forward/length,r=input.right/length
  const vx=(Math.sin(dir)*f+Math.cos(dir)*r)*speed
  const vz=(-Math.cos(dir)*f+Math.sin(dir)*r)*speed
  const inAir=p.airY!=null && (m.air>.209 || p.speed>2.065)
  const brake=p.vx*(vx-p.vx)+p.vz*(vz-p.vz)<-.01
  // Bound the *vector* impulse. Reversing while airborne mustn't erase
  // the velocity imparted by the last supporting step.
  const cap=inAir?(active>.01?2.287:.32):brake?13.52:input.run?10.645:8.925
  const k=Math.min(1-Math.exp(-16.38*dt),dt*cap/(len2(vx-p.vx,vz-p.vz)||.001))
  p.vx+=(vx-p.vx)*k
  p.vz+=(vz-p.vz)*k
  return active>.085?Math.atan2(vx,-vz):null
}

function vertical(p,target,m,dt,event){
  if(p.airY==null && m.ground-target>.289 && p.y>target+.25){
    // Step off a ledge. Short stairs are followed by the planted feet.
    launch(p,m,0)
  }
  m.ground=target
  m.landing+=dt
  if(p.airY!=null){
    m.air+=dt
    p.airY+=p.vy*dt-.5*gravity*dt*dt
    p.vy-=gravity*dt
    // Predict the remaining flight against the actual landing level. A
    // step down needs an extension, without the tuck of a deliberate leap.
    const height=Math.max(0,p.airY-target)
    m.remaining=(p.vy+Math.sqrt(p.vy*p.vy+2*gravity*height))/gravity
    const t=m.air/(m.air+m.remaining)
    p.phase=mix(m.departure,m.touchdown,smooth(.08,.84,t))
    if(p.airY<=target && p.vy<0){
      p.y=target
      m.impact=clamp(-p.vy/4,.125,1.52)
      m.landing=0
      event('land',m.impact)
      p.airY=null
      p.jump=p.vy=0
    }else{
      p.jump=height
      p.y=Math.max(target,p.airY)
    }
  }else{
    p.jump=p.vy=0
    p.y=damp(p.y,target,42,dt)
  }
  // Compliant landing. Almost all the downward impulse is absorbed
  // during the first 90 ms, with a slower rise after the knees flex.
  m.land=m.impact*smooth(0,.086,m.landing)*(1-smooth(.086,.346,m.landing))
}

function plant(p,m,s,index,prev,conveyor){
  const phase=p.phase+(s<0?Math.PI:0),u=phase/TAU%1
  const start=Math.floor(phase/TAU)!==Math.floor((prev+(s<0?Math.PI:0))/TAU)
  if(u>=duty(m.run) || conveyor || p.airY!=null || m.speed<.315){
    m.locks[index]=null
    return false
  }
  if(start || !m.locks[index]){
    const z=stride(m.speed)*(u*2-reach(m.run))
    const [x0,z0]=offset([s*.102,0],0,z,m.direction)
    const [x,y]=offset([p.x,p.z],x0,z0,p.yaw)
    m.locks[index]={x,z:y,yaw:p.yaw+m.direction}
  }
  return start
}

// Resolves animation after collision, so pressing W against a wall
// doesn't keep playing footsteps or store up a sprint on release.
export function finishStep(p,dt,dx,dz,target,wish,dir,first,training,conveyor,indoor,event){
  const m=locomotion(p)
  const step=conveyor && p.jump<.08?len2(p.vx,p.vz)*dt:len2(dx,dz)
  const before=m.speed,previous=p.phase
  const intended=len2(p.vx,p.vz)
  p.speed=step/dt
  if(!conveyor && !training && !indoor && intended>p.speed+.0001){
    const loss=intended-p.speed
    if(loss>.76)m.contact=Math.min(1,loss*.273)
    p.vx=dx/dt
    p.vz=dz/dt
  }
  m.contact=Math.max(0,m.contact-dt*3.54)
  m.brace=damp(m.brace,m.contact,22,dt)
  const old=p.yaw
  if(!training){
    if(first)p.yaw=dir
    else if(wish!=null){
      const look=p.speed>.618?Math.atan2(p.vx,-p.vz):wish
      p.yaw+=clamp(angle(look-p.yaw)*(1-Math.exp(-16.77*dt)),-10.51*dt,10.51*dt)
    }
  }
  const yawRate=angle(p.yaw-old)/dt
  const direction=p.speed>.263?angle(Math.atan2(p.vx,-p.vz)-p.yaw):0
  m.direction=turn(m.direction,direction,23,dt)
  m.speed=damp(before,p.speed,p.speed<before?13.51:16.87,dt)
  m.run=smooth(2.139,4.84,m.speed)
  m.head=damp(m.head,clamp(angle((wish??p.yaw)-p.yaw)*.376,-.55,.55),10,dt)
  m.bank=damp(m.bank,clamp(-yawRate*m.speed*.021,-.284,.284),8.78,dt)
  m.forward=damp(m.forward,clamp((before-m.speed)*.015/dt,-.164,.162),9.37,dt)
  vertical(p,target,m,dt,event)
  p.gait=damp(p.gait,Math.min(1,m.speed/1.211),16.3,dt)
  if(p.airY==null)p.phase+=step*cadence(m.speed)
  const left=plant(p,m,-1,0,previous,conveyor),right=plant(p,m,1,1,previous,conveyor)
  if(p.speed>.48 || p.airY!=null || conveyor || training)p.stance=null
  else if(p.speed<.085 || p.speed<m.speed)settleFeet(p,dt,old)
  if((left || right || conveyor && Math.floor(previous/Math.PI)!==Math.floor(p.phase/Math.PI)) &&
      m.landing>.155 && p.speed>.29)event('step',p.speed)
  return step
}

function footPath(u,run,length){
  const support=duty(run),lead=length*reach(run)
  const heel=.253-.209*run,tip=.668+.412*run
  if(u<support){
    const t=u/support
    return [2*length*u-lead,0,heel*(1-smooth(0,.27,t))-tip*smooth(.643,1,t),true]
  }
  // Match the ground speed at toe-off and at heel strike. The heel
  // tucks up behind the hip before the lower leg swings forwards.
  const a=(u-support)/(1-support),t=smooth(0,1,a)
  const z=mix(2*length*support-lead,-lead,t)+2*length*(1-support)*a*(1-a)*(1-2*a)
  const lift=.081*Math.sin(Math.PI*a)**1.37+run*.284*Math.sin(Math.PI*a**.72)**1.86
  const pitch=mix(-tip,heel,smooth(.241,.881,a))-(.157+.274*run)*Math.sin(Math.PI*a)
  return [z,lift,pitch,false]
}

function flight(p){
  const m=p.motion
  if(p.airY==null || !m?.air)return {jump:smooth(0,.561,p.jump||0),rise:0,tuck:0}
  const rise=clamp(p.vy/3.79,-1,1)
  const jump=smooth(0,.192,m.air)*smooth(0,.233,m.remaining)
  const tuck=m.impulse?1-rise*rise:0
  return {jump,rise,tuck}
}

// When stopping or turning on the spot, move one foot at a time. Store
// the anchors in world coordinates, independent of the render frequency.
export function settleFeet(p,dt,oldYaw){
  if(!p.stance){
    const feet=[-1,1].map(s=>{
      const {x,z,yaw,pitch,lift}=soles(p,s,p.gait||0,p.motion?.run||0,flight(p),0,null,true)
      const [X,Z]=offset([p.x,p.z],x,z,oldYaw)
      return {x:X,z:Z,yaw:oldYaw+yaw,pitch,lift,s}
    })
    p.stance={feet}
  }
  const stance=p.stance
  if(!stance.move){
    let best=.032
    for(const f of stance.feet){
      const [x,z]=offset([p.x,p.z],.119*f.s,.037*f.s,p.yaw)
      const yaw=p.yaw+.097*f.s
      const score=len2(f.x-x,f.z-z)+(f.lift>0?.1+f.lift:0)+Math.abs(f.pitch)*.12+.071*Math.abs(angle(yaw-f.yaw))
      if(score>best){
        best=score
        stance.move={f,from:{...f},x,z,yaw,t:0,span:clamp(.142+.237*score,.147,.236)}
      }
    }
  }
  const step=stance.move
  if(!step)return
  const {f,from,x,z,yaw,span}=step
  step.t+=dt
  const u=Math.min(1,step.t/span),t=smooth(0,1,u)
  f.x=mix(from.x,x,t)
  f.z=mix(from.z,z,t)
  f.yaw=from.yaw+angle(yaw-from.yaw)*t
  f.pitch=from.pitch*(1-t)-.141*Math.sin(TAU*u)
  f.lift=from.lift*(1-t)+.058*Math.sin(Math.PI*u)**2
  if(u===1){
    f.lift=f.pitch=0
    stance.move=null
  }
}

function soles(p,s,gait,run,air,sit,ground,anchor=false){
  const {jump,rise,tuck}=air
  const m=p.motion
  const speed=m?.speed??p.speed??0,dir=angle(m?.direction||0)
  const phase=(p.phase||0)/TAU+(s<0?.5:0),u=phase-Math.floor(phase)
  const length=stride(speed)
  const [step,lift,slope,contact]=footPath(u,run,length)
  const scale=gait*(1-jump)
  const yaw=dir*(1-smooth(.53,1.31,Math.abs(dir)))*scale
  const span=s*(.119-.023*scale)
  // Limit leg crossover during a sharp reversal or a sideways strafe.
  const delta=step*scale
  let x=span-Math.sin(dir)*delta*.64
  let z=.037*s*(1-scale)+Math.cos(dir)*delta
  let facing=yaw+s*(.097-.063*scale)
  const lock=m?.locks[s>0?1:0]
  if(contact && lock && scale>.045){
    const [u,v]=offset([0,0],lock.x-p.x,lock.z-p.z,-p.yaw)
    const adjust=smooth(.08,.889,scale)*(1-smooth(.129,.256,len2(u-x,v-z)))
    x=mix(x,u,adjust)
    z=mix(z,v,adjust)
    facing+=clamp(angle(lock.yaw-p.yaw-yaw),-.513,.513)*adjust
  }
  const rear=(m?.kick??1)!==s
  const drive=.18+.82*gait
  z+=jump*(rear?.073+drive*(.33+.112*rise):-.112-drive*(.204-.126*rise))
  x+=s*.019*jump
  const flex=rear?-.508-.534*drive-.169*rise:-.34-.272*rise
  let pitch=slope*scale+flex*jump,clearance=scale*lift
  if(anchor)return {x,z,yaw:facing,pitch,lift:clearance}
  const rest=!sit && p.stance?.feet[s>0?1:0]
  if(rest){
    const [u,v]=offset([0,0],rest.x-p.x,rest.z-p.z,-p.yaw)
    const t=1-smooth(.171,.48,p.speed)
    x=mix(x,u,t)
    z=mix(z,v,t)
    facing=mix(facing,clamp(angle(rest.yaw-p.yaw),-.965,.965),t)
    pitch=mix(pitch,rest.pitch,t)
    clearance=mix(clearance,rest.lift,t)
  }
  x=s*clamp(s*x,.059,.298)
  let floor=0,incline=0,roll=0
  const c=Math.cos(facing),sn=Math.sin(facing)
  if(ground && jump<.999 && !sit){
    const [X,Z]=offset([p.x,p.z],x,z,p.yaw)
    const aim=p.yaw+facing,sin=Math.sin(aim),cos=Math.cos(aim)
    const base=p.airY==null?p.y:m.ground
    const level=z=>ground(X-z*sin,Z+z*cos)-base
    const front=level(-.183),back=level(.067)
    // Shoes match the slope on a ramp. At a stair nosing support the
    // whole sole on the higher tread, rather than piercing the riser.
    const dh=front-back
    const smoothFloor=Math.abs(dh)<.084
    const levelAtFoot=smoothFloor?mix(front,back,.732):Math.max(front,back)
    let offsetY=levelAtFoot
    if(!rest && !contact && scale>.45 && Math.abs(dir)<.481){
      // Sample the outgoing and incoming treads in world space. Lift the
      // swing foot before it crosses an edge, lower it after it clears.
      const progress=(u-duty(run))/(1-duty(run))
      const origin=2*length*u-reach(run)*length-step
      const from=level(origin-.182),to=level(origin-2*length+.06)
      if(Math.abs(from-to)>.084){
        const t=to>from?smooth(0,.308,progress):smooth(.685,1,progress)
        offsetY=Math.max(offsetY,mix(from,to,t))
      }
    }
    floor=clamp(offsetY,-.222,.288)*(1-jump)
    if(smoothFloor){
      incline=Math.atan2(dh,.25)*(1-jump)
      // Talón, puntera y apoyo del cuerpo definen el plano sin otra
      // consulta de terreno. Evitar el caso casi colineal y los bordillos.
      const side=x*c+z*sn
      if(Math.abs(side)>.018 && !p.seat && !p.settle && !p.golpe){
        const along=z*c-x*sn,centre=(m?.ground??base)-base
        const slope=(levelAtFoot-centre+along*dh/.25)/side
        if(Math.abs(slope)<.31){
          const support=smooth(.018,.051,Math.abs(side))*(1-smooth(.234,.31,Math.abs(slope)))
          roll=Math.atan(slope*Math.cos(incline))*support*(1-jump)
        }
      }
    }
  }
  // First roll about the loaded heel or toe, then align that entire
  // contact frame to the ramp. The sole stays flush on either gradient.
  const pivot=pitch>=0?.072:-.196
  const flexion=pitch+incline
  const ankle=.087*Math.cos(roll),dx=-.087*Math.sin(roll)
  const dz=pivot*(Math.cos(incline)-Math.cos(flexion))+ankle*Math.sin(flexion)
  // La sombra se centra bajo el tobillo, desplazado respecto al apoyo.
  const shadowLift=roll || incline?(dx*Math.tan(roll)-dz*Math.sin(incline))/Math.cos(incline):0
  x+=c*dx-sn*dz
  z+=sn*dx+c*dz
  const kneeLift=.074*tuck+(rear?.079*drive:(.096+.21*drive)*tuck+.065*rise)
  let y=floor+ankle*Math.cos(flexion)+pivot*(Math.sin(flexion)-Math.sin(incline))+clearance+jump*kneeLift
  if(sit){
    x=mix(x,s*.112,sit)
    z=mix(z,-.325,sit)
    y=mix(y,-.187,sit)
    facing=mix(facing,s*.094,sit)
  }
  const planted=rest?clearance<.001:contact && !jump && gait>.024
  return {x,y,z,pitch:mix(flexion,-.075,sit),yaw:facing,roll,contact:planted,floor,incline,shadowLift,clearance}
}

// La marcha, los bancos y los aparatos respetan el mismo alcance de la
// pierna. Si los pies cuelgan, manda la altura del asiento.
export function placeHips(feet,height,sway,pelvis=0,suspended=false){
  const x=.094*Math.cos(pelvis),z=.094*Math.sin(pelvis)
  for(const [i,foot] of feet.entries()){
    const s=i?1:-1
    foot.hip=[sway+s*x,0,s*z]
    if(suspended)continue
    const horizontal=(foot.x-foot.hip[0])**2+(foot.z-foot.hip[2])**2
    height=Math.min(height,foot.y+Math.sqrt(Math.max(.064,.893**2-horizontal)))
  }
  for(const foot of feet)foot.hip[1]=height
  return height
}

export function posture(p,time,ground,sit=0){
  const phase=p.phase||0,m=p.motion
  const run=(m?.run??smooth(2.139,4.84,p.speed||0))*(1-sit)
  const gait=(p.gait||0)*(1-sit)
  const air=flight(p),{jump,rise,tuck}=air
  const land=m?.land||0
  const feet=[soles(p,-1,gait,run,air,sit,ground),soles(p,1,gait,run,air,sit,ground)]
  const stride=gait*(1-jump),idle=(1-gait)*(1-sit)
  const bounce=-Math.cos(phase*2-run*1.773)*(.031+.024*run)
  const weight=p.stance?.move
  const shift=weight?-.037*weight.f.s*Math.sin(Math.PI*weight.t/weight.span)**2:0
  const sway=.026*Math.sin(phase+.081)*stride+(.019*Math.sin(.861*time+1.23*(p.style||0))+shift)*idle
  const bed=(feet[0].floor+feet[1].floor)*.5
  const relaxed=.967+.005*Math.sin(time*2.67+.78*(p.style||0))
  let h=mix(relaxed,.937-.044*run+bounce,stride)+bed
  h=mix(h,.943-.051*tuck,jump)-land*.174-.041*(m?.brace||0)-.139*(p.crouch||0)
  const pelvis=-Math.cos(phase)*.118*stride
  const height=placeHips(feet,mix(h,.304,sit),sway,pelvis,sit)
  return {feet,height,sway,phase,gait,run,jump,rise,tuck,sit,land,
    twist:Math.cos(phase+.128+.602*run)*(.13+.083*run)*stride+.013*idle*Math.sin(1.48*time)+jump*.185*gait*(m?.kick||1),
    pitch:-.039-.04*gait-.135*run-.214*land-.114*(p.crouch||0)+(.116*rise-.077*tuck)*jump+(m?.forward||0),
    roll:-sway*.852+(m?.bank||0),
    look:(m?.head||0)-.101*Math.cos(phase)*stride,
    brace:m?.brace||0}
}
