import { frentesBrutus } from './frentes-brutus.js'
import { offset } from './math.js'
import { salaBrutus } from './sala-brutus.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const calle='Calle Conde Ofalia'

export function* paseoOfalia(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',21.472),grupo=city.vistasBarrio.get('Centro')
  const anterior=grupo?.get('Jaatelo'),plaza=grupo?.get('HaciaClasica')?.parkWalk
  const ruta=grupo?.get('BocaSocrates')?.parkWalk
  if(!ruta || !anterior?.streetWalk?.leadIn || !plaza)return
  const locales=yield* frentesBrutus(city)
  if(!locales)return
  yield

  const eje=[anterior.access,p(111.174,121.837),p(110.472,119.123),p(110.308,116.891),p(110.113,114.762),
    p(109.779,111.707),p(109.656,109.083),p(109.011,106.34),p(108.865,103.721),p(108.636,101.388),
    p(108.209,98.786),p(108.711,96.713),p(108.517,94.883),p(108.447,92.433),p(107.92,90.611),
    p(107.763,88.684),p(106.354,87.235),p(106.186,85.747)]
  const desde=anterior.streetWalk.points
  // Desde el coche la aproximación ya rodea los macizos y las mesas
  // de la plaza de los Burros. Continuar por esta acera, detrás de la señal.
  const vista=(key,nombre,i,face,pitch,t,entrada)=>{
    const via=i?desde.concat(eje.slice(1,i)):desde.slice(0,-1)
    if(entrada)via.push(eje[i])
    const v=zona.vista(key,nombre,entrada||eje[i],face,pitch,via)
    if(v?.streetWalk){
      const puntos=anterior.streetWalk.leadIn.points
      const llegada=walkingPath(puntos[0])
      llegada.leg('Plaza del Marqués de Heredia',...puntos.slice(1))
      llegada.leg(calle,...eje.slice(1,i+1))
      if(entrada)llegada.leg(calle,entrada)
      v.carAccess=anterior.carAccess
      v.streetWalk.leadIn=llegada
      if(t){
        const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
        t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
      }
    }
    return v
  }

  const inicio=vista('HaciaOfalia','Desde Jäätelö por Conde Ofalia',0,p(107.185,97.883),-.126)
  vista('BajoOfalia','La franja del comercio bajo las terrazas',3,p(107.638,111.213),-.304)
  vista('RejaOfalia','La reja de la oficina',4,p(107.626,108.592),-.411)
  vista('PortalDoce','El portal entre los dos rótulos',6,p(107.988,107.821),-.218)
  vista('PasoBurro','La acera hasta el diez de Ofalia',8,p(106.711,94.871),-.194)
  vista('Brutus','El micrófono de Brutus',11,locales.k.umbral,-.421,locales.k)
  vista('PuertaOfalia','La puerta de madera entre los dos locales',13,p(106.172,92.401),-.325)
  vista('BurroTriste','La ventana verde de El Burro Triste',14,locales.t.umbral,-.372,locales.t)
  vista('BalconBrutus','Los dos balcones corridos sobre el karaoke',15,p(106.342,94.857),-.836)
  const fin=vista('RegresoOfalia','Hacia la plaza de los Burros por la misma acera',17,p(108.285,105.158),-.146)
  if(!inicio || !fin)return
  const t=locales.k
  const umbral=offset(t.umbral,0,1.004,Math.atan2(t.dz,t.dx))
  const puerta=vista('EntradaBrutus','La entrada al karaoke en Conde Ofalia',12,t.umbral,-.182,null,umbral)
  if(puerta)salaBrutus(city,t,puerta)
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...eje.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoOfalia',hour:inicio.hour,
    from:'Heladería de Trajano',to:'El karaoke y El Burro Triste',
    aliases:'Centro conde Ofalia Brutus Club karaoke El Burro Triste plaza de los Burros',
    hint:'Pasa por detrás de la señal y sigue por la misma acera. El portal del diez separa el micrófono de Brutus de la ventana verde.'}
  paseo.ramales=[[calle,eje[12],umbral],['Plaza del Marqués de Heredia',...plaza.points],['Calle Sócrates',...ruta.points],...ruta.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
