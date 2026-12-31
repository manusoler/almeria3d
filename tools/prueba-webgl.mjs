// Prueba de integración opcional de la web compilada. Un perfil temporal
// de Chromium, un único origen local, tres pérdidas reales y ninguna red
// disponible durante la recuperación. Véase docs/estabilidad.md.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { interrupt, navegador } from './navegador.mjs'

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
await navegador(async({page,errors,navigations,origin,plan})=>{
  await page.evaluateOnNewDocument(observe)
  const portable=process.argv.includes('--portatil')
  const base=portable?new URL('../Almeria.html',import.meta.url).href:origin+'/'
  const url=base+'?offline&webgl&ligero&lugar=2&coche&'+plan
  if(portable)await page.setOfflineMode(true)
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
  const {actual:d}=await page.evaluate(()=>{
    document.querySelector('#pauseBtn').click()
    document.querySelector('#diagnostic').open=true
    return new Promise(resolve=>document.querySelector('#diagnostic').addEventListener('toggle',
      ()=>resolve(JSON.parse(document.querySelector('#reportText').value)),{once:true}))
  })
  assert.equal(d.pérdidas,3)
  assert.equal(d.recuperaciones,3)
  assert.equal(d.gráficos,'stable')
  assert.equal(d.preferencia,'auto')
  assert.equal(d.capasPx,256)
  assert.equal(d.programas,5)
  assert.equal(d.destinos,5)
  console.log('Estable temporal ·',d.mallasMiB,'MiB de mallas y',d.texturasMiB,'MiB de texturas')
})
