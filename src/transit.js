import { Queue } from './network.js'
import { angle, clamp, distance } from './math.js'
import { stopOrder } from './stop-order.js'

// A route joins platforms, not just street names. Respect both adjacent
// directions: a stop on the far side of the same road is a different call.
export function betweenStops(a,b){
  const start=a.reverse?a.e.from:a.e.to,end=b.reverse?b.e.to:b.e.from
  if(a.e===b.e && a.reverse===b.reverse && (b.d-a.d)*(a.reverse?-1:1)>0)return [a]
  const q=new Queue(),seen=new Set(),best=new Map()
  const limit=Math.min(5000,distance(a.p,b.p)*3.11+1240)
  function add(n,cost,prev,e,reverse){
    // A roundabout can be both the first and last junction on a leg.
    // Re-entering it on a different arm changes which turn is legal.
    const action=e.id*2+Number(reverse)
    if(cost>limit || cost>=(best.get(action)??Infinity))return
    const h=distance(n.p,end.p)
    if(cost+h>limit)return
    best.set(action,cost)
    q.add({n,cost,prev,e,reverse,action},cost+h)
  }
  add(start,0,null,a.e,a.reverse)
  let current
  while((current=q.pop())){
    const {n,cost,e:inbound,reverse:rev}=current
    if(seen.has(current.action))continue
    seen.add(current.action)
    const heading=inbound.yaw+(rev?Math.PI:0)
    if(n===end && inbound!==b.e && Math.abs(angle(heading-b.e.yaw-(b.reverse?Math.PI:0)))<2.66){
      const path=[{e:b.e,reverse:b.reverse}]
      for(let t=current;t;t=t.prev)path.push({e:t.e,reverse:t.reverse})
      return path.reverse()
    }
    for(const e of n.edges){
      const r=e.road,reverse=e.to===n
      // De la Alcazaba al Reducto la L1 atraviesa el tramo estrecho
      // de Cruces Bajas con el microbús. Evitar el atajo por Sereno.
      const almedina=r.crucesBajas && a.ref===409 && b.ref===410
      if(e===inbound || r.foot || r.private || r.parking || (reverse && r.oneway) ||
        r.hw==='track' || r.width<3.19 && !almedina)continue
      const next=reverse?e.from:e.to
      if(seen.has(e.id*2+Number(reverse)))continue
      const turn=Math.abs(angle(e.yaw+(reverse?Math.PI:0)-heading))
      if(turn>2.66)continue
      const factor=r.hw==='service'?5.22:r.major?1:r.width<5.4 && !almedina?1.66:1.161
      add(next,cost+e.len*factor+turn*turn*3.89,current,e,reverse)
    }
  }
  return null
}

// Include a short approach to the first stop inside the playable area.
// Several provincial routes enter through the boundary of the extract.
function approach(service,node){
  let head=node
  const used=new Set([node.e])
  for(let d=0;d<98;){
    const from=head.reverse?head.e.to:head.e.from
    const a=head.e.yaw+(head.reverse?Math.PI:0)
    let pick=null,best=.86
    for(const e of from.edges){
      const reverse=e.from===from,r=e.road
      if(used.has(e)||r.foot||r.private||r.parking||r.width<4.2||reverse&&r.oneway)continue
      const diff=Math.abs(angle(a-e.yaw-(reverse?Math.PI:0)))+(r.major?0:.26)
      if(diff<best){best=diff;pick={e,reverse,line:service.line,outbound:service.outbound,calls:[],next:head}}
    }
    if(!pick)break
    used.add(pick.e)
    d+=pick.e.len
    ;(pick.e.services??=[]).push(pick)
    head.previous=pick
    head=pick
  }
  service.traces.push(head)
}
export function* assignServices(city) {
  const match=new Map()
  for(const s of city.transit){
    if(s.ref && !match.has(s.ref))match.set(s.ref,s)
  }
  const geo=city.map.source!=='local' && match.size>20
  city.services=[]
  if(!geo)return
  const paths=new Map()
  for(const [id,trips] of Object.entries(stopOrder))for(let i=0;i<trips.length;i++){
    const line=Number(id),outbound=!i
    const stops=trips[i].map(ref=>match.get(ref)).filter(Boolean)
    const service={line,outbound,stops,traces:[],distance:0}
    let tail=null
    for(let j=1;j<stops.length;j++){
      const a=stops[j-1],b=stops[j],key=a.ref+'-'+b.ref
      const d=distance(a.p,b.p)
      // L19 is express from the Estadio to the north entrance of UAL.
      const express=(a.ref===385 && b.ref===482 || a.ref===482 && b.ref===388) && line===19
      if(d<9 || d>(express?3400:2150)){tail=null;continue}
      if(!paths.has(key))paths.set(key,betweenStops(a,b))
      const path=paths.get(key)
      if(!path){tail=null;continue}
      let departure=tail
      for(let k=0;k<path.length;k++){
        if(tail && k===0)continue
        const {e,reverse}=path[k]
        const link={e,reverse,line,outbound,calls:[],next:null}
        if(tail){tail.next=link;link.previous=tail}
        tail=link
        ;(e.services??=[]).push(link)
        if(k===0){
          approach(service,link)
          departure=link
          link.calls.push(a)
        }
        service.distance+=e.len
      }
      // A street can serve several lines in both directions. Keep only the
      // platforms actually visited by this leg, including same-edge calls.
      tail.calls.push(b)
      ;(a.departures??=[]).push({line,outbound,link:departure,start:a,next:b})
      ;(b.arrivals??=[]).push({line,outbound,link:tail,prev:a})
    }
    if(service.traces.length)city.services.push(service)
    yield
  }
}
const byStop=new Map()
for(const [id,trips] of Object.entries(stopOrder))for(const refs of trips)for(const ref of refs){
  if(!byStop.has(ref))byStop.set(ref,new Set())
  byStop.get(ref).add(Number(id))
}
export function lineNumbers(ref){
  return [...(byStop.get(ref)||[])]
}
// The extract and the operator use different labels for some platforms.
// In particular an old ref 109 at UAL is also in use in Sierra de Gredos.
const names={
  14:'Fábrica de Azufre',39:'Calle Fernández Bueso',40:'Calle América',
  112:'Carretera de Granada, 213',113:'Carretera de Granada, 145',
  140:'Paseo Marítimo · Río Andarax',158:'Av. del Mediterráneo · Cortijo Grande',
  159:'Av. del Mediterráneo · Estación de Servicio',279:'Cortijo Grande · Tesorería',
  311:'Avenida Madre María Aznar, 151',395:'Avenida Madre María Aznar · La Salle',
  460:'Avenida Montserrat · Doctoral',487:'Francisco Pérez Company, 15',
  19:'Carretera de Huércal, 24',20:'Carretera de Huércal, 56',21:'Materno Infantil',
  22:'Hospital Universitario Torrecárdenas',23:'Estadio Municipal Juan Rojas',
  56:'Parque Carrefour',57:'Parque del Generalife',58:'Av. del Mediterráneo, 298',
  59:'Av. del Mediterráneo · Ctra. de Níjar',60:'Av. del Mediterráneo · San Luis',
  71:'Plaza Nueva Andalucía',109:'Sierra de Gredos',155:'Parque de las Familias',
  384:'Manuel Azaña',385:'Estadio Mediterráneo',388:'Estadio Mediterráneo · Centro',
  389:'Manuel Azaña, 139',470:'Av. de Montserrat · Minerales',471:'Av. de Montserrat · Manuel Azaña',
  482:'Universidad Norte'
}

export function stopFor(city,snap,side,delta,ref,name,post,estimated=false){
  if(city.survey){
    // Interurban services share some pole numbers with the municipal network.
    // Keep their scenery, but exclude them from the urban sequence.
    if(+ref===61 && !/mediterráneo/i.test(snap.e.road.name) ||
      +ref===395 && !/aznar/i.test(snap.e.road.name) ||
      [393,394].includes(+ref) && !/italia/i.test(snap.e.road.name) ||
      +ref===414 && snap.z<0 || +ref===441 && snap.x>2660 || +ref===311 && snap.z> -1700)ref=0
    if(+ref===20 && side>0 && Math.abs(snap.x-1729)<6 && Math.abs(snap.z+2466)<8)ref=23
    else if(+ref===23 && side<0 && Math.abs(snap.x-1729)<6 && Math.abs(snap.z+2466)<8)ref=20
    if(!+ref && Math.abs(snap.x-2018)<4 && Math.abs(snap.z+2432)<4)ref=21
    if(+ref===109 && /universidad norte/i.test(name) && snap.x>4800)ref=482
    name=names[+ref]||name
    if(post)post.stopName=name||snap.e.road.name
  }
  const {e}=snap
  const d=clamp(e.len*snap.t-side*delta,.001,e.len-.001)
  const stop={e,estimated,reverse:side<0 && !e.road.oneway,d,ref:+ref||0,name:name||e.road.name,post,
    p:[e.a[0]+e.dx*d,e.a[1]+e.dz*d]}
  stop.lines=lineNumbers(stop.ref)
  ;(e.stops??=[]).push(stop)
  if(post){
    post.lines=stop.lines
    post.number=stop.ref
  }
  city.transit.push(stop)
}
