// Prueba de integración opcional de la web compilada. Un perfil temporal
// de Chromium, un único origen local, tres pérdidas reales y ninguna red
// disponible durante la recuperación. Véase docs/estabilidad.md.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { extname } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const require=createRequire(import.meta.url)
const {default:puppeteer}=await import(require.resolve('puppeteer-core'))
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.bin':'application/octet-stream','.webp':'image/webp'}
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html'
  if(/^(?:index\.html|recursos\/[a-z_0-9-]+\.(?:webp|js|bin))$/.test(path)){
    const file=await readFile(new URL('../dist/'+path,import.meta.url)).catch(()=>null)
    if(file){
      res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'})
      res.end(file)
      return
    }
  }
  res.writeHead(404)
  res.end()
})

function observe(){
  localStorage.setItem('almeria.ajustes.v2',JSON.stringify({tutorial:true,sound:false,quality:'auto',hour:17,traffic:true}))
  const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays
  const stats=window.prueba={draws:0,lost:0,restored:0}
  proto.drawArrays=function(...args){
    draw.apply(this,args)
    if(this.canvas.id==='scene')stats.draws++
  }
  addEventListener('webglcontextlost',()=>stats.lost++,true)
  addEventListener('webglcontextrestored',()=>stats.restored++,true)
}
function interrupt(){
  const canvas=document.getElementById('scene')
  const gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_lose_context')
  if(!ext)throw Error('Este Chromium no ofrece WEBGL_lose_context')
  window.restore=()=>ext.restoreContext()
  return new Promise(resolve=>{
    canvas.addEventListener('webglcontextlost',e=>resolve({
      paused:e.defaultPrevented && gl.isContextLost() && !document.getElementById('loading').hidden,
      draws:prueba.draws
    }),{once:true})
    ext.loseContext()
  })
}

async function test(browser){
  const page=await browser.newPage()
  const errors=[],navigations=[]
  page.setDefaultTimeout(155000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true})
  // Cambiar a una ventana táctil puede recargar la pestaña en blanco.
  page.on('framenavigated',frame=>{if(frame===page.mainFrame())navigations.push(frame.url())})
  await page.evaluateOnNewDocument(observe)
  const plan=process.argv.includes('--local')?'local':'real'
  const url='http://127.0.0.1:'+server.address().port+'/?offline&webgl&ligero&lugar=2&coche&'+plan
  await page.goto(url)
  await page.waitForSelector('#loading[hidden]')
  assert.equal(await page.$eval('#scene',canvas=>canvas.hidden),false)
  await page.setOfflineMode(true)
  for(let i=1;i<=3;i++){
    if(i===2){
      await page.keyboard.press('i')
      await page.waitForSelector('#garage:not([hidden])')
      await page.click('#garageView')
      await page.waitForSelector('#garageView[aria-pressed=true]')
      await wait(550)
    }
    const {paused,draws}=await page.evaluate(interrupt)
    assert.ok(paused)
    if(i===2){
      await page.keyboard.press('v')
      assert.equal(await page.$eval('#garageView',b=>b.getAttribute('aria-pressed')),'true')
    }
    await wait(800)
    assert.equal(await page.evaluate(()=>prueba.draws),draws)
    const begin=performance.now()
    await page.evaluate(()=>restore())
    if(i===3){
      await page.waitForSelector('#loading:not([hidden]) .primary',{timeout:15000})
      assert.equal(await page.evaluate(()=>prueba.draws),draws)
      await page.click('#loading .primary')
    }
    await page.waitForFunction(n=>document.getElementById('loading').hidden && prueba.draws>n,{timeout:35000},draws)
    const result=await page.evaluate(()=>({...prueba,error:document.getElementById('scene').getContext('webgl2').getError()}))
    assert.equal(result.lost,i)
    assert.equal(result.restored,i)
    assert.equal(result.error,0)
    assert.deepEqual(errors,[])
    assert.deepEqual(navigations,[url])
    if(i===2){
      assert.equal(await page.$eval('#garageView',b=>b.getAttribute('aria-pressed')),'true')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#garage[hidden]')
    }
    console.log('Recuperación',i,'en',Math.round(performance.now()-begin),'ms · una navegación')
    await wait(550)
  }
}

await new Promise((ok,err)=>server.on('error',err).listen(0,'127.0.0.1',ok))
let browser
try{
  browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',pipe:true,
    args:['--disable-dev-shm-usage','--disable-background-networking','--enable-gpu','--use-gl=angle','--use-angle=gl']})
  await test(browser)
}finally{
  try{await browser?.close()}finally{server.closeAllConnections();server.close()}
}
