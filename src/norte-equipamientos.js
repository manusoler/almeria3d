import { titoPedro } from './norte-equipamientos-tito.js'
import { bomberos } from './norte-equipamientos-bomberos.js'
import { juegosCal } from './norte-equipamientos-cal.js'
import { almendros } from './norte-equipamientos-almendros.js'
import { anfiteatroRambla } from './norte-equipamientos-rambla.js'
import { colegioIndalo } from './norte-equipamientos-indalo.js'

// Equipamientos y espacios de uso público en el norte del casco urbano.
export function* norteEquipamientos(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  yield* titoPedro(world)
  yield
  bomberos(world)
  yield
  yield* juegosCal(world)
  yield
  yield* almendros(world)
  yield
  yield* anfiteatroRambla(world)
  yield
  yield* colegioIndalo(world)
  yield
}
