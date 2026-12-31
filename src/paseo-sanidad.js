import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { entornoFreinet } from './freinet.js'

const origen=[801.6,137.46,-1.12856839736],calle='Carretera de Ronda'
const p=(u,v)=>offset(origen,u,v,origen[2])

// La parada «Sanidad» queda en el lado de la Delegación. El autobús de
// «Ronda - Sanidad» para en los pares, más arriba del colegio.
export function* paseoSanidad(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Altamira',10.384)
  const museo=city.vistasBarrio.get('Altamira')?.get('RondaMuseo')
  const sur=city.transit.find(s=>s.ref===31),norte=city.transit.find(s=>s.ref===9)
  if(!museo || !sur?.post || !norte?.post)return
  yield* entornoFreinet(world,origen)

  const paso=[p(10.43,-8.121),p(10.43,.022),p(10.43,8.678)]
  const puerta=[paso[1],paso[0],p(12.111,-8.332),p(14.201,-7.815)]
  const inicio=zona.vista('BusSanidad','Sanidad · Parada 31',p(33.073,-7.778),
    [sur.post.x,sur.post.z],-.082,[...puerta,p(24.478,-7.414)],{aliases:['Surbus 31']})
  const salud=zona.vista('DelegacionSalud','El portal de Sanidad',p(24.478,-7.414),p(24.478,-9.097),
    -.272,puerta,{nombres:['Delegación Provincial de Salud','Instituto Provincial de Higiene'],
      aliases:['Junta de Andalucía','Sanidad y Consumo','Carretera de Ronda 101']})
  const frente=zona.vista('FachadaSanidad','Sanidad desde el colegio',p(22.289,10.629),p(27.044,-9.105),
    -.137,[paso[1],paso[2],p(12.655,9.832),p(16.978,12.436)],{aliases:['Torre de Sanidad']})
  const colegio=zona.vista('Freinet','La cancela del CEIP Freinet',p(16.978,12.436),p(16.978,18.403),
    -.176,[paso[1],paso[2],p(12.655,9.832)],{nombres:['Colegio Freinet','CEIP Freinet'],
      aliases:['La Aneja','Carretera de Ronda 100']})
  const escuela=zona.vista('Ronda110','La escuela de peluquería de Ronda',p(62.095,8.166),p(62.27,9.38),
    -.116,[p(62.095,-.16)],{aliases:['Carretera de Ronda 110','Pivot Point','Altos Puntos']})
  const fin=zona.vista('RondaSanidad','Ronda - Sanidad · Parada 9',p(90.841,7.49),
    [norte.post.x,norte.post.z],-.092,[p(90.841,-.277)],{aliases:['Surbus 9']})
  if(!inicio || !salud || !colegio || !frente || !escuela || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,salud.access,p(14.201,-7.815),p(12.111,-8.332),...paso)
  r.leg('Entrada del colegio Freinet',p(12.655,9.832),colegio.access,frente.access,p(24.486,8.623))
  r.leg(calle,p(31,8.112),p(38,8.059),p(43.813,8.24),p(46.019,8.684),p(50.459,8.459),escuela.access,
    p(70.321,8.151),p(79.851,8.12),p(88.453,7.867),fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,
    activity:'PaseoSanidad',from:'Sanidad · Parada 31',to:'Ronda - Sanidad · Parada 9',
    aliases:'Altamira Delegación de Salud Instituto de Higiene Colegio Freinet La Aneja Carretera de Ronda',
    hint:'Pasa por la puerta de Sanidad y cruza en el paso de cebra. Busca los globos de la cancela y sigue por los pares hasta la marquesina.'}
  // Al sur del colegio se conserva el paso que da al jardín del Museo.
  yield* zona.enlazar(ruta,[paso],[
    [calle,p(35.21,-7.48),p(35.02,-7.136),p(33.649,-7.136),inicio.access],
    [calle,paso[2],p(8.044,9.044),p(6.201,8.52),p(-.47,8.155),p(-7.836,8.864),p(-12.653,8.938),
      p(-20.458,9.033),p(-28.263,9.033),museo.access]
  ])
}
