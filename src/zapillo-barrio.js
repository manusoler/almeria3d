import { mercadilloZapillo } from './zapillo-barrio-mercadillo.js'
import { balneario } from './zapillo-barrio-balneario.js'
import { comerciosPalmeral } from './zapillo-barrio-palmeral.js'
import { avenidaMadrid } from './zapillo-barrio-madrid.js'

// Mercados y calles comerciales de los barrios del litoral.
export function* zapilloBarrio(world){
  yield* mercadilloZapillo(world)
  balneario(world)
  yield
  comerciosPalmeral(world.city)
  yield
  avenidaMadrid(world.city)
  yield
}
