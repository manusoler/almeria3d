import { parqueTrafico } from './comercios-norte-trafico.js'
import { tiendasNorte, vistasTiendas } from './comercios-norte-tiendas.js'
import { laEsperanza } from './comercios-norte-esperanza.js'
import { curvaJuana } from './comercios-norte-juana.js'
import { bedar } from './comercios-norte-bedar.js'
import { plazasInfantiles } from './comercios-norte-parques.js'
import { edificiosComerciales } from './edificios-comerciales.js'

export function* comerciosNorte(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  yield* parqueTrafico(world)
  yield
  tiendasNorte(world.city)
  yield
  vistasTiendas(world.city)
  yield
  yield* laEsperanza(world)
  yield
  yield* curvaJuana(world)
  yield
  yield* bedar(world)
  yield
  yield* plazasInfantiles(world)
  yield
  yield* edificiosComerciales(world)
}
