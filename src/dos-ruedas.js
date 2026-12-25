import { clamp, damp, offset, smooth, spring } from './math.js'
import { followCycleway } from './carril.js'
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

// El patinete y la bici comparten el cálculo del giro, la pendiente,
// el equilibrio y el seguimiento del carril. El avance se mide sobre
// el pavimento, incluido el signo al retroceder.
export function wheelStep(sim,s,spec,dt,input){
  const {rear,front,radius,topSpeed}=spec,wheelbase=rear-front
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
    // El empuje de la pedalada cae al ganar velocidad. La rueda libre
    // conserva la inercia si se suelta la tecla de esprint en llano.
    const limit=input.run?topSpeed:6.35
    const force=Math.max(0,1-(v/limit)**2)*(input.run?3.11:2.33)
    next=clamp(v+dt*(throttle*force-drag-grade),0,topSpeed)
  }else if(throttle>.002){
    next=v+dt*(throttle*(2.86-1.42*(v/topSpeed)**2)-drag-grade)
    next=clamp(next,0,topSpeed)
  }else if(axis<-.002){
    // Walking the scooter backwards with a foot on the ground.
    next=Math.max(-1.28,v+dt*axis*2.7)
  }else{
    const resistance=(s.cycle?.136+.009*v*v:.54+.022*v*v)+Math.sign(v)*grade
    next=Math.sign(v)*clamp(speed-dt*resistance,0,v<0?1.28:topSpeed)
  }
  if(assist && next>assist.max)next=Math.max(assist.max,v-4.994*dt)
  s.brake=!!(stop||regen||assist && next<v-1.42*dt)
  const limit=Math.atan(wheelbase*4.143/(speed*speed+4.25))
  const demand=assist?clamp(assist.steer,-limit,limit):input.right*limit
  const previous=s.steer
  s.steer+=clamp(damp(s.steer,demand,10.22,dt)-s.steer,-4.58*dt,4.58*dt)
  const steer=(previous+s.steer)*.5
  const check=wheelMotion(sim,p,spec,dt)
  let step=(v+next)*dt*.5
  // Integrate an arc at the rear contact patch, then transform the deck
  // centre back from the axle. Its lateral motion matters in tight turns.
  const travel=step*Math.cos(s.pitch)
  let turn=travel*Math.tan(steer)/wheelbase
  const half=turn*.5,sine=Math.sin(half)
  let [x,z]=offset([p.x,p.z],2*rear*sine,-travel*(half?sine/half:1),p.yaw+half)
  let yaw=p.yaw+turn
  let hit=step && check(x,z,yaw)
  if(hit && turn){
    // Al enderezar el manillar la rueda puede tocar otra superficie.
    x=p.x+travel*Math.sin(p.yaw)
    z=p.z-travel*Math.cos(p.yaw)
    yaw=p.yaw
    turn=0
    hit=check(x,z,yaw)
  }
  if(hit && hit.nx!=null){
    const slide=slideContact(hit,x-p.x,z-p.z,.62)
    if(slide && !check(p.x+slide.x,p.z+slide.z,p.yaw)){
      x=p.x+slide.x;z=p.z+slide.z;hit=null
      step=Math.sign(step)*Math.hypot(slide.x,slide.z)/Math.cos(s.pitch)
      next*=Math.exp(-dt*(.31+slide.loss*slide.loss*8))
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
    s.brake=true
    if(s.mass && speed>1.8)s.mass.velocity=-Math.min(1.47,.229*speed)
  }else {
    p.x=x;p.z=z;p.yaw=yaw
    s.pitch=clamp(Math.atan2(ahead-behind,wheelbase),-.327,.327)
    p.y=floor
    s.spin-=step/radius
    s.frontSpin-=step/(radius*Math.cos(steer))
  }
  const bank=s.bank??={value:s.lean,velocity:0}
  const lateral=next*turn/dt
  s.lean=spring(bank,blocked?0:-Math.atan(lateral/9.81)*.948,2.88,.791,dt)
  s.accel=damp(s.accel,clamp((next-v)/dt,-5.3,3),9,dt)
  s.crouch=damp(s.crouch,smooth(0,4.76,speed),6.2,dt)
  s.speed=next
  s.backing=!stop && axis<-.16
  const side=next*Math.tan(s.steer)*(rear/wheelbase)
  p.vx=Math.sin(p.yaw)*next+Math.cos(p.yaw)*side
  p.vz=-Math.cos(p.yaw)*next+Math.sin(p.yaw)*side
  p.speed=Math.abs(next)
  return blocked?0:step
}
