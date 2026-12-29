// Ejecutar con node tools/medir-copas.mjs. Aísla el cambio de detalle sin
// cargar el mapa, instalar un navegador ni tener que alinear dos partidas.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { seedAt } from '../src/math.js'
import { M, Mesh } from '../src/mesh.js'
import { drawProp } from '../src/props.js'
import { SoftwareRenderer } from '../src/software.js'

sharp.concurrency(1)
sharp.cache(false)
const size=256,lado=96
const layers=Array(9).fill(new Uint8ClampedArray(size*size*4).fill(255))
for(const [mat,nombre] of [[M.frond,'palma'],[M.tree,'arbol']]){
  const url=new URL(`../assets/${nombre}.webp`,import.meta.url)
  const bytes=await sharp(fileURLToPath(url)).ensureAlpha().resize(size,size,{fit:'fill'}).raw().toBuffer()
  layers[mat-1]=new Uint8ClampedArray(bytes.buffer,bytes.byteOffset,bytes.byteLength)
}
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}
const sky={width:1,height:1,bytes:new Uint8Array(4)},decal={bytes:new Uint8Array(1024*1024*4)}
const motor=new SoftwareRenderer({getContext:()=>ctx},{size,layers,sky,decal},0)
motor.resize(lado,lado)
motor.drawSky=()=>{}
const ciudad={land:{height:()=>0},net:{surface:()=>false}},coche={yaw:0,lights:false,speed:0}
const m=new Mesh(),sombra=new Mesh()
function arbol(p,detalle){
  m.clear()
  sombra.clear()
  drawProp(m,sombra,ciudad,p,detalle)
  return [{mesh:motor.upload(m)}]
}

function medir(tipo,altura){
  let error=0,ambos=0,union=0,referencia=0,vistas=0
  const palma=tipo==='palma',target=[0,altura+(palma?.25:-.3*altura),0]
  const p={type:palma?'palm':'tree',copa:tipo,height:altura,x:0,z:0,yaw:0}
  const color=motor.buf.slice(),z=motor.z.slice()
  for(let i=572;i<620;i++){
    p.seed=seedAt(1247+i,1521-i*.5)
    const cerca=arbol(p,true),lejos=arbol(p,false),hora=i%2?17:21.5
    for(const d of [34,52,71,90,134])for(let j=0;j<8;j++){
      const a=(j+.331*i)*.792,eye=[d*Math.cos(a),1.69,d*Math.sin(a)]
      const cam={eye,target,fov:2*Math.atan(lado*.5/(d<=52?225:321))}
      motor.buf.fill(0xffe6be83)
      motor.drawFrame(cerca,cam,coche,3,hora)
      color.set(motor.buf)
      z.set(motor.z)
      motor.buf.fill(0xffe6be83)
      motor.drawFrame(lejos,cam,coche,3,hora)
      vistas++
      for(let k=0;k<color.length;k++){
        if(!z[k] && !motor.z[k])continue
        union++
        if(z[k])referencia++
        if(z[k] && motor.z[k])ambos++
        const x=color[k],y=motor.buf[k]
        error+=Math.abs((x&255)-(y&255))+Math.abs((x>>>8&255)-(y>>>8&255))+Math.abs((x>>>16&255)-(y>>>16&255))
      }
    }
  }
  if(!referencia)throw Error(`No se ve la copa de ${tipo}`)
  return {tipo,vistas,'diferencia RGB':(error/(3*referencia)).toFixed(2),'intersección / unión':(ambos/union).toFixed(4)}
}

console.table([medir('palma',10),medir('palmito',3.26)])
