// Banco opcional de pruebas del juego compilado. Puppeteer se resuelve
// fuera de las dependencias del juego. Prioridad y límites a cargo del SO.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.bin':'application/octet-stream','.webp':'image/webp'}
const require=createRequire(import.meta.url)

// En Linux, medir solo los procesos del navegador efímero indicado por
// DevTools. El núcleo reparte las páginas compartidas entre sus usuarios.
// Consultar fuera de las muestras de fluidez. Puede tardar varios fotogramas.
export async function procesos(page){
  if(process.platform!=='linux')throw Error('La medida de PSS requiere /proc de Linux')
  const cdp=await page.browser().target().createCDPSession()
  try{
    const {processInfo}=await cdp.send('SystemInfo.getProcessInfo')
    let read=0,total=0,render=0,gpu=0
    for(const {id,type} of processInfo){
      if(!Number.isSafeInteger(id) || id<1)continue
      const text=await readFile('/proc/'+id+'/smaps_rollup','utf8').catch(()=>null)
      const pss=Number(text?.match(/^Pss:\s+([0-9]+) kB/m)?.[1])
      if(!Number.isFinite(pss))continue
      read++
      total+=pss
      if(type==='renderer')render+=pss
      if(type==='GPU')gpu+=pss
    }
    if(!read)throw Error('No se pudo leer la memoria de los procesos de Chromium')
    const mib=n=>Math.round(n*100/1024)/100
    return {procesos:processInfo.length,leídos:read,pssLeídaMiB:mib(total),
      renderizadoresMiB:mib(render),procesoGráficoMiB:mib(gpu)}
  }finally{await cdp.detach()}
}

// Añadir la sonda al módulo de entrada solo al servir la prueba. En la
// aplicación publicada no se expone el estado de la partida en window.
export async function instrumentar(sonda,{readable=false}={}){
  const {build,stop}=await import('esbuild')
  const src=fileURLToPath(new URL('../src/',import.meta.url))
  const options={bundle:true,format:'iife',target:'es2022',charset:'utf8',write:false,minify:!readable,legalComments:'inline'}
  try{
    const app=await readFile(src+'main.js','utf8')
    const worker=await build({...options,entryPoints:[src+'read-worker.js']})
    const contents=app+'\n;('+sonda.toString()+')();'
    const motor=await build({...options,stdin:{contents,resolveDir:src,sourcefile:'main.js'}})
    return 'globalThis.ALMERIA_READER='+JSON.stringify(worker.outputFiles[0].text)+';\n'+motor.outputFiles[0].text
  }finally{await stop()}
}

// Se ejecuta en el navegador de prueba mediante page.evaluate.
export function interrupt(){
  const canvas=document.getElementById('scene')
  const gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_lose_context')
  if(!ext)throw Error('Este Chromium no ofrece WEBGL_lose_context')
  window.restore=()=>ext.restoreContext()
  return new Promise(resolve=>{
    canvas.addEventListener('webglcontextlost',e=>resolve({
      paused:e.defaultPrevented && gl.isContextLost() && !document.getElementById('loading').hidden,
      draws:window.prueba?.draws
    }),{once:true})
    ext.loseContext()
  })
}

export async function navegador(test,{script,compress=false,desktop=false}={}){
  const files=[]
  const {default:puppeteer}=await import(require.resolve('puppeteer-core'))
  const server=createServer(async(req,res)=>{
    const path=(req.url||'/').split('?')[0].slice(1)||'index.html'
    if(/^(?:index\.html|recursos\/[a-z_0-9-]+\.(?:webp|js|bin))$/.test(path)){
      const file=script && path.startsWith('recursos/juego-')?script:
        await readFile(new URL('../dist/'+path,import.meta.url)).catch(()=>null)
      if(file){
        const gzip=compress && /\.(html|js)$/.test(path)
        const payload=gzip?gzipSync(file,{level:6}):file
        if(compress)files.push({path,bytes:payload.length})
        if(gzip)res.setHeader('Content-Encoding','gzip')
        res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'})
        res.end(payload)
        return
      }
    }
    res.writeHead(404)
    res.end()
  })
  await new Promise((ok,err)=>server.on('error',err).listen(0,'127.0.0.1',ok))
  let browser
  try{
    browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',pipe:true,
      args:['--disable-dev-shm-usage','--disable-background-networking','--enable-gpu','--use-gl=angle','--use-angle=gl']})
    const page=await browser.newPage()
    page.setDefaultTimeout(155000)
    await page.setViewport(desktop?{width:1280,height:720,deviceScaleFactor:1}:
      {width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true})
    // Cambiar a una ventana táctil puede recargar la pestaña en blanco.
    const errors=[],navigations=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('error',e=>errors.push(e.message))
    // Contar solo las cargas de documento. Abrir un panel añade una
    // entrada al historial con la misma dirección y no recarga la página.
    const cdp=await page.createCDPSession()
    await cdp.send('Page.enable')
    cdp.on('Page.frameNavigated',({frame})=>{if(!frame.parentId)navigations.push(frame.url+(frame.urlFragment||''))})
    const origin='http://127.0.0.1:'+server.address().port
    const plan=process.argv.includes('--local')?'local':'real'
    return await test({page,errors,navigations,origin,plan,files})
  }finally{
    try{await browser?.close()}finally{server.closeAllConnections();server.close()}
  }
}
