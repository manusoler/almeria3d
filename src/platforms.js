import { along, distance, offset } from './math.js'

// The post is the point the player sees, whereas the service graph uses a
// projection onto the road's centre line. Some stops have very little room.
const groups=new WeakMap()

// Leave the player's own car on the approach. At a hairpin an offset along
// the tangent may actually put it in front of the bus on the departing arm.
function beforeStop(s,back=46){
  let link=s.departures[0].link
  let d=(s.reverse?s.e.len-s.d:s.d)-back
  for(let i=0;d<0 && i<32 && link.previous;i++){
    link=link.previous
    d+=link.e.len
  }
  if(d<0)return offset(s.p,0,35,s.e.yaw+(s.reverse?Math.PI:0))
  // El cruce de llegada puede ser también el primer giro de vuelta.
  // Evitar los conectores donde no cabe un coche entre ambos cruces.
  const {e,reverse}=link
  if(back===46 && e.len<5 && (e.from.junction||e.to.junction))return beforeStop(s,link.previous?64:32)
  return along(e.a,e.b,reverse?1-d/e.len:d/e.len)
}

export function stationPoint(s){
  if(s.post)return [s.post.x,s.post.z]
  return offset(s.p,s.e.road.width*.5+.67,0,s.e.yaw+(s.reverse?Math.PI:0))
}

export function boardingPlaces(city){
  if(groups.has(city))return groups.get(city)
  const list=[]
  for(const s of city.transit||[]){
    if(!s.departures?.length)continue
    const yaw=s.e.yaw+(s.reverse?Math.PI:0),p=stationPoint(s)
    const face=offset(s.p,1.21,6.52,yaw)
    let access=null
    for(const [u,v] of [[.28,-4.75],[.79,-3.96],[-.43,-3.41],[1.68,-3.25],
      [1.71,-1.34],[.24,-1.68],[-.58,-1.34],[-.32,1.39],[1.42,3.55],[0,5.16]]){
      const q=offset(p,u,v,yaw)
      if(!city.collision(...q,.41) && !city.net.surface(...q,.19,true)){
        access=q
        break
      }
    }
    // En aceras muy estrechas el poste puede estar pegado a una fachada.
    // Probar el borde de la acera antes de buscar un paso libre en la
    // calzada, donde va a quedar el autobús con las puertas abiertas.
    if(!access)for(const [u,v] of [[-.56,3.55],[-.56,-5.24],[-.56,-6.27],[-.63,-6.85],[-.72,5.16]]){
      const q=offset(p,u,v,yaw)
      if(!city.collision(...q,.35) && !city.net.surface(...q,-.15,true)){
        access=q
        break
      }
    }
    access??=offset(p,0,-1.04,yaw)
    const lineNames=s.departures.map(v=>'L'+v.line)
    const name=s.name||s.e.road.name||'Surbus'
    const search=('Surbus bus parada '+s.ref+' '+name+' '+lineNames.join(' ')+' '+
      s.departures.map(v=>v.next.name).join(' ')).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    const item={p,access,face,pitch:-.027,name,icon:'bus',platform:s,lineNames,search,
      carAccess:beforeStop(s)}
    list.push(item)
  }
  groups.set(city,list)
  return list
}

export function besideStop(sim){
  const pos=[sim.player.x,sim.player.z]
  let best=8.75,stop
  for(const item of boardingPlaces(sim.city)){
    const d=distance(pos,item.p)
    if(d<best){best=d;stop=item.platform}
  }
  return stop
}

export function departureOn(v){
  return v.lastStop?.departures?.find(d=>d.line===v.line && d.outbound===v.outbound)
}

const traces=new WeakMap()
export function lineTrace(departure){
  if(!departure)return null
  if(traces.has(departure))return traces.get(departure)
  const points=[],stops=[],expected=departure.next
  let pending=true
  // The head and tail of the service can lie beyond the extract. Stop at
  // the last reachable platform, even if the destination sign continues.
  for(let link=departure.link;link;link=link.next){
    const {reverse,e}=link
    if(!points.length)points.push(departure.start.p)
    for(const stop of link.calls){
      if(pending && stop!==expected)continue
      pending=false
      points.push(stop.p)
      stops.push(stop)
    }
    if(link.next)points.push(reverse?e.a:e.b)
  }
  const route={points,stops}
  traces.set(departure,route)
  return route
}

export function ridingLine(p){
  if(!p?.bus)return null
  const {line,outbound}=p.vehicle
  return p.stop.departures?.find(d=>d.line===line && d.outbound===outbound && d.next===p.next)
}

export function requestLater(sim,stop){
  const p=sim.passenger
  const service=ridingLine(p)
  if(!service || !lineTrace(service).stops.includes(stop))return false
  p.alight=p.alight===stop?null:stop
  p.called=p.vehicle.requested=p.alight===p.next
  sim.announce(p.alight?'Bajar en '+stop.name:'Aviso cancelado')
  if(p.called)sim.event('request')
  return true
}
