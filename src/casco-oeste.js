import { cerro } from './casco-oeste-cristobal.js'
import { murallaJayran } from './casco-oeste-jayran.js'
import { patioDeArmas } from './casco-oeste-castillo.js'
import { patioAlberca } from './casco-oeste-alberca.js'
import { casasArabes } from './casco-oeste-casas.js'
import { palacio } from './casco-oeste-palacio.js'
import { yacimiento } from './casco-oeste-yacimiento.js'
import { jardinesHoya } from './casco-oeste-hoya.js'
import { parqueSalmeron } from './casco-oeste-parque.js'
import { hospitalProvincial } from './casco-oeste-hospital.js'
import { casaJardinero } from './casco-oeste-reina.js'
import { subdelegacion } from './casco-oeste-defensa.js'
import { vistasAlcazaba } from './vistas-alcazaba.js'
import { escalerasAlmedina } from './escaleras-almedina.js'
import { casasAlmedina } from './casas-almedina.js'
import { teteriasAlmedina } from './teterias-almedina.js'
import { paseoAlmedina } from './paseo-almedina.js'

// Accesos de la Alcazaba, la Almedina y La Hoya.
export function* cascoOeste(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  cerro(world)
  yield
  yield* murallaJayran(world)
  yield
  vistasAlcazaba(world.city)
  yield* escalerasAlmedina(world)
  yield* casasAlmedina(world.city)
  teteriasAlmedina(world.city)
  yield* paseoAlmedina(world)
  yield
  patioDeArmas(world)
  yield
  patioAlberca(world)
  yield
  casasArabes(world)
  yield
  palacio(world)
  yield
  yield* yacimiento(world)
  yield
  yield* jardinesHoya(world)
  yield
  parqueSalmeron(world)
  yield
  hospitalProvincial(world)
  yield
  casaJardinero(world)
  yield
  subdelegacion(world)
  yield
}
