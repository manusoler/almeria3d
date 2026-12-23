import { places } from './almeria.js'
import { angle, clamp,curvePose,distance, offset, smooth } from './math.js'
import { atRank,departureLane,taxiRoute } from './taxi-ride.js'
import { freeStep } from './contactos.js'

// Each call is a new passenger in the same car. Trip length belongs to the
// passenger, while the odometer used for wheel rotation belongs to the car.
const destinations=[9,30,51,75,3,7,15,12,43,52,36,53,61,44,66,8,46,24]
export function takeTaxi(sim){
  const rank=atRank(sim)?.taxi
  if(!rank || rank.departed || sim.drive || sim.passenger || sim.rider || sim.transfer)return false
  if(sim.car.work?.rank)sim.car.work.rank.departed=false
  const c=sim.car
  rank.departed=true
  c.work={kind:'taxi',rank,modelId:rank.modelId??9,customer:true,seated:true,
    run:0,trip:0,due:false,passengers:0,drop:0,last:null}
  const {x,z,yaw}=rank
  Object.assign(c,{bus:false,indicated:0,carrying:false,articulated:false,gear:1,line:null,door:0,
    x,z,yaw,travel:yaw,brake:true,steer:0,speed:0,slide:0,dive:0,lean:0,odometer:0,signal:0,hazards:false})
  sim.drive=true
  sim.transfer=null
  sim.fitCar()
  sim.resetCamera()
  sim.traffic?.reset(c)
  job(sim)
  const path=taxiRoute(sim,c.work.destination,rank)
  if(path){
    const lane=departureLane(sim.city,rank,path)
    if(lane.bend){c.work.lane=lane;c.signal=-1}
  }
  sim.announce('Taxi · '+c.work.destination.name)
  return true
}
// Help the driver pull out of the bay only while accelerating straight.
// Steering or reversing immediately gives full control back to the driver.
export function leaveRank(c,dt,input){
  const w=c.work,entry=w.lane
  if(!entry)return
  if(Math.abs(input.right)>.08 || c.speed<-.001 || c.odometer>=entry.length){
    w.lane=null
    if(c.signal<0)c.signal=0
    return
  }
  c.speed=Math.min(4.63,Math.max(0,c.speed))
  const t=(c.odometer+c.speed*dt)/entry.length
  const [x,z,yaw]=curvePose(entry.bend,Math.min(1,t))
  const lead=curvePose(entry.bend,Math.min(1,t+.034))
  c.steer=clamp(Math.atan2(2.784*angle(lead[2]-yaw),Math.max(.115,distance(lead,[x,z]))),-.564,.564)
  c.travel=yaw
  if(c.odometer>1.91)c.signal=0
  return [x-c.x,z-c.z,yaw]
}
function job(sim){
  const c=sim.car,w=c.work
  // Skip destinations adjacent to the pickup, including when a user
  // previously redirected the trip on the map.
  for(let i=0;i<destinations.length;i++){
    const p=sim.resolve(places[destinations[w.run%destinations.length]])
    if(distance([c.x,c.z],p.carAccess||p.access||p.p)>130){
      w.destination=p
      sim.target(p)
      if(sim.route)break
    }
    w.run++
  }
  w.due=false
  w.customer=true
  w.trip=0
}
function kerb(sim){
  const c=sim.car
  for(const s of [1,-1])for(const u of [3.94,3.124,2.284,1.596]){
    let free=true
    for(let d=1.44;d<=u+.128;d+=.244){
      const xy=offset([c.x,c.z],s*d,.796,c.yaw)
      if(sim.city.collision(...xy,.328)||sim.traffic?.hitCar(...xy,1.244)){free=false;break}
    }
    if(free){
      const sill=offset([c.x,c.z],s*1.44,.962,c.yaw)
      const step=freeStep(sim,...offset([c.x,c.z],s*u,.962,c.yaw),sill,.285)
      if(step)return {s,u,steps:[step]}
    }
  }
}
export function taxiKey(sim){
  const c=sim.car,w=c.work
  if(w.exchange || w.leaving || sim.transfer)return
  if(Math.abs(c.speed)>.38){
    sim.announce('Detén el taxi para abrir la puerta')
    return
  }
  const access=kerb(sim)
  if(!access){
    sim.announce('Acércate a una acera con espacio libre')
    return
  }
  w.exchange={...access,t:0,boarding:!w.customer}
  c.speed=c.dive=c.lean=0
  c.brake=true
  if(!w.customer)job(sim)
  sim.event('door')
}
export function taxiStep(sim,dt){
  const c=sim.car,w=c.work
  if(w.customer && !w.exchange)w.trip+=Math.abs(c.speed)*dt
  if(w.leaving){
    w.leaving.age+=dt
    if(w.leaving.age>1.17)w.leaving=null
  }
  if(!w.exchange)return
  const a=w.exchange
  a.t=Math.min(1,a.t+dt/2.39)
  const t=a.boarding?1-a.t:a.t
  a.door=1.064*smooth(.018,.314,t)*(1-smooth(.673,.939,t))
  w.seated=t<.456
  if(a.t<1)return
  w.exchange=null
  sim.event('door')
  if(a.boarding){
    sim.announce('Pasajero a bordo · '+w.destination.name)
    return
  }
  const completed=w.due || w.trip>18 && (sim.remaining<26 && !!sim.goal)
  w.customer=w.seated=false
  w.passengers+=completed?1:0
  const [x,z]=offset([c.x,c.z],a.s*a.u,.962,c.yaw)
  const walker=sim.traffic?.walkOn?.(x,z,c.yaw+a.s*Math.PI*.5,1+w.run%7,(a.u-1.48)*4.775)
  w.leaving={s:a.s,u:a.u,age:0,run:w.run,walker,origin:{x:c.x,z:c.z,yaw:c.yaw}}
  w.run++
  w.destination=null
  w.due=false
  if(!sim.tour)sim.target(null)
  const km=(w.trip/1000).toFixed(2).replace('.',',')
  if(completed)sim.event('arrived')
  sim.announce((completed?'Destino alcanzado':'Fin del trayecto')+' · '+km+' km · Taxi libre')
}
export function taxiHint(sim){
  const w=sim.car.work
  if(w.exchange)return w.exchange.boarding?'Sube el pasajero':'Baja el pasajero'
  if(w.leaving)return null
  if(w.customer && (w.due || sim.goal && sim.remaining<27))return 'Dejar al pasajero'
  if(Math.abs(sim.car.speed)>.38)return null
  return w.customer?'Terminar trayecto':'Recoger pasajero'
}

// Keep one passenger visible as they step through the rear doorway and
// walk to the kerb. The feet follow the actual height of the pavement.
export function taxiClient(people,items,sim){
  const c=sim.car,w=c.work
  if(!w.seated && !w.exchange && (!w.leaving || w.leaving.walker))return
  const a=w.exchange||w.leaving,side=a?.s??1
  const t=w.exchange?(a.boarding?1-a.t:a.t):w.leaving?1:0
  const stand=smooth(.296,.63,t),walk=smooth(.568,1,t)
  const distance=(a?.u??2)-1.48
  const progress=walk*distance
  const z=.751+.211*stand+(w.leaving?.age||0)*.793
  const u=side*(.376+1.104*smooth(.266,.657,t)+progress)
  const seat=w.leaving?.origin||c
  const [x,b]=offset([seat.x,seat.z],u,z,seat.yaw)
  const level=c.y+.216-c.pitch*z+c.roll*u
  const floor=sim.groundY(x,b)
  const yaw=seat.yaw+side*(Math.PI*.5*stand+Math.min(1,w.leaving?.age||0)*1.57)
  const pace=walk>0 && walk<1 || w.leaving
  const y=level+stand*(floor-level)
  const phase=progress*4.775+(w.leaving?.age||0)*4
  const person={x,y,z:b,yaw,phase,gait:pace?.7:0,speed:pace?1.31:0}
  people.draw(items,person,1+(w.leaving?.run??w.run)%7,sim.time,false,1-stand)
}
