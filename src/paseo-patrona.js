import { casasSeneca } from './casas-seneca.js'
import { offset } from './math.js'
import { paseoBarrio, proponerPaseo } from './paseo-barrio.js'
import { enSeneca } from './paseo-seneca.js'
import { walkingPath } from './paseos.js'
import { glorieta } from './plaza-virgen.js'

const calle='Calle Séneca',plaza='Plaza de la Virgen del Mar'
// El último tramo de Séneca gira unos grados antes de Martínez Almagro.
export const enSenecaBaja=(u,v)=>offset([-112.25,255.98],u,v,Math.atan2(4.87,18.75))
export const enGlorieta=(u,v)=>offset(glorieta,u,v,glorieta[2])

export function* paseoPatrona(city){
  if(!city.survey)return
  const barrio='Centro',centro=city.vistasBarrio.get(barrio)
  const puerta=centro?.get('PuertaRock'),jardines=centro?.get('JardinesMar'),templo=centro?.get('VirgenMar')
  if(!puerta?.parkWalk || !puerta.streetWalk || !jardines?.parkWalk || !templo?.streetWalk)return
  const {torre,baja}=yield* casasSeneca(city)
  if(!torre || !baja)return
  yield

  const zona=paseoBarrio(city,barrio,18.417)
  const p=enSeneca,q=enSenecaBaja,g=enGlorieta
  // Cruzar por el paso de las guitarras y seguir la acera de los pares.
  // Al norte de la esquina Martínez Almagro es peatonal. Por ahí se
  // entra en la plaza sin pisar el carril que baja hacia Gravina.
  const camino=[
    p(28.153,1.9),p(28.153,0),p(28.153,-1.839),p(33,-1.85),p(36.6,-1.85),
    q(-1.2,-1.8),q(4,-1.8),q(9,-1.8),q(13.3,-1.8),q(17.3,-1.85),
    q(18.5,-3.3),q(21.6,-2.3),q(23.8,.6),
    g(-3.6,-35.6),g(1.5,-35),g(2.8,-31),g(2.8,-20),jardines.access,
    // Rodear el vaso de la fuente por el lado del templo, entre el
    // final del seto y el ficus, y bajar junto al costado de la nave.
    g(2.948,-4.573),g(6.2,-4.9),g(11.5,-4.6),g(14.2,1.5),g(14.9,9),g(16.5,11.5),g(22,15),
    templo.access]
  const cruce=camino.slice(0,3),coche=puerta.streetWalk.points.slice(0,-2)
  function vista(key,nombre,i,frente,pitch){
    return zona.vista(key,nombre,camino[i],frente,pitch,[cruce[1],...camino.slice(i<2?0:2,i)])
  }

  // El paseo empieza en el paso de peatones, a dos metros de la puerta
  // del pub, donde el rótulo de las guitarras ya no tapa la calle.
  const inicio=zona.vista('SenecaAbajo','Séneca hacia la plaza de la Virgen del Mar',camino[0],q(12,.4),-.094,coche)
  zona.vista('PortonSeis','El portón del 6 de Séneca',p(30.6,1.9),p(29.7,-2.5),-.227,[cruce[1],camino[0]])
  vista('TorreCinco','La casa escalonada del 5',3,q(-2.4,2.9),-.497)
  vista('RejasTres','Las rejas voladas del 3',6,q(6.6,2.9),-.341)
  vista('EsquinaCatorce','La esquina de Séneca con la plaza',9,q(14.1,3.6),-.312)
  zona.vista('FicusMar','El paseo de ficus hacia la fuente',camino[14],g(2.7,-9),-.046,
    [jardines.streetWalk.points[0],jardines.access,camino[16],camino[15]])
  const llegada=templo.streetWalk.points.slice(0,-1)
  zona.vista('CostadoMar','El costado del santuario',camino[20],g(17.2,13.5),-.137,
    [...llegada,templo.access,...camino.slice(21,25).reverse()])
  const fin=zona.vista('PortadaMar','La portada de la Virgen del Mar',templo.access,templo.face,templo.pitch,llegada)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...camino.slice(1,10))
  r.leg('Calle Martínez Almagro',...camino.slice(10,13))
  r.leg(plaza,...camino.slice(13))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPatrona',hour:inicio.hour,
    from:'Psychedelic Rock Bar',to:'Santuario de la Virgen del Mar',
    aliases:'Centro Séneca Martínez Almagro Santo Domingo Patrona ficus fuente Milagro',
    hint:'Cruza frente a las guitarras, baja por los pares de Séneca y entra en la plaza entre los ficus. Rodea la fuente hasta la portada del santuario.'}
  proponerPaseo(city,p(30.6,1.9),barrio,'PortadaMar','GPS a la Virgen del Mar')
  // La vuelta completa de Séneca y las llegadas de Gravina y del claustro
  // comparten esta red. Así el GPS no vuelve a la calzada entre ellas.
  const ramales=[[calle,...puerta.parkWalk.points,camino[0]],[plaza,...jardines.parkWalk.points.slice(-13)]]
  if(templo.parkWalk)ramales.push(['Escuela de Arte',...templo.parkWalk.points.slice(-5)])
  yield* zona.enlazar(paseo,[cruce],ramales)
}
