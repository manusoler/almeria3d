import { views } from './arrivals.js'
import { offset } from './math.js'
import { districtView } from './parcelas.js'
import { connectStreet } from './paseos.js'
import { districtEntry } from './rincones.js'

const market='El Quemadero',ring='Plaza de Toros'

export function connectRestoy(city){
  const plan=city.quemadero,home=city.districtViews?.get(market)
  if(!plan || !home)return
  const {x,z,r,a}=city.land.arena
  const gate=d=>offset([x,z],0,d,a+Math.PI/2)
  // La vista de llegada coincide con lugar=11&vista=Ruedo en ambos planos.
  const entry=city.entrances.get(11)
  const [,access,face,pitch]=views.Ruedo
  const world=p=>entry?.transform?entry.transform(p):p
  const carAccess=entry?.carAccess||[95,-645]
  const sand={key:'Ruedo',description:'Ruedo',access:world(access),face:world(face),pitch,carAccess}
  districtView(city,ring,'Puerta de Sol',gate(26.28),[x,z],-.039,{carAccess,angles:[sand]})
  const sun=city.districtViews.get(ring)
  if(!sun?.angles.includes(sand))return
  const {points,edges,leg}=plan.path
  const entrance=points.slice(points.indexOf(plan.crossings.at(-1)))
  const door=gate(r+4.8)
  leg('Puerta de Sol',door,sun.access,gate(22))
  leg('Ruedo',[x,z],sand.access)
  const walk=plan.walk={points,edges,onCrossing:plan.onCrossing,from:'Abastos',to:'Ruedo',
    icon:'market',activity:'Restoy',aliases:'calle Restoy Puerta de Sol'}
  plan.links=[
    {access:home.access,goal:districtEntry(ring,'Ruedo'),label:'GPS al ruedo'},
    {access:sand.access,goal:districtEntry(market),label:'GPS al mercado'}
  ]
  home.parkWalk=sand.parkWalk=walk
  connectStreet(city,home,...(city.survey?[]:points.slice(1,3).reverse()))
  const stall=home.angles.find(a=>a.scale)
  if(stall){
    connectStreet(city,stall,...(home.streetWalk?.points.slice(1)||[home.access]))
    // Al terminar un pedido se sale directamente por la plaza sin buscar
    // una calle en el lado opuesto de la manzana.
    walk.leadIn={points:[stall.access,...points],edges:[{road:{name:home.description}},...edges]}
  }
  connectStreet(city,sun,...entrance,door)
  connectStreet(city,sand,...entrance,door,sun.access,gate(22),[x,z])
}
