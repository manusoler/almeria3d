// Ejecutar con node tools/medir-bajos.mjs. Medir solo la planta baja
// frontal, con la misma cámara en las versiones próxima y lejana.
import { drawBuilding } from '../src/buildings.js'
import { Mesh } from '../src/mesh.js'
import { diferenciaRGB, motorDetalle } from './motor-detalle.mjs'

const ancho=388,alto=128,focal=232
const motor=await motorDetalle(ancho,alto,512,[
  'levante','centro','zapillo','locales','barrio','vega','ladrillovisto','galerias','cal'
])
const m=new Mesh(3000),ciudad={land:{base:()=>0}},coche={yaw:0,lights:false,speed:0}
const fondos=new Uint32Array(ancho*alto)
function finca(w,seed){
  const x=1027,z=1320
  const puntos=[[x,z],[x+w,z],[x+w,z-12],[x,z-12]]
  return {cx:x+w*.5,cz:z-6,x0:x,z0:z-12,x1:x+w,z1:z,height:15.9,type:'house',outer:puntos,points:puntos,seed}
}

const medidas=[17,21.5].map(hora=>({hora,vistas:0,error:0,pixeles:0}))
for(let n=0;n<64;n++){
  const w=[12,15,26,28][n%4],b=finca(w,(n*31271+127)%391911)
  const [lejos,cerca]=[false,true].map(detalle=>{
    m.clear()
    drawBuilding(m,b,ciudad,detalle)
    return [{mesh:motor.upload(m)}]
  })
  for(const d of [23,45,79,98,132]){
    const cam={eye:[b.cx,1.66,b.z1+d],target:[b.cx,1.66,b.z1],fov:2*Math.atan(alto*.5/focal)}
    const radio=(w*.5-.1)*focal/d,altura=1.6*focal/d
    for(const t of medidas){
      motor.buf.fill(0xffdfc5a6)
      motor.drawFrame(lejos,cam,coche,14,t.hora)
      fondos.set(motor.buf)
      motor.buf.fill(0xffdfc5a6)
      motor.drawFrame(cerca,cam,coche,14,t.hora)
      for(let y=Math.ceil(alto*.5-altura);y<alto*.5+altura-.5;y++)
        for(let x=Math.ceil(ancho*.5-radio);x<ancho*.5+radio-.5;x++){
          const i=y*ancho+x
          t.error+=diferenciaRGB(fondos[i],motor.buf[i])
          t.pixeles++
        }
      t.vistas++
    }
  }
}
console.table(medidas.map(({hora,vistas,error,pixeles})=>({
  hora,vistas,pixeles,'diferencia RGB':(error/(pixeles*3)).toFixed(3)
})))
