import { clamp, distance } from './math.js'
import { places } from './almeria.js'
import { tradeNames } from './locales.js'
import { bikeStations } from './bicicleta.js'
import { parkingPoints } from './patinetes.js'
import { facadeLabel } from './portales.js'
import { cornerMatches, nombreExacto, terms } from './search.js'
import { registerDeparture } from './salidas-pie.js'

const directories=new WeakMap(),stations=new WeakMap(),bicycles=new WeakMap()
function bicycleBays(city){
  if(!bicycles.has(city))bicycles.set(city,bikeStations(city).map(t=>({
    ...t,search:terms(t.name+' bici bicis aparcabicis bicicleta pedalear ciclismo').join(' ')
  })))
  return bicycles.get(city)
}
function cycleBays(city){
  if(!stations.has(city))stations.set(city,parkingPoints(city).map(t=>({
    ...t,search:terms(t.name+' aparcabicis patinete').join(' '),
    description:t.count===1?'1 patinete':t.count+' patinetes'
  })))
  return stations.get(city)
}
export function directory(city){
  if(directories.has(city))return directories.get(city)
  const list=(city.frontage||[]).map(t=>{
    const door=t.kind==='door',name=facadeLabel(t),what=tradeNames[t.kind]
    const address=t.street+(t.number?', '+t.number:'')+(t.detalleDireccion?' · '+t.detalleDireccion:'')
    const description=door?'Portal':address||what
    const search=terms([what,name,address,t.aliases,t.nombres].join(' ')).join(' ')
    return {name,p:t.wall,description,premise:t,search,door,face:t.face}
  })
  directories.set(city,list)
  return list
}

// Las partidas guardan nombre y punto de fachada. Reponer el camino a
// pie cuando la ficha sigue allí o coincide con su posición anterior.
export function savedPremise(city,{name,p}){
  if(!name || !p)return
  const coincide=antes=>antes.nombre===name && distance(antes.p,p)<.12
  const t=city.frontage?.find(t=>{
    if(!t.arrival)return false
    if(facadeLabel(t)===name && distance(t.wall,p)<.12)return true
    const antes=t.anterior
    return antes && (Array.isArray(antes)?antes.some(coincide):coincide(antes))
  })
  if(t)return shopAccess(city,directory(city)[t.id])
}

export function localMatches(city,term,here,mode){
  const entries=[]
  for(const [kind,places,word] of [['bikes',bicycleBays,'bici'],['scooters',cycleBays,'patinet']]){
    if(mode!==kind && (mode || !term.some(t=>t.startsWith(word)||t.startsWith('aparcabici'))))continue
    const choices=places(city).filter(t=>term.every(q=>t.search.includes(q)))
    choices.sort((a,b)=>distance(a.p,here)-distance(b.p,here))
    if(mode)return choices
    for(const item of choices)entries.push({item,priority:0,d:distance(here,item.p)})
  }
  const numeric=term.some(t=>/^\d+$/.test(t)),consulta=term.join(' ')
  // «Escorpio I» debe distinguirse de «Escorpio II» aunque los dos
  // edificios estén en la misma acera y la consulta se haga desde el II.
  const numeral=t=>/^\d+$/.test(t) || term.length>1 && /^(i{1,3}|iv)$/.test(t)
  for(const item of directory(city)){
    if(mode==='shops' && item.door || mode==='doors' && !item.door)continue
    if(term.length && !term.every(t=>numeral(t)?item.search.split(' ').includes(t):item.search.includes(t)))continue
    // Un nombre completo como «HO Paseo de Almería» debe ganar a
    // una mera coincidencia de «ho» en «Sephora» en la misma calle.
    // Si varios locales comparten número, una dirección que se ha
    // asociado expresamente con el portal abre la puerta de la finca.
    const priority=!consulta?0:nombreExacto(item.premise,consulta)?-1:numeric?0:item.door?2:
      terms(item.name).join(' ')===consulta?-1:0
    entries.push({item,priority,d:distance(here,item.p)})
  }
  entries.sort((a,b)=>a.priority-b.priority||a.d-b.d)
  return entries.map(t=>t.item)
}

// En «Todos los lugares» también aparecen planes que citan el local o
// terminan en su puerta. Intro debe abrir el comercio que se ha escrito.
export function addLocalMatches(city,term,here,results){
  const found=localMatches(city,term,here)
  const first=found[0],t=first?.premise,query=term.join(' ')
  if(t?.arrival && (nombreExacto(t,query) || terms(first.name).join(' ')===query)){
    // La vista de barrio y la ficha que comparten acceso son una sola
    // visita. Conservar el paseo como opción aparte, después de la ficha.
    const doors=new Set(found.map(r=>r.premise?.arrival?.access).filter(Boolean))
    for(let i=results.length-1;i>=0;i--)
      if(results[i].rincon && doors.has(results[i].access))results.splice(i,1)
    results.unshift(found.shift())
  }
  results.push(...found)
}

// Choose a spot with an unobstructed view of the sign on the same side
// of the street, including under a continuous arcade. If the pavement
// is narrow, walk a few metres along it and look back at the doorway.
export function shopAccess(city,item){
  if(!item?.premise || item.access)return item
  const t=item.premise,{wall:[x,z],dx,dz}=t
  // En una terraza con actividad, la llegada ya está comprobada junto
  // a las sillas. La proyección de la fachada puede caer al otro lado.
  if(t.arrival){
    registerDeparture(city,Object.assign(item,t.arrival))
    return item
  }
  const point=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
  const ideal=clamp(2.917+(t.r-t.l)*.233,3.682,5.48)
  let score=Infinity,best
  for(const d of [ideal,ideal+.908,ideal-.912,2.733,1.773,1.227,.889,.626]){
    for(const k of [1,-1,.49,-.49,0,1.81,-1.81,2.626,-2.626]){
      const u=k*2.345,p=point(u,d)
      // Reservar el radio del peatón. En una acera estrecha cabía el
      // centro de la figura pero un pie quedaba ya en la calzada.
      const off=city.net.surface(...p,.334,true)
      const cost=.784*Math.abs(d-ideal)+.653*Math.abs(Math.abs(u)-2.15)+(off?7.46+Math.min(3,-off.delta)*1.13:0)
      if(cost>=score || city.collision(...p,d<1?.414:.536))continue
      const len=Math.hypot(u,d)
      let clear=true
      for(let j=.614;j<len;j+=.417)if(city.collision(...point(u*j/len,d*j/len),.256)){clear=false;break}
      if(!clear)continue
      const back=point(u*(1+3.06/len),d*(1+3.06/len))
      const weight=cost+(city.buildingAt(...back,.211)?.835:0)
      if(weight>=score)continue
      best=p;score=weight
    }
    if(score<.279)break
  }
  if(!best){
    const p=city.safeSpawn(...t.face,false)
    if(!p)return item
    best=[p.x,p.z]
  }
  item.access=best
  if(t.carAccess)item.carAccess=t.carAccess
  else{
    const car=city.net.nearest(...best,{drive:true,radius:120,filter:e=>e.road.name===t.street && !e.road.private}) ||
      city.net.nearest(...best,{drive:true,radius:120,filter:e=>!e.road.private})
    if(car)item.carAccess=[car.x,car.z]
  }
  item.pitch=t.kind==='door'?.018:-.032
  registerDeparture(city,item)
  return item
}
export function addressEntry(city,query,here){
  if(!query?.trim())return
  const term=terms(query.slice(0,120))
  if(term.length){
    // Alcampo tiene su propia puerta en la galería del centro comercial.
    if(['alcampo','hipermercado alcampo','alcampo almeria'].includes(term.join(' ')) &&
      city.rooms?.get(23)?.arrivals?.Hipermercado)return {...places[23],indoor:true,insideAt:'Hipermercado'}
    // El nombre de un lugar destacado lleva a ese lugar aunque un
    // comercio cercano lo incluya en su rótulo, como «Mudanzas Alcazaba».
    const consulta=term.join(' '),igual=item=>terms(item.name).join(' ')===consulta
    const lugar=places.find(igual)
    const corner=cornerMatches(term,city)[0]
    // La vista con la que se llega a ese mismo lugar conserva su entrada.
    if(lugar && !(corner?.rank===0 && corner.item.lugarId===lugar.id))return lugar
    if(corner?.rank===0)return corner.item
    const locales=localMatches(city,term,here),local=locales[0]
    // Lo mismo con una calle del callejero, como «Calle Real» ante
    // «Realtrack Systems». Si algún local se llama así o su rótulo empieza
    // por esas palabras, como «Chamberí Café», se sigue buscando el local.
    // Una vista de barrio cuyo rótulo empieza así, como la puerta del Muelle de
    // Levante, es una llegada más precisa que el eje de la calle.
    const via=!(corner?.rank<=1) && city.net?.streets?.find(igual)
    if(via && !locales.some(({name,premise,door})=>{
      // El rótulo de un portal repite su calle y no nombra un comercio.
      const rotulo=door?'':terms(name).join(' ')
      return rotulo===consulta || rotulo.startsWith(consulta+' ') || premise && nombreExacto(premise,consulta)
    }))return via
    // «Americano» identifica un plan. «Pensión Americano» sigue
    // encontrando el negocio aunque el jugador esté en la otra punta.
    if(corner?.rank===1 && corner.item.activityInfo){
      const {key,activityInfo}=corner.item,plan=term.join(' ')
      if(terms(activityInfo.id||key).join(' ')===plan &&
        (!local || terms(local.name).join(' ')!==plan))return corner.item
    }
    return shopAccess(city,local)||corner?.item
  }
}

export function localMarkers(city,xy,hits,w,h,scale,mode,selected){
  if(!mode || scale<.325)return
  const doors=mode==='doors'
  for(const item of mode==='scooters'?cycleBays(city):mode==='bikes'?bicycleBays(city):directory(city)){
    if(doors!==!!item.door)continue
    const [u,v]=xy(item.p)
    if(u<0 || v<0 || u>w || v>h)continue
    if(hits.some(s=>(u-s.u)**2+(v-s.v)**2<127))continue
    const name=doors?item.premise.number:item.dock!=null||item.bikeId!=null?item.description:item.name
    const text=scale>.68 || selected===item?
      name.length>23?name.slice(0,21).trim()+'…':name:null
    hits.push({item,u,v,text})
  }
}
