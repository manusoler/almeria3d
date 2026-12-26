import { along, distance, nearest } from './math.js'
import { chassis, contact, stepBody } from './contactos.js'
import { makeRoute, Queue } from './network.js'
import { walkingPath } from './paseos.js'

// La red viaria suele acabar en el borde de la plaza. Sólo al pedir
// el GPS de un plan se resuelven los últimos metros hasta su puerta.
// No se incluye el tráfico pasajero en un recorrido que se va a reutilizar.
const cache=new WeakMap()
const spacing=.82,margin=.433
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]

export function pathToStreet(city,start,end,{car,allowed,radius=.342}={}){
  const body=car && chassis(car)
  // Al reanudar se puede estar pegado a la puerta. Dejar un margen al
  // girar, sin exigir que el paso inicial tenga ese espacio adicional.
  const clearance=body && margin+(contact(stepBody(...start,null,margin),body)?.gap||0)
  const segment=(a,b)=>{
    if(body && contact(stepBody(...b,a,a===start || b===start?clearance:margin),body))return false
    const n=Math.ceil(distance(a,b)/.263)
    for(let i=1;i<=n;i++){
      const p=along(a,b,i/n)
      if(city.collision(...p,radius) || allowed && !allowed(...p))return false
    }
    return true
  }
  if(segment(start,end))return [start,end]
  const queue=new Queue(),best=new Map()
  queue.add({i:0,j:0,p:end,g:0},0)
  best.set(0,0)
  // Buscar desde la puerta evita recorrer toda una explanada cuando
  // basta con rodear el último par de coches. Limitar la búsqueda local
  // ante un recinto cerrado o un mapa importado sin entrada accesible.
  for(let count=0;count<1152;count++){
    const a=queue.pop()
    if(!a)break
    if(a.g>best.get(a.i+a.j*4096))continue
    if(distance(a.p,start)<3 && segment(a.p,start)){
      const path=[start]
      for(let node=a;node;node=node.parent){
        if(!node.parent || !segment(path.at(-1),node.parent.p))path.push(node.p)
      }
      return path
    }
    for(const [x,z] of directions){
      const i=a.i+x,j=a.j+z,key=i+j*4096
      const g=a.g+(x && z?Math.SQRT2:1)*spacing
      if(g>=(best.get(key)??Infinity)-1e-6)continue
      const p=[end[0]+i*spacing,end[1]+j*spacing]
      if(!segment(a.p,p))continue
      best.set(key,g)
      queue.add({i,j,p,g,parent:a},g+1.24*distance(p,start))
    }
  }
}

// La red suele empezar en el eje de la calzada, justo debajo del
// vehículo. Tras bajar, rodearlo hasta enlazar con el primer tramo libre.
// Mantener el resto del recorrido y sus indicaciones de giro.
export function walkFromCar(city,start,car,route){
  const {points,edges,lengths}=route
  const body=chassis(car),centre=[car.x,car.z]
  const radius=Math.hypot(body.w,body.n)+body.r+.8
  let first
  for(let i=0;i<points.length;i++){
    const a=points[i-1]||start,b=points[i]
    if(first==null){
      if(!contact(stepBody(...b,a,margin),body))continue
      first=Math.max(0,i-1)
      // Si la acera conduce antes a un paso, conservar ese acceso.
      while(first>0 && distance(centre,points[first])<radius)first--
    }
    // El primer giro puede estar sobre el capó. Seguir hasta salir de
    // la huella del coche, también si se guardó unos pasos más allá.
    if(!i || i<edges.length && distance(centre,b)<radius)continue
    const near=nearest(...centre,a,b)
    const t=Math.min(1,near.t+radius/(lengths[i]-lengths[i-1]))
    const join=along(a,b,t)
    // Un paseo recto puede tener decenas de metros sin vértices. No
    // perder su trazado para esquivar el coche justo al llegar a la calle.
    const origin=first?points[first]:start
    const next=points[first+1]
    const length=distance(origin,next)
    const cut=length>radius+3?nearest(...centre,origin,next).t-(radius+2.42)/length:0
    const entry=cut>.05?along(origin,next,cut):origin
    const path=pathToStreet(city,entry,join,{car})
    if(!path)return route
    const detour=Array(path.length-1).fill(edges[i-1])
    if(entry!==origin){
      path.unshift(origin)
      detour.unshift(edges[first])
    }
    return {...route,...makeRoute([...points.slice(0,first),...path,...points.slice(i)],false,
      [...edges.slice(0,first),...detour,...edges.slice(i-1)])}
  }
  return route
}

export function accessWalk(city,place){
  const rincon=place.rincon || place.start?.rincon || place.district && place.seat && place.corner
  if(place.streetWalk || !place.activity && !rincon && !place.premise || place.deck)return place.streetWalk
  const p=place.access
  if(!p)return
  // El buscador, la ficha del barrio y «Qué hacer» comparten el mismo
  // acceso físico, aunque creen fichas diferentes al volver al mapa.
  const key=rincon || place.premise?p:place
  if(cache.has(key))return cache.get(key)
  const {net}=city,main=net.imported && net.edges.length>350 && net.mainComponent(false)
  // En recintos grandes la vía más próxima puede quedar al otro lado
  // de una valla. Probar también el acceso público del propio recinto.
  const gate=place.streetGate||place.start?.streetGate||city.entrances?.get(place.start?.id)?.access
  const previous=[]
  let walk=null
  // Para llegar al punto de penalti, entrar por el túnel de Tribuna
  // y sólo entonces cruzar el césped. La calle más cercana a la
  // portería queda al otro lado de la grada.
  const via=place.start?.walkVia
  for(const entry of (rincon || place.premise?[gate||p,p,p,p]:[via||p,gate||p])){
    const street=net.nearest(...entry,{walk:true,radius:rincon?275:180,filter:e=>
      (!main||main[e.id]&&!e.road.private) && previous.every(q=>nearest(...q,e.a,e.b).d>12)})
    if(!street)continue
    const from=[street.x,street.z]
    previous.push(from)
    if(distance(from,p)<.06)break
    const points=pathToStreet(city,from,via||p)
    if(via && points){
      const last=pathToStreet(city,via,p)
      if(!last)continue
      points.push(...last.slice(1))
    }
    if(points){
      const {leg,points:route,edges}=walkingPath(from)
      leg(rincon?(place.start?.description||place.description):place.name,...points.slice(1))
      walk={points:route,edges}
      break
    }
  }
  cache.set(key,walk)
  return walk
}
