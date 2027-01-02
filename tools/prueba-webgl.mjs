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
  // Solo contadores y referencias débiles. Cada corte invalida incluso
  // los objetos que ya no se pueden pasar a delete* en el contexto nuevo.
  const reset=[]
  stats.active={}
  for(const name of ['Program','Shader','Framebuffer','Buffer','VertexArray','Texture']){
    const create=proto['create'+name],remove=proto['delete'+name]
    let live
    const clear=()=>{live=new WeakSet();stats.active[name]=0}
    clear()
    reset.push(clear)
    proto['create'+name]=function(...args){
      const o=create.apply(this,args)
      if(o && this.canvas.id==='scene'){live.add(o);stats.active[name]++}
      return o
    }
    proto['delete'+name]=function(o){
      if(live.delete(o))stats.active[name]--
      return remove.call(this,o)
    }
  }
  addEventListener('webglcontextlost',()=>{
    for(const clear of reset)clear()
    stats.lost++
  },true)
  addEventListener('webglcontextrestored',()=>stats.restored++,true)
}
await navegador(async({page,errors,navigations,origin,plan})=>{
  await page.evaluateOnNewDocument(observe)
  const failure=process.argv.includes('--fallo')
  const background=process.argv.includes('--oculta')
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
    const fail=failure && i<=2
    if(fail)await page.evaluate(n=>{
      const g=document.querySelector('#scene').getContext('webgl2')
      if(n===1){
        // Una reserva puede fallar después de reconstruir las texturas,
        // con geometría de calles ya subida. Simularlo una sola vez.
        const check=g.getError
        g.getError=function(){
          const error=check.call(this)
          if(error || prueba.active.Buffer<=3)return error
          g.getError=check
          return this.OUT_OF_MEMORY
        }
        return
      }
      const check=g.checkFramebufferStatus
      g.checkFramebufferStatus=function(){
        g.checkFramebufferStatus=check
        return this.FRAMEBUFFER_INCOMPLETE_ATTACHMENT
      }
    },i)
    const hidden=background && i===1
    let begin=performance.now()
    if(hidden){
      // El sistema puede devolver el contexto mientras la página sigue
      // oculta. Esperar a verla de nuevo antes de volver a reservar.
      const other=await page.browser().newPage()
      try{
        await other.bringToFront()
        await page.waitForFunction(()=>document.hidden,{polling:100})
        await page.evaluate(()=>restore())
        await page.waitForFunction(()=>prueba.restored===1,{polling:100})
        await wait(1000)
        const current=await page.evaluate(()=>({...prueba,hidden:document.hidden}))
        assert.ok(current.hidden)
        assert.equal(current.draws,draws)
        assert.ok(Object.values(current.active).every(n=>n===0))
        begin=performance.now()
        await page.bringToFront()
      }finally{await other.close()}
    }else await page.evaluate(()=>restore())
    if(fail || i===3){
      await page.waitForSelector('#loading:not([hidden]) .primary',{timeout:15000})
      assert.equal(await page.evaluate(()=>prueba.draws),draws)
      if(fail){
        assert.match(await page.$eval('#loadingNote',el=>el.textContent),/No se ha podido recuperar/)
        const active=await page.evaluate(()=>prueba.active)
        assert.ok(Object.values(active).every(n=>n===0),
          'Reservas aún vivas del montaje fallido '+JSON.stringify(active))
      }
      if(failure && i>=2)await page.evaluate(n=>{
        // Las mallas aplazadas pueden agotar la memoria al dibujar el
        // primer coche del garaje o la primera vista de la ciudad.
        const g=document.querySelector('#scene').getContext('webgl2')
        const check=g.getError
        g.getError=function(){
          const error=check.call(this)
          if(error || prueba.draws<=n)return error
          g.getError=check
          return this.OUT_OF_MEMORY
        }
      },draws)
      await page.click('#loading .primary')
      if(failure && i>=2){
        await page.waitForFunction(n=>prueba.draws>n &&
          (document.querySelector('#loading').hidden || document.querySelector('#loading .primary')),{timeout:35000},draws)
        assert.match(await page.$eval('#loadingNote',el=>el.textContent),/No se ha podido recuperar/,
          'El juego ha reanudado la simulación sin comprobar la primera imagen')
        const active=await page.evaluate(()=>prueba.active)
        assert.ok(Object.values(active).every(n=>n===0),
          'Reservas aún vivas del primer dibujo fallido '+JSON.stringify(active))
        assert.ok(await page.evaluate(()=>{
          const g=document.querySelector('#scene').getContext('webgl2')
          return [g.CURRENT_PROGRAM,g.VERTEX_ARRAY_BINDING,g.FRAMEBUFFER_BINDING,
            g.ARRAY_BUFFER_BINDING,g.ELEMENT_ARRAY_BUFFER_BINDING].every(t=>g.getParameter(t)===null)
        }),'Quedaron recursos enlazados tras el fallo')
        await page.click('#loading .primary')
      }
    }
    await page.waitForFunction(n=>document.getElementById('loading').hidden && prueba.draws>n,{timeout:35000},draws)
    const result=await page.evaluate(()=>({...prueba,error:document.getElementById('scene').getContext('webgl2').getError()}))
    assert.equal(result.lost,i)
    assert.equal(result.restored,i)
    assert.equal(result.error,0)
    // Escena, escena opaca, dos de sombras, cielo, reflejos, humo y presentación.
    assert.equal(result.active.Program,8)
    assert.equal(result.active.Framebuffer,5)
    assert.equal(result.active.Shader,0)
    // Dos por malla y el de las matrices de los lotes.
    assert.equal(result.active.Buffer,(result.active.VertexArray-1)*2+1)
    assert.deepEqual(errors,[])
    assert.deepEqual(navigations,[url])
    if(hidden){
      await page.waitForSelector('#pause:not([hidden])')
      await page.click('#pause .primary[data-action=resume]')
      await page.waitForSelector('#pause[hidden]')
    }
    if(i===2){
      assert.equal(await page.$eval('#garageView',b=>b.getAttribute('aria-pressed')),'true')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#garage[hidden]')
    }
    console.log('Recuperación',i,'en',Math.round(performance.now()-begin),'ms · una navegación')
    await wait(550)
  }
  const report=()=>page.evaluate(()=>{
    document.querySelector('#pauseBtn').click()
    document.querySelector('#diagnostic').open=true
    return new Promise(resolve=>document.querySelector('#diagnostic').addEventListener('toggle',
      ()=>resolve(JSON.parse(document.querySelector('#reportText').value)),{once:true}))
  })
  const {actual:d}=await report()
  assert.equal(d.pérdidas,3)
  assert.equal(d.recuperaciones,3)
  assert.equal(d.gráficos,'stable')
  assert.equal(d.preferencia,'auto')
  assert.equal(d.capasPx,256)
  assert.equal(d.programas,8)
  assert.equal(d.destinos,5)
  const active=await page.evaluate(()=>prueba.active)
  assert.equal(active.Texture,d.texturas)
  assert.equal(active.Buffer,d.búferes)
  console.log('Estable temporal ·',d.mallasMiB,'MiB de mallas y',d.texturasMiB,'MiB de texturas')
  if(!process.argv.includes('--rescate'))return
  // El navegador puede no devolver el contexto. Ninguna navegación
  // hasta pulsar el botón, aunque hayan pasado varias recuperaciones.
  await page.keyboard.press('Escape')
  assert.ok((await page.evaluate(interrupt)).paused)
  await wait(1200)
  assert.deepEqual(navigations,[url])
  if(!portable)await page.setOfflineMode(false)
  await Promise.all([
    page.waitForNavigation({waitUntil:'domcontentloaded'}),
    page.evaluate(()=>[...document.querySelectorAll('#loading button')]
      .find(b=>b.textContent.includes('por software')).click())
  ])
  await page.waitForSelector('#loading[hidden]')
  await page.waitForSelector('#planB:not([hidden])')
  const {actual,anterior,lectura}=await report()
  assert.match(lectura,/por software solicitada/)
  assert.equal(actual.motor,'software')
  assert.equal(actual.preferencia,'auto')
  assert.equal(actual.gráficos,'stable')
  assert.equal(actual.capasPx,256)
  assert.equal(actual.interrupciones,0)
  assert.equal(anterior.pérdidas,4)
  assert.equal(anterior.recuperaciones,3)
  assert.equal(navigations.length,2)
  assert.deepEqual(errors,[])
  console.log('Reapertura manual por software comprobada.')
})
