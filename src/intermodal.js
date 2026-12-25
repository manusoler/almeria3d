import { pieza, planta } from './intermodal-planta.js'
import { cristal, edificio, estacion, horaIntermodal, lucernarios } from './intermodal-estacion.js'
import { vestibulo } from './intermodal-vestibulo.js'
import { patio } from './intermodal-darsenas.js'
import { plaza } from './intermodal-plaza.js'
import { vistaBarrio } from './vistas-barrio.js'

export function* intermodal(world){
  const s=planta(world)
  if(!s)return
  const {city,p,b,real}=s
  if(real)b.modelo=(m,b,city,detalle)=>edificio(m,b,city,detalle,s)
  else pieza(s,19,23,71,686,estacion)
  horaIntermodal(s)
  yield
  pieza(s,-15,25,22,487,lucernarios)
  pieza(s,-15,25,22,481,cristal,0,true)
  yield
  pieza(s,-14,27,42,211,vestibulo)
  yield
  yield* patio(s)
  pieza(s,-34,24,34,245,plaza)
  yield
  const carAccess=[680,586]
  vistaBarrio(city,'Oliveros',{key:'Intermodal',description:'Estación Intermodal',
    access:real?p(-44.592,-1.422):p(-51.51,8.086),face:p(-29.44,3.376),pitch:-.212,hour:15.422,carAccess})
  vistaBarrio(city,'Oliveros',{key:'Taquillas',description:'Vestíbulo de la Intermodal',
    access:p(-19.459,6.273),face:p(-11.411,17.101),pitch:-.121,hour:12.46,carAccess})
  vistaBarrio(city,'Oliveros',{key:'Darsenas',description:'Intermodal · Dársenas de autobuses',
    access:p(18.793,2.213),face:p(23.433,8.899),pitch:-.094,hour:13.21,carAccess})
  vistaBarrio(city,'Oliveros',{key:'PatioIntermodal',description:'Intermodal · Andén de embarque',
    access:p(52.837,54.117),face:p(43.264,50.453),pitch:-.073,hour:11.86,carAccess})
}
