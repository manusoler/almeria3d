import { importPlan } from './landmark-mesh.js'

// Construye un edificio singular a partir de su plano, lejos del bucle de
// dibujo. Devuelve los vértices y los índices sin copiarlos.
self.onmessage=({data:{id,plan}})=>{
  try{
    const mesh=importPlan(plan).build()
    const vertices=mesh.bytes.buffer,indices=mesh.indices.buffer
    self.postMessage({id,vertices,indices,n:mesh.n,count:mesh.count},[vertices,indices])
  }catch(error){
    self.postMessage({id,error:String(error?.message||error)})
  }
}
