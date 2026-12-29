// Ejecutar con node tools/medir-paseo.mjs. Aislar el dibujo de las
// baldosas del paseo marítimo con luz blanca y sin obstáculos ni pendientes.
import { Mesh, M } from '../src/mesh.js'
import { mix, smooth } from '../src/math.js'
import { motorDetalle } from './motor-detalle.mjs'

const width=477,height=268
const r=await motorDetalle(width,height,128,[])
const m=new Mesh(1200),car={yaw:0,lights:false,speed:0}
for(let l=-3.122;l<3.498;l+=1.619){
  const h=Math.min(3.498,l+1.619)
  for(let u=-6;u<50;u++){
    m.quad([h,0,-u],[h,0,-u-1],[l,0,-u-1],[l,0,-u],
      0xffffff,M.maritime,[u/3.05,l/3.05,(u+1)/3.05,h/3.05],[0,1,0])
  }
}
const scene=[{mesh:r.upload(m)}]
r.shade=()=>r.color.set([255,255,255,0,0,0])

// Cortar el rayo de la cámara con el plano Y=0 y medir en losas.
// Igual que en el material 92 de shaders.js, la onda es triangular.
function punto(x,y){
  const dx=(x-r.hx)/r.focal,dy=(r.hy-y)/r.focal
  const d=-r.eye[1]/(r.cam[1]+r.up[1]*dy)
  const u=-(r.eye[2]+d*(r.cam[2]+r.right[2]*dx+r.up[2]*dy))*8/3.05
  const v=(r.eye[0]+d*(r.cam[0]+r.right[0]*dx+r.up[0]*dy))*8/3.05
  return [u,v,u+.54*(1-Math.abs(2-(v-4*Math.floor(v/4))))]
}

// Aproximar fwidth por diferencias con los centros vecinos. La referencia
// es la proporción de rojo, antes de añadir juntas, grano e iluminación.
function referencia(x,y){
  const [u,v,w]=punto(x,y),[u1,v1,w1]=punto(x+1,y),[u2,v2,w2]=punto(x,y+1)
  const du=Math.abs(u-u1)+Math.abs(u-u2),dv=Math.abs(v-v1)+Math.abs(v-v2)
  const aa=Math.min(.49,Math.max(.006,Math.abs(w-w1)+Math.abs(w-w2)))
  const diagonal=.5+.5*Math.min(1,Math.max(-1,(Math.abs(w-Math.floor(w)-.5)-.24)/aa))
  return mix(diagonal,.52,smooth(.18,.67,Math.hypot(du,dv)))
}

// Los dos canales comparten la misma iluminación y la misma junta.
// Despejar la mezcla entre crema (240,207) y rojo (195,101) a partir de R/B.
function rojo(pixel){
  const r=pixel&255,b=pixel>>>16&255
  return Math.min(1,Math.max(0,(207*r-240*b)/(106*r-45*b)))
}

const last=new Float32Array(width*height).fill(NaN)
let total=0,pairs=0,spatial=0,temporal=0
for(let n=0;n<24;n++){
  const eye=[.3,1.98,-.126*n],target=[eye[0]+.29*Math.sin(n/11),eye[1]-.23,eye[2]-1]
  r.drawFrame(scene,{eye,target,fov:1.04},car,2,17)
  for(let i=0;i<r.buf.length;i++){
    if(!r.z[i]){last[i]=NaN;continue}
    const e=rojo(r.buf[i])-referencia(i%width+.5,Math.floor(i/width)+.5)
    spatial+=Math.abs(e);total++
    if(Number.isFinite(last[i])){
      temporal+=Math.abs(e-last[i]);pairs++
    }
    last[i]=e
  }
}
if(!total || !pairs || !Number.isFinite(spatial+temporal))throw Error('No se pudo comparar el pavimento.')
console.table([{vistas:24,píxeles:total,pares:pairs,
  'error medio':+(spatial/total).toFixed(4),'cambio del error':+(temporal/pairs).toFixed(4)}])
