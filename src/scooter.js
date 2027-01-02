import { heading,offset,point,pose } from './math.js'
import { balance } from './equilibrio.js'
import { nearbyRide, rollingStart, parkRide } from './patinetes.js'
import { obstructed, wheelStep } from './dos-ruedas.js'

// The small wheels sit 91 cm apart. The speed cap is a gameplay choice.
export const wheelbase=.91, scooterRadius=.128, topSpeed=50/3.6
const axle=wheelbase/2
const spec={rear:axle,front:-axle,radius:scooterRadius,clearance:.149,topSpeed,tyre:.06}
export function newScooter(){
  return {speed:0,steer:0,lean:0,spin:0,frontSpin:0,pitch:0,brake:false,crouch:0,push:0,accel:0,lights:true}
}
export function scooterLamp(p,s){
  const local=offset([0,-axle],0,.052,s.steer)
  const [x,y,z]=point(pose(p.x,p.y+.006,p.z,p.yaw,s.pitch,s.lean),[local[0],1.182,local[1]])
  const angle=p.yaw+s.steer
  return {x,y,z,dx:Math.sin(angle),dz:-Math.cos(angle),pitch:Math.tan(s.pitch)-.136,on:s.lights}
}
export function mount(sim,silent=false,salida){
  const p=sim.walker
  if(sim.ride || sim.drive || sim.room || p.onDeck || p.jump>.001 || p.vy>0 || sim.transfer){
    if(!silent)sim.announce(sim.drive?'Baja del coche para usar el patinete':'Sube al patinete a pie en la calle')
    return false
  }
  // Prefer the direction the player is looking at, including after a
  // mouse drag. Near a wall let them pull away parallel to the façade.
  const ride=!silent && nearbyRide(sim)
  const {x,z}=salida||p
  const a=salida?salida.yaw:ride?rollingStart(sim,ride):sim.camera.yaw
  for(const turn of salida?[0]:[0,.5,-.5,1.08,-1.08,1.57,-1.57]){
    if(obstructed(sim,x,z,a+turn,spec))continue
    sim.scooter=newScooter()
    if(ride){sim.scooter.dock=ride.dock;sim.scooter.finish=ride.finish}
    sim.parkedRide=null
    sim.dockTarget=null
    sim.placeWalker(x,z,a+turn)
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

export function empezarVuelta(sim){
  const {vuelta}=sim.city.parqueTrafico
  const [a,b]=vuelta.points,yaw=heading(a,b)
  if(!mount(sim,true,{x:a[0],z:a[1],yaw})){
    sim.announce('Espera a que se despeje la salida')
    return false
  }
  sim.target(null)
  sim.scooter.lane={...vuelta,cursor:0,progress:0,check:0,traffic:Infinity,practica:{pasos:0,tiempo:0}}
  sim.camera.pitch=sim.view===2?.272:.16
  sim.announce('Acelera y frena en los dos stop · Gira para salir')
  return true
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
  const p=sim.walker,s=sim.scooter
  if(s.lane?.practica && input.forward<0)input={...input,brake:input.brake || input.forward<-.1,forward:0}
  const dist=wheelStep(sim,s,spec,dt,input)
  s.push+=Math.abs(dist)*3.85
  sim.distanceScooted+=Math.abs(dist)
  if(!s.golpe)balance(p,s,dt,(x,z)=>sim.groundY(x,z))
  if(s.exit && !s.golpe && p.speed<.225)dismount(sim)
}
