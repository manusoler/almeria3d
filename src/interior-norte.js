import { sanLuisGonzaga } from './interior-norte-gonzaga.js'
import { parqueAlhadra, plazaCuevas } from './interior-norte-plazas.js'
import { casasRegiones, centroIsidro } from './interior-norte-regiones.js'
import { sanIndalecio } from './interior-norte-seminario.js'
import { villablanca } from './interior-norte-villablanca.js'

export function* interiorNorte(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  sanIndalecio(world)
  yield
  if(world.city.survey){
    plazaCuevas(world)
    yield
    sanLuisGonzaga(world)
    yield
  }
  parqueAlhadra(world)
  yield
  villablanca(world)
  yield
  casasRegiones(world)
  yield
  centroIsidro(world)
  yield
}
