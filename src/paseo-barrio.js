import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { districtEntry } from './rincones.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// Las calles peatonales contiguas comparten muchos tramos de
// aproximación. Reunir sus portales antes de buscar los cruces para
// evitar una copia de todas las calles anteriores con cada paseo.
export function* enlazarPeatonales(world,...recorridos){
  const rutas=[],calles=[],ramales=new Set()
  for(const crear of recorridos){
    const tramo=yield* crear(world)
    if(tramo){
      rutas.push(tramo.paseo)
      calles.push(...tramo.calles)
      for(const ramal of tramo.paseo.ramales)ramales.add(ramal)
    }
    yield
  }
  if(rutas.length)yield* linkFootpaths(world.city,rutas,ramales,calles,()=>false)
}

// Al terminar una etapa se puede seguir a pie con el mismo reloj y
// el mismo coche. El jugador decide si quiere activar el siguiente GPS.
export function proponerPaseo(city,access,barrio,fin,label){
  city.enlacesBarrio??=[]
  city.enlacesBarrio.push({access,goal:districtEntry(barrio,fin),label})
}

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
