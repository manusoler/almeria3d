import { along, distance, nearest } from './math.js'
import { Queue } from './network.js'
import { walkingPath } from './paseos.js'

// La red viaria suele acabar en el borde de la plaza. Sólo al pedir
// el GPS de un plan se resuelven los últimos metros hasta su puerta.
// No se incluye el tráfico pasajero en un recorrido que se va a reutilizar.
const cache=new WeakMap()
const spacing=.82
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]

function segment(city,a,b){
  const n=Math.ceil(distance(a,b)/.263)
  for(let i=1;i<=n;i++)if(city.collision(...along(a,b,i/n),.342))return false
  return true
}

function pathToStreet(city,start,end){
  if(segment(city,start,end))return [start,end]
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
    if(distance(a.p,start)<3 && segment(city,a.p,start)){
      const path=[start]
      for(let node=a;node;node=node.parent){
        if(!node.parent || !segment(city,path.at(-1),node.parent.p))path.push(node.p)
      }
      return path
    }
    for(const [x,z] of directions){
      const i=a.i+x,j=a.j+z,key=i+j*4096
      const g=a.g+(x && z?Math.SQRT2:1)*spacing
      if(g>=(best.get(key)??Infinity)-1e-6)continue
      const p=[end[0]+i*spacing,end[1]+j*spacing]
      if(!segment(city,a.p,p))continue
      best.set(key,g)
      queue.add({i,j,p,g,parent:a},g+1.24*distance(p,start))
    }
  }
}

export function accessWalk(city,place){
  if(place.streetWalk || !place.activity || place.deck)return place.streetWalk
  const p=place.access
  if(cache.has(place))return cache.get(place)
  const {net}=city,main=net.imported && net.edges.length>350 && net.mainComponent(false)
  // En recintos grandes la vía más próxima puede quedar al otro lado
  // de una valla. Probar también el acceso público del propio recinto.
  const gate=place.start?.streetGate||city.entrances?.get(place.start?.id)?.access
  let walk=null,previous
  for(const entry of [p,gate||p]){
    const street=net.nearest(...entry,{walk:true,radius:180,filter:e=>
      (!main||main[e.id]&&!e.road.private) && (!previous||nearest(...previous,e.a,e.b).d>12)})
    if(!street)break
    const from=previous=[street.x,street.z]
    if(distance(from,p)<.06)break
    const points=pathToStreet(city,from,p)
    if(points){
      const {leg,points:route,edges}=walkingPath(from)
      leg(place.name,...points.slice(1))
      walk={points:route,edges}
      break
    }
  }
  cache.set(place,walk)
  return walk
}
