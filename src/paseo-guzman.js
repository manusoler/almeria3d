import { frentesGuzman } from './frentes-guzman.js'
import { mesasGuzman } from './mesas-guzman.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const calle='Calle Guzmán'

export function* paseoGuzman(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',19.675),grupo=city.vistasBarrio.get('Centro')
  const anterior=grupo?.get('MiradorGuzman'),ruta=grupo?.get('HaciaCuatro')?.parkWalk
  if(!anterior?.streetWalk || !ruta)return
  const locales=yield* frentesGuzman(city)
  if(!locales)return
  const silla=yield* mesasGuzman(world,locales)
  yield
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const eje=[ruta.points[3],p(37.55,86.452),p(40.668,85.837),p(43.468,85.265),p(46.814,84.731),
    p(49.327,84.421),p(51.792,84.033),p(53.936,83.591),p(54.822,82.738),p(56.526,82.543),p(59.246,82.46),
    p(62.083,82.068),p(64.34,81.565),p(67.522,81.072),p(70.067,80.771),p(72.688,80.44),
    p(75.599,79.983),p(78.268,79.212),p(80.204,79.329),p(82.801,79.397),p(85.465,79.295)]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...eje.slice(0,i)])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('HaciaCafetin','De San Pedro al Cafetín',0,p(55.854,85.811),-.128)
  vista('PlacaGuzman','Bajo los balcones de Guzmán',3,p(41.162,91.143),-.231)
  vista('BalconCafetin','El balcón sobre las sombrillas',6,p(56.789,88.111),-.706)
  vista('Cafetin','La terraza del Cafetín',8,locales.c.face,-.173,locales.c)
  vista('FirmaCafetin','El nombre a mano sobre la ventana',9,p(55.512,88.276),-.226)
  vista('Bordiu','La entrada de Bordiú entre las dos terrazas',11,p(62.715,95.315),-.231)
  vista('VueltaGuzman','Las rejas de la casa del Postigo',14,p(69.034,86.294),-.311)
  vista('Postigo','El toldo de la taberna El Postigo',17,locales.t.face,-.138,locales.t)
  vista('TabernaGuzman','El farol sobre la barrica',18,p(77.358,83.744),-.159)
  const fin=vista('VueltaPostigo','El Postigo desde la calle Sócrates',20,p(73.871,83.836),-.152)
  if(!inicio || !fin)return
  zona.vista('CafeGuzman','Un café en la esquina de Bordiú',silla.cafe.stand,[silla.x,silla.z],.096,
    [...desde,...eje.slice(0,11)],{seat:silla,activityInfo:{
      group:'cafe',icon:'cafe',title:'Un café en Guzmán',venue:'Cafetín · Bordiú',
      hint:'Busca la silla libre junto a Bordiú, bajo la sombrilla blanca.',aliases:'Centro terraza Cafetín Guzmán San Pedro El Postigo'}})
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,...eje.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoGuzman',hour:inicio.hour,
    from:'San Pedro junto a González Egea',to:'Del Cafetín al Postigo',
    aliases:'Centro pubs Guzmán Cafetín Bordiú Taberna El Postigo',
    hint:'Deja las Esclavas a la izquierda. Busca el rótulo de neón sobre las sombrillas blancas y sigue hasta el toldo verde.'}
  paseo.ramales=[['Calle San Pedro',...ruta.points],[calle,eje[10],silla.cafe.stand],...ruta.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
