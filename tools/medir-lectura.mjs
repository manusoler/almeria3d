// Ejecutar con node --expose-gc --v8-pool-size=1 tools/medir-lectura.mjs.
// Un archivo cada vez, sin cargar la ciudad ni volver a generar los mapas.
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { setImmediate } from 'node:timers/promises'
import { gunzipSync } from 'node:zlib'
import { readBlocks } from '../src/leer-plano.js'
import { percentile } from './tiempos.js'

if(!global.gc)throw Error('Activa --expose-gc para recoger la memoria antes de cada lectura.')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const median=values=>percentile(values.sort((a,b)=>a-b),.5)
const cpu=()=>{
  const {user,system}=process.threadCpuUsage()
  return (user+system)/1000
}

async function medir(nombre,ruta){
  const bytes=gunzipSync(await readFile(ruta))
  const firma=hash(bytes),lotes=[[],[]]
  async function leer(partes){
    global.gc()
    const tramos=[]
    let inicio=cpu()
    const ceder=async()=>{
      tramos.push(cpu()-inicio)
      await setImmediate()
      inicio=cpu()
    }
    const mapa=partes?await readBlocks(bytes,ceder):JSON.parse(new TextDecoder().decode(bytes))
    tramos.push(cpu()-inicio)
    if(!mapa)throw Error('Este plano usa el lector general. No se puede comparar.')
    if(hash(JSON.stringify(mapa))!==firma)throw Error('El plano de '+nombre+' cambió al leerse.')
    lotes[partes].push(tramos)
  }
  for(const partes of [0,1,1,0,0,1,1,0,0,1])await leer(partes)
  return lotes.map((lote,i)=>({
    archivo:nombre,lectura:i?'por tramos':'completa',tramos:lote[0].length,
    total:median(lote.map(v=>v.reduce((a,b)=>a+b))),
    mayor:median(lote.map(v=>Math.max(...v))),
    máximo:+Math.max(...lote.flat()).toFixed(2)
  }))
}

const root=new URL('../',import.meta.url),web=new URL('dist/recursos/',root)
const filas=await medir('HTML',new URL('assets/almeria.json.gz',root))
const archivos=await readdir(web).catch(err=>{if(err.code==='ENOENT')return [];throw err})
const plano=archivos.find(nombre=>/^ciudad-[0-9a-f]+\.bin$/.test(nombre))
if(plano)filas.push(...await medir('Web',new URL(plano,web)))
else console.log('Para medir también el plano web, ejecuta primero npm run web.')
console.log('Milisegundos de CPU del hilo lector, sin descompresión, validación ni esperas.')
console.log('Medianas de cinco lecturas para el total y el tramo mayor. Máximo de todos los tramos.')
console.table(filas)
