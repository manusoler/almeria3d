import { offset } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'
import { footAccess, linkedWalk, linkFootpaths } from './enlaces-pie.js'
import { connectStreet } from './paseos.js'
import { onCampus as p } from './ual-plan.js'
import { libraryFrame } from './ual-biblioteca.js'
import { paseoRiberaUAL } from './paseo-ribera-ual.js'

// Los paseos terminan en la calle. El tramo entre las dos escalinatas
// se recorre por el eje libre de los vestíbulos, no por el perímetro.
export function* paseosCampus(world,central){
  const {city}=world
  const {access,views,carAccess}=city.entrances.get(19)
  if(!views?.Biblioteca || !views.Aulario)return
  const aula=views.Aulario.access,biblio=views.Biblioteca.access,real=city.survey
  const origen=real?libraryFrame:[5346,1204,-.069]
  const q=(u,v)=>offset(origen,u,v,origen[2])
  const calles=[],salida=(punto,nombre)=>{
    const puerta={description:nombre,access:punto}
    connectStreet(city,puerta,punto)
    if(puerta.streetWalk)calles.push(puerta.streetWalk)
  }
  const frente=real?36.047:17.6795
  const caminos=[
    ['Biblioteca Nicolás Salmerón',biblio,q(0,frente+1.49),q(0,0),q(0,-frente-9.132)],
    ['Rampa de la Biblioteca',biblio,q(5.923,frente+19.414),q(5.923,frente+1.49),q(0,frente+1.49)]
  ]
  salida(access,'Edificio Central')
  salida(biblio,'Biblioteca')
  salida(aula,'Aulario III')
  if(real){
    const norte=p(3.03,-258),cruce=p(3.21,-128.54),sol=p(1.34,3.43)
    const paseo=p(3.12,117),fuente=p(9.24,121.5),parada=p(-4.35,172.265)
    caminos.push(
      ['Paseo de la Universidad',norte,cruce,sol,p(3.8,19.5),p(5.23,82),paseo,fuente],
      ['Paseo de la Biblioteca',cruce,p(80.3,-128.54),biblio],
      ['Aulario III',sol,p(-55,3.43),aula],
      ['Acceso sur',fuente,p(2.88,126.41),p(-1.12,128.76),p(-5.43,136),p(-5.81,144.54),p(-3,158),parada],
      ['Edificio Central',fuente,p(37,121.63),p(61,124.66),p(86,121.911),p(112,119.82),access]
    )
    salida(norte,'Acceso norte')
    salida(parada,'Parada de la Universidad')
    salida(fuente,'Acceso sur')
  }else{
    caminos.push(
      ['Paseo de la Universidad',access,[5378,1265],[5348.65,1268.47],biblio],
      ['Aulario III',biblio,[5300,1241],[5290,1221],[5271,1221],aula]
    )
  }
  if(central)yield* paseoRiberaUAL(world,caminos,calles,central)
  else yield* linkFootpaths(city,[],caminos,calles,()=>false)
  const patio=q(0,0),ruta=linkedWalk(city,aula,patio,true)
  if(!ruta)return
  const parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoCampus',hour:11.72,
    from:'Aulario III',to:'Patio de la Biblioteca',canJoin:city.footpaths.at(-1).canJoin,
    hint:'Busca la Biblioteca Nicolás Salmerón y cruza el vestíbulo hasta el patio',
    aliases:'Universidad de Almería UAL campus paseo aulas'}
  for(const vista of [views.Aulario,views.Biblioteca]){
    vista.streetWalk=footAccess(city,{access:vista.access,district:true})
    vista.continueOnFoot=true
  }
  vistaBarrio(city,'Universidad',{...views.Aulario,key:'AularioIII',description:'Aulario III · Universidad',
    carAccess,parkWalk,hour:parkWalk.hour})
  vistaBarrio(city,'Universidad',{key:'PatioBiblioteca',description:'Patio de la Biblioteca Nicolás Salmerón',
    access:patio,face:q(0,-frente),pitch:-.142,carAccess,parkWalk,hour:parkWalk.hour,continueOnFoot:true,
    streetWalk:footAccess(city,{access:patio,district:true})})
}
