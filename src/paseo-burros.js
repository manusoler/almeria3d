import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { paseoClasica } from './paseo-clasica.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// Salir por el lado de las estrellas del teatro. En el plano reducido
// la plaza está pegada a Villaespesa, entre el quiosco y la diagonal de Gerona.
export function* paseoBurros(city,p,local){
  const barrio='Centro',vistas=city.vistasBarrio?.get(barrio)
  const kiosco=vistas?.get('MarquesHeredia'),mesa=vistas?.get('ChurrosColon')
  if(!kiosco?.streetWalk || !mesa?.streetWalk)return
  const calle='Calle Poeta Villaespesa',plaza='Plaza del Marqués de Heredia'
  const access=local?p(17,1.29):p(51.924,1.29)
  const carAccess=local?[54.5,265.4]:[11.96,214.937]
  const giro=local?p(55.274,1.29):p(49.1,22.58)
  if(!vistaBarrio(city,barrio,{key:'HaciaBurros',description:local?calle+' · Hacia la plaza de los Burros':
    'Calle Martínez Campos · Esquina con Poeta Villaespesa',access,face:giro,carAccess,hour:11.39,
    aliases:'Martínez Campos plaza de los Burros Marqués de Heredia terrazas',pitch:-.119}))return
  const inicio=vistas.get('HaciaBurros'),paseo=walkingPath(access)
  const [entrada,esquina,alcorque]=kiosco.streetWalk.points
  if(local){
    paseo.leg(calle,giro)
    paseo.leg(plaza,alcorque,kiosco.access)
    connectStreet(city,inicio,entrada)
  }else{
    paseo.leg('Calle Martínez Campos',giro)
    paseo.leg(plaza,p(45.412,28.68),p(39.78,46.6),p(38.47,69.26),alcorque,kiosco.access)
    connectStreet(city,inicio,p(52.03,.12))
  }
  if(!inicio.streetWalk)return
  const ruta=inicio.parkWalk=kiosco.parkWalk={points:paseo.points,edges:paseo.edges,
    activity:'PaseoBurros',from:calle,to:'Quiosco de la plaza de los Burros',
    hint:'Desde las estrellas, sigue las terrazas hasta el quiosco de los Refugios',
    aliases:'Marqués de Heredia Martínez Campos quiosco plaza de los Burros churrería Colón'}
  const bordillo=local?p(-3.1,26.41):p(31.81,84.82)
  const aceras=[]
  for(const punto of [inicio,kiosco,mesa]){
    const llegada=walkingPath(carAccess)
    llegada.leg(local?'Paseo de Almería':'Calle Lachambre',bordillo,entrada)
    if(!local && punto===inicio){
      llegada.leg(plaza,esquina,...paseo.points.slice(0,-1).reverse())
    }else{
      llegada.leg(local?calle:plaza,...punto.streetWalk.points)
    }
    punto.carAccess=carAccess
    punto.continueOnFoot=true
    punto.streetWalk.leadIn=llegada
    aceras.push(punto.streetWalk)
  }
  // Entrar en la terraza por el hueco que deja la mesa. Desde el lado
  // del quiosco se puede ir directamente sin dar la vuelta al parterre.
  const pasos=[[plaza,kiosco.access,...(local?[p(59.22,12.65)]:[]),mesa.access]]
  if(!local){
    const estrellas=vistas.get('PaseoFama')
    if(estrellas)pasos.push([calle,estrellas.access,access])
    pasos.push([plaza,entrada,mesa.streetWalk.points[0]])
  }
  const cruce=(x,z)=>nearest(x,z,carAccess,bordillo).d<1.6
  const noche=paseoClasica(city,p,local,kiosco,mesa,inicio,aceras)
  yield* linkFootpaths(city,noche?[ruta,noche]:[ruta],pasos,aceras,cruce)
}
