import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, rename, rm, mkdtemp } from 'node:fs/promises'
import { gzipSync, gunzipSync, brotliCompressSync, constants } from 'node:zlib'
import { join } from 'node:path'
import { webGrid } from '../src/elevation.js'
import { laminas } from '../src/misiones.js'
import { bancos } from '../src/pack.js'
import { webFiles } from './servidor.mjs'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')

// The city export uses centimetres. Preserve hand-edited points and any
// other precision exactly. The regular reader still validates the result.
export function forWeb(city){
  const map=JSON.parse(gunzipSync(city))
  const {aerial}=map
  delete map.aerial
  for(const rows of [map.roads,map.buildings,map.areas]){
    for(const row of rows){
      const xy=[]
      let x=0,z=0
      for(const point of row.points){
        const u=Math.round(point[0]*100),v=Math.round(point[1]*100)
        if(point.length!==2 || u*.01!==point[0] || v*.01!==point[1])break
        xy.push(u-x,v-z)
        x=u;z=v
      }
      if(xy.length===row.points.length*2)row.points=xy
    }
  }
  let relief=null
  if(map.heights?.mdt){
    relief=gzipSync(webGrid(map.heights.mdt),{level:9})
    map.heights.mdt.deltas=null
  }
  map.web=relief?2:1
  const pack=value=>gzipSync(JSON.stringify(value),{level:9})
  return {city:pack(map),aerial:aerial?pack(aerial):null,relief}
}

export async function makeImages(root,files){
  const { default:sharp }=await import('sharp')
  const cache=join(root,'.cache','texturas-web')
  await mkdir(cache,{recursive:true})
  const light={},normal={...files}
  const names=Object.keys(files)
  // Preserve manifest order even if the image encoders finish out of order.
  for(const name of names)if(![...bancos,'cielo',...laminas].includes(name))light[name]=null
  let next=0
  async function encode(){
    while(next<names.length){
      const name=names[next++]
      if(!Object.hasOwn(light,name))continue
      const input=normal[name]
      for(const width of [512,1024]){
        const face=['protagonista','vecinos','retratos','estampas','gente'].includes(name)
        const quality=face?91:width===512?79:83
        const options={quality,effort:5,smartSubsample:true}
        const id=sha(JSON.stringify([sha(input),width,options,sharp.versions]))
        const path=join(cache,id+'.webp')
        let result=await readFile(path).catch(e=>{if(e.code!=='ENOENT')throw e})
        if(!result){
          result=await sharp(input).resize(width,width,{fit:'fill'}).webp(options).toBuffer()
          const tmp=path+'.'+process.pid
          await writeFile(tmp,result)
          await rename(tmp,path)
        }
        // Never ship a larger recompression of an existing HD resource.
        if(width===512)light[name]=result
        else if(result.length<input.length)normal[name]=result
      }
    }
  }
  await Promise.all(Array.from({length:3},encode))
  // Las capas en ASTC se generan con tools/astc.mjs y se versionan.
  const astc={}
  for(const name of Object.keys(light))astc[name]=await readFile(join(root,'assets','astc',name+'.astc'))
  return {normal,light,astc}
}

// La copia portátil incrusta las mismas piezas: quien ya las tenga las
// pasa en lugar del plano para no comprimirlas dos veces.
export function makeWeb(template,code,{normal,light,astc},data){
  if(!data)throw Error('Falta el mapa para publicar la web.')
  const {city,aerial,relief}=data.city?data:forWeb(data)
  return webFiles(template,code,normal,city,{light,astc,aerial,relief})
}

// Copias ya comprimidas para gzip_static y brotli_static. Solo recursos con
// huella: una copia atrasada de index.html se serviría en lugar del nuevo.
// avisos-*.bin se pide por tramos y debe llegar sin Content-Encoding. Las
// capas ASTC bajan en conjunto un 5,5 % con gzip y un 7,7 % con Brotli. El
// plano y los WebP ya van comprimidos. Se descarta la copia que no ahorra
// al menos un 3 %. gzipSync deja a cero la fecha de la cabecera, así que el
// mismo contenido da siempre los mismos bytes.
export function copias(name,bytes){
  if(!/^recursos\/(?:[a-z0-9_-]+\.js|astc-[a-z0-9_-]+\.bin)$/.test(name))return []
  const br=brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:11,
    [constants.BROTLI_PARAM_SIZE_HINT]:bytes.length}})
  return [['.br',br],['.gz',gzipSync(bytes,{level:9})]].filter(([,copia])=>copia.length*100<=bytes.length*97)
}

// Build from an allow-list in an empty staging directory. No source code,
// photos, git history or unrelated files can leak from a previous build.
// Las copias quedan fuera de SHA256SUMS y, por tanto, de la rama web: el
// script cambia en cada versión y Git no puede reducir sus copias.
export async function writeWeb(root,entries,comprimir=false){
  const target=join(root,'dist'),extra={}
  const stage=await mkdtemp(join(root,'.web-'))
  try{
    await mkdir(join(stage,'recursos'))
    const checks=[]
    for(const [name,bytes] of entries){
      await writeFile(join(stage,name),bytes)
      checks.push(sha(bytes)+'  '+name+'\n')
      if(comprimir)for(const [ext,copia] of copias(name,bytes)){
        await writeFile(join(stage,name+ext),copia)
        extra[ext]=(extra[ext]||0)+copia.length
      }
    }
    await writeFile(join(stage,'SHA256SUMS'),checks.join(''))
    await rm(target,{recursive:true,force:true})
    await rename(stage,target)
  }finally{
    await rm(stage,{recursive:true,force:true})
  }
  const total=Array.from(entries.values()).reduce((sum,b)=>sum+b.length,0)
  console.log('dist/ · '+entries.size+' archivos web · '+(total/1048576).toFixed(1)+' MiB con las dos resoluciones')
  for(const [ext,size] of Object.entries(extra))console.log('dist/ · copias '+ext+' · '+(size/1048576).toFixed(1)+' MiB')
}
