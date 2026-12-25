import { sanJoaquin } from './poniente-joaquin.js'
import { cuevas } from './poniente-cuevas.js'
import { katiuska } from './poniente-katiuska.js'
import { plazaSanRoque } from './poniente-plaza.js'
import { sanRoque } from './poniente-roque.js'
import { caminoViejo } from './poniente-camino.js'
import { villas } from './poniente-villas.js'
import { entradaCastell, jardinCastell } from './poniente-castell.js'
import { ponientePescaderia } from './poniente-pescaderia.js'

export function* poniente(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  katiuska(city)
  const plaza=sanRoque(city)
  yield
  if(city.survey && plaza)yield* plazaSanRoque(world)
  yield* caminoViejo(world)
  cuevas(world)
  yield
  if(city.survey){
    sanJoaquin(world)
    yield
    yield* villas(city)
    jardinCastell(world)
    yield
    entradaCastell(world)
    yield
  }
  yield* ponientePescaderia(world)
}
