import { cuartelJulio } from './cuartel-julio.js'
import { fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

function llegada(t,vista){
  if(!vista)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=vista
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoJulio(world){
  const {city}=world
  if(!city.survey)return
  const t=cuartelJulio(world,fincasCentro(city))
  if(!t)return
  const hour=15.16
  const barrio='Centro',zona=paseoBarrio(city,barrio,hour)
  const puesto=city.frontage.find(t=>t.title==='Kiosco 18 de Julio')
  const inicio=city.vistasBarrio.get(barrio)?.get('SantaRita')
  const acceso=[471.421,-285.236],calle=[469.322,-290.395]
  const puerta=zona.vista('PoliciaJulio','Policía Nacional del 18 de Julio · Alcalde Muñoz',acceso,t.face,-.328,
    [calle],{aliases:t.nombres})
  llegada(t,puerta)
  if(!inicio || !puesto || !puerta)return
  yield
  const leonardo=[[415.09,-275.846],[418.91,-275.66],[421.423,-275.441]]
  const r=walkingPath(inicio.access)
  r.leg('Plaza de Santa Rita',[330.569,-253.98],[336.491,-253.98],[339.129,-259.195])
  r.leg('Calle Alcalde Muñoz',[349.515,-261.824],[411.276,-276.339])
  r.leg('Calle San Leonardo',...leonardo)
  r.leg('Calle Alcalde Muñoz',[424.758,-279.621],[432.862,-281.687],[446.773,-284.894],
    [451.511,-285.721],[462.828,-285.251],acceso,[474.253,-284.017],[493.521,-281.792],
    [507.775,-280.351],[524.429,-278.605])
  r.leg('Avenida Federico García Lorca',[512.22,-235.72],[507.66,-221.043])
  const p=(u,v)=>offset(puesto.wall,u,v,Math.atan2(puesto.dz,puesto.dx))
  const salida=p(1.994,6.059)
  r.leg('Plaza de la Concordia',[491.9,-216.242],[482.639,-213.21],[475.243,-201.91],[474.613,-198.079],
    [474.456,-191.537],[469.626,-183.751],[468.442,-179.774],[467.55,-176.21],salida)
  const desde=[[469.407,-167.739]]
  const fin=zona.vista('QuioscoJulio','Kiosco 18 de Julio · Plaza de la Concordia',salida,p(1.994,1.116),-.094,
    desde,{aliases:['Quiosco 18 de Julio','K18J','Santos Zárate']})
  llegada(puesto,fin)
  if(!fin)return
  const seat=puesto.mesa
  if(seat)zona.vista('CafeJulio','La terraza del 18 de Julio',seat.cafe.stand,puesto.face,.064,
    [...desde,salida,p(1.994,3.216)],{seat,activityInfo:{group:'cafe',icon:'cafe',title:'Un café en el 18 de Julio',
      venue:'Plaza de la Concordia',hint:'Entra bajo la cubierta y siéntate a la derecha de la barra.',
      aliases:'Quiosco 18 de Julio Kiosco Santos Zárate café Altamira'}})
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoJulio',hour,
    from:'Plaza de Santa Rita',to:'Kiosco 18 de Julio',
    hint:'Pasa por la comisaría de Alcalde Muñoz y baja junto a la Rambla hasta la plaza de la Concordia.',
    aliases:'Policía Nacional del 18 de Julio Alcalde Muñoz plaza de la Concordia Santos Zárate Altamira'}
  yield* zona.enlazar(paseo,[leonardo])
}
