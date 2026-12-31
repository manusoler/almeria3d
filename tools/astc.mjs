// Genera assets/astc a partir de las texturas WebP. Necesita el codificador
// de ARM (https://github.com/ARM-software/astc-encoder) en ASTCENC o en
// .cache/astcenc/bin. Los resultados se versionan: ni la compilación ni el
// juego necesitan el codificador. Uso: node tools/astc.mjs [nombre…]
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { textures } from '../src/mesh.js'
import { ASTC_HEADER, astcBytes } from '../src/astc.js'

// SIZE es el lado de la imagen de partida y TOP el del primer nivel guardado.
export const BLOCK=6,SIZE=1024,TOP=512
const root=fileURLToPath(new URL('..',import.meta.url))
export const sourceHash=bytes=>createHash('sha256').update(bytes).digest().subarray(0,8)

// El lienzo del navegador deja en negro los píxeles transparentes.
// El primer nivel reducido promedia el color según su opacidad y los
// siguientes repiten el filtro de generateMipmap.
export function levels(rgba,size){
  const out=[rgba]
  for(let n=size;n>1;n>>=1){
    const a=out[out.length-1],h=n>>1,b=new Uint8Array(h*h*4),weighted=n===size
    for(let y=0;y<h;y++)for(let x=0;x<h;x++){
      const i=(2*y*n+2*x)*4,j=(y*h+x)*4,p=[i,i+4,i+n*4,i+n*4+4]
      const alpha=a[p[0]+3]+a[p[1]+3]+a[p[2]+3]+a[p[3]+3]
      for(let c=0;c<3;c++){
        if(weighted)b[j+c]=alpha?Math.round((a[p[0]+c]*a[p[0]+3]+a[p[1]+c]*a[p[1]+3]+a[p[2]+c]*a[p[2]+3]+a[p[3]+c]*a[p[3]+3])/alpha):0
        else b[j+c]=(a[p[0]+c]+a[p[1]+c]+a[p[2]+c]+a[p[3]+c]+2)>>2
      }
      b[j+3]=(alpha+2)>>2
    }
    out.push(b)
  }
  return out
}

async function encode(name,encoder,dir){
  const webp=await readFile(root+'assets/'+name+'.webp')
  const {data,info}=await sharp(webp).ensureAlpha().resize(SIZE,SIZE,{fit:'fill'}).raw().toBuffer({resolveWithObject:true})
  const rgba=new Uint8Array(data.buffer,data.byteOffset,data.length)
  let alpha=false
  for(let i=3;i<rgba.length;i+=4)if(rgba[i]<255){
    alpha=true
    if(!rgba[i])rgba[i-1]=rgba[i-2]=rgba[i-3]=0
  }
  const parts=[]
  let size=SIZE
  for(const level of levels(rgba,SIZE)){
    if(size>TOP){size>>=1;continue}
    const png=join(dir,name+'-'+size+'.png'),astc=join(dir,name+'-'+size+'.astc')
    await sharp(level,{raw:{width:size,height:size,channels:4}}).png({compressionLevel:1}).toFile(png)
    await promisify(execFile)(encoder,['-cl',png,astc,BLOCK+'x'+BLOCK,'-thorough','-j','2','-silent',...(alpha?['-a','1']:[])])
    const body=(await readFile(astc)).subarray(16)
    if(body.length!==astcBytes(size,BLOCK))throw new Error('Tamaño inesperado en '+name+' '+size)
    parts.push(body)
    size>>=1
  }
  const header=Buffer.alloc(ASTC_HEADER)
  header.write('ATC1');header[4]=BLOCK;header[5]=Math.log2(TOP);header[6]=parts.length;header[7]=alpha?1:0
  sourceHash(webp).copy(header,8)
  await writeFile(root+'assets/astc/'+name+'.astc',Buffer.concat([header,...parts]))
  console.log(name+(alpha?' · con transparencia':''))
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const encoder=process.env.ASTCENC||root+'.cache/astcenc/bin/astcenc-avx2'
  const dir=await mkdtemp(join(tmpdir(),'astc-'))
  await mkdir(root+'assets/astc',{recursive:true})
  try{
    for(const name of process.argv.length>2?process.argv.slice(2):textures)await encode(name,encoder,dir)
  }finally{await rm(dir,{recursive:true,force:true})}
}
