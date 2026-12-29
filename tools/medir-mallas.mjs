import { presets } from '../src/render.js'
import { groupBounds } from '../src/frustum.js'

// Una actualización de una malla dinámica sustituye los datos anteriores.
// Las referencias débiles permiten medir sin prolongar la vida de las mallas.
function contador(){
  const sizes=new WeakMap()
  return {
    bytes:0,peak:0,
    registrar(mesh,bytes=mesh.bytes){
      this.bytes+=bytes-(sizes.get(mesh)||0)
      this.peak=Math.max(this.peak,this.bytes)
      sizes.set(mesh,bytes)
    },
    retirar(mesh){
      if(!sizes.has(mesh))return false
      this.bytes-=sizes.get(mesh)
      return sizes.delete(mesh)
    }
  }
}

// Solo se instala en la copia de diagnóstico. Los dos motores llaman a
// update tanto al crear la malla como al cambiar su tamaño.
export function observarMallas(engine){
  const stats=contador(),{update,free}=engine
  stats.projection=0
  stats.bounds=contador()
  engine.update=function(mesh,...args){
    const result=update.call(this,mesh,...args)
    stats.registrar(mesh)
    // Los límites de los grupos de triángulos se guardan aparte de
    // los vértices e índices. Al moverlos sin cambiar el número de
    // caras, updateVertices mantiene el mismo tamaño de los límites.
    if(mesh.bounds)stats.bounds.registrar(mesh,mesh.bounds.byteLength)
    else if(stats.bounds.bytes)stats.bounds.retirar(mesh)
    // El motor por software reutiliza un único búfer para todas las mallas.
    // Se conserva al liberar una de ellas. Anotar sólo el tamaño.
    stats.projection=this.vertex?.byteLength||0
    return result
  }
  engine.free=function(mesh){
    const result=free.call(this,mesh)
    stats.retirar(mesh)
    stats.bounds.retirar(mesh)
    return result
  }
  return stats
}

// Mismo empaquetado y descarte por grupos que en WebGL, sin enviar
// datos a la gráfica ni retener los vértices en JavaScript.
export function medirMallas(quality=0){
  return {
    ...contador(),
    gl:true,supportProbe:true,quality,profile:presets[quality],width:1357,height:627,
    upload(m,dynamic=false){
      const {vertices,indices}=m.data()
      const packed=!dynamic && m.n<=65535?new Uint16Array(indices):indices
      const bytes=vertices.byteLength+packed.byteLength
      const mesh={count:m.count,bytes,groups:dynamic?null:groupBounds(m)}
      this.registrar(mesh)
      return mesh
    },
    free(mesh){
      if(!mesh)return
      if(!this.retirar(mesh))throw Error('La malla no pertenece al medidor o ya se ha liberado.')
    },
    render(){}
  }
}
