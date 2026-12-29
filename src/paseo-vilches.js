import { andenVilches } from './anden-vilches.js'
import { paseoIldefonso } from './paseo-ildefonso.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { edificiosVilches } from './toros-calles.js'
import { vilches as p, vilchesLocal as q } from './vilches-plan.js'

const barrio='Plaza de Toros',hour=11.46

function avenida(city,zona,banco){
  const paso=v=>[p(-1.102,v),p(-5.123,v),p(-10.383,v)]
  const sur=paso(61.28),regreso=paso(14.792),norte=paso(-16.843)
  const quintana=[p(-11.526,56.87),p(-11.998,52.816),p(-12.464,48.76)]
  const inicio=zona.vista('GranadaVilches','El paseo de Vilches desde la calle Granada',p(.16,104.52),p(0,30),-.112,
    [p(-5.116,87.156),p(-1.147,87.156),p(.18,91)],{aliases:'bulevar de Vilches'})
  const portales=[p(-5.12,35.777),p(-10.538,35.777)]
  const torre=zona.vista('TorreQuintana','La esquina de Quintana',p(.223,61.28),p(-16,43.72),-.408,[sur[1],sur[0]])
  const balcon=zona.vista('BalconesVilches','Los balcones de Vilches',p(-10.783,31.455),p(-18.63,24.42),-.37,portales)
  const asiento=zona.vista('BancoVilches','Banco del paseo central',banco.access,banco.face,.08,
    [regreso[1],regreso[0]],{seat:banco.seat})
  const arcos=zona.vista('ArcosVilches','Los arcos sobre la huevería',p(.112,-16.843),p(-12.81,-21.655),-.34,
    [norte[1],norte[0]],{aliases:'frutería de Vilches 19'})
  const fin=zona.vista('HaciaToros','La plaza de toros desde Vilches',p(-10.781,-72.6),p(-1.08,-107),-.148,
    [p(-5.128,-72.38),p(-10.336,-72.38)])
  if(!inicio || !torre || !balcon || !asiento || !arcos || !fin)return
  const levante=[arcos.access,p(5.117,-16.843),p(10.318,-16.843)]
  const casas=zona.vista('CasasVilches','Rejas y macetas en las casas bajas',levante[2],p(12.78,-23.86),-.291,
    [p(5.11,-25),p(9.87,-25)])
  if(!casas)return
  const r=walkingPath(inicio.access)
  r.leg('Paseo de Vilches',p(.19,92),p(.211,77),p(.223,67),torre.access,...sur,p(-11.354,60.87))
  r.leg('Calle Quintana',...quintana,p(-11.645,42.226))
  r.leg('Los balcones de Vilches',balcon.access,p(-11.664,14.792),...regreso.slice().reverse(),asiento.access)
  r.leg('Paseo central',p(0,10),p(0,1),p(0,-12),arcos.access,...norte)
  r.leg('Avenida de Vilches',p(-9.669,-23.153),p(-10.7,-32),p(-10.64,-59),fin.access)
  const cruces=[sur,quintana,regreso,norte,levante],enlaces=[['Casas bajas',...levante]]
  // Compartir con el paseo de Restoy la llegada al 33 y el paso
  // que conduce a la Puerta Grande por detrás del pedestal.
  const cafe=city.vistasBarrio.get(barrio).get('CafeJijona')
  if(cafe?.streetWalk){
    const tramo=cafe.streetWalk.points,boca=tramo.at(-2)
    enlaces.push(['Heladería Jijona',fin.access,boca,cafe.access],['Puerta Grande',boca,...tramo.slice(1,-2).reverse()])
    cruces.push([boca,p(-5.132,-80.041),tramo.at(-3)])
  }
  return {r,inicio,fin,cruces,enlaces}
}

// El plano aproximado conserva una sola calzada entre los dos frentes.
// Las tres casas y el banco se visitan por las aceras de ese tramo.
function manzana(zona,banco){
  const sur=[q(29.48,0),q(29.48,5.61)],norte=[q(28.3,0),q(28.3,-5.411)]
  const inicio=zona.vista('GranadaVilches','La avenida de Vilches desde Granada',q(17,5.68),q(46,6.56),-.14,sur)
  const asiento=zona.vista('BancoVilches','Banco de Vilches',banco.access,banco.face,.094,sur,{seat:banco.seat})
  const paso=[q(45.33,5.64),q(45.33,0),q(45.33,-5.411)]
  const arcos=zona.vista('ArcosVilches','La huevería y la frutería',q(19,-5.61),q(25,-7.29),-.3,norte)
  const fin=zona.vista('HaciaToros','Vilches hacia la plaza de toros',q(14.89,-6.425),q(-23,-24),-.113,norte)
  if(!inicio || !asiento || !arcos || !fin)return
  const r=walkingPath(inicio.access)
  r.leg('Avenida de Vilches',sur[1],asiento.access,...paso)
  r.leg('La huevería',q(35,-5.5),norte[1],arcos.access,fin.access)
  return {r,inicio,fin,cruces:[paso]}
}

export function* paseoVilches(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  yield* edificiosVilches(city)
  const banco=yield* andenVilches(world)
  const zona=paseoBarrio(city,barrio,hour)
  const plan=city.survey?avenida(city,zona,banco):manzana(zona,banco)
  if(!plan)return
  const {r,inicio,fin,cruces,enlaces}=plan
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoVilches',
    from:'Calle Granada',to:'Vilches y la plaza de toros',aliases:'Quintana frutería huevería avenida de Vilches',
    hint:'Busca el banco de Vilches y las ventanas en arco sobre la huevería. Al fondo se ve la plaza de toros.'}
  const ramales=enlaces||[]
  const acceso=paseoIldefonso(city,zona,cruces,ramales)
  yield* zona.enlazar(acceso?[ruta,acceso]:ruta,cruces,ramales)
}
