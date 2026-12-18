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
  const m=locomotion(p)
  p.vy=3.79
  p.airY=p.y
  m.air=0
  m.landing=1
  m.kick=Math.sin(p.phase+.12)<0?-1:1
  return true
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
    p.airY=p.y
    m.air=0
    p.vy=0
  }
  m.ground=target
  m.landing+=dt
  if(p.airY!=null){
    m.air+=dt
    p.airY+=p.vy*dt-.5*gravity*dt*dt
    p.vy-=gravity*dt
    if(p.airY<=target && p.vy<0){
      p.y=target
      m.impact=clamp(-p.vy/4,.125,1.52)
      m.landing=0
      event('land',m.impact)
      p.airY=null
      p.jump=p.vy=0
    }else{
      p.jump=Math.max(0,p.airY-target)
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
  const gait=p.airY==null?Math.min(1,m.speed/1.211):.47
  p.gait=damp(p.gait,gait,16.3,dt)
  if(p.airY==null)p.phase+=step*cadence(m.speed)
  const left=plant(p,m,-1,0,previous,conveyor),right=plant(p,m,1,1,previous,conveyor)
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
  const lift=.081*Math.sin(Math.PI*a)**1.37+run*.358*Math.sin(Math.PI*a**.72)**1.86
  const pitch=mix(-tip,heel,smooth(.241,.881,a))-(.157+.274*run)*Math.sin(Math.PI*a)
  return [z,lift,pitch,false]
}

function soles(p,s,gait,run,jump,sit,ground){
  const m=p.motion
  const speed=m?.speed??p.speed??0,dir=angle(m?.direction||0)
  const u=((p.phase||0)/TAU+(s<0?.5:0))%1
  const [step,lift,slope,contact]=footPath(u,run,stride(speed))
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
  x=s*clamp(s*x,.059,.298)
  const rear=(m?.kick??1)!==s
  z=mix(z,rear?.481:-.264,jump)
  x+=s*.019*jump
  let pitch=mix(slope*scale,rear?-1.061:-.31,jump)
  let floor=0
  if(ground && jump<.999 && !sit){
    const [X,Z]=offset([p.x,p.z],x,z,p.yaw)
    const aim=p.yaw+facing
    const front=ground(...offset([X,Z],0,-.183,aim))-p.y
    const back=ground(...offset([X,Z],0,.067,aim))-p.y
    // Shoes match the slope on a ramp. At a stair nosing support the
    // whole sole on the higher tread, rather than piercing the riser.
    const dh=front-back
    const smoothFloor=Math.abs(dh)<.084
    const offsetY=smoothFloor?mix(front,back,.732):Math.max(front,back)
    floor=clamp(offsetY,-.222,.288)*(1-jump)
    if(smoothFloor)pitch+=Math.atan2(dh,.25)*(1-jump)
  }
  // Rotate around the loaded end of the sole, not the ankle. A rocker
  // in the shoe mesh brings the toes into play late in push-off.
  const pivot=pitch>=0?.072:-.196
  const dz=pivot*(1-Math.cos(pitch))+.087*Math.sin(pitch)
  x-=Math.sin(facing)*dz
  z+=Math.cos(facing)*dz
  let y=floor+.087*Math.cos(pitch)+pivot*Math.sin(pitch)+scale*lift+jump*(rear?.196:.295)
  if(sit){
    x=mix(x,s*.112,sit)
    z=mix(z,-.325,sit)
    y=mix(y,-.187,sit)
    pitch=mix(pitch,-.075,sit)
    facing=mix(facing,s*.094,sit)
  }
  return {x,y,z,pitch,yaw:facing,contact:contact && !jump && gait>.024,floor}
}

export function posture(p,time,ground,sit=0){
  const phase=p.phase||0,m=p.motion
  const run=(m?.run??smooth(2.139,4.84,p.speed||0))*(1-sit)
  const gait=(p.gait||0)*(1-sit)
  const jump=smooth(0,.561,p.jump||0)
  const land=m?.land||0
  const feet=[soles(p,-1,gait,run,jump,sit,ground),soles(p,1,gait,run,jump,sit,ground)]
  const stride=gait*(1-jump),idle=(1-gait)*(1-sit)
  const bounce=-Math.cos(phase*2-run*1.773)*(.031+.024*run)
  const sway=.026*Math.sin(phase+.081)*stride+.019*Math.sin(.861*time+1.23*(p.style||0))*idle
  const bed=(feet[0].floor+feet[1].floor)*.5
  const relaxed=.967+.005*Math.sin(time*2.67+.78*(p.style||0))
  let h=mix(relaxed,.937-.044*run+bounce,stride)+bed
  h=mix(h,.907,jump)-land*.174-.041*(m?.brace||0)
  const pelvis=-Math.cos(phase)*.118*stride
  let height=mix(h,.304,sit)
  for(const [i,foot] of feet.entries()){
    const k=i===0?-1:1
    foot.hip=[sway+.094*k*Math.cos(pelvis),0,.094*k*Math.sin(pelvis)]
    const horizontal=(foot.x-foot.hip[0])**2+(foot.z-foot.hip[2])**2
    const limit=foot.y+Math.sqrt(Math.max(.064,.893**2-horizontal))
    if(!sit)height=Math.min(height,limit)
  }
  for(const foot of feet)foot.hip[1]=height
  return {feet,height,sway,phase,gait,run,jump,sit,land,
    twist:Math.cos(phase-.113)*(.13+.098*run)*stride+.013*idle*Math.sin(1.48*time),
    pitch:-.039-.04*gait-.172*run-.214*land-.093*jump+(m?.forward||0),
    roll:-sway*.852+(m?.bank||0),
    look:(m?.head||0)-.101*Math.cos(phase)*stride,
    brace:m?.brace||0}
}
