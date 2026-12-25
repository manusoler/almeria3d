import { sanGabriel } from './diezmo-barrio-gabriel.js'
import { plazaNinos } from './diezmo-barrio-ninos.js'
import { emparradoDiezmo, indaloDiezmo } from './diezmo-barrio-indalo.js'
import { sierraValenzuela } from './diezmo-barrio-sierra.js'

export function* diezmoBarrio(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  sanGabriel(world)
  yield
  plazaNinos(world)
  yield
  indaloDiezmo(world)
  yield
  emparradoDiezmo(world)
  yield
  sierraValenzuela(world)
  yield
}
