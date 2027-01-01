import { importPlan } from './landmark-mesh.js'

// Construye un edificio singular a partir de su plano, lejos del bucle de
// dibujo. Devuelve los vértices y los índices sin copiarlos.
self.onmessage=({data:{id,plan}})=>{
  try{
    const mesh=importPlan(plan).build()
    // Los índices pueden ser de 16 o de 32 bits y ocupar parte de un búfer.
    const {vertices:view,indices:list}=mesh.data()
    const vertices=view.slice().buffer,indices=list.slice().buffer
    self.postMessage({id,vertices,indices,n:mesh.n,count:mesh.count,short:list.BYTES_PER_ELEMENT===2},[vertices,indices])
  }catch(error){
    self.postMessage({id,error:String(error?.message||error)})
  }
}
