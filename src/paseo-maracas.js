import { bajosPadreLuque } from './bajos-padre-luque.js'
import { paseoBarrio } from './paseo-barrio.js'
import { porGabriel } from './paseo-piripi.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { terrazaGuacha } from './terraza-guacha.js'

const luque='Calle Padre Luque',san='Calle San Pedro'

export function* paseoMaracas(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',17.547)
  const grupo=city.vistasBarrio.get('Centro'),desde=porGabriel(grupo)
  const anterior=grupo?.get('Piripi')?.parkWalk
  if(!desde || !anterior)return
  const bares=yield* bajosPadreLuque(city)
  if(!bares)return
  const {t,cafe}=bares
  const asiento=yield* terrazaGuacha(world,cafe)
  yield
  const eje=[p(30.817,52.382),p(28.813,52.384),p(26.827,51.984),p(25.28,51.583),p(24.368,49.172),
    p(23.861,45.867),p(22.452,42.372),p(20.735,40.933),p(18.73,40.292),p(16.071,39.992),
    p(12.234,39.794),p(9.255,39.456),p(6.893,39.246),p(4.424,38.839),p(1.764,38.897),
    p(-0.666,38.719),p(-3.08,39.063)]
  const via=i=>i<=5?[...desde,[-62.2,116.75],...eje.slice(i+1,6).reverse()]:[...desde,...eje.slice(7,i)]
  const vista=(key,nombre,i,face,pitch,local)=>{
    const v=zona.vista(key,nombre,eje[i],face,pitch,via(i))
    if(local && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      local.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('FrenteAPiripi','La otra acera de San Pedro',0,p(21.238,48.769),-.182)
  vista('Maracas','Maracas, en el 2 de San Pedro',2,t.face,-.123,t)
  vista('CristalMaracas','Las dos hojas de cristal de Maracas',3,p(21.241,49.025),-.029)
  vista('EsquinaMaracas','Las terrazas sobre Maracas',5,p(21.245,49.115),-.799)
  vista('CasaEnLuque','La casa de piedra de Padre Luque',6,p(20.433,39.021),-.338)
  vista('PasamanosLuque','El balcón blanco de la casa roja',13,p(1.46,35.948),-.601)
  vista('PuertaGuacha','La puerta de cuadros de La Guacha',14,p(1.251,35.746),-.185)
  const fin=vista('LaGuacha','La Guacha, café pub en Padre Luque',16,cafe.face,-.179,cafe)
  if(!inicio || !fin)return
  zona.vista('TerrazaGuacha','Café en la terraza de La Guacha',asiento.cafe.stand,
    [asiento.x,asiento.z],.112,[...via(16),fin.access],{seat:asiento,activityInfo:{
      group:'cafe',icon:'cafe',title:'Un café junto al damero',venue:'La Guacha · Padre Luque',
      hint:'Pasa la puerta roja y siéntate en la última mesa.',aliases:'Centro terraza La Guacha Padre Luque 22'}})
  yield

  const r=walkingPath(inicio.access)
  r.leg(san,...eje.slice(1,8))
  r.leg(luque,...eje.slice(8))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoMaracas',hour:inicio.hour,
    from:'Frente a Piripi',to:'La Guacha por Maracas',aliases:'Centro Calle San Pedro Cuore Padre Luque café pub',
    hint:'Pasa por la puerta de Maracas y dobla a la izquierda hacia la casa roja. La mesa de La Guacha queda al fondo.'}
  paseo.ramales=[[san,...anterior.points.slice(7),inicio.access],[san,eje[5],anterior.points[8]],
    [luque,eje[7],...anterior.points.slice(0,8).reverse()],[luque,fin.access,asiento.cafe.stand],...anterior.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
