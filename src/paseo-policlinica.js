import { rambla as p } from './ejes-centro.js'
import { offset } from './math.js'
import { drivingLane } from './network.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

// Los locales del 50 sólo están en la cartografía incluida.
// Seguir la acera por dentro de las mesas de Vintage y volver al borde
// de la explanada en el chaflán de la avenida de la Estación.
export function* paseoPoliclinica(city){
  if(!city.survey)return
  const calle='Avenida Federico García Lorca'
  const hla=city.frontage.find(t=>t.street===calle && t.title==='Policlínica de Almería' && t.modelo)
  if(!hla)return
  const zona=paseoBarrio(city,'Altamira',14.925)
  const inicio=zona.vista('Palenzuela','El quiosco de Marañón junto a La Salle',
    p(56.865,114.356),p(54.52,112.73),-.138,[p(57.058,104.329)])
  const cafe=zona.vista('Vintage54','Vintage 54 y la terraza de la Rambla',
    p(32.762,139.526),p(36.51,138.373),-.186,[p(20.3,132.589),p(32.762,132.589)])
  const acceso=p(19.946,188.931),hasta=[acceso,p(24.013,188.298),p(28.016,187.091)]
  const general=zona.vista('Policlinica','La Policlínica en el 50 de la Rambla',
    p(30.214,185.932),p(34.695,185.925),-.137,hasta)
  // Orientar la cámara un poco hacia el portal del 50 para que, al llegar
  // en tercera persona, el personaje quede a la izquierda de la placa.
  const cartel=zona.vista('Obesidad','El cartel de Obesidad Almería',
    p(32.262,179.91),p(34.695,179.81),-.022,[p(19.958,180),p(24.016,180.691),p(29.35,181.636)],
    {aliases:['Cartel de la Policlínica de la Rambla']})
  const fin=zona.vista('AlianzaEstacion','La Dulce Alianza en el chaflán de la Estación',
    p(39.856,214.205),p(40.895,209.713),-.189,[p(39.797,221.034)])
  if(!inicio || !cafe || !cartel || !general || !fin)return
  // En esta calzada de dos carriles con el mismo sentido, llegar por
  // el de la derecha. Así se baja del coche hacia la acera de los pares.
  for(const v of [cafe,cartel,general]){
    const via=city.net.nearest(...v.carAccess,{drive:true,radius:5})
    if(!via?.e.road.oneway || via.e.road.name!==calle)continue
    const {yaw,road}=via.e
    const [x,z]=offset([via.x,via.z],drivingLane(road,true),0,yaw)
    v.salidaCoche={x,z,yaw}
  }
  const {access,face,pitch,carAccess,streetWalk,salidaCoche}=cartel
  hla.arrival={access,face,pitch,carAccess,streetWalk,salidaCoche,continueOnFoot:true}
  const r=walkingPath(inicio.access)
  r.leg('Calle Doctor Gregorio Marañón',p(47.134,114.52),p(32.762,114.76))
  r.leg(calle,cafe.access,p(32.762,158.12),p(32.762,170.59),
    p(32.262,178.458),cartel.access,general.access,p(32.748,197.773),p(32.748,212.017))
  r.leg('Avenida de la Estación',fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPoliclinica',hour:inicio.hour,
    from:'Quiosco de Marañón',to:'La Dulce Alianza',
    aliases:'Rambla HLA Policlínica Obesidad Almería Vintage 54 Gregorio Marañón avenida de la Estación',
    hint:'Pasa por dentro de la terraza de Vintage. Busca el cartel a la izquierda de la puerta de la Policlínica y sigue hasta la esquina de la Estación.'}
  yield* zona.enlazar(paseo)
}
