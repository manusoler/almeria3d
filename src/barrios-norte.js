import { losAlmendros } from './barrios-norte-almendros.js'
import { juegosAmatisteros } from './barrios-norte-amatisteros.js'
import { parqueBernardino } from './barrios-norte-bernardino.js'
import { sanAgustin } from './barrios-norte-franciscanos.js'
import { murallaFuentecica } from './barrios-norte-fuentecica.js'
import { fuentesNorte } from './barrios-norte-fuentes.js'
import { huertosNorte } from './barrios-norte-huertos.js'
import { mercadoAngeles } from './barrios-norte-mercado.js'
import { molineta } from './barrios-norte-molineta.js'
import { cruzCaravaca, derechosHumanos } from './barrios-norte-plazas.js'
import { aveMaria } from './barrios-norte-quemadero.js'
import { refineriaRomero } from './barrios-norte-romero.js'
import { sanJoseBarrioAlto } from './barrios-norte-san-jose.js'
import { torreCardenas } from './barrios-norte-torre.js'
import { villaCecilia } from './barrios-norte-villa.js'

// Hitos de los barrios situados entre la Rambla de Belén y Torrecárdenas.
export function* barriosNorte(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  torreCardenas(world)
  yield
  refineriaRomero(world)
  yield
  yield* parqueBernardino(world)
  if(world.city.survey){
    villaCecilia(world)
    yield
    mercadoAngeles(world)
    sanJoseBarrioAlto(world)
    yield
    sanAgustin(world)
    yield
    losAlmendros(world)
    yield
    yield* fuentesNorte(world)
  }
  yield* huertosNorte(world)
  aveMaria(world)
  yield
  yield* juegosAmatisteros(world)
  cruzCaravaca(world)
  yield
  derechosHumanos(world)
  yield
  yield* molineta(world)
  yield* murallaFuentecica(world)
}
