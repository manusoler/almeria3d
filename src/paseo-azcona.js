import { patiosAzcona } from './patios-azcona.js'
import { portalesArcipreste } from './arcipreste.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const padre='Calle Padre Méndez',este='Calle Policía José Rueda Alcaraz'
const arcipreste='Calle Arcipreste de Hita',santiago='Calle Santiago'
const cruce=[[1291.885,-49.684],[1292.45,-46.123],[1293.021,-42.76]]

export function* paseoAzcona(world){
  const {city}=world
  if(!city.survey)return
  const barrio='Nueva Andalucía',vistas=city.vistasBarrio.get(barrio)
  const fin=vistas?.get('Zeus'),churros=vistas?.get('ChurrosRoypa'),portal=city.entrances.get(46)
  const sur=city.transit.find(s=>s.ref===72),norte=city.transit.find(s=>s.ref===55)
  if(!fin || !churros || !portal || !sur?.post || !norte?.post)return
  const locales=portalesArcipreste(city)
  yield* patiosAzcona(world)

  const zona=paseoBarrio(city,barrio,10.527)
  const inicio=zona.vista('BusAzcona','IES Azcona · Parada 72',
    [1370.789,39.125],[sur.post.x,sur.post.z],-.11,[sur.p,[1370.962,41.413]],
    {aliases:['Surbus 72','Parada Padre Méndez']})
  const arco=zona.vista('ArcoAzcona','El arco del Azcona en Padre Méndez',portal.access,portal.face,
    portal.pitch,[portal.carAccess,[1389.776,40.061]],{aliases:['IES Azcona','Acceso del alumnado']})
  // El lateral conserva el nombre Poeta Fernando Herrera en el plano.
  // El coche se queda en el paso de Arcipreste, sin entrar en el lateral del instituto.
  const paso=[[1412.96,-118.66],[1412.96,-113.13],[1413,-107.68]]
  const lateral=[[1427.83,-40],[1427.3,-52],[1427.06,-59],[1426.2,-79],[1426.04,-102],[1425.84,-105.98]]
  const curva=[1422.98,-107.34]
  const puerta=zona.vista('PatioAzcona','IES Azcona · Puerta del Patio Andaluz',
    [1428.29,-28],[1425.258,-27.671],-.101,[paso[1],paso[2],curva,...lateral.slice().reverse()],
    {aliases:['Policía José Rueda Alcaraz 1','Poeta Fernando Herrera','Entrada principal del Azcona']})
  const anexo=zona.vista('Bachillerato','El anexo del Azcona en Arcipreste de Hita',
    [1402.776,-107.039],[1402.67,-90.79],-.145,[[1402.776,-113.477]],
    {aliases:['Bachillerato','Patio del anexo del IES Azcona']})
  const anden=zona.vista('BusHita','Arcipreste de Hita · Parada 55',
    [1394.888,-107.36],[norte.post.x,norte.post.z],-.093,[[1402.776,-113.477],[1402.776,-107.039]],
    {aliases:['Surbus 55']})
  if(!inicio || !arco || !puerta || !anexo || !anden)return
  const acera=[[1393.4,-108.938],[1391.5,-108.892],[1388.717,-107.607],[1378.156,-106.609],
    [1364.152,-106.025],[1353.147,-106.783]]
  const desdePaso=[paso[1],paso[2],anexo.access,anden.access,...acera]
  const pisos=zona.vista('SalvadorRueda','Los tres bloques de Salvador Rueda',
    [1346.267,-106.583],[1333.59,-96.18],-.243,desdePaso,
    {aliases:['Arcipreste de Hita','Bloques de Salvador Rueda']})
  const esquina=zona.vista('SantiagoHita','La esquina de Santiago con Arcipreste de Hita',
    [1285.44,-98.31],[1291.108,-92.31],-.19,[[1276.121,-98.31]],
    {aliases:['La esquina del banco']})
  if(!pisos || !esquina)return
  const botica=[1328.378,-105.39]
  for(const [numero,t] of locales){
    let v=esquina
    if(numero===16)v=zona.vista('FarmaciaHita','La cruz de la farmacia de Arcipreste',botica,t.face,-.111,
      [...desdePaso,pisos.access])
    if(numero===20)v=zona.vista('AutoHita','La autoescuela del número 20',acera.at(-1),t.face,-.132,
      desdePaso.slice(0,-1))
    if(!v)continue
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
    t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  }
  yield
  const r=walkingPath(inicio.access)
  r.leg(padre,[1375.516,39.871],arco.access,[1400.444,39.7],[1425.95,39.17],[1431.63,38.69])
  r.leg(este,[1433.01,32],[1432.96,19.37],[1431.45,7],[1431,-4],[1429.67,-19.58],puerta.access,
    ...lateral)
  r.leg(arcipreste,curva,paso[2],anexo.access,anden.access,...acera,pisos.access,botica,[1323.151,-104.969],[1302.41,-105.546],[1285.8,-106.5])
  r.leg(santiago,esquina.access,[1286.821,-84.266],[1289.5,-68.281],cruce[0])
  r.leg('Acceso a Salvador Rueda',...cruce)
  const roy=[1304.764,25.12]
  r.leg(santiago,[1293.132,-39.8],[1295.81,-25.15],[1299.6,-5.1],[1301.14,8.48],roy,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,
    activity:'PaseoAzcona',from:'IES Azcona · Parada 72',to:'Santiago · Esquina del Roypa',
    aliases:'Santiago Salvador Rueda Nueva Andalucía Padre Méndez Arcipreste de Hita Azcona Poeta Fernando Herrera Policía José Rueda Alcaraz',
    hint:'Rodea el instituto desde la parada 72. Deja atrás la tapia roja y el anexo, pasa junto a la farmacia y baja por Santiago.'}
  yield* zona.enlazar(ruta,[cruce,paso],[
    [padre,[1370.962,41.413],inicio.access],
    [arcipreste,[1396.193,-109.377],anden.access],
    [santiago,roy,[1303.789,26.832],churros.access]
  ])
}
