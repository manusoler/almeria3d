import { bounds, distance, Grid, nearest } from './math.js'
import { accessWalk } from './acceso-pie.js'
import { footAccess } from './enlaces-pie.js'
import { makeRoute } from './network.js'
import { joinWalk, streetRoute } from './paseos.js'

// No calcular cientos de trayectos al abrir el mapa. Basta con registrar
// dónde arrancan. Los locales se añaden al consultar cada escaparate.
export function registerDeparture(city,place){
  if(!place.access)return
  const grid=city.departures??=new Grid(16)
  grid.insert(place,bounds(place.streetWalk?.points||[place.access]),4.2)
}

export function prepareDepartures(city){
  for(const views of city.vistasBarrio?.values()||[])
    for(const view of views.values())registerDeparture(city,{...view,district:true})
  for(const [sitios,corner] of [[city.restStops,'Banco'],[city.swingStops,'Columpio']])
    for(const [name,view] of sitios||[])registerDeparture(city,{...view,name,corner,district:true})
}

// Desde un patio, retomar el pasaje por donde se entró. La proyección
// directa sobre la calle más cercana puede cruzar una casa o un muro.
export function fromVisit(city,start,end,street){
  if(!end || distance(start,end)<4.2)return
  const exits=[]
  for(const place of city.departures?.cell(...start)||[]){
    let d=distance(start,place.access)
    const points=place.streetWalk?.points
    if(points)for(let i=1;i<points.length;i++)d=Math.min(d,nearest(...start,points[i-1],points[i]).d)
    if(d<4.2)exits.push({place,d})
  }
  for(const {place} of exits.sort((a,b)=>a.d-b.d)){
    const walk=footAccess(city,place)||accessWalk(city,place)
    if(!walk || walk===street)continue
    const leg=joinWalk(city,start,walk,true)
    if(!leg || leg.total<.2)continue
    const gate=leg.points.at(-1)
    const tail=street?streetRoute(city,gate,street):city.net.route(gate,end,false)
    if(!tail || distance(gate,tail.points[0])>.1)continue
    const route=makeRoute([...leg.points,...tail.points.slice(1)],false,[...leg.edges,...tail.edges])
    route.departure=leg.total
    return route
  }
}
