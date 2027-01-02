import { clamp, damp, mix, offset, smooth, spring } from './math.js'
import { followCycleway } from './carril.js'
import { atropellar,caerse,levantarse,umbralCaida } from './golpes.js'
import { movement, probe, slideContact, twoWheels } from './contactos.js'

function wheelMotion(sim,p,spec,dt){
  return movement(sim,p,q=>twoWheels(q,spec.bike),.896,(x,z,yaw)=>{
    const sn=Math.sin(yaw),cs=Math.cos(yaw)
    return probe(sim,x,z,.32) ||
      probe(sim,x-sn*spec.front,z+cs*spec.front,spec.clearance) ||
      probe(sim,x-sn*spec.rear,z+cs*spec.rear,spec.clearance)
  },dt,!dt && (spec.bike?sim.parkedBike:sim.parkedRide))
}

export function obstructed(sim,x,z,yaw,spec){
  return !!wheelMotion(sim,{x,z,yaw},spec,0)(x,z,yaw)
}

function tumbled(sim,s,spec,dt,input){
  const p=sim.walker,d=levantarse(s,dt,input)
  const [x,z]=offset([p.x,p.z],0,-d,p.yaw)
  if(d && !wheelMotion(sim,p,spec,dt)(x,z,p.yaw)){p.x=x;p.z=z}
  s.brake=true
  s.derrape=false
  s.accel=s.crouch=s.side=s.slide=0
  p.vx=p.vz=p.speed=0
  return 0
}

// Agarre lateral en curva, en m/s². Con el manillar a tope se traza un
// radio de unos 28 m a 50 km/h y el giro a baja velocidad no cambia.
const agarre=7.2,holgura=agarre*4.25/4.143
// Velocidad mínima para que la rueda trasera bloqueada se vaya de lado.
const entrada=3.6

// Derrape con la rueda trasera bloqueada. Mientras se mantiene el freno
// con el manillar girado, la zaga se abre hacia fuera hasta un ángulo
// limitado y la rueda delantera sigue guiando la trayectoria. Al soltar,
// la goma vuelve a agarrar: se pierde la velocidad lateral y se sale en
// la dirección a la que apunta el cuadro. f y l son la velocidad a lo
// largo y a lo ancho del cuadro.
function derrapar(s,p,wheelbase,steer,next,grade,locked,right,dt){
  let f=s.speed,l=s.side
  const v=Math.hypot(f,l),nose=Math.atan2(-l,f)
  let bend=0,total=v
  if(locked){
    const goal=right*mix(1.05,.7,smooth(5,13,v))
    const rate=clamp(5*(goal-nose),-3.2,3.2)*smooth(0,2.5,v)
    s.yawRate=damp(s.yawRate,rate,10,dt)
    bend=right*2.6/Math.max(3,v)
    total=Math.max(0,v-dt*(3.3+1.5*Math.abs(Math.sin(nose))+.005*v*v+Math.max(-2,grade)))
    const after=nose+s.yawRate*dt
    f=total*Math.cos(after);l=-total*Math.sin(after)
  }else{
    s.yawRate=next*Math.tan(steer)/wheelbase
    f=next
    l-=clamp(l,-11*dt,11*dt)
    total=Math.hypot(f,l)
  }
  const turn=(bend+s.yawRate)*dt,d=(v+total)*.5*dt*Math.cos(s.pitch)
  // Rumbo medio de la velocidad durante el paso.
  const course=locked?p.yaw-nose+bend*dt*.5:p.yaw+turn*.5-(nose+Math.atan2(-l,f))*.5
  return {f,l,turn,dx:Math.sin(course)*d,dz:-Math.cos(course)*d,bend:bend*v,nose}
}

// El patinete y la bici comparten el cálculo del giro, la pendiente,
// el equilibrio y el seguimiento del carril. El avance se mide sobre
// el pavimento, incluido el signo al retroceder.
export function wheelStep(sim,s,spec,dt,input){
  const {rear,front,radius,topSpeed}=spec,wheelbase=rear-front
  if(s.golpe)return tumbled(sim,s,spec,dt,input)
  const p=sim.walker,axis=input.forward
  const assist=s.lane && followCycleway(sim,input,wheelbase,dt)
  const stop=s.exit || input.brake,v=s.speed,speed=Math.abs(v)
  const throttle=Math.max(axis,0),regen=axis<0 && v>.08 || axis>0 && v<-.08
  const grade=9.81*Math.sin(s.pitch),drag=.078+.005*v*v
  let next
  if(stop||regen){
    const braking=stop?5.27:3.71*Math.abs(axis)+.77
    next=Math.sign(v)*Math.max(0,speed-braking*dt)
  }else if(throttle>.002 && s.cycle){
    // El empuje de la pedalada cae al ganar velocidad. Sin esprint se
    // mantiene el ritmo de paseo, y la rueda libre conserva la inercia
    // si se suelta la tecla de esprint en llano.
    const limit=input.run?topSpeed:spec.cruise
    const force=v<limit?(input.run?3.6:2.5)*(1-.55*(v/limit)**2):0
    next=v+dt*(throttle*force-drag-grade)
    if(v<=limit)next=Math.min(next,limit)
    next=clamp(next,0,topSpeed)
  }else if(throttle>.002){
    next=v+dt*(throttle*(2.86-1.42*(v/topSpeed)**2)-drag-grade)
    next=clamp(next,0,topSpeed)
  }else if(axis<-.002){
    // Walking the scooter backwards with a foot on the ground.
    next=Math.max(-1.28,v+dt*axis*2.7)
  }else{
    const resistance=(s.cycle?.136+.004*v*v:.54+.009*v*v)+Math.sign(v)*grade
    next=Math.sign(v)*clamp(speed-dt*resistance,0,v<0?1.28:topSpeed)
  }
  if(assist && next>assist.max)next=Math.max(assist.max,v-4.994*dt)
  s.brake=!!(stop||regen||assist && next<v-1.42*dt)
  const locked=input.brake && !s.exit && !assist
  if(!s.derrape && locked && v>entrada && Math.abs(input.right)>.3){
    s.derrape=true
    s.side=s.yawRate=0
    s.slide||=0
  }
  const skid=s.derrape
  const limit=Math.atan(wheelbase*agarre/(speed*speed+holgura))
  // De lado, la rueda delantera mira hacia donde avanza el cuadro.
  const demand=assist?clamp(assist.steer,-limit,limit):
    skid && locked?clamp(Math.atan2(s.side,v)*.85+input.right*.12,-.6,.6):input.right*limit
  const previous=s.steer
  s.steer+=clamp(damp(s.steer,demand,10.22,dt)-s.steer,-4.58*dt,4.58*dt)
  const steer=(previous+s.steer)*.5
  const check=wheelMotion(sim,p,spec,dt)
  let step=(v+next)*dt*.5
  let x,z,yaw,turn,hit,q=null
  if(skid){
    q=derrapar(s,p,wheelbase,steer,next,grade,locked,input.right,dt)
    next=q.f
    step=Math.hypot(q.dx,q.dz)/Math.cos(s.pitch)
    x=p.x+q.dx;z=p.z+q.dz
    turn=q.turn
    yaw=p.yaw+turn
    hit=step && check(x,z,yaw)
    if(hit && turn){
      yaw=p.yaw
      turn=0
      hit=check(x,z,yaw)
    }
  }else{
    // Integrate an arc at the rear contact patch, then transform the deck
    // centre back from the axle. Its lateral motion matters in tight turns.
    const travel=step*Math.cos(s.pitch)
    turn=travel*Math.tan(steer)/wheelbase
    const half=turn*.5,sine=Math.sin(half)
    ;[x,z]=offset([p.x,p.z],2*rear*sine,-travel*(half?sine/half:1),p.yaw+half)
    yaw=p.yaw+turn
    hit=step && check(x,z,yaw)
    if(hit && turn){
      // Al enderezar el manillar la rueda puede tocar otra superficie.
      x=p.x+travel*Math.sin(p.yaw)
      z=p.z-travel*Math.cos(p.yaw)
      yaw=p.yaw
      turn=0
      hit=check(x,z,yaw)
    }
  }
  if(hit?.actor){
    const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
    if(atropellar(sim,p,hit,sn*v,-cs*v)){
      next*=.42
      if(q)q.l*=.42
      sim.impact=Math.max(sim.impact,.16)
      sim.event('bump',speed*.35)
    }
  }
  if(hit && hit.nx!=null){
    const slide=slideContact(hit,x-p.x,z-p.z,.62)
    if(slide && !check(p.x+slide.x,p.z+slide.z,p.yaw)){
      x=p.x+slide.x;z=p.z+slide.z;hit=null
      step=Math.sign(step)*Math.hypot(slide.x,slide.z)/Math.cos(s.pitch)
      const loss=Math.exp(-dt*(.31+slide.loss*slide.loss*8))
      next*=loss
      if(q)q.l*=loss
    }
  }
  const ahead=sim.groundY(...offset([x,z],0,front,yaw))
  const behind=sim.groundY(...offset([x,z],0,rear,yaw))
  const floor=s.cycle?(ahead*rear-behind*front)/wheelbase:(ahead+behind)*.5
  const blocked=hit || speed+Math.abs(next)>.0001 && (Math.abs(floor-p.y)>.36 ||
    Math.abs(ahead-behind)>.389)
  if(blocked){
    if(speed>1.8 && hit?.hit!=='pedestrian'){sim.impact=Math.min(.57,speed*.08);sim.event('bump',speed)}
    next=0
    if(q)q.l=0
    s.brake=true
    if(speed>umbralCaida && hit?.hit!=='pedestrian')caerse(sim,s,v)
    if(s.mass && speed>1.8)s.mass.velocity=-Math.min(1.47,.229*speed)
  }else {
    p.x=x;p.z=z;p.yaw=yaw
    s.pitch=clamp(Math.atan2(ahead-behind,wheelbase),-.327,.327)
    p.y=floor
    // La rueda bloqueada no gira mientras se arrastra.
    if(!q)s.spin-=step/radius
    else if(!locked)s.spin-=next*dt/radius
    s.frontSpin-=(q?step*Math.cos(q.nose+steer):step/Math.cos(steer))/radius
  }
  const bank=s.bank??={value:s.lean,velocity:0}
  const lateral=q?q.bend+9.81*Math.tan(q.nose*.3):next*turn/dt
  s.lean=spring(bank,blocked?0:-Math.atan(lateral/9.81)*.948,2.88,.791,dt)
  s.accel=damp(s.accel,clamp((next-v)/dt,-5.3,3),9,dt)
  s.crouch=damp(s.crouch,smooth(0,4.76,speed),6.2,dt)
  s.speed=next
  s.backing=!stop && axis<-.16
  let side=next*Math.tan(s.steer)*(rear/wheelbase)
  if(q){
    side=s.side=q.l
    const total=Math.hypot(next,side)
    s.slide=damp(s.slide,locked?total*(.45+.55*Math.abs(Math.sin(q.nose))):Math.abs(side),11,dt)
    // La rueda trasera deja su marca mientras se arrastra.
    if(locked && !blocked && total>1.4)
      sim.huellas?.pisar(0,p.x-Math.sin(p.yaw)*rear,behind+.014,p.z+Math.cos(p.yaw)*rear,spec.tyre,Math.min(.8,.36+s.slide*.05))
    if(blocked || (locked?total<1.5:Math.abs(side)<.3)){
      s.derrape=false
      s.side=s.yawRate=0
      sim.huellas?.soltar()
    }
  }else if(s.slide)s.slide=s.slide<.02?0:damp(s.slide,0,11,dt)
  p.vx=Math.sin(p.yaw)*next+Math.cos(p.yaw)*side
  p.vz=-Math.cos(p.yaw)*next+Math.sin(p.yaw)*side
  p.speed=q?Math.hypot(next,side):Math.abs(next)
  return blocked?0:step
}
