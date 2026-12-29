import { paseoAlmadrabillas } from './paseo-almadrabillas.js'
import { estanque } from './puerto-sur-estanque.js'
import { parque, tolerancia } from './puerto-sur-parque.js'
import { espera, galerias } from './puerto-sur-embarque.js'
import { estacion } from './puerto-sur-estacion.js'
import { piscina } from './puerto-sur-piscina.js'
import { barrasMar } from './barras-mar.js'
import { tinglado } from './puerto-sur-tinglado.js'
import { ribera } from './puerto-sur-ribera.js'

export function* puertoSur(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  yield* estacion(world)
  yield* galerias(world)
  if(city.survey){
    espera(world)
    ribera(world)
  }
  yield
  yield* tinglado(world)
  tolerancia(world)
  yield
  yield* paseoAlmadrabillas(city)
  parque(world)
  yield
  estanque(world)
  yield
  if(city.survey)yield* piscina(world)
  yield* barrasMar(world)
}
