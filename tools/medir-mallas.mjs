import { presets } from '../src/render.js'
import { groupBounds } from '../src/frustum.js'
import { compact } from '../src/compact.js'
import { packVertices } from '../src/vertice.js'

// Una actualización de una malla dinámica sustituye los datos anteriores.
// Las referencias débiles permiten medir sin prolongar la vida de las mallas.
function contador(){
  let sizes=new WeakMap()
  return {
    bytes:0,peak:0,
    vaciar(){this.bytes=0;sizes=new WeakMap()},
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
  const stats=contador(),{update,free,release,restoreMesh,unload}=engine
  stats.projection=0
  stats.bounds=contador()
  engine.update=function(mesh,...args){
    const result=update.call(this,mesh,...args)
    // Una malla con copia compacta se sube cuando se ve por primera vez.
    if(this.gl && mesh.generation!==this.generation)stats.retirar(mesh)
    else stats.registrar(mesh)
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
  if(unload)engine.unload=function(mesh){
    unload.call(this,mesh)
    if(mesh?.generation!==this.generation)stats.retirar(mesh)
  }
  engine.free=function(mesh){
    const result=free.call(this,mesh)
    stats.retirar(mesh)
    stats.bounds.retirar(mesh)
    return result
  }
  if(release)engine.release=function(...args){
    release.apply(this,args)
    stats.vaciar()
  }
  if(restoreMesh)engine.restoreMesh=function(mesh){
    restoreMesh.call(this,mesh)
    stats.registrar(mesh)
  }
  return stats
}

// Mismo empaquetado y descarte por grupos que en WebGL, sin enviar
// datos a la gráfica. En la prueba de memoria sí incluir las copias
// compactas que recibiría el recolector de JavaScript.
export function medirMallas(quality=0,recuperacion=false){
  return {
    ...contador(),
    savedBytes:0,
    gl:true,supportProbe:true,quality,profile:presets[quality],width:1357,height:627,
    upload(m,dynamic=false,transient=false){
      let {vertices,indices}=m.data()
      if(!dynamic)vertices=packVertices(vertices)?.vertices||vertices
      const packed=!dynamic && m.n<=65535 && indices.BYTES_PER_ELEMENT!==2?new Uint16Array(indices):indices
      const bytes=vertices.byteLength+packed.byteLength
      const mesh={count:m.count,bytes,groups:dynamic?null:groupBounds(m)}
      if(recuperacion && !dynamic && !transient){
        mesh.saved={vertices:compact(vertices),indices:compact(packed,true)}
        this.savedBytes+=mesh.saved.vertices.byteLength+mesh.saved.indices.byteLength
      }
      this.registrar(mesh)
      return mesh
    },
    free(mesh){
      if(!mesh)return
      if(!this.retirar(mesh))throw Error('La malla no pertenece al medidor o ya se ha liberado.')
      if(mesh.saved){
        this.savedBytes-=mesh.saved.vertices.byteLength+mesh.saved.indices.byteLength
        mesh.saved=null
      }
    },
    render(){}
  }
}
