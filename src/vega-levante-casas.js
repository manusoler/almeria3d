import { bounds, offset } from './math.js'
import { libre } from './levante-arquitectura.js'

// Solo se añaden parcelas en huecos libres, con
// el primer lado hacia la entrada y la colisión del edificio del motor.
export function casaLibre(city,x,z,w,d,a,levels,type='house'){
  if(!libre(city,x,z,w,d,a))return
  const points=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>offset([x,z],u*w/2,v*d/2,a))
  city.addBuilding({points,type,levels,height:levels*3.1},bounds(points))
  return city.buildings.at(-1)
}
