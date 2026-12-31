import { casaBambalina } from './casa-bambalina.js'
import { mesasBambalina } from './mesas-bambalina.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const torres='Calle Padre Alfonso Torres',luque='Calle Padre Luque'

export function* paseoBambalina(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',14.82)
  const anterior=city.vistasBarrio.get('Centro')?.get('YoSinTi'),ruta=anterior?.parkWalk
  if(!ruta || !anterior.streetWalk)return
  const locales=yield* casaBambalina(city)
  if(!locales)return
  const silla=yield* mesasBambalina(world)
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const eje=[anterior.access,p(50.298,14.627),p(49.429,17.386),p(50.581,21.123),p(50.335,24.036),
    p(49.824,27.187),p(49.714,30.553),p(49.931,33.206),p(49.526,35.371),p(49.343,37.619),
    p(49.06,40.551),[-41.56,119.01],p(45.114,43.209),p(41.991,43.137)]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...eje.slice(1,i)])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('DeLaTabla','De la quesería al antiguo Correos',1,p(47.419,26.421),-.254)
  vista('Solar','El toldo de Bodega El Solar',2,locales.bar.face,-.103,locales.bar)
  vista('CasaCrema','Las rejas y el balcón del 12',3,p(47.212,19.956),-.228)
  vista('MiradorTorres','Los balcones de La Bambalina',4,p(46.183,34.347),-.396)
  vista('TerrazaBambalina','Las mesas blancas junto al solar',5,p(47.621,34.736),-.074)
  vista('Bambalina','El 14 de Padre Alfonso Torres',9,locales.t.face,-.178,locales.t)
  zona.vista('CafeBambalina','Un café a la sombra en La Bambalina',silla.cafe.stand,[silla.x,silla.z],.134,
    [...desde,...eje.slice(1,8)],{seat:silla,activityInfo:{
      group:'cafe',icon:'cafe',title:'Café en La Bambalina',venue:'La Bambalina',
      hint:'Busca la mesa libre delante del 14, pasada la puerta de arco.',
      aliases:'Centro Padre Alfonso Torres Padre Luque Bambalina'}})
  vista('EsquinaLuque','La esquina de Padre Luque',11,p(45.784,39.997),-.229)
  const fin=vista('BalconDeLuque','El mirador de La Bambalina desde Padre Luque',13,p(43.295,40.683),-.521)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(torres,...eje.slice(2,12))
  r.leg(luque,...eje.slice(12))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoBambalina',hour:inicio.hour,
    from:'Bodega El Solar',to:'La Bambalina por Padre Alfonso Torres',aliases:'Centro Padre Luque El Ancla Bambalina',
    hint:'Pasa por Bodega El Solar y sigue por el lateral de las sombrillas. Después del barril con flores, gira a la derecha y mira el balcón cerrado.'}
  paseo.ramales=[[torres,...ruta.points,inicio.access],...ruta.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
