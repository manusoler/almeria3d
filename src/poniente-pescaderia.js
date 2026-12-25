import { socorro } from './poniente-pescaderia-socorro.js'
import { patioChanca } from './poniente-pescaderia-patio.js'
import { anclaDelMar } from './poniente-pescaderia-ancla.js'
import { comerciosDelAncla } from './poniente-pescaderia-comercios.js'
import { pabellonMunicipal } from './poniente-pescaderia-pabellon.js'
import { plazaPescadores } from './poniente-pescaderia-ruano.js'
import { cordoneros } from './poniente-pescaderia-cordoneros.js'
import { varadero } from './poniente-pescaderia-varadero.js'
import { familiaMarinera } from './poniente-pescaderia-familia.js'
import { casaDelMar } from './poniente-pescaderia-mar.js'

export function* ponientePescaderia(world){
  socorro(world.city)
  yield
  patioChanca(world)
  yield
  anclaDelMar(world)
  yield
  comerciosDelAncla(world)
  yield
  pabellonMunicipal(world.city)
  yield
  plazaPescadores(world)
  yield
  cordoneros(world)
  yield
  varadero(world)
  yield
  familiaMarinera(world)
  yield
  casaDelMar(world)
  yield
}
