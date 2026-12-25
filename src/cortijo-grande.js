import { portalesCajal } from './cortijo-grande-cajal.js'
import { plazaAlbaida } from './cortijo-grande-albaida.js'
import { marinaEspañola } from './cortijo-grande-marina.js'
import { plazaDalias } from './cortijo-grande-dalias.js'
import { centroMujer } from './cortijo-grande-mujer.js'
import { talleresNogal } from './cortijo-grande-nogal.js'
import { coscoja } from './cortijo-grande-coscoja.js'

// Bloques residenciales y avenidas de Cortijo Grande.
export function* cortijoGrande(world){
  portalesCajal(world.city)
  yield
  plazaAlbaida(world)
  yield
  marinaEspañola(world)
  yield
  plazaDalias(world)
  yield
  centroMujer(world)
  yield
  talleresNogal(world)
  yield
  coscoja(world)
  yield
}
