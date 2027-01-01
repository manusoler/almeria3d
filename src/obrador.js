import { Mesh } from './mesh.js'
import { exportPlan } from './landmark-mesh.js'

// Un hilo de trabajo para los planos de los edificios singulares, que no
// dependen de la ciudad. La construcción urgente y los navegadores sin
// Worker siguen usando el hilo principal. Un solo encargo a la vez limita
// la memoria que hay en tránsito.
export const REMOTE_MIN=2048
export class Obrador {
  constructor(make=defaultWorker){
    this.worker=null
    this.make=make
    this.job=null
    this.next=1
    this.failed=false
  }
  get idle(){return !this.failed && !this.job}
  // Devuelve false si hay que construirlo aquí. `done` recibe la malla.
  request(obj,done){
    if(this.failed || this.job)return false
    const plan=exportPlan(obj.plan)
    if(!plan)return false
    try{
      this.worker??=this.start()
      if(!this.worker)return false
      this.job={id:this.next++,obj,done}
      this.worker.postMessage({id:this.job.id,plan})
      return true
    }catch{
      this.fail()
      return false
    }
  }
  start(){
    const worker=this.make()
    if(!worker){this.failed=true;return null}
    worker.onmessage=({data})=>{
      const job=this.job
      if(!job || data.id!==job.id)return
      this.job=null
      if(data.error)return this.fail(job)
      const mesh=new Mesh(1,3)
      mesh.bytes=new Uint8Array(data.vertices)
      mesh.floats=new Float32Array(data.vertices)
      mesh.capacity=mesh.n=data.n
      mesh.indices=new (data.short?Uint16Array:Uint32Array)(data.indices)
      mesh.count=data.count
      job.done(job.obj,mesh)
    }
    worker.onerror=worker.onmessageerror=event=>{
      event?.preventDefault?.()
      this.fail(this.job)
    }
    return worker
  }
  // A partir de un fallo, todo vuelve a construirse en el hilo principal.
  fail(job=this.job){
    this.failed=true
    this.job=null
    if(job)job.obj.remote=false
    this.close()
  }
  close(){
    if(this.worker){
      this.worker.onmessage=this.worker.onerror=this.worker.onmessageerror=null
      this.worker.terminate()
    }
    if(this.url)URL.revokeObjectURL(this.url)
    this.worker=this.url=this.job=null
  }
}

function defaultWorker(){
  if(typeof Worker==='undefined' || typeof document==='undefined')return null
  if(globalThis.ALMERIA_BUILDER){
    this.url=URL.createObjectURL(new Blob([globalThis.ALMERIA_BUILDER],{type:'text/javascript'}))
    return new Worker(this.url)
  }
  // La copia portátil y la web llevan el código incluido. Desde el
  // código fuente se carga como módulo.
  if(globalThis.ALMERIA_FILES)return null
  return new Worker('src/landmark-worker.js',{type:'module'})
}
