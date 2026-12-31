import { plazaEstacion } from './estacion-plaza.js'
import { reserveCrossings } from './cruces.js'
import { vistaBarrio } from './vistas-barrio.js'
import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { walkingPath } from './paseos.js'

// La calle más cercana al andén queda al otro lado de una de las torres.
// Dar salida por los dos costados del edificio de 1895, también cuando se
// retoma la partida en mitad del paseo o junto a la maqueta.
export function* enlaceEstaciones({world,city,p:q,real}){
  const estacion=city.entrances.get(8),oliveros=city.vistasBarrio.get('Oliveros')
  if(!estacion?.views?.Anden || !city.station)return
  plazaEstacion(world)
  yield
  const {point:p}=city.station
  const vista=k=>oliveros.get(k)?.access
  const puerta=vista('Intermodal'),taquilla=vista('Taquillas'),darsena=vista('Darsenas'),patio=vista('PatioIntermodal')
  if(!puerta || !taquilla || !darsena || !patio)return
  const {Reloj,Anden}=estacion.views,reloj=Reloj.access,anden=Anden.access
  const calles=[],tramos=[],plan={}
  const paso=(nombre,...puntos)=>tramos.push([nombre,...puntos])
  const red=city.net
  const main=red.imported ? yield* red.prepareComponent(false) : null
  const calle=(nombre,q,...destino)=>{
    const cerca=red.nearest(...q,{walk:true,radius:5,filter:e=>!main || main[e.id] && !e.road.private})
    if(!cerca)return
    const camino=walkingPath([cerca.x,cerca.z])
    camino.leg(nombre,...destino)
    if(camino.edges.length)calles.push(camino)
  }
  const frente=p(0,-6.228),izq=p(-6.204,-6.228),boca=p(28.726,-10.851)
  const poniente=p(-28.626,10.622),levante=p(28.726,10.622),salida=p(0,10.622)
  const plaza='Plaza de la Estación',paseo='Estación de ferrocarril',central='Estación Intermodal'
  const acceso=q(-38.16,1.31)
  // Paseo de andén a taquillas por el lado de poniente y el reloj.
  // El GPS entre dos puntos mantiene también el atajo de levante.
  const camino=walkingPath(anden)
  camino.leg('Andén histórico',poniente)
  camino.leg(paseo,p(-28.626,-9.443),p(-20.498,-8.963),reloj)
  if(real){
    // Junto a la parada 292, fuera de la fila de taxis. El coche conserva
    // el acceso original de la calzada. Los pasos se pintan con el viario.
    const u=-6.813,norte=p(u,-35.633),atrio=p(48.642,-48.491)
    estacion.access=p(u,-30.763)
    estacion.pitch=-.156
    estacion.roadside=[...p(0,0),-.131]
    reserveCrossings(plan,city.net,[p(u,-27.451),p(u,-23.536),p(u,-13.913)])
    calle(plaza,norte,estacion.access)
    calle(plaza,p(u,-13.913),reloj)
    paso(plaza,estacion.access,p(u,-18.635),p(u,-13.913),reloj,izq)
    camino.leg(plaza,p(u,-13.913),p(u,-18.635),estacion.access)
    camino.leg(central,norte,p(16.09,-35.46),p(20.25,-35.39),p(27.37,-35.28),
      p(31.77,-35.28),p(37.525,-39.088),p(44.976,-50.21),puerta)
    paso(central,boca,p(38.81,-13.462),p(48.642,-13.462),atrio,acceso)
    paso(central,atrio,puerta)
    calle(central,p(48.42,-56.54),puerta)
  }else{
    estacion.pitch=-.151
    reserveCrossings(plan,city.net,[p(.208,-32.465),p(73.521,-56.312)])
    const vial=p(.208,-32.465),parada=p(.208,-24.29),palmeras=p(80.152,-34.554)
    calle(plaza,vial,estacion.access)
    paso(plaza,estacion.access,vial,parada,frente)
    paso(paseo,parada,reloj,izq)
    camino.leg(plaza,parada,vial,estacion.access)
    camino.leg(central,p(42,-38.78),p(67.166,-45.353),puerta)
    paso(central,parada,p(38.31,-26.48),palmeras)
    paso(central,boca,p(54.426,-15.71),p(79.446,-27.27),palmeras,p(80.571,-54.443),acceso)
    calle(central,p(73.521,-56.312),puerta)
  }
  paso(paseo,poniente,p(-28.626,-9.443),p(-20.498,-8.963),p(-16.509,-6.228),izq,frente,
    p(16.509,-6.228),p(20.609,-8.381),boca,levante)
  paso(paseo,frente,p(0,-3.924))
  paso('Andén histórico',poniente,anden,salida,levante)
  paso('Andén histórico',salida,p(0,8.042))

  // La acera del plano local dobla a la salida. Apuntar al centro del
  // paso pintado antes de cruzar el vial hacia el vestíbulo.
  const vado=real?[]:[[752.11,532.86],[755.668,531.515]]
  // Seguir las puertas y la banda de embarque ya presentes, sin cruzar
  // por el patio de maniobras ni atravesar la dársena de un autocar.
  const eje=q(-14.856,1.31),giro=q(-14.933,25.062),cruce=q(3.425,25.062)
  const portal=[puerta,...vado,acceso,q(-19.459,1.31)]
  city.station.desdeDarsenas=[...portal,eje,q(3.425,1.31),q(3.425,3.236),q(18.793,3.236)].reverse()
  paso(central,...portal,eje,giro,cruce)
  paso('Taquillas',q(-19.459,1.31),taquilla)
  paso(central,eje,q(3.425,1.31),q(3.425,3.236))
  paso('Dársenas',cruce,q(3.425,3.236),q(18.793,3.236),darsena)
  paso('Andén de embarque',cruce,q(3.425,43.612),q(8.81,47.432),q(12.804,47.432),q(12.804,54.117),patio)
  camino.leg(central,...portal.slice(1))
  camino.leg('Taquillas',taquilla)
  const {points,edges}=camino
  const ruta={points,edges,activity:'PaseoEstaciones',hour:11.46,
    from:'Andén histórico',to:'Taquillas de la Intermodal',
    hint:'Pasa bajo la marquesina, busca el reloj en la vidriera y cruza por la plaza hacia los autobuses',
    aliases:'Estación de ferrocarril tren marquesina reloj hierro cristal Intermodal billetes'}
  yield* linkFootpaths(city,[ruta],tramos,calles,plan.onCrossing)
  yield
  const accesoPie=(v,leadIn)=>{
    const entrada=footAccess(city,{...v,district:true})
    if(!entrada)return
    v.streetWalk={...entrada,leadIn}
    v.continueOnFoot=true
  }
  // El lugar y sus dos fotos de detalle tienen el mismo punto de
  // descarga. En la terminal el coche queda en la acera de la plaza.
  const coche=real?[690.72,571.84]:[692.35,581.69]
  const plazaPie=walkingPath(coche)
  plazaPie.leg(plaza,estacion.access)
  accesoPie(estacion,plazaPie)
  for(const v of Object.values(estacion.views)){
    const a=walkingPath(coche)
    if(real)a.leg(plaza,p(-6.813,-13.913),reloj)
    else a.leg(plaza,p(.208,-24.29),reloj)
    if(v===Anden)a.leg(paseo,...points.slice(0,points.indexOf(reloj)).reverse())
    accesoPie(v,a)
  }
  vistaBarrio(city,'Oliveros',{key:'EstacionNoche',description:'Estación de ferrocarril iluminada',
    access:estacion.access,face:estacion.face,pitch:estacion.pitch,hour:20.761,
    streetWalk:estacion.streetWalk,carAccess:estacion.carAccess||estacion.access,continueOnFoot:true,
    aliases:'Estación histórica de noche estación antigua de Almería'})
  vistaBarrio(city,'Oliveros',{...Anden,key:'AndenHistorico',description:'Andén de la estación histórica',
    carAccess:estacion.carAccess||estacion.access,aliases:'Estación de ferrocarril marquesina vías',
    pitch:-.096,hour:11.46,parkWalk:ruta})
  yield
  for(const key of ['Intermodal','Taquillas','Darsenas','PatioIntermodal']){
    const v=oliveros.get(key)
    const inicial=real?[686.35,583.5]:[679.9,585.63]
    const a=walkingPath(inicial)
    a.leg(plaza,estacion.access)
    a.leg(central,...points.slice(points.indexOf(estacion.access)+1,points.indexOf(puerta)+1))
    if(key!=='Intermodal'){
      a.leg(central,...portal.slice(1))
      if(key==='Taquillas')a.leg('Taquillas',taquilla)
      else {
        a.leg(central,eje,q(3.425,1.31),q(3.425,3.236))
        if(key==='Darsenas')a.leg('Dársenas',q(18.793,3.236),darsena)
        else a.leg('Andén de embarque',cruce,q(3.425,43.612),q(8.81,47.432),q(12.804,47.432),q(12.804,54.117),patio)
      }
    }
    accesoPie(v,a)
  }
  oliveros.get('Taquillas').parkWalk=ruta
}
