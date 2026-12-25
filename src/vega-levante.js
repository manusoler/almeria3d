import { guillen } from './vega-levante-guillen.js'
import { indalarco } from './vega-levante-indalarco.js'
import { mami } from './vega-levante-mami.js'
import { gaspar } from './vega-levante-gaspar.js'
import { ferrer } from './vega-levante-ferrer.js'
import { cortijillos } from './vega-levante-cortijillos.js'
import { llanos } from './vega-levante-llanos.js'

// Desde la margen oriental del Andarax hasta Los Llanos de La Cañada.
export function* vegaLevante(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  guillen(world)
  yield
  if(world.city.survey){
    yield* indalarco(world)
    yield* mami(world)
    gaspar(world)
    yield
    yield* ferrer(world)
    yield* cortijillos(world)
    yield* llanos(world)
  }else yield* mami(world)
}
