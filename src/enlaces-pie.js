import { along, distance, nearest } from './math.js'
import { pathToStreet } from './acceso-pie.js'
import { makeRoute, Network } from './network.js'
import { streetRoute } from './paseos.js'
import { walkLevel } from './suelo.js'

// Los paseos pueden compartir una cancela o cruzarse. Esta red solo sirve
// para el GPS a pie. No crea vías de tráfico ni modifica el plano guardado.
export function* linkFootpaths(city,paths,connections,streets,onCrossing,approaches=[]){
  const roads=[]
  const add=(name,points)=>roads.push({name,points,foot:true,hw:'footway',width:1.6})
  // Cada portal conserva su llegada completa para el GPS. Si varias
  // llegadas comparten un segmento, basta calcular sus cruces una vez.
  const vistos=new Map()
  for(const path of [...paths,...streets]){
    if(!path)continue
    for(const [i,e] of path.edges.entries()){
      const a=path.points[i],b=path.points[i+1]
      if(vistos.get(a)?.has(b) || vistos.get(b)?.has(a))continue
      if(!vistos.has(a))vistos.set(a,new Set())
      vistos.get(a).add(b)
      add(e.road.name,[a,b])
    }
  }
  for(const [name,...points] of connections)add(name,points)
  const net=new Network()
  yield* net.prepare({roads})
  const gates=[]
  for(const walk of streets){
    const p=walk.points[0]
    if(gates.some(q=>distance(q.p,p)<.15))continue
    const gate=net.nearest(...p,{radius:.1})
    if(gate)gates.push({gate,p})
  }
  for(const walk of approaches){
    if(!walk)continue
    const gate=net.nearest(...walk.points.at(-1),{radius:.1})
    if(gate)gates.push({gate,p:walk.points[0],walk})
  }
  city.footpaths??=[]
  const canJoin=(start,end)=>clear(city,onCrossing,start,end,true)
  for(const path of [...paths,...streets,...approaches])if(path)path.canJoin=canJoin
  city.footpaths.push({net,onCrossing,gates,canJoin,arrivals:new WeakMap()})
}

// Al bajar del coche se puede pisar el borde del carril. Salir hacia
// la acera de ese lado o al paso cercano, sin atravesar el eje de la vía.
function outward(lane,p,road,x,z){
  // El GPS viario usa el eje. Un punto guardado ahí (al centímetro)
  // todavía no ha elegido lado y debe seguir hasta el paso previsto.
  return lane && lane.d>.01 && lane.e.road===road.e.road && road.delta>=lane.delta-.05 &&
    (x-lane.x)*(p[0]-lane.x)+(z-lane.z)*(p[1]-lane.z)>=0 &&
    Math.hypot(x-p[0],z-p[1])<=Math.max(4.2,.7-lane.delta)
}

// Al retomar a mitad de camino la conexión con el paseo también debe ser
// transitable, sin cortar una tapia ni cruzar en mitad de la calzada.
function clear(city,onCrossing,p,q,leaving=false,atajo=false){
  const n=Math.ceil(distance(p,q)/.1)
  let level=walkLevel(city,...p)
  let lane=leaving && !onCrossing(...p) && city.net.surface(...p,.33,true)
  for(let i=1;i<=n;i++){
    const [x,z]=along(p,q,i/n),next=walkLevel(city,x,z)
    if(Math.abs(level-next)>.22 || city.collision(x,z,atajo?.4:.36))return false
    const road=city.net.surface(x,z,atajo?.4:.33,true)
    if(!road || onCrossing(x,z))lane=null
    else if(!outward(lane,p,road,x,z))return false
    level=next
  }
  return true
}

function anchor(city,link,p,extended=false,leaving=false){
  // En la pista se puede parar en cualquier punto del terreno de juego.
  // Desde allí se alcanza la línea central a lo sumo en media cancha.
  // También el columpio y el aparcabicis quedan a unos metros del paseo.
  const radius=extended?17:4.2
  const {grid}=link.net,candidates=[]
  for(const e of extended?grid.near(...p,radius):grid.cell(...p)){
    const near=nearest(...p,e.a,e.b)
    if(near.d<radius)candidates.push({...near,e})
  }
  // Entre dos filas de bancos, la línea más cercana puede quedar
  // detrás del respaldo. Elegir la más próxima que sea alcanzable.
  return candidates.sort((a,b)=>a.d-b.d).find(({x,z})=>clear(city,link.onCrossing,p,[x,z],leaving))
}

// La plaza y el quiosco tienen un tramo entre la calle y el comienzo
// del paseo. Usar la misma puerta para salir, sin desandar el parque.
function throughGate(net,{gate,walk},to){
  const leg=net.path(gate,to,false)
  if(!leg || !walk)return leg
  return makeRoute([...walk.points.slice(0,-1),...leg.points],false,[...walk.edges,...leg.edges])
}

// Desde otro barrio, prolongar la ruta hasta los portales y los rincones
// que no tienen un acceso propio. Los bancos y las bicis se colocan tras
// construir los paseos, por eso la entrada se resuelve en la primera visita.
export function footAccess(city,place){
  const {access,streetWalk}=place
  const district=place.district || place.start?.district
  if(streetWalk || place.parkWalk || !access || !district && place.id==null)return streetWalk
  for(const link of city.footpaths||[]){
    if(link.arrivals.has(access)){
      const walk=link.arrivals.get(access)
      if(walk)return walk
      continue
    }
    const to=anchor(city,link,access,!!district)
    let best
    if(to)for(const gate of link.gates){
      const leg=throughGate(link.net,gate,to)
      if(!leg)continue
      const route=makeRoute([...leg.points,access],false,[...leg.edges,to.e])
      if(!best || route.total<best.total)best=route
    }
    if(best)best.canJoin=link.canJoin
    link.arrivals.set(access,best)
    if(best)return best
  }
}

// Para salir del barrio, enlazar el primer tramo con la red viaria en
// una de las salidas conocidas. La calle más cercana al jugador podría
// quedar al otro lado de un edificio o a una cota distinta.
export function fromFootpaths(city,start,end,street){
  if(!end)return
  for(const link of city.footpaths||[]){
    const from=anchor(city,link,start,true)
    if(!from)continue
    const road=city.net.nearest(...start,{walk:true,radius:Math.max(3,from.d)})
    // Los peldaños del patio del Conservatorio son un tramo aislado.
    // Si se sale por ahí el GPS empieza en la calzada del otro lado.
    if(road && (!city.net.imported || city.net.mainComponent(false)[road.e.id]) &&
      clear(city,link.onCrossing,start,[road.x,road.z]))continue
    const target=street?.points[0]||end
    const exits=[]
    for(const gate of link.gates){
      const leg=throughGate(link.net,gate,from)
      if(leg)exits.push({leg,p:gate.p,cost:leg.total+distance(gate.p,target)})
    }
    // Un mapa importado puede tener una salida a un callejón aislado.
    for(const {leg,p} of exits.sort((a,b)=>a.cost-b.cost)){
      const route=street?streetRoute(city,p,street):city.net.route(p,end,false)
      if(!route || distance(route.points[0],p)>.1)continue
      return makeRoute([start,...leg.points.reverse(),...route.points.slice(1)],false,
        [from.e,...leg.edges.reverse(),...route.edges])
    }
  }
}

// Si un banco o un poste impiden enlazar con el paseo, rodearlos antes
// de recurrir al eje de la calle, que podría quedar detrás del obstáculo.
function detour(city,link,start,end){
  const lane=city.net.surface(...start,.33,true)
  const allowed=(x,z)=>{
    const road=city.net.surface(x,z,.33,true)
    return !road || link.onCrossing(x,z) || outward(lane,start,road,x,z)
  }
  // Si el destino está al otro lado de una calle, dejar que la red
  // escoja el paso. Evitar una búsqueda local fallida en cada recálculo.
  const n=Math.ceil(distance(start,end)/.5)
  for(let i=1;i<=n;i++)if(!allowed(...along(start,end,i/n)))return
  const path=pathToStreet(city,start,end,{allowed,radius:.38})
  if(path?.every((p,i)=>!i || link.canJoin(path[i-1],p)))return path
}

export function linkedWalk(city,start,end,extended=false){
  if(!end)return
  for(const link of city.footpaths||[]){
    const to=anchor(city,link,end,extended)
    if(!to)continue
    const d=distance(start,end)
    let route
    // Al cortar una esquina se necesita algo más de holgura que al
    // alcanzar la acera, incluso en los últimos centímetros del paso.
    if(d<17 && clear(city,link.onCrossing,start,end,true,true))route=makeRoute([start,end],false,[to.e])
    else{
      const from=anchor(city,link,start,true,true)
      const leg=from && link.net.path(from,to,false)
      if(leg)route=makeRoute([start,...leg.points,end],false,[from.e,...leg.edges,to.e])
      else if(extended && d<34){
        const path=detour(city,link,start,end)
        if(path)route=makeRoute(path,false,Array(path.length-1).fill(to.e))
      }
    }
    if(!route)continue
    route.guidedWalk=true
    return route
  }
}
