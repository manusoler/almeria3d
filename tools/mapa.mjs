import { readFile,writeFile,rename,stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { readData } from '../src/data.js'
import { fetchOSM, isCity } from '../src/geo.js'
import { fetchProvince, provinceURL } from '../src/pbf.js'
import { embedMap } from './embed.mjs'
import { decodeHeights,fetchHeights,validHeights } from '../src/elevation.js'
import { fetchAerial } from '../src/aerial.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const exists=path=>stat(path).then(info=>info.isFile(),()=>false)
const get=(url,options)=>fetch(url,{...options,headers:{'User-Agent':'AlmeriaATuAire/1.0 (personal OSM city extract)'}})
const printProgress=()=>{
  let last=-1
  return value=>{
    if(value<0)return
    const n=Math.floor(value*10)*10
    if(n>last)console.log('Leyendo la provincia · '+n+' %')
    last=n
  }
}
async function load(arg){
  if(arg && arg!=='--descargar') {
    const file=resolve(arg)
    const bytes=await readFile(file)
    return await readData(bytes,{progress:printProgress()})
  }
  if(!arg)for(const path of ['almeria-latest.osm.pbf','almeria.osm.pbf','almeria-osm.json']){
    if(await exists(root+path))return await load(root+path)
  }
  console.log('Descargando los datos publicados por OpenStreetMap France…')
  try {return await fetchProvince(AbortSignal.timeout(150000),get,printProgress())}
  catch (e) {
    console.warn(e.cause?.message||e.message)
    console.log('Intentando la consulta urbana a Overpass…')
    return await fetchOSM(AbortSignal.timeout(135000),get)
  }
}
export async function prepare(args=[]) {
  args=args.slice()
  const aerial=args.indexOf('--ortofoto')
  if(aerial!==-1)args.splice(aerial,1)
  const elevationIndex=args.indexOf('--relieve')
  let terrainFile
  if(elevationIndex!==-1){
    if(/\.hgt(?:\.gz)?$/i.test(args[elevationIndex+1]||''))terrainFile=args.splice(elevationIndex+1,1)[0]
    args.splice(elevationIndex,1)
  }
  const mdtIndex=args.indexOf('--mdt')
  let mdtFile
  if(mdtIndex!==-1){
    mdtFile=args.splice(mdtIndex,2)[1]
    if(!mdtFile)throw new Error('Falta el archivo de relieve generado con tools/mdt.py.')
  }
  const arg=args[0]==='--input'?args[1]:args[0]
  if(arg==='--help'){
    console.log('node tools/mapa.mjs [archivo.osm.pbf | archivo.osm | mapa.json | mapa.json.gz | --descargar] [--relieve [N36W003.hgt.gz]] [--mdt relieve.json] [--ortofoto]')
    return
  }
  const map=await load(arg)
  if(!isCity(map))throw new Error('El archivo no abarca la zona urbana de Almería.')
  if(elevationIndex!==-1) {
    map.heights=terrainFile?await decodeHeights(await readFile(terrainFile)):await fetchHeights(AbortSignal.timeout(60000),get)
  }
  if(mdtFile){
    map.heights??=await fetchHeights(AbortSignal.timeout(60000),get)
    map.heights.mdt=JSON.parse(await readFile(mdtFile,'utf8'))
    if(!validHeights(map.heights))throw new Error('La cuadrícula MDT05 no es válida.')
  }
  if(aerial!==-1){
    map.aerial=await fetchAerial(AbortSignal.timeout(120000),get,n=>console.log('PNOA MA · '+n+'/4'))
  }
  const names=new Set(map.roads.map(r=>r.name).filter(Boolean))
  console.log(names.size+' nombres de vía · '+map.roads.length+' vías y caminos · '+map.buildings.length+' edificios')
  const gzip=gzipSync(JSON.stringify(map),{level:9})
  const dataPath=root+'assets/almeria.json.gz',outPath=root+'Almeria.html'
  const html=await exists(outPath)?embedMap(await readFile(outPath,'utf8'),gzip):null
  await writeFile(dataPath+'.tmp',gzip)
  await rename(dataPath+'.tmp',dataPath)
  if(html){
    await writeFile(outPath+'.tmp',html)
    await rename(outPath+'.tmp',outPath)
    console.log('Almeria.html ya contiene el plano. Puedes abrirlo sin conexión.')
  }else console.log('Se ha creado assets/almeria.json.gz. Genera el HTML con npm run build.')
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url))prepare(process.argv.slice(2)).catch(e=>{
  console.error('Error de cartografía. '+(e.cause?.message||e.message))
  console.error('Puedes descargar la provincia de Almería desde '+provinceURL+' y pasar el archivo como argumento.')
  process.exitCode=1
})
