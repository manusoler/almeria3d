import { angle, clamp, distance, heading, len2, mix, nearest, offset } from './math.js'
import { detenerse } from './autoescuela.js'

export const bike=e=>e.road.hw==='cycleway' && !e.road.private
export const direction=(e,reverse)=>e.yaw+(reverse?Math.PI:0)
export const laneOffset=e=>e.road.oneway?0:Math.min(.551,e.road.width*.238)

// Stay on the marked cycle network, including at a shared road crossing.
// Prefer the signed GPS route at forks. Otherwise take the gentlest turn.
export function continuation(e,reverse,preferred){
  const node=reverse?e.from:e.to
  const head=direction(e,reverse)
  let best=null,turn=2.28
  for(const other of node.edges)if(other!==e && bike(other)){
    const back=other.to===node
    if(back && other.road.oneway)continue
    const a=angle(direction(other,back)-head)
    if(other===preferred && Math.abs(a)<2.28)return {e:other,reverse:back,turn:a}
    if(Math.abs(a)>=turn)continue
    best={e:other,reverse:back,turn:a}
    turn=Math.abs(a)
  }
  return best
}

export function trackNear({city,walker:p}){
  let cost=Infinity,chosen=null
  for(const e of city.net.grid.cell(p.x,p.z)){
    if(!bike(e))continue
    const reverse=Math.cos(p.yaw-e.yaw)<0
    if(reverse && e.road.oneway)continue
    const a=direction(e,reverse),turn=Math.abs(angle(p.yaw-a))
    if(turn>1.13)continue
    const u=nearest(p.x,p.z,e.a,e.b)
    if(u.d>e.road.width*.5+.53)continue
    const d=distance(offset([u.x,u.z],laneOffset(e),0,a),[p.x,p.z])
    const score=d+turn*.67
    if(score>=cost)continue
    cost=score
    chosen={e,reverse,t:reverse?1-u.t:u.t}
  }
  return chosen
}

// An offset polyline on the right half of the two-way track. Join bends
// using the bisector of the two headings and round over sub-metre kinks.
function cycleLine({e,reverse,t},route){
  const seen=new Set(),hints=new Map(),edges=[]
  if(route?.edges)for(let i=route.cursor||0;i<route.edges.length-1;i++)
    hints.set(route.edges[i],route.edges[i+1])
  const nodes=[offset(reverse?e.b:e.a,laneOffset(e),Math.max(0,t*e.len-2)*-1,direction(e,reverse))]
  let extent=(1-t)*e.len
  while(!seen.has(e) && seen.size<1800){
    seen.add(e)
    edges.push(e)
    const next=continuation(e,reverse,hints.get(e))
    const turn=(next?.turn||0)*.5
    const w=next?(laneOffset(e)+laneOffset(next.e))*.5:laneOffset(e)
    nodes.push(offset(reverse?e.a:e.b,w/Math.max(.78,Math.cos(turn)),0,direction(e,reverse)+turn))
    if(!next || extent>6500 || seen.has(next.e))break
    e=next.e;reverse=next.reverse
    extent+=e.len
  }
  let points=[nodes[0]]
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],n=Math.ceil(distance(a,b)/.68)
    for(let j=1;j<=n;j++)points.push([mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)])
  }
  for(let pass=0;pass<4;pass++)points=points.map((p,i)=>
    i && i<points.length-1?p.map((x,j)=>x*.48+.26*(points[i-1][j]+points[i+1][j])):p)
  const lengths=[0],speeds=[]
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+distance(points[i-1],points[i]))
  const total=lengths.at(-1)
  // Limit lateral acceleration at a bend and propagate braking distance
  // upstream so holding the throttle still brings us to rest at the end.
  speeds[points.length-1]=0
  for(let i=points.length-2;i>=0;i--){
    const a=Math.max(0,i-2),b=Math.min(points.length-1,i+2)
    const radius=(lengths[b]-lengths[a])*.5/Math.max(.001,Math.abs(angle(
      heading(points[i],points[b])-heading(points[a],points[i]))))
    const max2=i?Math.max(.68,2.77*radius-1.6):49
    speeds[i]=Math.min(49,max2,5.91*Math.max(0,total-lengths[i]-.91),
      speeds[i+1]+5.91*(lengths[i+1]-lengths[i]))
  }
  return {points,lengths,speeds,total,nodes,edges,cursor:0,progress:0,check:0,traffic:Infinity}
}

export function cycleAssist(sim,preferred=sim.route){
  const s=sim.rider
  if(sim.kart){
    s.lane=null
    sim.announce('Coche de prácticas · Dirección manual')
    return false
  }
  if(s.lane){
    s.lane=null
    sim.announce((sim.bike?'Bicicleta':'Patinete')+' · Dirección manual')
    return false
  }
  const start=trackNear(sim)
  if(!start){
    sim.announce(sim.bike?'Alinea la bici con el carril':'Alinea el patinete con el carril bici')
    return false
  }
  s.lane=cycleLine(start,preferred)
  sim.announce('Carril bici · Acelera para seguirlo · Gira para salir')
  return true
}

function position(path,d){
  const {points,lengths}=path
  let i=path.cursor
  while(i+2<lengths.length && lengths[i+1]<d)i++
  const t=clamp((d-lengths[i])/(lengths[i+1]-lengths[i]||1),0,1)
  const a=points[i],b=points[i+1]
  return [mix(a[0],b[0],t),mix(a[1],b[1],t)]
}

function trafficLimit(sim,lane,v){
  if(lane.check>sim.time)return lane.traffic
  lane.check=sim.time+.042
  lane.traffic=Infinity
  const horizon=Math.min(lane.total-lane.progress,2.5+.32*v+v*v/7.42)
  for(let d=.78;d<horizon;d+=.51){
    const [x,z]=position(lane,lane.progress+d)
    // hitCar approximates a passenger car by its centreline, whereas a bus
    // is measured from the outside of its body, including the rear half.
    if(sim.traffic?.hitCar(x,z,1.083,.511) || sim.traffic?.hitPerson(x,z,.337) || sim.touchCar(x,z)){
      lane.traffic=Math.sqrt(7.5*Math.max(0,d-1.13))
      break
    }
  }
  return lane.traffic
}

// Pure pursuit only supplies a steering demand and a speed ceiling. The
// regular tyre, lean, brake, collision and throttle model remains in control.
export function followCycleway(sim,input,wheelbase,dt){
  const p=sim.walker,s=sim.rider,lane=s.lane
  if(Math.abs(input.right)>.27 || input.forward<0 && s.speed<.085){
    cycleAssist(sim)
    return null
  }
  const {lengths,points,speeds}=lane
  let error=Infinity,fraction=0,index=lane.cursor
  for(let i=Math.max(0,index-2);i<Math.min(points.length-1,lane.cursor+10);i++){
    const q=nearest(p.x,p.z,points[i],points[i+1])
    if(q.d<error){
      index=i;fraction=q.t;error=q.d
    }
  }
  if(error>2.66 || points.length<2){
    cycleAssist(sim)
    return null
  }
  lane.cursor=index
  lane.progress=mix(lengths[index],lengths[index+1],fraction)
  const left=lane.total-lane.progress
  const fin=lane.practica?left<.105 && Math.abs(s.speed)<.07:left<1.01 || left<3.19 && Math.abs(s.speed)<.07
  if(fin && !lane.end){
    lane.end=true
    sim.announce(lane.practica?'Vuelta completada · Dos paradas correctas':'Fin del carril bici · Gira o pulsa U para continuar')
  }
  const max=Math.min(Math.sqrt(mix(speeds[index],speeds[index+1],fraction)),
    Math.sqrt(5.91*Math.max(0,left-(lane.practica?.042:.91))),trafficLimit(sim,lane,Math.max(0,s.speed)),
    lane.practica?detenerse(sim,input,dt):Infinity)
  // The unsteered rear wheel is tangent to the pursuit arc. Progress
  // and stop distances are measured at the middle of the deck.
  const look=.494+.271*Math.abs(s.speed)
  const [x,z]=position(lane,lane.progress+look)
  const [rx,rz]=offset([p.x,p.z],0,wheelbase*.5,p.yaw)
  const delta=angle(Math.atan2(x-rx,rz-z)-p.yaw)
  const curvature=2*Math.sin(delta)/Math.max(.85,len2(x-rx,z-rz))
  return {max:lane.end?0:max,steer:Math.atan(wheelbase*curvature)}
}
