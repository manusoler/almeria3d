import { villaMunoz } from './molinos-barrio-casa.js'
import { magdalena } from './molinos-barrio-magdalena.js'
import { chocillas } from './molinos-barrio-chocillas.js'
import { beltraneja, paseoIngenio } from './molinos-barrio-ingenio.js'
import { fosforito } from './molinos-barrio-fosforito.js'

export function* molinosBarrio(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  magdalena(world)
  yield
  villaMunoz(world)
  yield
  chocillas(world)
  fosforito(world)
  yield
  beltraneja(world)
  paseoIngenio(world)
  yield
}
