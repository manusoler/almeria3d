import { clamp,damp,len2,offset,point,pose,smooth } from './math.js'
import { nearbyRide, rollingStart, parkRide } from './patinetes.js'
import { followCycleway } from './carril.js'

// The small wheels sit 91 cm apart. The speed cap is a gameplay choice.
export const wheelbase=.91, scooterRadius=.128, topSpeed=25/3.6
const axle=wheelbase/2
export function newScooter(){
  return {speed:0,steer:0,lean:0,spin:0,pitch:0,brake:false,crouch:0,push:0,tilt:0,accel:0,lights:true}
}
export function scooterLamp(p,s){
  const local=offset([0,-axle],0,.052,s.steer)
  const [x,y,z]=point(pose(p.x,p.y+.006,p.z,p.yaw,s.pitch,s.lean),[local[0],1.182,local[1]])
  const angle=p.yaw+s.steer
  return {x,y,z,dx:Math.sin(angle),dz:-Math.cos(angle),pitch:Math.tan(s.pitch)-.136,on:s.lights}
}
function obstructed(sim,x,z,yaw){
  const traffic=sim.traffic
  for(const d of [0,axle,-axle]){
    const [u,v]=d?offset([x,z],0,d,yaw):[x,z]
    const r=d?.149:.32
    if(sim.city.collision(u,v,r) || sim.touchCar(u,v) || sim.friends?.blocks(u,v,r) ||
      traffic?.hitCar(u,v,r+.72,r+.106) || traffic?.hitPerson(u,v,r*.81))return true
  }
  return false
}

export function mount(sim,silent=false){
  const p=sim.walker
  if(sim.ride || sim.drive || sim.room || p.onDeck || p.jump>.001 || p.vy>0 || sim.transfer){
    if(!silent)sim.announce(sim.drive?'Baja del coche para usar el patinete':'Sube al patinete a pie en la calle')
    return false
  }
  // Prefer the direction the player is looking at, including after a
  // mouse drag. Near a wall let them pull away parallel to the façade.
  const ride=!silent && nearbyRide(sim)
  const a=ride?rollingStart(sim,ride):sim.camera.yaw
  for(const turn of [0,.5,-.5,1.08,-1.08,1.57,-1.57]){
    if(obstructed(sim,p.x,p.z,a+turn))continue
    sim.scooter=newScooter()
    if(ride){sim.scooter.dock=ride.dock;sim.scooter.finish=ride.finish}
    sim.parkedRide=null
    sim.dockTarget=null
    sim.placeWalker(p.x,p.z,a+turn)
    sim.resetCamera()
    sim.replan()
    if(!silent){
      sim.announce('Patinete eléctrico · B timbre · F bajar')
      sim.event('power')
    }
    return true
  }
  if(!silent)sim.announce('Busca un poco de espacio para el patinete')
  return false
}

export function dismount(sim,silent=false){
  const p=sim.walker
  if(!silent && sim.scooter?.dock!=null){
    sim.parkedRide=parkRide(sim,sim.scooter)
    sim.announce(sim.parkedRide?'Patinete aparcado · F para volver a subir':'Patinete devuelto al aparcamiento')
  }
  sim.scooter=null
  sim.placeWalker(p.x,p.z,p.yaw)
  const {yaw,manual}=sim.camera
  sim.resetCamera()
  if(manual>0)sim.camera.yaw=yaw
  sim.replan()
  if(!silent)sim.event('step',1.8)
  return true
}

export function scooterStep(sim,dt,input){
  const p=sim.walker,s=sim.scooter,axis=input.forward
  const assist=s.lane && followCycleway(sim,input,wheelbase)
  const stop=s.exit || input.brake,v=s.speed,speed=Math.abs(v)
  const throttle=Math.max(axis,0),regen=axis<0 && v>.08 || axis>0 && v<-.08
  let next
  if(stop||regen){
    const braking=stop?5.27:3.71*Math.abs(axis)+.77
    next=Math.sign(v)*Math.max(0,speed-braking*dt)
  }else if(throttle>.002){
    next=v+dt*(throttle*(2.86-1.42*(v/topSpeed)**2)-.078-.004*v*v-3.1*Math.sin(s.pitch))
    next=clamp(next,0,topSpeed)
  }else if(axis<-.002){
    // Walking the scooter backwards with a foot on the ground.
    next=Math.max(-1.28,v+dt*axis*2.7)
  }else{
    next=Math.sign(v)*Math.max(0,speed-dt*(.68+.021*v*v))
  }
  if(assist && next>assist.max)next=Math.max(assist.max,v-4.994*dt)
  s.brake=!!(stop||regen||assist && next<v-1.42*dt)
  const limit=Math.atan(wheelbase*4.143/(speed*speed+4.25))
  s.steer=damp(s.steer,assist?clamp(assist.steer,-limit,limit):input.right*limit,10.22,dt)
  const angular=next*Math.tan(s.steer)/wheelbase
  const step=(v+next)*dt*.5
  const pivot=p.yaw+angular*dt*.5
  const x=p.x+Math.sin(pivot)*step,z=p.z-Math.cos(pivot)*step
  const yaw=p.yaw+angular*dt
  const ahead=sim.groundY(...offset([x,z],0,-axle,yaw))
  const behind=sim.groundY(...offset([x,z],0,axle,yaw))
  const floor=(ahead+behind)*.5
  const blocked=speed+Math.abs(next)>.0001 && (Math.abs(floor-p.y)>.36 ||
    Math.abs(ahead-behind)>.389 || obstructed(sim,x,z,yaw))
  if(blocked){
    if(speed>1.8){sim.impact=Math.min(.57,speed*.08);sim.event('bump',speed)}
    next=0
  }else {
    p.x=x;p.z=z;p.yaw=yaw
    s.pitch=damp(s.pitch,clamp(Math.atan2(ahead-behind,wheelbase),-.26,.26),27,dt)
    p.y=damp(p.y,floor,46,dt)
    s.spin-=step/scooterRadius
    sim.distanceScooted+=Math.abs(step)
  }
  s.lean=damp(s.lean,blocked?0:-Math.atan(next*angular/9.81)*.874,9.79,dt)
  s.accel=damp(s.accel,clamp((next-v)/dt,-5.3,3),9,dt)
  s.crouch=damp(s.crouch,smooth(0,4.76,speed),6.2,dt)
  s.push+=Math.abs(step)*(next<0?6.17:3.85)
  s.tilt=damp(s.tilt,Math.min(1,Math.abs(s.lean)*2.68),8,dt)
  s.speed=next
  p.vx=Math.sin(p.yaw)*next;p.vz=-Math.cos(p.yaw)*next
  p.speed=len2(p.vx,p.vz)
  if(s.exit && p.speed<.225)dismount(sim)
}
