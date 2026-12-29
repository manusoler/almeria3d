import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { textures } from '../src/mesh.js'
import { SoftwareRenderer } from '../src/software.js'

// Dibujar con las mismas texturas en los dos niveles de detalle. Se
// omiten el cielo y las capas que no intervienen en la escena medida.
export async function motorDetalle(ancho,alto,size,nombres){
  sharp.concurrency(1)
  sharp.cache(false)
  const indices=nombres.map(n=>{
    const i=textures.indexOf(n)
    if(i<0)throw Error('Textura desconocida '+n)
    return i
  })
  const layers=indices.length?Array(Math.max(...indices)+1).fill(new Uint8ClampedArray(size*size*4).fill(255)):[]
  for(const i of indices){
    const url=new URL(`../assets/${textures[i]}.webp`,import.meta.url)
    const bytes=await sharp(fileURLToPath(url)).ensureAlpha().resize(size,size,{fit:'fill'}).raw().toBuffer()
    layers[i]=new Uint8ClampedArray(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  }
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}
  const sky={width:1,height:1,bytes:new Uint8Array(4)},decal={bytes:new Uint8Array(1024*1024*4)}
  const motor=new SoftwareRenderer({getContext:()=>ctx},{size,layers,sky,decal},0)
  motor.resize(ancho,alto)
  motor.drawSky=()=>{}
  return motor
}

export function diferenciaRGB(a,b){
  return Math.abs((a&255)-(b&255))+Math.abs((a>>>8&255)-(b>>>8&255))+Math.abs((a>>>16&255)-(b>>>16&255))
}
