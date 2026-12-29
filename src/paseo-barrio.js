import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// La ficha, el GPS desde el coche y el paseo a pie comparten la misma
// llegada. Los cruces se definen de acera a acera, con el eje en medio.
export function paseoBarrio(city,barrio,hour){
  const calles=[]
  function llegar(v,desde){
    Object.assign(v,{carAccess:desde[0],continueOnFoot:true})
    connectStreet(city,v,...desde)
    if(v.streetWalk)calles.push(v.streetWalk)
    return v
  }
  function vista(key,description,access,face,pitch,desde,extra={}){
    const v=llegar({key,description,access,face,pitch,hour,...extra},desde)
    if(vistaBarrio(city,barrio,v))return city.vistasBarrio.get(barrio).get(key)
  }
  function* enlazar(paseo,cruces=[],ramales=[]){
    city.net.assignCrossings(cruces.map(t=>t[1]))
    const paso=(x,z)=>cruces.some(t=>nearest(x,z,t[0],t.at(-1)).d<1.239)
    const rutas=Array.isArray(paseo)?paseo:[paseo]
    yield* linkFootpaths(city,rutas,ramales,calles,paso)
  }
  return {llegar,vista,enlazar,calles}
}
