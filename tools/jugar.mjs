import { readFile,stat } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath,pathToFileURL } from 'node:url'
import { prepare } from './mapa.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const file=root+'Almeria.html'
const modified=async file=>stat(file).then(s=>s.isFile()?s.mtimeMs:0,()=>0)

// No web server or development packages required. Reuse an embedded map and
// give a newly supplied provincial extract priority over the installed one.
export async function playTarget({rebuild=prepare,offline=false}={}){
  const url=pathToFileURL(file)
  const html=await readFile(file,'utf8')
  const bundled=html.includes('id="map-data"') && !html.includes('globalThis.ALMERIA_MAP=""')
  const stored=root+'assets/almeria.json.gz'
  const stamp=await modified(stored)
  let updated
  for(const name of ['almeria-latest.osm.pbf','almeria.osm.pbf','almeria-osm.json']){
    const t=await modified(root+name)
    if(t>Math.max(stamp,updated?.date||0))updated={path:root+name,date:t}
  }
  if(offline)url.searchParams.set('offline','1')
  let ready=bundled
  if(updated || !bundled && (stamp || !offline)){
    try{
      await rebuild(updated?[updated.path]:stamp?[stored]:[])
      ready=true
    }catch(error){
      console.warn('Se abrirá el juego con el mapa disponible. '+(error.cause?.message||error.message))
    }
  }
  if(ready)url.searchParams.set('real','1')
  return url.href
}
export function openBrowser(url){
  const [command,...args]=process.platform==='darwin'?['open',url]:process.platform==='win32'?
    ['rundll32.exe','url.dll,FileProtocolHandler',url]:['xdg-open',url]
  return new Promise((ok,fail)=>{
    const app=spawn(command,args,{stdio:'ignore',detached:true})
    app.once('error',fail)
    app.once('spawn',()=>{app.unref();ok()})
  })
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url=await playTarget({offline:process.argv.includes('--offline')})
  console.log('Abre Almería en tu navegador · '+url)
  if(!process.argv.includes('--no-open'))await openBrowser(url).catch(()=>console.warn('Abre el enlace anterior para jugar.'))
}
