import { besideStop, departureOn } from './platforms.js'
import { atRank, endHire } from './taxi-ride.js'
import { angle, clamp, damp, distance, heading, offset, point, pose, turn } from './math.js'
import { makeRoute, routeProgress } from './network.js'
import { design as body, mini } from './bus-types.js'
import { busEnds } from './surbus.js'
import { freeStep } from './contactos.js'

const here=v=>[v.x,v.z]
const front=v=>body(v).doors[0]
const onLine=(s,v)=>!s.lines?.length || s.lines.includes(v.line)
export const destinationSign=v=>busEnds[v.line]?.[v.outbound===false?1:0]||'Almería'
const title=v=>'L'+v.line+' · '+destinationSign(v).toLocaleLowerCase('es').replace(/(^|\s)\p{L}/gu,x=>x.toLocaleUpperCase('es'))

// Follow just this run of the line. A stop on the opposite side of the
// street or on another service sharing the same asphalt is not a call.
export function nextCall(a){
  const first=a.service
  if(!first)return null
  let d=-a.dist+front(a)
  const points=[here(a)],edges=[]
  for(let link=first;link && edges.length<1140;link=link.next){
    const {e,reverse}=link
    let best=null,near=Infinity
    for(const s of link.calls||e.stops||[]){
      if(s===a.lastStop || s.reverse!==reverse || !onLine(s,a))continue
      const gap=d+(reverse?e.len-s.d:s.d)
      if(gap>1 && gap<near){best=s;near=gap}
    }
    edges.push(e)
    if(best){
      points.push(best.p)
      return {stop:best,route:makeRoute(points,true,edges),distance:near}
    }
    points.push(reverse?e.a:e.b)
    d+=e.len
  }
  return null
}

export function boardingOffer(sim){
  if(sim.car.bus && sim.nearCar)return null
  if(!sim.traffic?.enabled || sim.passenger || sim.drive || sim.rider || sim.room ||
    sim.ride || sim.walker.onDeck || sim.walker.jump>.25)return null
  const p=here(sim.player)
  let stop=besideStop(sim)
  const cars=sim.traffic.cars
  const open=[]
  for(const a of cars){
    if(!a.bus || !(a.door>.48) || !a.lastStop || a.speed>.26 || !a.service)continue
    const door=offset(here(a),1.68,front(a),a.yaw)
    if(distance(door,p)>(a.invited?14:6.42) && a.lastStop!==stop)continue
    const run=departureOn(a)
    if(!run)continue
    if(a.invited || !stop)stop=a.lastStop
    open.push({a,run})
  }
  if(!open.length){
    const taxi=atRank(sim)
    if(taxi)return taxi
    if(sim.nearCar)return null
  }
  if(!stop)return null
  const lines=stop.departures
  const seen=open.find(o=>o.a.lastStop===stop)
  const departure=lines.includes(sim.chosenBus)?sim.chosenBus:(seen?.run||lines[0])
  const vehicle=open.find(o=>o.run===departure)?.a
  const label=(vehicle?'Subir · ':'Esperar y subir · ')+title(departure)
  return {stop,departure,vehicle,label,index:lines.indexOf(departure),count:lines.length}
}

export function changeLine(sim){
  const offer=boardingOffer(sim)
  if(!offer?.stop || offer.count<2)return false
  sim.chosenBus=offer.stop.departures[(offer.index+1)%offer.count]
  sim.announce('Siguiente parada · '+sim.chosenBus.next.name)
  return true
}

function setLeg(sim,next){
  const {vehicle:v}=sim.passenger
  const route=next?.route
  v.displayName=next?.stop.name
  Object.assign(sim.passenger,{next:next?.stop,route,remaining:next?.distance??0,odometer:v.odometer||0})
  sim.route=route||null
}

export function boardBus(sim,offer){
  const {stop,departure}=offer
  const v=offer.vehicle||sim.traffic.arriveAt(stop,departure.line,sim.time,departure)
  if(!v)return false
  sim.chosenBus=null
  const next=nextCall(v)
  if(!next)return false
  v.carrying=true
  v.invited=false
  v.waitUntil=sim.time+1.94
  sim.transfer=null
  sim.passenger={vehicle:v,view:0,bus:true,title:title(v),stop:v.lastStop,wait:true,
    lastYaw:v.yaw,called:false,signal:false,origin:here(sim.walker)}
  sim.resetCamera()
  setLeg(sim,next)
  sim.camera.yaw=v.yaw-.132
  sim.camera.pitch=.083
  sim.event('ticket')
  movePassenger(sim,0,{})
  return true
}

export function releaseSeat(sim){
  if(!sim.passenger)return
  if(sim.passenger.vehicle.hire)endHire(sim)
  sim.passenger.vehicle.carrying=false
  sim.passenger.vehicle.requested=false
  sim.passenger=null
}

// Pick a free section of pavement by an actual door. Secondary doors and
// the shelter are useful when a bollard, cycleway or parked car is close.
function pavement(sim,v){
  const {city}=sim
  const anchor=v.lastStop?.post
  let best=null,score=Infinity
  const tryPoint=(p,penalty)=>{
    if(city.collision(...p,.414) || sim.touchCar(...p) || sim.traffic?.hitCar(...p,1.1) ||
      sim.traffic?.hitPerson(...p,.41) || !freeStep(sim,...p))return
    const road=city.net.surface(...p,1.12,true)
    const cost=penalty+(road && road.delta<.29?16:0)+Math.abs(city.land.base(...p)-v.y)*3
    if(cost<score){score=cost;best=p}
  }
  for(const s of [1,-1]){
    for(const k of v.bus?body(v).doors:[.72,-.717]){
      const d=v.bus?Math.abs(k-front(v)):.1
      for(const u of [2.67,3.83,4.81,5.749,6.805,8.35,9.45]){
        for(const z of [0,.83,-.83,1.84,-1.84]){
          tryPoint(offset(here(v),s*u,k+z,v.yaw),u+d*.39+Math.abs(z)+(s<0?35:0))
        }
      }
      if(score<11)return best
    }
    if(anchor)for(const z of [-1.4,1.55,-3,3])tryPoint(offset(here(anchor),1.58,z,v.yaw),6.8)
    if(best)break
  }
  return best
}

export function leavePassenger(sim,message){
  const p=sim.passenger
  if(!p)return false
  const a=p.vehicle
  const pos=pavement(sim,a)||p.origin
  const yaw=heading(pos,here(a))
  releaseSeat(sim)
  sim.placeWalker(...pos,yaw)
  sim.resetCamera()
  sim.camera.pitch=.042
  sim.replan()
  sim.event(a.bus?'air':'door')
  if(message)sim.announce(message)
  return true
}

export function stopRequest(sim){
  const p=sim.passenger,v=p.vehicle
  if(v.hire){
    if(v.speed<.43)return leavePassenger(sim,'Fin de la carrera')
    p.called=!p.called
    v.hire.exit=p.called
    return true
  }
  if(p.wait && v.door>.32 && v.speed<.24)return leavePassenger(sim,v.lastStop?.name)
  p.alight=null
  p.called=!p.called
  v.requested=p.called
  if(p.called)sim.event('request')
  return true
}

export function passengerCamera(sim){
  const p=sim.passenger
  p.view=(p.view+1)%3
  const yaw=p.vehicle.yaw
  sim.camera.manual=0
  sim.camera.yaw=yaw+[-.132,-.49,1.278][p.view]
  sim.camera.pitch=[.083,.207,.026][p.view]
  sim.announce(['Desde el asiento','Exterior','Ventanilla'][p.view])
}

export function movePassenger(sim,dt,input){
  const p=sim.passenger
  const v=p.vehicle
  if(!sim.traffic.enabled || !sim.traffic.cars.includes(v)){
    leavePassenger(sim,'Fin de trayecto')
    return
  }
  const w=sim.walker,c=sim.camera
  const loc=pose(v.x,v.y,v.z,v.yaw,v.pitch,v.roll)
  const seat=p.bus?body(v)===mini?[.052,.784,-.623]:[.596,.842,body(v).start+1.984]:[.361,.272,.054]
  const [x,y,z]=point(loc,seat)
  Object.assign(w,{x,y,z,yaw:v.yaw,speed:v.speed,gait:0,phase:0,vy:0,jump:0,airY:null,motion:null,stance:null,gesture:0})
  c.yaw+=angle(v.yaw-p.lastYaw)
  p.lastYaw=v.yaw
  if(input.right)sim.look(input.right*dt*1.93,0)
  if(c.manual<=0){
    c.yaw=turn(c.yaw,v.yaw+[-.132,-.49,1.278][p.view],4.7,dt)
    c.pitch=damp(c.pitch,[.083,.207,.026][p.view],4.2,dt)
  }
  if(!p.bus){
    sim.remaining=p.remaining=Math.max(0,v.hire.remaining??p.route.total)
    if(v.hire.done){
      if(!p.called)sim.event('arrived')
      leavePassenger(sim,p.called?'Fin de la carrera':'Has llegado · '+p.next.name)
    }else routeProgress(p.route,x,z)
    return
  }
  const open=v.door>.61 && v.speed<.22
  if(open && v.lastStop!==p.stop){
    p.stop=v.lastStop
    const next=nextCall(v)
    sim.event('air')
    if(p.called || p.alight===p.stop || !next){
      leavePassenger(sim,(next?'':'Fin de línea · ')+p.stop.name)
      return
    }
    setLeg(sim,next)
    if(p.alight===p.next){p.called=v.requested=true;sim.event('request')}
    sim.announce('Parada · '+p.stop.name)
  }
  if(p.wait&&!open)sim.event('closing')
  p.wait=open
  if(p.route){
    const progress=routeProgress(p.route,x,z)
    p.remaining=Math.max(0,progress.left+front(v)-seat[2])
  }
}

export function passengerView(sim,aspect){
  const p=sim.passenger,v=p.vehicle
  const {pitch}=sim.camera
  let yaw=sim.camera.yaw+(sim.lookBack?Math.PI:0)
  const ext=p.view===1
  let eye,target
  const narrow=clamp(1.46-aspect,0,1)
  if(!ext){
    const seat=here(sim.walker)
    const [x,z]=offset(seat,0,-.076,v.yaw)
    const y=sim.walker.y+.934+.012*Math.sin(sim.time*4.15)
    eye=[x,y,z]
    const tilt=pitch-(v.pitch||0)*Math.cos(yaw-v.yaw)
    target=[x+Math.sin(yaw),y-Math.tan(tilt),z-Math.cos(yaw)]
  }else{
    const rear=v.articulated?3.81:0
    const [x,z]=offset(here(v),0,rear,v.yaw)
    const y=v.y+(p.bus?1.37:1.021)
    target=[x,y,z]
    const radius=(v.articulated?15.83:p.bus?v.line===1?8.82:11.75:6.997)*(1+narrow*.628)
    const dx=Math.sin(yaw),dz=-Math.cos(yaw)
    const lift=Math.tan(clamp(pitch,-.163,1.086))
    let reach=radius
    for(let d=1.86;d<radius;d+=.388){
      const a=x-d*dx,b=z-d*dz,h=y+d*lift-sim.city.land.base(a,b)
      if(h<.38 || sim.city.buildingAt(a,b,.284,h)){
        reach=d-.56
        break
      }
    }
    if(reach<(p.bus?7.3:3.52)){
      const t=clamp((8-reach)*.195,0,1)
      eye=[x-reach*dx,Math.max(y+lift*reach,v.y+3.68+t*5.77),z-reach*dz]
    }else eye=[x-reach*dx,y+lift*reach,z-reach*dz]
  }
  return {hour:sim.hour,yaw,eye,target,fov:(ext?.973:1.096)+narrow*.22,passenger:true,inside:!ext}
}
