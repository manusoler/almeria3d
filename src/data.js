import { pause } from './ceder.js'
import { seedAt } from './math.js'
import { tradeNames } from './locales.js'
import { readBlocks } from './leer-plano.js'
import { readXML } from './osm-xml.js'
import { fetchOSM, HIGHWAY, isCity, readOSM, version } from './geo.js'
import { fetchProvince, readPBF } from './pbf.js'
import { validHeights, useWebGrid } from './elevation.js'
import { validAerial } from './aerial.js'
import { DownloadError, download } from './red.js'
import { bytesFromBase64 } from './pack.js'
import { readGame, writeGame } from './guardado.js'

export const settingsKey='almeria.ajustes.v2'
export const prefKey='almeria.plano.v2'
export const cityKey='callejero-'+version
export const readSetting=(k,defaultValue)=>{
  // El progreso de lugares y rutas viaja con la partida portátil.
  if(k===settingsKey)return readGame(k)??defaultValue
  try {return JSON.parse(localStorage.getItem(k))??defaultValue}catch{return defaultValue}
}
// Devuelve si se ha podido guardar.
export const saveSetting=(k,v)=>{
  try {
    const text=JSON.stringify(v)
    if(k===settingsKey)return writeGame(k,text)
    localStorage.setItem(k,text)
    return true
  }catch{return false}
}
// Los fallos internos al leer un archivo dañado no dicen nada al jugador.
export const readingError=error=>error instanceof SyntaxError?'Comprueba el formato del archivo.':
  error instanceof TypeError || error instanceof RangeError || !error?.message?'El archivo no contiene un plano compatible de Almería ciudad.':error.message
const union=(a,b)=>[...new Set([...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])]
// Otra pestaña puede haber guardado mientras tanto. Escribir sólo lo que
// ha cambiado en ésta y sumar los lugares y las rutas de las dos.
export function mergeSettings(disk,known,mine){
  if(!disk || typeof disk!=='object' || !Object.keys(disk).length)return {...mine}
  const result={...disk}
  for(const key of new Set([...Object.keys(known),...Object.keys(mine)])){
    if(JSON.stringify(known[key])===JSON.stringify(mine[key]))continue
    if(Object.hasOwn(mine,key))result[key]=mine[key]
    else delete result[key]
  }
  for(const key of ['found','tours'])if(disk[key] || mine[key])result[key]=union(disk[key],mine[key])
  return result
}
export const addSetting=(k,values)=>saveSetting(k,union(readSetting(k,[]),values))

// Un almacén colgado o sin su tabla debe acabar en error: hay paneles que
// esperan la respuesta para seguir.
function storage(mode,fn,limit=12000) {
  return new Promise((resolve,reject)=>{
    let late=false
    const timer=setTimeout(()=>{late=true;reject(new Error('El almacenamiento no responde'))},limit)
    const end=(settle,value)=>{clearTimeout(timer);settle(value)}
    const task=indexedDB.open('almeria',1)
    task.onupgradeneeded=()=>task.result.createObjectStore('ciudad')
    task.onerror=()=>end(reject,task.error)
    task.onblocked=()=>end(reject,new Error('Almacenamiento ocupado'))
    task.onsuccess=()=>{
      const db=task.result
      if(late){db.close();return}
      try{
        const tx=db.transaction('ciudad',mode)
        const request=fn(tx.objectStore('ciudad'))
        tx.oncomplete=()=>{db.close();end(resolve,request.result)}
        tx.onabort=()=>{db.close();end(reject,tx.error)}
      }catch(error){db.close();end(reject,error)}
    }
  })
}
export async function savedCity(){
  try{
    const map=await storage('readonly',s=>s.get(cityKey))
    return isCity(map) && validGeometry(map)?map:null
  }catch{return null}
}
export async function storeCity(data) {
  try {
    await storage('readwrite',s=>s.put(data,cityKey))
    return true
  }catch{return false}
}
export async function savedTerrain(){
  try{
    const data=await storage('readonly',s=>s.get('relieve-v1'))
    return validHeights(data)?data:null
  }catch{return null}
}
export async function storeTerrain(data) {
  try{
    await storage('readwrite',s=>s.put(data,'relieve-v1'))
    return true
  }catch{return false}
}

export async function downloadCity({signal,fetcher=fetch,progress,parser,urbanTimeout=108000}) {
  // Leave time for the provincial extract if Overpass is stuck in a queue.
  const first=new AbortController()
  const timer=setTimeout(()=>first.abort(),urbanTimeout)
  const cancel=()=>first.abort()
  signal?.addEventListener('abort',cancel,{once:true})
  try {
    signal?.throwIfAborted()
    return await fetchOSM(first.signal,fetcher,parser,progress)
  } catch(error) {
    if(signal?.aborted)throw error
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort',cancel)
  }
  progress?.(-1)
  return fetchProvince(signal,fetcher,progress,parser)
}

async function unzip(bytes,binary=false,limit=165){
  const view=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)
  let offset=0
  // DecompressionStream acepta vistas. No retener otra copia comprimida
  // de todo el fichero en un Blob mientras se leen los tramos.
  const stream=new ReadableStream({
    pull(controller){
      if(offset>=view.length)return controller.close()
      const part=view.subarray(offset,offset+65536)
      controller.enqueue(part)
      offset+=part.length
    }
  }).pipeThrough(new DecompressionStream('gzip'))
  return collect(stream.getReader(),binary,limit,sizeHint(view,limit))
}
// Un gzip termina con el tamaño original módulo 2^32 de su último miembro.
// Solo es una pista: un fichero importado puede tener varios miembros o
// mentir. Deflate no pasa de 1032:1, así que un tamaño mayor no es creíble
// y no merece una reserva.
function sizeHint(view,limit){
  const n=view.length
  if(n<18)return 0
  const size=(view[n-4]|view[n-3]<<8|view[n-2]<<16|view[n-1]<<24)>>>0
  return size<=limit*1048576 && size<=n*1032?size:0
}
// Junta lo descomprimido sin tener a la vez todos los tramos y su copia
// unida, que era el doble del plano. Los bytes se escriben según llegan en
// un único búfer del tamaño anunciado. El texto se decodifica tramo a
// tramo, y `stream` guarda los caracteres partidos entre dos de ellos.
export async function collect(reader,binary=false,limit=165,hint=0){
  const decoder=binary?null:new TextDecoder()
  let data=binary && hint?new Uint8Array(hint):null
  let total=0,text='',chunks=null
  while(true){
    const {value,done}=await reader.read().catch(cause=>{
      throw new Error('El archivo comprimido está dañado o incompleto.',{cause})
    })
    if(done)break
    const pos=total
    total+=value.byteLength
    if(total>limit*1048576){await reader.cancel();throw new Error('El archivo descomprimido es demasiado grande.')}
    if(decoder)text+=decoder.decode(value,{stream:true})
    else if(data && !chunks && total<=data.length)data.set(value,pos)
    else {
      // Sin pista, o con más datos de los anunciados: guardar los tramos
      // y unirlos al final, como se hacía antes. Lo ya escrito va delante.
      chunks??=data?[data.subarray(0,pos)]:[]
      chunks.push(value)
    }
  }
  if(decoder)return text+decoder.decode()
  if(!chunks)return data?.length===total?data:data?data.slice(0,total):new Uint8Array(0)
  data=new Uint8Array(total)
  let pos=0
  for(const chunk of chunks){
    data.set(chunk,pos)
    pos+=chunk.length
  }
  return data
}
async function readDocument(view,bundled){
  const gzip=view[0]===31 && view[1]===139
  const raw=gzip?await unzip(view,bundled):view
  if(bundled){
    const map=await readBlocks(raw,pause)
    if(map)return map
  }
  const text=typeof raw==='string'?raw:new TextDecoder().decode(raw)
  return text.trimStart()[0]==='<'?readXML(text):JSON.parse(text)
}
// Las parcelas contiguas comparten esquinas. Solo al leer el plano
// incluido, reutilizar la pareja exacta sin redondear ni mezclar calles.
// La tabla es temporal. Si dos puntos ocupan la misma casilla se pierde
// una oportunidad de reutilizar, nunca la coordenada original.
function corner(cache,x,z,original){
  const k=seedAt(x,z)&(cache.length-1)
  const p=cache[k]
  if(p && Object.is(p[0],x) && Object.is(p[1],z))return p
  return cache[k]=original||[x,z]
}
async function coordinates(data,web,grid){
  const packed=web && (data?.web===1 || data?.web===2)
  if(packed && data.web===2)useWebGrid(data.heights?.mdt,grid)
  if(!Array.isArray(data?.buildings))return
  const corners=new Array(32768)
  let since=performance.now()
  for(const rows of packed?[data.roads,data.buildings,data.areas]:[data.buildings]){
    const share=rows===data.buildings
    for(const row of rows){
      if(performance.now()-since>12){await pause();since=performance.now()}
      const xy=row?.points
      if(!packed || typeof xy?.[0]!=='number'){
        if(share && Array.isArray(xy))for(let i=0;i<xy.length;i++){
          const p=xy[i]
          if(Array.isArray(p) && p.length===2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))xy[i]=corner(corners,p[0],p[1],p)
        }
        continue
      }
      if(xy.length%2 || xy.length>=80000)throw Error('Geometría web incompleta.')
      const pts=new Array(xy.length/2)
      let x=0,z=0
      for(let j=0;j<xy.length;j+=2){
        x+=xy[j];z+=xy[j+1]
        if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z))throw Error('Coordenadas web incorrectas.')
        pts[j/2]=share?corner(corners,x*.01,z*.01):[x*.01,z*.01]
      }
      row.points=pts
    }
  }
  if(packed)delete data.web
}
export async function readData(bytes,options={}) {
  const view=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)
  let map
  if(view[0]===0 && view[1]===0)map=await readPBF(view,options)
  else {
    const data=await readDocument(view,options.web || options.bundled)
    if(options.web || options.bundled){
      await pause()
      await coordinates(data,options.web,options.grid)
    }
    map=data?.elements?readOSM(data):data
  }
  // Validate in stages. A whole city takes long enough to stall the loader.
  await pause()
  let valid=isCity(map) && ['osm','tiles'].includes(map.source)
  if(valid)for(const check of geometryChecks(map)){
    if(!check()){valid=false;break}
    await pause()
  }
  if(!valid)throw new Error('El archivo no contiene un plano compatible de Almería ciudad.')
  return map
}
const validGeometry=map=>geometryChecks(map).every(check=>check())
// Ordered checks. Each one assumes that the earlier ones passed.
function geometryChecks(map) {
  const coords=p=>Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) &&
    p[0]>=-5400 && p[0]<=9500 && p[1]>=-6400 && p[1]<=4800
  const lines=ps=>Array.isArray(ps) && ps.length>=2 && ps.length<40000 && ps.every(coords)
  const metres=(n,max)=>n==null || (Number.isFinite(n) && n>=0 && n<=max)
  const name=s=>s==null || (typeof s==='string' && s.length<=150)
  const known=new Set(['park','sand','plaza','pitch','rock','water','quay','parking','fields'])
  const list=a=>Array.isArray(a) && a.length<=200000
  const holes=h=>!h || (Array.isArray(h) && h.length<=256 &&
    h.every(p=>lines(p) && p.length>=3 && p.length<=2200) && h.reduce((n,p)=>n+p.length,0)<=4096)
  return [()=>['osm','tiles'].includes(map.source) && name(map.date),
    ()=>!map.heights || validHeights(map.heights),
    ()=>!map.aerial || validAerial(map.aerial),
    ()=>[map.roads,map.buildings,map.areas].every(a=>list(a) && a.every(l=>lines(l?.points))),
    ()=>map.roads.every(r=>typeof r.name==='string' && name(r.name) && typeof r.hw==='string' && Object.hasOwn(HIGHWAY,r.hw) &&
      Number.isFinite(r.width) && r.width>=.5 && r.width<=32 && Number.isInteger(r.lanes) && r.lanes>0 && r.lanes<=8 &&
      (!r.cycle || (Array.isArray(r.cycle) && r.cycle.length===2 && r.cycle.every(k=>typeof k==='boolean'))) &&
      (!r.kerbs || (Array.isArray(r.kerbs) && r.kerbs.length===2 && r.kerbs.every(k=>[-1,0,1].includes(k)))) &&
      (r.roundabout==null || typeof r.roundabout==='boolean') && metres(r.limit,120) &&
      [r.major,r.foot,r.oneway].every(v=>typeof v==='boolean')),
    ()=>map.buildings.every(b=>b.points.length>=3 && b.points.length<=2200 && name(b.type) && name(b.name) &&
      metres(b.height,150) && metres(b.minHeight,55) && metres(b.rise,18) &&
      (b.roof==null || ['hipped','gabled','pyramidal'].includes(b.roof)) &&
      (b.part==null || typeof b.part==='boolean') && holes(b.holes)),
    ()=>map.areas.every(a=>a.points.length>=3 && known.has(a.kind)) &&
    (!map.fronts || list(map.fronts) && map.fronts.length<=30000 && map.fronts.every(p=>coords(p) &&
      typeof p[2]==='string' && Object.hasOwn(tradeNames,p[2]) && p.slice(3,6).length===3 &&
      p.slice(3,6).every(t=>typeof t==='string' && name(t)) && metres(p[6],20000))) &&
    (!map.racks || list(map.racks) && map.racks.every(p=>coords(p) && Number.isInteger(p[2]) && p[2]>=1 && p[2]<=48)) &&
    (!map.taxis || list(map.taxis) && map.taxis.every(coords)) &&
    (!map.stops || list(map.stops) && map.stops.every(p=>coords(p) && name(p[2]) && name(p[3]))) &&
    (!map.river || list(map.river) && map.river.every(lines)) &&
    [map.rail,map.coast].every(a=>list(a) && a.every(lines)) &&
    [map.trees,map.crossings].every(a=>list(a) && a.every(coords))]
}
async function readAerial(bytes){
  const tiles=JSON.parse(await unzip(bytes))
  if(!validAerial(tiles))throw new Error('Ortofoto del paquete web incompleta.')
  return tiles
}
export async function webAerial(){
  const response=await fetch(globalThis.ALMERIA_AERIAL_URL)
  if(!response.ok)throw new Error('Falta la ortofoto del paquete web.')
  return readAerial(await response.arrayBuffer())
}

export async function readWebData(city,relief){
  const grid=relief?await unzip(relief,true,12):null
  return readData(city,{web:true,grid})
}
let bundledLength=0
// Un plano aún sin leer manda sobre la longitud recordada del anterior.
export const embeddedLength=()=>globalThis.ALMERIA_PARTS?.[0]||globalThis.ALMERIA_MAP?.length||bundledLength||0
export async function embedded(retrying){
  // La copia compilada trae las mismas tres piezas que la web, en base64:
  // ocupan unos dos megas menos que el plano entero. Delante va la longitud
  // que tendría ese plano entero, para que quien ya jugaba con esta copia
  // conserve la clave de sus preferencias. La ortofoto se une aquí porque
  // sin red no se puede pedir después, y el plano queda como el de siempre.
  const parts=globalThis.ALMERIA_PARTS
  if(parts){
    delete globalThis.ALMERIA_PARTS
    bundledLength=parts[0]
    const [city,relief,aerial]=parts.slice(1).map(text=>text?bytesFromBase64(text):null)
    const map=await readWebData(city,relief)
    if(aerial)map.aerial=await readAerial(aerial)
    return map
  }
  if(!globalThis.ALMERIA_MAP){
    if(globalThis.ALMERIA_MAP_URL){
      const get=async reload=>{
        const [city,relief]=await Promise.all([globalThis.ALMERIA_MAP_URL,globalThis.ALMERIA_RELIEF_URL].map(url=>
          url && download(url,{reload,retrying})))
        return readWebData(city,relief)
      }
      // Un archivo cortado o una página de acceso a la wifi no se pueden
      // leer. Pedirlos otra vez sin pasar por la caché.
      return get(false).catch(err=>{
        if(err instanceof DownloadError)throw err
        console.warn(err)
        return get(true).catch(cause=>{
          throw cause instanceof DownloadError?cause:new DownloadError('Mapa o relieve dañado',{cause})
        })
      })
    }
    if(globalThis.ALMERIA_FILES || location.protocol==='file:')return null
    const response=await fetch('assets/almeria.json.gz')
    return response.ok?readData(await response.arrayBuffer(),{bundled:true}):null
  }
  // La copia portátil trae el plano en base64, más de nueve millones de
  // caracteres que ya no hacen falta: al exportar se codifica de nuevo el
  // plano activo y «Reintentar» recarga la página. Queda su longitud, que
  // forma parte de la clave de las preferencias de esta copia.
  const bytes=bytesFromBase64(globalThis.ALMERIA_MAP)
  bundledLength=globalThis.ALMERIA_MAP.length
  delete globalThis.ALMERIA_MAP
  return readData(bytes,{bundled:true})
}
export function saveDownload(blob,filename) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=filename
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
