import { colegioEuropa } from './norte-urbano-europa.js'
import { eucalipto } from './norte-urbano-eucalipto.js'
import { elSanto } from './norte-urbano-santo.js'
import { patioMoreda } from './norte-urbano-moreda.js'
import { lasCruces } from './norte-urbano-cruces.js'

export function* norteUrbano(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  colegioEuropa(world)
  yield
  yield* eucalipto(world)
  yield
  yield* elSanto(world)
  yield
  patioMoreda(world)
  yield
  yield* lasCruces(world)
  yield
}
