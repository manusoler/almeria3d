import { entrefinos } from './casa-entrefinos.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p, porUrrutia } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { terrazaEntrefinos } from './terraza-entrefinos.js'

const gabriel='Calle Gabriel Callejón',union='Calle la Unión',padre='Calle Padre Alfonso Torres'

export function* paseoEntrefinos(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',16.794)
  const casa=city.vistasBarrio.get('Centro')?.get('LaMala')?.parkWalk
  if(!casa || casa.points.length!==19)return
  const t=entrefinos(city)
  if(!t)return
  const silla=yield* terrazaEntrefinos(world)
  const desde=[[-78.047,34.96],[-78.85,39.319],...porUrrutia().slice(0,-1),...casa.points.slice(0,9)]
  const llegada=casa.points.slice(9,15)
  const este=[llegada[0],p(29.231,.131),p(32.533,.139),p(35.487,.046),p(38.26,.056),p(41.831,.049),
    p(45.516,.082),p(47.91,.123),p(50.561,-.094),p(51.226,.558),p(51.592,2.184),
    p(51.473,4.369),p(51.343,6.426)]
  const sillaSur=[este.at(-1),p(51.27,8.231),p(51.002,9.254),silla.cafe.stand]
  const inicio=zona.vista('CasaTeja','La casa roja desde el 4 de Gabriel Callejón',llegada[5],p(30.71,7.043),-.248,
    [...desde,...llegada.slice(0,5)])
  zona.vista('RejasEntrefinos','Las rejas de la segunda portada de Entrefinos',llegada[3],p(30.77,6.044),
    -.343,[...desde,...llegada.slice(0,3)])
  const calle=(k,titulo,i,face,pitch)=>zona.vista(k,titulo,este[i],face,pitch,[...desde,...este.slice(0,i)])
  calle('EsquinaUnion','De la casa rosa a la calle de la Unión',1,p(31.912,1.486),-.342)
  calle('LateralUnion','La fachada de la Unión',3,p(42.031,1.314),-.128)
  calle('GiroAlfonso','De la Unión a Padre Alfonso Torres',8,p(47.816,1.389),-.235)
  calle('BanderaEntrefinos','La banderola de la taberna',10,p(48.274,7.945),-.139)
  const fin=calle('Entrefinos','La terraza de Entrefinos',12,t.face,-.101)
  if(!inicio || !fin)return
  const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=fin
  t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
  zona.vista('CafeEntrefinos','Café en la mesa roja de Entrefinos',silla.cafe.stand,[silla.x,silla.z],.089,
    [...desde,...este.slice(0,-1),...sillaSur.slice(0,-1)],{seat:silla,activityInfo:{
      group:'cafe',icon:'cafe',title:'Café en Entrefinos',venue:'Taberna Entrefinos',
      hint:'Pasa por delante de la puerta y busca la mesa roja bajo la segunda sombrilla.',
      aliases:'Centro Padre Alfonso Torres Entrefinos'}})
  yield

  const r=walkingPath(inicio.access)
  r.leg(gabriel,...llegada.slice(0,-1).reverse())
  r.leg(union,...este.slice(1,10))
  r.leg(padre,...este.slice(10))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoEntrefinos',hour:inicio.hour,
    from:'Gabriel Callejón',to:'Entrefinos por la Unión',aliases:'Centro Entrefinos Padre Alfonso Torres Gabriel Callejón La Unión',
    hint:'Desde las rejas de la casa roja gira a la derecha y bordea el caserón. Al final de la Unión gira otra vez y pasa entre las dos sombrillas.'}
  paseo.ramales=[[padre,...sillaSur],[gabriel,...casa.points.slice(9)],[union,...casa.points.slice(0,10)],...casa.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
