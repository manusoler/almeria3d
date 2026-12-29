import { estacionLangle } from './barcelona-plan.js'
import { churreriaAbril } from './churreria-abril.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { mesasAbril } from './mesas-abril.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const plaza='Plaza 3 de Abril',hour=11.783

function local(city){
  const finca=fincasCentro(city)
  if(!city.survey){
    const b=finca(709.724,240.048)
    if(b)return alta(city,b,1,2.707,13.395,'cafe','La Churrería','2',churreriaAbril,plaza)
    return
  }
  const b=finca(681.88,277.275),f=b?.facades?.get(1)?.[0]
  if(f?.title==='La Churrería'){
    f.modelo=churreriaAbril
    return f
  }
}

function desdeEstacion(city,zona,m,p){
  const puerta=p(0,2.811),centro=p(-10.237,17.623),vuelta=p(-9.03,2.82)
  const museo=p(6.518,3.196)
  const estacion=[665.392,369.612],avenida=[660.79,369.738]
  const {x,z}=city.net.nearest(658.55,374,{drive:true,radius:3})
  const inicio=zona.vista('DarsenasAbril','La salida de las antiguas dársenas',estacion,
    [677.44,363.77],-.112,[[x,z],avenida],{aliases:['Antigua estación de autobuses']})
  const r=walkingPath(estacion)
  r.leg('Avenida de la Estación',p(10.29,68.705),p(3.387,68.643),p(-1.07,69.251),p(-7.037,69.007))
  r.leg('Antiguas dársenas',p(-11.256,66.942),p(-10.809,56.031),p(-9.886,34.231),centro)
  r.leg(plaza,vuelta,p(-4.363,2.783),puerta)
  const [,ronda]=m.cruces
  // Desde el 42, seguir la curva de Ronda junto a las viviendas.
  // El paso de la esquina ya forma parte del paseo de Marañón.
  const camino=[ronda[0],p(19.522,-34.513),p(23.381,-33.434),p(26.758,-29.383),p(26.304,-22.952),
    p(25.452,-17.546),p(22.659,-13.357),p(17.419,-7.617),p(10.214,-.305),p(8.848,1.29),museo]
  const desde=[ronda[1],...camino]
  zona.vista('RondaAbril','La entrada de la plaza desde Ronda',museo,p(-7.18,7.414),-.114,desde.slice(0,-1))
  zona.vista('PlazaAbril','Plaza 3 de Abril',centro,p(3.57,7.832),-.133,
    [...desde,puerta,p(-4.363,2.783),vuelta],{aliases:['Plaza del Tres de Abril']})
  const [pinzon]=m.cruces
  const ramal=[pinzon[2],p(-76,-38.44),p(-82.047,-33.046),p(-82.477,-23.117),
    p(-82.171,-12.554),p(-82.752,1.426),p(-79.12,3),p(-68.86,3),p(-58.721,2.897)]
  zona.vista('PinzonAbril','El paseo de árboles de la plaza 3 de Abril',ramal.at(-1),p(-37.997,4.87),
    -.061,[pinzon[1],...ramal.slice(0,-1)])
  // Compartir el encuentro con la marquesina de la plaza de Barcelona.
  const origen=estacionLangle(true)
  const e=u=>offset(origen,u,.258,origen[2])
  const marquesina=city.entrances.get(27).views.Mercadona.access
  const finEstacion=[estacion,offset(origen,-9.784,1.116,origen[2]),offset(origen,-7.68,.914,origen[2]),
    e(-5.41),e(0),e(5.42),marquesina]
  m.ramales.push(['Hermanos Pinzón',...ramal,vuelta],['Antigua estación de autobuses',...finEstacion])
  return {r,puerta,desde,inicio,origen:'Avenida de la Estación',
    hint:'Pasa por detrás de la antigua estación de autobuses. Al llegar a las terrazas gira a la derecha.'}
}

function desdeArtes(zona,m,p){
  const [,,esquina]=m.cruces[1]
  const paso=[[708.63,209.451],[708.63,215],[708.63,220.311]]
  m.cruces.push(paso)
  const inicio=zona.vista('ArtesAbril','Artés de Arcos hacia la plaza 3 de Abril',esquina,paso[0],-.124,
    [m.cruces[1][1]])
  const puerta=p(0,2.291),centro=p(-3.886,7.18)
  const r=walkingPath(esquina)
  r.leg('Calle Artés de Arcos',[674,209.556],[700.73,209.67],...paso)
  const desde=[...paso.slice(1),[709.694,222.881]]
  zona.vista('PlazaAbril','Plaza 3 de Abril',centro,p(2.617,5.87),-.113,desde,
    {aliases:['Plaza del Tres de Abril']})
  desde.push(centro,p(-3.886,2.291))
  r.leg(plaza,...desde.slice(2),puerta)
  return {r,puerta,desde,inicio,origen:'Calle Artés de Arcos',
    hint:'Sigue por la acera de Artés de Arcos y cruza al llegar a la terraza de La Churrería.'}
}

export function* paseoAbril(world,m){
  const {city}=world,t=local(city)
  if(!t)return
  t.nombres=['La Churrería de la plaza 3 de Abril','Churrería 3 de Abril','Plaza 3 de Abril 2']
  const {p,seat}=yield* mesasAbril(world,t)
  const zona=paseoBarrio(city,'Altamira',hour)
  const {r,puerta,desde,inicio,origen,hint}=city.survey?desdeEstacion(city,zona,m,p):desdeArtes(zona,m,p)
  const fin=zona.vista('PuertaChurreria','La Churrería de la plaza 3 de Abril',puerta,t.face,-.244,desde)
  if(!fin || !inicio)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=fin
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  const escalera=city.survey?[p(1.294,3.907),p(1.294,6.712)]:[p(.128,3.077)]
  zona.vista('ChurrosAbril','Churros en la plaza 3 de Abril',seat.cafe.stand,[seat.x,seat.z],-.184,
    [...desde,puerta,...escalera],{seat,activityInfo:{group:'cafe',icon:'cafe',venue:'La Churrería · Altamira',
      aliases:'churros plaza tres de abril desayuno terraza',
      hint:'Siéntate junto a los parasoles y prueba los churros.'}})
  m.calles.push(...zona.calles)
  return inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoAbril',
    from:origen,to:'La Churrería',hint,aliases:'Plaza 3 de Abril Altamira cafetería churros terraza'}
}
