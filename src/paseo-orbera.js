import { orbera } from './ejes-centro.js'
import { offset } from './math.js'
import { mercado } from './mercado-central.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { pescaderias } from './pescaderias.js'
import { districtRooms } from './rooms.js'

const avenida='Avenida Federico García Lorca',calle='Calle Rambla Obispo Orberá',plaza='Mercado Central'
const p=(x,z)=>offset(mercado,x,z,mercado[2])

// La 419 de la Rambla tiene servicio. Las dos paradas en Orberá
// quedan como referencias del paseo y mantienen sus líneas del plano.
export function* paseoOrbera(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',10.61),centro=city.vistasBarrio.get('Centro')
  const parada=city.transit.find(s=>s.ref===419),colegio=centro.get('PuertaCompania')
  const nave=centro.get('NaveMercado')
  if(!parada?.post || !colegio || !nave)return

  const inicio=zona.vista('BusConcordia','Rambla, 47 · Parada 419',
    orbera(410.54,60.931),[parada.post.x,parada.post.z],-.116,[parada.p,orbera(411.127,60.759)],
    {aliases:['Surbus 419','Federico García Lorca 47','Parada Edificio Concordia']})
  if(!inicio)return
  const valero=[orbera(406.452,49.228),orbera(406.458,45.069),orbera(406.191,41.537)]
  const sanz=[orbera(343.55,9.159),orbera(338.842,9.16),orbera(334.05,9.161)]
  const navarro=[orbera(301.151,10.895),orbera(297.415,8.038),orbera(294.323,5.252)]
  const maria=[navarro[2],orbera(294.323,-.148),orbera(294.323,-7.821)]
  const leonardo=[orbera(249.644,-7.32),orbera(245.21,-7.318),orbera(241.076,-7.315)]
  const apolo=[orbera(191.93,-7.315),orbera(191.93,-.138),orbera(191.93,6.392)]
  const alix=[orbera(179.563,6.392),orbera(175.4,6.392),orbera(171.51,6.392)]
  // Al bajar del coche cruzar por las marcas del colegio. Si se aparca
  // a la altura de San Leonardo, una de las salidas da al carril contrario.
  const coche=[maria[1],maria[2],orbera(284,-7.423),orbera(264,-7.406),orbera(254.5,-7.315)]
  const esquina=zona.vista('EsquinaLeonardo','San Leonardo · Los naranjos del colegio',
    leonardo[0],orbera(248.539,-22.82),-.144,coche,{aliases:['San Leonardo y Orberá','Tapia de la Compañía de María']})
  const arboles=[orbera(228.533,-7.315),orbera(211,-7.315),orbera(197.133,-7.315)]
  const hasta=[...coche,...leonardo,...arboles,...apolo,...alix,p(42.19,-12.64)]
  const puerta=zona.vista('Alix','Mercado Central · Rampa de García Alix',
    p(41,0),p(36.131,0),-.251,hasta,{aliases:['Mercado de abastos de Almería','Entrada de levante']})
  if(!puerta || !esquina)return
  yield

  const pasillo=[puerta.access,p(31.512,0),p(22.688,0),p(6.68,0),p(0,0),p(0,10.816),p(0,19.491),p(0,22.72)]
  const fin=zona.vista('Pescaderias','Pescaderías · Entrada por Juan Leal',
    p(-3.682,22.24),p(-3.682,19.738),-.124,[...hasta,...pasillo],
    {roomId:districtRooms.pescaderias,aliases:['Semisótano del Mercado Central','Puestos de pescado de la plaza']})
  if(!fin)return
  pescaderias(city,fin,mercado[2])
  const r=walkingPath(inicio.access)
  r.leg(avenida,orbera(408.466,60.507),orbera(407.607,55.615),valero[0])
  r.leg('Calle Valero Rivera',...valero)
  r.leg(avenida,orbera(405.858,35.168),orbera(404.986,26.848),orbera(403.755,17.625),orbera(402.985,13.412))
  r.leg(calle,orbera(401.374,11.413),orbera(397.61,11.192),orbera(393.517,11.978),orbera(388.93,11.604),
    orbera(383.265,11.532),orbera(375,9.779),orbera(361.625,9.693),orbera(352.93,9.13),sanz[0])
  r.leg('Calle Javier Sanz',...sanz)
  r.leg(calle,orbera(319.868,9.056),orbera(310.35,8.853),navarro[0])
  r.leg('Calle Navarro Rodrigo',...navarro)
  r.leg(calle,maria[0],...coche,leonardo[0])
  r.leg('Calle San Leonardo',...leonardo)
  r.leg(calle,...arboles,...apolo,alix[0])
  r.leg('Calle García Alix',...alix,hasta.at(-1),puerta.access)
  r.leg(plaza,...pasillo.slice(1,-1))
  r.leg('Calle Circunvalación Ulpiano Díaz',pasillo.at(-1),fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,
    activity:'PaseoOrbera',from:'La Rambla · Parada 419',to:'Las pescaderías del Mercado Central',
    aliases:'Concordia San Leonardo Compañía de María García Alix Mercado Central Orberá Juan Leal',
    hint:'Pasa junto al colegio, cruza frente al Teatro Apolo y entra por García Alix. Sal por Juan Leal y busca la flecha azul.'}
  // Entre la puerta del autobús y el arranque hay un poste y dos bancos.
  const anden=[orbera(411.34,58.22),orbera(411.81,58.78),orbera(411.825,59.842),inicio.access]
  yield* zona.enlazar(ruta,[valero,sanz,navarro,maria,leonardo,apolo,alix],[
    [avenida,...anden],[calle,maria[2],orbera(301.848,-7.821),colegio.access],[plaza,pasillo[4],nave.access]
  ])
}
