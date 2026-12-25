import { casaTorres } from './levante-torres.js'
import { losPartidores, madreDeDios } from './levante-templos.js'
import { alhadra } from './levante-alhadra.js'
import { matematicas } from './levante-ual.js'
import { arabe } from './levante-agua.js'
import { anfiteatro } from './levante-gradas.js'
import { laguna } from './levante-laguna.js'
import { boticario } from './levante-boticario.js'
import { chales } from './levante-costa.js'
import { jairan } from './levante-jairan.js'
import { cientifico } from './levante-cite.js'
import { historiaNatural } from './levante-pabellon.js'
import { elPuche } from './levante-puche.js'
import { bobar } from './levante-bobar.js'
import { delta } from './levante-delta.js'
import { ecomuseo } from './levante-ecomuseo.js'

// Desde El Puche y la vega hasta las plazas de La Cañada y la costa.
export function* levante(world){
  const {city}=world
  madreDeDios(world)
  casaTorres(world)
  yield
  yield* elPuche(world)
  yield
  yield* bobar(world)
  yield
  yield* ecomuseo(world)
  yield
  if(city.survey){
    yield* delta(world)
    yield
    losPartidores(world)
    yield
    alhadra(world)
    yield
    yield* arabe(world)
    anfiteatro(world)
    yield
    laguna(world)
    yield
    yield* boticario(world)
    yield
  }
  yield* cientifico(world)
  yield
  historiaNatural(world)
  yield
  yield* jairan(world)
  yield
  yield* matematicas(world)
  yield* chales(world)
}
