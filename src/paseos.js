import { along, distance, heading, nearest } from './math.js'
import { makeRoute } from './network.js'

export function canApproach(sim){
  const p=sim.walker
  return !sim.pesca && !sim.penalties && !sim.rayuela && !sim.weighing && !sim.damas && !sim.cometa && !sim.skate && !sim.agility && !sim.voyage && !sim.drive && !sim.rider && !sim.ride && !sim.room && !sim.passenger &&
    !sim.training && !sim.transfer && !sim.camera.scope && !p.onDeck && !p.bench && p.airY==null && !sim.neighbours.contact
}

export function walkingPath(start){
  const points=[start],edges=[]
  const leg=(name,...path)=>{
    const road={name}
    for(const p of path){
      if(distance(p,points.at(-1))<.05)continue
      points.push(p)
      edges.push({road})
    }
  }
  return {points,edges,leg}
}

// Al definir cada tramo de jardín, conservar sus vértices para
// pavimentarlo. Las aceras existentes y las calzadas se dejan libres.
export function gardenPath(plan,start){
  const path=walkingPath(start)
  const trail=(width,road,...points)=>{
    const start=path.points.at(-1)
    const previous=plan.trails.find(t=>t.width===width && t.points.at(-1)===start)
    if(previous)previous.points.push(...points)
    else plan.trails.push({width,points:[start,...points]})
    path.leg(road,...points)
  }
  return {...path,trail}
}

// La red termina en la calle. Prolongar el GPS hasta la posición exacta
// del paseo, pasando por las puertas o la escalera cuando haga falta.
export function connectStreet(city,view,...path){
  path.push(view.access)
  const street=city.net.nearest(...path[0],{walk:true,radius:55})
  if(!street)return
  const {points,edges,leg}=walkingPath([street.x,street.z])
  leg(view.description,...path)
  if(edges.length)view.streetWalk={points,edges}
}

export function streetRoute(city,start,walk){
  const route=city.net.route(start,walk.points[0],false)
  if(!route || distance(route.points.at(-1),walk.points[0])>.1)return route
  return makeRoute([...route.points,...walk.points.slice(1)],false,[...route.edges,...walk.edges])
}

// Una partida recuperada puede empezar en medio del paseo. Enganchar
// la acera solo si se puede llegar a pie desde la posición guardada.
export function joinWalk(city,start,walk,reverse){
  const points=reverse?[...walk.points].reverse():walk.points
  const edges=reverse?[...walk.edges].reverse():walk.edges
  let best=4.2,join,index
  for(let i=0;i<edges.length;i++){
    const {x,z,d}=nearest(...start,points[i],points[i+1])
    if(d>=best)continue
    best=d
    join=[x,z]
    index=i
  }
  // Al bajar del coche, la acera puede quedar a menos de cuatro
  // metros y exigir un giro por el paso de peatones. Probar también en
  // ese caso el acceso trazado desde la calzada, sin saltarse el bordillo.
  if(join && walk.canJoin){
    if(!walk.canJoin(start,join))join=null
  }else if(join)for(let d=.15;d<best;d+=.15){
    if(city.collision(...along(start,join,d/best),.32)){join=null;break}
  }
  if(!join){
    if(!reverse && walk.leadIn)return joinWalk(city,start,walk.leadIn,false)
    return
  }
  const route=makeRoute([start,join,...points.slice(index+1)],false,[edges[index],...edges.slice(index)])
  route.guidedWalk=true
  return route
}

export function faceWalk(sim){
  if(!sim.route?.guidedWalk || sim.route.points.length<2)return
  const [a,b]=sim.route.points
  sim.camera.yaw=heading(a,b)
  if(!sim.walker.bench)sim.walker.yaw=sim.camera.yaw
  sim.camera.pitch=.124
}
