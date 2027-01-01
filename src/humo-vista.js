import { Mesh,M,STRIDE,UP } from './mesh.js'
import { cross,diff,unit } from './math.js'
import { densidad } from './humo.js'
import { lighting } from './render.js'

// Con WebGL el humo tiene su propio pase y basta con entregarle los datos. El
// dibujo por software usa discos difuminados con la misma física. Dibuja la
// mitad, dos seguidas de cada cuatro para que humeen las dos ruedas, y las
// hace más opacas. Con todas, la imagen tardaría un 50 % más.
export class HumoView{
  constructor(renderer){
    this.r=renderer
    this.mesh=renderer.nube?null:new Mesh(512)
    this.gpu=null
  }
  draw(items,h,camera,hour){
    if(!h?.n)return
    if(!this.mesh){
      items.push({humo:h,blend:true})
      return
    }
    const m=this.mesh,{eye}=camera
    const frente=unit(diff(camera.target,eye)),lado=unit(cross(frente,[0,1,0])),alto=cross(lado,frente)
    const lejos=p=>(p.x-eye[0])*frente[0]+(p.y-eye[1])*frente[1]+(p.z-eye[2])*frente[2]
    // Ese material suma luz propia. Descontarla para que oscurezca de noche.
    const {ambient,direct}=lighting(hour,camera.room)
    const color=ambient.map((v,i)=>[226,229,234][i]*Math.min(1,Math.sqrt((v+direct[i]*.62)/(v+1))))
    const cola=h.bocanadas.filter(p=>p.serie%4<2).map(p=>({p,d:lejos(p)}))
    m.clear()
    for(const {p,d} of cola.sort((a,b)=>b.d-a.d)){
      const opaco=(1-Math.exp(-densidad(p)*p.r*2.6))*Math.min(1,Math.max(0,(d-.4)/3))
      if(opaco<.01)continue
      const r=p.r*1.3+p.largo*.5
      const q=(s,t)=>[p.x+(lado[0]*s+alto[0]*t)*r,p.y+(lado[1]*s+alto[1]*t)*r,p.z+(lado[2]*s+alto[2]*t)*r]
      m.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),color,M.shade,undefined,UP)
      for(let j=m.n-4;j<m.n;j++)m.bytes[j*STRIDE+19]=Math.round(255*opaco)
    }
    if(!m.count)return
    if(this.gpu)this.r.update(this.gpu,m,true)
    else this.gpu=this.r.upload(m,true)
    items.push({mesh:this.gpu,blend:true,aire:true})
  }
}
