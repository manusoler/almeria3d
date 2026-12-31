import { esquinaSanPedro } from './esquina-san-pedro.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const luque='Calle Padre Luque',san='Calle San Pedro',gabriel='Calle Gabriel Callejón'

// Desde Ricardos se llega antes por Gabriel Callejón. La vuelta por el
// antiguo Correos también se puede recorrer en los dos sentidos.
export function porGabriel(grupo){
  const mala=grupo?.get('LaMala')
  if(!mala?.streetWalk)return
  return [mala.carAccess,...mala.streetWalk.points.slice(1),p(28.642,26.374),p(28.603,30.415),
    p(28.158,34.797),p(27.905,38.311),[-61.58,112.95]]
}

export function* paseoPiripi(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',17.372)
  const grupo=city.vistasBarrio.get('Centro'),desde=porGabriel(grupo)
  const anterior=grupo?.get('BalconDeLuque')?.parkWalk
  if(!desde || !anterior)return
  const locales=yield* esquinaSanPedro(city)
  if(!locales)return
  const eje=[p(45.872,41.936),p(43.733,41.457),p(40.772,41.78),p(38.42,41.186),p(35.781,41.183),
    p(33.662,41.074),p(31.082,41.265),[-61.58,112.95],[-62.2,116.75],p(28.812,47.763),
    p(29.35,49.407),p(31.602,50.063),p(31.083,52.619)]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const via=i<7?eje.slice(i+1,7).reverse():eje.slice(8,i)
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...via])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('LuqueOnce','Del antiguo Correos al 11 de Padre Luque',0,p(39.872,43.995),-.127)
  vista('Cope','El letrero de COPE Almería',1,locales.emisora.face,-.149,locales.emisora)
  vista('CurvaSanPedro','El chaflán sobre Padre Luque',3,p(35.556,44.069),-.451)
  vista('ChaflanPiripi','El rótulo de la esquina de Piripi',6,locales.puerta.face,-.144,locales.puerta)
  vista('TorreSanPedro','Los balcones curvos de San Pedro',8,p(33.754,49.368),-.746)
  vista('LlegadaPiripi','Las dos ventanas de Piripi',10,p(34.254,51.356),-.174)
  vista('CeramicaPiripi','La barra de azulejos del 1',11,p(33.946,50.062),-.129)
  const fin=vista('Piripi','Piripi, donde estuvo La Chica de Ayer',12,locales.t.face,-.136,locales.t)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(luque,...eje.slice(1,8))
  r.leg(san,...eje.slice(8))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPiripi',hour:inicio.hour,
    from:'Padre Luque',to:'Piripi por San Pedro',aliases:'Centro COPE Almería Piripi tardeo La Chica de Ayer',
    hint:'Deja el letrero azul a la izquierda y baja por San Pedro. Busca las letras rojas en las dos ventanas después del chaflán.'}
  paseo.ramales=[[gabriel,...desde.slice(-6)],[luque,...anterior.points.slice(-3),inicio.access],
    ['Padre Alfonso Torres',...anterior.points.slice(0,-2)],...anterior.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
