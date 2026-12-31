import { casasSilencio } from './casas-silencio.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const barrio='Plaza de Toros',acosta='Calle Acosta',esquina=[279.67,-622.82]
const p=(u,v)=>offset(esquina,u,v,Math.atan2(25.47,17.8))
const a=(u,v)=>offset(esquina,u,v,Math.atan2(-34.02,31.6))

export function* paseoSilencio(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,16.788)
  const v=city.vistasBarrio.get(barrio)
  const salida=v?.get('AcostaSilencio'),porton=v?.get('PortonMercedes'),casas=v?.get('CasasVilches')
  if(!salida || !porton || !casas)return
  const locales={}
  yield* casasSilencio(city,locales)
  // Los tramos que coinciden con la vuelta del campanario conservan
  // su cruce y permiten girar en Vilches o junto al portón.
  const cerca=[p(21.33,1.788),p(17.081,1.783),p(15.813,1.779),p(13.313,1.78),p(10.941,1.864),p(7.375,1.832)]
  const bajo=[a(-3.336,3.126),a(-3.336,0),a(-3.336,-3.067)]
  const oeste=[salida.access,a(3.616,-2.962),[281.532,-628.874],a(8.43,-3.017),[286.3,-634.535],
    a(15.915,-3.131),a(19.284,-3.117),a(24.777,-3.123),a(27.265,-3.118),[299.228,-648.458],a(38.78,-3.121)]
  // La marca queda fuera de la bocacalle. El lado de la iglesia
  // se ensancha después del chaflán, así que el peatón tuerce un poco.
  city.net.assignCrossings([[307.833,-659.667]])
  const beata=[[305.352,-655.053],[308.19,-659.373],[312.837,-663.114]]
  const entrada=[322.425,-673.318]
  const altos=[a(54.631,-3.131),[316.919,-667.511],[320.322,-671.175],entrada,
    a(67.147,-3.051),[324.468,-675.516],a(73.072,-3.062)]
  const portal=(n,key,descripcion,punto,desde,pitch=-.257)=>{
    const t=locales[n]
    if(!t)return
    const v=zona.vista(key,descripcion,punto,t.face,pitch,desde)
    if(v)t.arrival={access:v.access,face:t.face,pitch,carAccess:v.carAccess,
      streetWalk:v.streetWalk,continueOnFoot:true}
    return v
  }
  const callejon=(i)=>[bajo[1],bajo[0],...cerca.slice(i+1).reverse()]
  const inicio=portal(65,'CancelaSilencio','La cancela de la calle Silencio',cerca[0],callejon(0),-.349)
  portal(67,'CasaSilencio','La casa blanca de Silencio',cerca[1],callejon(1),-.17)
  portal(69,'PortonSilencio','El portón verde de Silencio',cerca[5],callejon(5),-.352)
  const subida=i=>[bajo[1],bajo[2],...oeste.slice(0,i)]
  portal(6,'EsquinaSilencio','La esquina de Acosta y Silencio',oeste[1],subida(1))
  portal(8,'PersianasAcosta','Las dos persianas de Acosta',oeste[3],subida(3),-.383)
  portal(10,'BalconAcosta','El balcón rojo del 10',oeste[5],subida(5),-.347)
  portal(12,'AcostaDoce','La casa de ladrillo del 12',oeste[6],subida(6))
  const bajada=i=>[beata[1],beata[0],...oeste.slice(i+1).reverse()]
  portal(14,'GeraniosAcosta','El balcón de los geranios',oeste[7],bajada(7),-.397)
  portal(16,'PortalAcosta','El portal estrecho de Acosta',oeste[8],bajada(8))
  portal(18,'ChaflanAcosta','La esquina de Beata Soledad Torres Acosta',oeste[10],bajada(10),-.451)
  portal(20,'CasaOcre','La casa ocre frente a las Mercedes',altos[0],beata.slice(1))
  portal(22,'MolduraAcosta','La puerta junto al alero',altos[2],[...beata.slice(1),...altos.slice(0,2)])
  const iglesia=[...beata.slice(1),...altos.slice(0,4)]
  portal(24,'AzoteaAcosta','La azotea frente al portón de la Macarena',altos[4],iglesia)
  const fin=portal(26,'CelosiaGarajes','Las celosías sobre las cocheras de Acosta',altos[6],
    [...iglesia,altos[4],altos[5]],-.291)
  if(!inicio || !fin)return
  yield
  const camino=walkingPath(inicio.access)
  camino.leg('Calle Silencio',...cerca.slice(1))
  camino.leg(acosta,...bajo,...oeste,...beata,...altos)
  const paseo=inicio.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:inicio.hour,
    from:'El callejón de Silencio',to:'Las casas de la Macarena',activity:'PaseoSilencio',
    aliases:'calle Silencio geranios balcones Acosta San Ildefonso portón Macarena',
    hint:'Sal del callejón de Silencio, busca los geranios del 14 y sigue hasta las casas frente a la Macarena.'}
  yield* zona.enlazar(paseo,[bajo,beata],[
    [acosta,casas.access,[256.025,-637.527],[259.075,-628.003],[260.6,-623.242],[262.46,-620.477],
      [262.93,-617.622],[264.674,-613.45],[266.163,-613.541],[268.84,-615.731],salida.access],
    ['Nuestra Señora de las Mercedes',porton.access,[320.143,-675.093],entrada]
  ])
}
