import { bounds, distance, heading, nearest } from './math.js'
import { makeRoute } from './network.js'

// El mapa termina en las bocas del aparcamiento. Unirlas para el GPS
// del conductor sin introducir tráfico, aceras ni vías bajo la cubierta.
export function parkingExit(city,name,entry,...path){
  const filter=e=>e.road.parking && e.road.oneway && !e.road.private
  const gate=p=>city.net.nearest(...p,{drive:true,radius:.1,filter})?.e
  const first=gate(entry),last=gate(path.at(-1))
  if(!first || !last || distance(first.b,entry)>.1 || distance(last.a,path.at(-1))>.1)return
  if(first.to.edges.length!==1 || last.from.edges.length!==1)return
  const points=[first.b,...path.slice(0,-1),last.a]
  const road={name,hw:'service',parking:true,oneway:true,width:4}
  const edges=points.slice(1).map((b,i)=>({road,yaw:heading(points[i],b)}))
  // Incluir el ramal de entrada solo desde la última bifurcación.
  for(let e=first;e;){
    points.unshift(e.a)
    edges.unshift(e)
    if(e.from.edges.length!==2)break
    e=e.from.edges.find(q=>q.to===e.from && q.road===first.road)
  }
  city.parkingExits??=[]
  city.parkingExits.push({points,edges,box:bounds(points)})
  return road
}

// Al reanudar, volver a la parte del pasillo que queda por recorrer.
// En la entrada doble, respetar el otro carril y la mediana de la barrera.
export function parkingLane(city,[x,z]){
  const radius=2.4
  for(const {points,edges,box} of city.parkingExits||[]){
    if(x<box.x0-radius || x>box.x1+radius || z<box.z0-radius || z>box.z1+radius)continue
    let best=radius,lane
    for(let i=0;i<edges.length;i++){
      const q=nearest(x,z,points[i],points[i+1])
      if(q.d>=best)continue
      best=q.d
      lane={points,edges,i,p:[q.x,q.z]}
    }
    if(!lane)continue
    const street=city.net.nearest(x,z,{drive:true,radius:best+.01})
    if(!street || edges.includes(street.e))return lane
  }
}

export function parkingRoute(city,start,goal){
  const lane=parkingLane(city,start)
  if(!lane)return
  const {points,edges,i,p}=lane
  const end=parkingLane(city,goal)
  if(end?.points===points && (end.i>i || end.i===i && distance(end.p,points[i])>=distance(p,points[i]))){
    return makeRoute([p,...points.slice(i+1,end.i+1),end.p],true,edges.slice(i,end.i+1))
  }
  const tail=city.net.route(points.at(-1),goal,true)
  if(!tail || distance(points.at(-1),tail.points[0])>.1)return
  const route=makeRoute([p,...points.slice(i+1,-1),...tail.points],true,[...edges.slice(i),...tail.edges])
  if(tail.approach)route.approach=true
  return route
}
