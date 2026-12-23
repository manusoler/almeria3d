import { angle, clamp, damp, heading, len2, nearest, offset, point, pose, smooth, turn } from './math.js'
import { localBeach, promenadeOrigin } from './carmen-plan.js'
import { canApproach } from './paseos.js'

// Distancias a lo largo del paseo y hacia mar abierto. El pasillo junto
// al Palmeral deja sitio para la virada del velero de la bahía. Al este
// el límite evita el espigón, también al dar la vuelta en dirección manual.
const coast=promenadeOrigin[2]
const course=[[122,109],[201,110],[270,176],[268,263],[312,338],[399,357],[444,293],[415,219],[381,155]]
const waypoints=course.map(([u,v])=>({u,v,p:localBeach(u,v)}))
const elbow=localBeach(273,109),offing=localBeach(302,172)
export const gateWidth=14.75

// La línea del mapa, el piloto y el límite de navegación comparten
// las dos esquinas interiores. En los bordes se puede girar en parado.
const west=110,mouth=239,spur=350,east=467
const shore=96,inlet=123,headland=135,sea=401
export const channelOutline=[[west,shore],[spur,shore],[spur,headland],[east,headland],
  [east,sea],[mouth,sea],[mouth,inlet],[west,inlet]].map(([u,v])=>localBeach(u,v))

export function inChannel(u,v){
  return u>=west && u<=east && v>=(u>spur?headland:shore) && v<=(u<mouth?inlet:sea)
}

function route(reverse){
  const marks=reverse?waypoints.slice().reverse():waypoints
  return marks.map(({p,u,v},i)=>{
    const yaw=heading(marks[Math.max(0,i-1)].p,marks[Math.min(i+1,marks.length-1)].p)
    const buoys=[-1,1].map(s=>offset(p,s*gateWidth,0,yaw))
    return {p,u,v,yaw,buoys}
  })
}
const channels=[route(false),route(true)]

export function nearbyHarbour(sim){
  const harbours=sim.city.litoral?.harbours
  if(!harbours || !canApproach(sim))return
  // El GPS termina en la pasarela. Mantener el aviso al acercarse
  // desde allí al cartel o al mostrador, sin abarcar toda la playa.
  const {x,z}=sim.walker
  const near=(a,b)=>nearest(x,z,a,b).d<2.042
  return harbours.find(({access,sign=access,counter})=>near(access,sign) ||
    counter && (near(access,counter) || near(sign,counter)))
}

// Mientras se navega la posición guardable es la de tierra firme. Al
// desembarcar se conserva el coche, incluso si se llega al otro extremo.
export function setSail(sim,from,camera=0){
  const old=sim.voyage
  if(!from || from!==(old?.from||nearbyHarbour(sim)))return false
  const to=sim.city.litoral.harbours[1-from.index]
  const gates=channels[from.index],[start,next]=gates
  const yaw=heading(start.p,next.p)
  sim.voyage={from,to,gates,index:1,x:start.p[0],z:start.p[1],u:start.u,v:start.v,yaw,course:yaw,
    camera:old?.camera??camera,orbit:0,tilt:0,manual:0,assisted:false,speed:0,sheet:0,rudder:0,
    turnRate:0,wind:0,heel:0,distance:0,edge:0,time:0,finish:false}
  sim.lookBack=false
  sim.neighbours.reset()
  Object.assign(sim.walker,{speed:0,gait:0,vx:0,vz:0,motion:null,stance:null,gesture:0})
  sim.target(null)
  return true
}

export function landBoat(sim){
  const trip=sim.voyage
  if(!trip)return false
  sim.voyage=null
  sim.lookBack=false
  if(trip.finish){
    const {access,face,pitch}=trip.to
    sim.placeWalker(...access,heading(access,face))
    sim.resetCamera()
    sim.camera.pitch=pitch
    sim.traffic?.reset(sim.player,sim.car)
    sim.sports.update(sim)
    sim.streetTimer=0
    sim.announce('Desembarco · '+trip.to.name)
  }
  return true
}

export function toggleHelm(t){
  if(t.finish)return false
  t.assisted=!t.assisted
  return true
}

export function sailLook(t,dx,dy){
  t.orbit=angle(t.orbit+dx)
  t.tilt=clamp(t.tilt+dy,-.31,.84)
  t.manual=3
}

export function bearing(t){
  const mark=t.gates[t.index]
  if(!mark)return 0
  // Para volver desde fuera de la línea de boyas, pasar primero por la
  // boca del canal. La misma referencia guía la aguja y el piloto.
  let p=mark.p
  if(t.u<mouth && mark.v>inlet)p=elbow
  else if(t.u>spur && mark.v<headland)p=offing
  else if(t.v>inlet && mark.u<mouth)p=elbow
  else if(t.v<headland && mark.u>spur)p=offing
  return angle(Math.atan2(p[0]-t.x,t.z-p[1])-t.yaw)
}

export function sailStep(sim,dt,input){
  const t=sim.voyage
  t.manual=Math.max(0,t.manual-dt)
  if(!t.manual){
    t.orbit=turn(t.orbit,0,2.4,dt)
    t.tilt=damp(t.tilt,0,2.4,dt)
  }
  if(t.finish)return
  const helm=clamp((input.right||0)+(input.turn||0),-1,1)
  const trim=input.forward||0
  if(Math.abs(helm)>.2 || trim<-.2 || input.brake)t.assisted=false
  const aim=bearing(t)
  const steer=t.assisted?clamp(2.42*aim-.379*t.turnRate,-1,1):helm
  t.rudder=damp(t.rudder,steer,5.81,dt)
  t.turnRate=damp(t.turnRate,t.rudder*(.414+.041*t.speed),4.09,dt)
  t.yaw=angle(t.yaw+t.turnRate*dt)
  t.course=angle(turn(t.course,t.yaw,5.24,dt))
  // Una pulsación mantenida caza o suelta la escota. El barco conserva
  // el ajuste al soltar la tecla. Viento de través y rachas de levante.
  if(t.assisted)t.sheet=damp(t.sheet,.95,1.96,dt)
  else t.sheet=clamp(t.sheet+dt*(input.brake?-1.54:trim*(trim<0?1.32:.843)),0,1)
  if(t.sheet || t.speed || t.time)t.time+=dt
  const breeze=1.177+.163*Math.sin(.163*t.time)+.039*Math.sin(.39*t.time)
  const wind=Math.sin(breeze-t.yaw)
  const gust=.954+.067*Math.sin(.337*t.time)+.029*Math.sin(.73*t.time)
  const pace=t.sheet*gust*(5.482+2.882*wind*wind)*(1-.184*Math.abs(t.rudder))
  const slow=t.assisted?1-.91*smooth(.37,1.21,Math.abs(aim)):1
  t.speed=damp(t.speed,pace*slow,input.brake?2.36:t.speed>pace?.923:.487,dt)
  t.wind=damp(t.wind,wind,2.57,dt)
  t.heel=damp(t.heel,(-.119*wind*t.sheet+.078*t.turnRate)*smooth(0,5,t.speed),1.37,dt)
  const step=t.speed*dt,dir=t.course-coast
  const u=t.u+Math.sin(dir)*step,v=t.v-Math.cos(dir)*step
  t.edge=Math.max(0,t.edge-dt)
  if(!inChannel(u,v)){
    t.speed=0
    t.edge=2.1
    return
  }
  t.distance+=step
  t.u=u
  t.v=v
  t.x+=Math.sin(t.course)*step
  t.z-=Math.cos(t.course)*step
  const gate=t.gates[t.index]
  const dx=t.x-gate.p[0],dz=t.z-gate.p[1]
  // Cada puerta se cuenta una sola vez. El centro también vale en
  // maniobras oblicuas o si se vuelve a buscar una boya por la popa.
  if(len2(dx,dz)>gateWidth-1.42 || Math.abs(dx*Math.sin(gate.yaw)-dz*Math.cos(gate.yaw))>3.751)return
  t.index++
  if(t.index===t.gates.length){
    t.finish=true
    t.rudder=t.turnRate=t.heel=t.speed=t.sheet=0
    t.assisted=false
    sim.event('arrived')
  }else sim.event('buoy',t.index)
}

export const quarterdeck=2.165
export const shipRoll=(t,time)=>t.heel+.038*Math.cos(time*1.438)
export function shipPose(t,time){
  const wave=time*1.438,heave=.146*Math.sin(wave)
  return pose(t.x,heave,t.z,t.yaw,.027*Math.sin(wave*.667),shipRoll(t,time))
}

export function sailView(sim,aspect){
  const {voyage:t,hour,lookBack}=sim
  const stern=t.camera===0,deck=t.camera===2,position=[t.x,t.z]
  const extra=lookBack?Math.PI:0
  const narrow=smooth(1.33,.49,aspect)
  if(t.camera===3){
    // Desde la borda de estribor se ven las dos manos en la caña. El
    // ojo sigue la cubierta y el horizonte permanece nivelado.
    const u=.924-.418*narrow,v=8.517+.605*narrow,h=quarterdeck+1.949
    const base=sim.calm?pose(t.x,0,t.z,t.yaw):shipPose(t,sim.time)
    const eye=point(base,[u,h,v])
    const yaw=t.yaw+t.orbit+extra-.331
    const [x,z]=offset([eye[0],eye[2]],0,-18,yaw)
    return {eye,target:[x,eye[1]-18*Math.tan(.216+t.tilt),z],yaw,hour,fov:1.021+.197*narrow}
  }
  if(deck){
    // Desde el alcázar la línea del horizonte permanece estable.
    const [x,z]=offset(position,-.956,5.797,t.yaw)
    const yaw=t.yaw+t.orbit+extra,[a,b]=offset([x,z],0,-18,yaw)
    const y=3.901+(sim.calm?0:.069*Math.sin(sim.time*1.438))
    return {eye:[x,y,z],target:[a,y-18*Math.tan(.083+t.tilt),b],yaw,hour,fov:1.074,onDeck:true}
  }
  const yaw=t.yaw+t.orbit+extra+(stern?-.244:1.168)
  const d=(stern?31.984:27.321)*(1+narrow*(stern?.637:.968))
  const pitch=(stern?.246:.075)+t.tilt
  const [x,z]=offset(position,0,d*Math.cos(pitch),yaw)
  const [a,b]=offset(position,0,stern?-3.721:-.813,t.yaw+extra)
  const y=Math.max(1.207,5.384+d*Math.sin(pitch))
  return {eye:[x,y,z],target:[a,4.35,b],yaw:heading([x,z],[a,b]),hour,fov:.854}
}
