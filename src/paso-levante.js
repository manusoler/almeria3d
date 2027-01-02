import { footAccess, linkedWalk, linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet } from './paseos.js'
import { puntoVelas as p } from './plaza-velas.js'
import { plazaLocal, saltoLocal as q } from './velas-locales.js'

// Pasos medidos de la plaza y las pasarelas. La red de a pie conserva los
// cruces cartografiados. No crea una calle para coches sobre la Rambla.
function avenida(city,plaza,tomate,mar,muelle){
  const rosa=mar.get('MiradorVelas').access,cascada=mar.get('CascadaVelas').access
  const pueblos=mar.get('Pueblos'),placa=mar.get('MonolitoPueblos').access
  const indalo=mar.get('IndaloPueblos').access
  const caridad=city.vistasBarrio.get('Oliveros').get('CaridadUniversal').access
  const superior=p(-13.39,68.488),puente=p(-21.82,102.331),escalera=p(-11.225,102.331)
  const bajo=p(-4.857,143.98),paso=p(-21.71,78.84)
  connectStreet(city,tomate,p(0,-39.831),p(0,-23.78))
  connectStreet(city,pueblos,puente,escalera)
  return {
    calles:[tomate,pueblos],
    cruces:[[paso,p(-21.82,93.99)],[p(-34.2,145.41),p(-46.511,145.231)],
      [p(-70.42,145.4),p(-72.3,161.43)],[p(-61.124,182.641),p(-50.239,184.611)]],
    enlaces:[
      ['Plaza de las Velas',tomate.access,caridad,p(-6.912,-13.328),p(-6.912,31.097),plaza.access],
      ['Rosa de los vientos',p(.386,41.291),rosa],
      ['Pasarela de las Velas',superior,cascada],
      ['Avenida Reina Regente',paso,p(-21.76,85.72),p(-21.82,93.99),puente],
      ['Fuente de los 103 pueblos',pueblos.access,placa,p(11.225,102.331),p(11.225,126),
        p(9.221,142.68),p(7,144.513),bajo,indalo],
      ['Sol de Villalán',escalera,p(-11.225,126),p(-15.631,127.51),p(-15.631,139.43),
        p(-14.253,143.983),bajo],
      ['Vía Parque',puente,p(-21.83,140.331),p(-31.879,145.319),p(-40.51,145.48),
        p(-66.33,145.043),p(-70.42,145.4),p(-71.41,151.02),p(-72.3,161.43)],
      ['Acceso al puerto',p(-72.3,161.43),p(-69.2,180.84),p(-65.63,182.09),p(-55.57,183.39),
        p(-44.97,184.76),muelle.streetWalk.points[0]]
    ]
  }
}

function aproximado(city,plaza,tomate,mar,muelle){
  const rosa=mar.get('MiradorVelas').access,cascada=mar.get('CascadaVelas').access
  const pueblos=mar.get('Pueblos').access,placa=mar.get('MonolitoPueblos').access
  const indalo=mar.get('IndaloPueblos').access
  // El andén peatonal atraviesa tres avenidas en este plano. Las dos
  // últimas coordenadas giran a poniente después de cruzar la del Parque.
  const anden=[[74,677],[72.09,683.79],[68.94,694.97],[53.84,748.55],[52.28,754.09],[32.058,757.685],[2.646,745.344]]
  connectStreet(city,tomate,p(-8.743,-20.163))
  return {
    calles:[tomate],
    cruces:[[anden[0],anden[2]],[anden[2],anden[4]],[anden[4],anden[5]],[anden[5],anden[6]],
      [muelle.streetWalk.points[0],muelle.streetWalk.points.at(-2)]],
    enlaces:[
      ['Plaza de las Velas',tomate.access,plazaLocal(-6.421,-14.116),plazaLocal(-6.421,12.631),plaza.access],
      ['Rosa de los vientos',plaza.access,q(0,-7.711),q(0,-2.841),rosa],
      ['Pasarela de las Velas',q(0,-2.841),q(7.968,-2.761),q(8.119,16.368),placa,cascada,pueblos],
      ['Fuente de los 103 pueblos',pueblos,q(-7.359,16.368),q(-7.539,33.36),indalo],
      ['Avenida del Parque',indalo,q(-.168,35.99),...anden,muelle.streetWalk.points.at(-2)]
    ]
  }
}

// El paseo de las Velas baja al plano del agua por la pasarela del
// monolito. El de Levante parte del mirador y continúa por el muelle.
// Los dos reutilizan los tramos ya comprobados por la red de a pie.
function recorrido(city,desde,hasta,datos,parada){
  const tramos=parada?[desde,parada,hasta]:[desde,hasta]
  const points=[desde.access],edges=[]
  for(let i=1;i<tramos.length;i++){
    const ruta=linkedWalk(city,tramos[i-1].access,tramos[i].access,true)
    if(!ruta)return
    edges.push(...ruta.edges)
    points.push(...ruta.points.slice(1))
  }
  for(const punto of [desde,hasta])punto.streetWalk??=footAccess(city,{...punto,district:true})
  const canJoin=desde.streetWalk?.canJoin||hasta.streetWalk?.canJoin
  desde.parkWalk=hasta.parkWalk={points,edges,canJoin,...datos}
}

export function* enlaceLevante(city,prolongacion){
  const plaza=city.entrances.get(16),oliveros=city.vistasBarrio.get('Oliveros')
  const mar=city.vistasBarrio.get('Las Almadrabillas'),puerto=city.vistasBarrio.get('Puerto de Almería')
  const tomate=oliveros?.get('TomateVelas'),muelle=puerto?.get('PuertaLevante'),sede=puerto?.get('AutoridadPortuaria')
  // Una vista puede omitirse al cargar cartografía parcial si su acceso
  // queda ocupado. En tal caso aún se conservan las llegadas individuales.
  if(!tomate || !plaza.streetWalk || !muelle?.streetWalk || !sede?.streetWalk)return
  if(city.survey && !oliveros.has('CaridadUniversal'))return
  for(const key of ['MiradorVelas','CascadaVelas','Pueblos','MonolitoPueblos','IndaloPueblos'])if(!mar?.has(key))return
  const plano=city.survey?avenida:aproximado
  const {calles,cruces,enlaces}=plano(city,plaza,tomate,mar,muelle)
  if(prolongacion){
    enlaces.push(...prolongacion.enlaces)
    cruces.push(...prolongacion.cruces)
    calles.push(...prolongacion.calles)
  }
  const cruce=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.722)
  const accesos=[plaza,muelle,sede,...calles].map(v=>v.streetWalk).filter(Boolean)
  yield* linkFootpaths(city,[],enlaces,accesos,cruce)
  yield
  recorrido(city,tomate,mar.get('IndaloPueblos'),{
    activity:'PaseoVelas',from:'Plaza de las Velas',to:'Indalo de los pueblos',hour:12.316,
    hint:'Pasa junto al obelisco y sigue las pasarelas del monolito hasta el Indalo del canal',
    aliases:'Rambla plaza tomate pueblos de Almería cascadas surtidores sol de Villalán'
  },mar.get('MonolitoPueblos'))
  recorrido(city,mar.get('MiradorVelas'),sede,{
    activity:'PaseoLevante',from:'Rosa de los vientos',to:'Autoridad Portuaria',hour:15.736,
    hint:'Baja desde el mirador de las Velas hasta la bandera y sigue las palmeras del muelle de Levante',
    aliases:'Puerto de Almería mástil bandera plaza de las Velas mirador rambla'
  })
  if(prolongacion)recorrido(city,puerto.get('Capitania'),puerto.get('PortalCapitania'),{
    activity:'PaseoCapitania',from:'Morro de Levante',to:'Capitanía Marítima',hour:17.1,
    hint:'Sube al pretil del morro, baja junto a la torre y sigue los pasamanos rojos hasta la puerta de Capitanía',
    aliases:'Puerto de Almería muelle de Levante torre de control Marina Mercante'
  })
}
