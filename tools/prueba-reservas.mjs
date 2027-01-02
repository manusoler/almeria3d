// Fallos de destinos de dibujo en un contexto que sigue siendo válido.
// La instrumentación y el perfil son exclusivos del navegador de prueba.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { navegador } from './navegador.mjs'

const options=new Set(process.argv.slice(2))
function record(phase){
  localStorage.setItem('almeria.ajustes.v2',JSON.stringify({tutorial:true,sound:false,quality:'auto',hour:17,traffic:true}))
  const proto=WebGL2RenderingContext.prototype
  const created=new Set(),downloads=new Set()
  const check=proto.checkFramebufferStatus,create=proto.createTexture,release=proto.deleteTexture
  const draw=proto.drawArrays,fetch=window.fetch
  const probe=window.prueba={skip:phase==='inicio'?1:0,errors:0,draws:0,duplicates:0,
    info(){return {errors:this.errors,draws:this.draws,duplicates:this.duplicates,
      downloads:downloads.size,textures:created.size,photo:this.photo,
      light:[...downloads].filter(url=>url.includes('/movil-') || url.includes('/astc-')).length,
      bytes:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.webp') || e.name.includes('/astc-'))
        .reduce((n,e)=>n+e.encodedBodySize,0)}}}
  if(phase==='atlas'){
    const createBitmap=window.createImageBitmap
    window.createImageBitmap=async(...args)=>{
      if(probe.wait)await probe.wait
      return createBitmap(...args)
    }
  }
  if(phase==='malla'){
    const buffer=proto.createBuffer
    proto.createBuffer=function(){
      if(probe.buffer>0 && !--probe.buffer){
        probe.errors++
        return null
      }
      return buffer.call(this)
    }
  }
  if(phase==='datos'){
    const upload=proto.bufferData,error=proto.getError
    proto.bufferData=function(...args){
      if(probe.buffer>0 && !--probe.buffer){
        probe.pending=true
        probe.errors++
      }
      return upload.apply(this,args)
    }
    proto.getError=function(){
      if(probe.pending){
        probe.pending=false
        return this.OUT_OF_MEMORY
      }
      return error.call(this)
    }
  }
  if(phase==='cielo')probe.texture=2
  if(phase==='destino'){
    const framebuffer=proto.createFramebuffer
    proto.createFramebuffer=function(){
      if(!probe.errors){probe.errors++;return null}
      return framebuffer.call(this)
    }
  }
  if(phase==='temprana' || phase==='denegada')probe.texture=1
  if(phase==='almacen'){
    const reserve=proto.texStorage3D,read=proto.getError
    proto.texStorage3D=function(...args){
      if(!probe.errors){probe.errors++;probe.pending=true;return}
      return reserve.apply(this,args)
    }
    proto.getError=function(){
      if(probe.pending){
        probe.pending=false
        return this.OUT_OF_MEMORY
      }
      return read.call(this)
    }
  }
  if(phase==='mixta'){
    let first=true
    const put=proto.texSubImage3D
    proto.texSubImage3D=function(...args){
      if(first){
        first=false
        probe.errors++
        throw Error('Se interrumpió la creación del atlas')
      }
      return put.apply(this,args)
    }
  }
  proto.createTexture=function(){
    if(probe.texture>0 && !--probe.texture){
      if(phase==='denegada')probe.texture=1
      probe.errors++
      return null
    }
    const t=create.call(this)
    if(t)created.add(t)
    return t
  }
  proto.deleteTexture=function(t){created.delete(t);return release.call(this,t)}
  proto.checkFramebufferStatus=function(target){
    const status=check.call(this,target)
    if(status===this.FRAMEBUFFER_COMPLETE && probe.skip>0 && !--probe.skip){
      probe.errors++
      if(phase==='persistente')probe.skip=1
      return this.FRAMEBUFFER_INCOMPLETE_ATTACHMENT
    }
    return status
  }
  proto.drawArrays=function(...args){probe.draws++;return draw.apply(this,args)}
  window.fetch=function(url,...args){
    const key=String(url?.url??url)
    // Las capas ligeras pueden llegar como imagen o ya comprimidas en ASTC.
    if(key.endsWith('.webp') || key.includes('/astc-')){
      if(downloads.has(key))probe.duplicates++
      downloads.add(key)
    }
    return fetch.call(this,url,...args)
  }
  HTMLAnchorElement.prototype.click=function(){
    if(this.download?.endsWith('.jpg'))probe.photo=true
  }
}

async function trial(phase){
  await navegador(async({origin,page,errors,navigations,plan})=>{
    await page.evaluateOnNewDocument(record,phase)
    const hd=['temprana','almacen','denegada','mixta'].includes(phase)
    // La sustitución del atlas se retiene al descodificar las imágenes.
    await page.goto(origin+'/?offline&webgl&'+(hd?'hd':'ligero')+(phase==='atlas'?'&rgba':'')+'&'+plan)
    await page.waitForSelector('#loading[hidden]')
    await wait(800)
    await page.setOfflineMode(true)
    const info=()=>page.evaluate(()=>prueba.info())
    const before=await info()
    const pause=async()=>{
      await page.tap('#pauseBtn')
      await page.waitForSelector('#pause:not([hidden])')
    }
    const resume=async()=>{
      await page.keyboard.press('Escape')
      await page.waitForSelector('#pause[hidden]')
    }
    const report=async()=>{
      await page.evaluate(()=>document.getElementById('diagnostic').open=true)
      await page.waitForFunction(()=>document.getElementById('reportText').value.length>0)
      const result=await page.$eval('#reportText',field=>JSON.parse(field.value).actual)
      await page.evaluate(()=>document.getElementById('diagnostic').open=false)
      await page.waitForFunction(()=>!document.getElementById('reportText').value)
      return result
    }
    if(phase==='malla' || phase==='datos'){
      await page.evaluate(()=>{prueba.buffer=2})
      await page.keyboard.press('i')
      if(phase==='datos'){
        await page.waitForFunction(()=>prueba.pending)
        // El garaje sigue dibujando. La lectura no debe bloquearlo ni
        // coincidir con una actualización del diagnóstico al conducir.
        await wait(13000)
        assert.ok(await page.evaluate(()=>prueba.pending))
        await page.keyboard.press('Escape')
        await page.waitForSelector('#garage[hidden]')
        if(await page.evaluate(()=>document.getElementById('pause').hidden))
          await page.keyboard.press('Escape')
      }
      await page.waitForSelector('#loading .primary',{timeout:26000})
      await wait(800)
      const active=await info()
      assert.equal(active.errors,1)
      assert.equal(navigations.length,1)
      assert.deepEqual(errors,[])
      const data=await page.evaluate(()=>({
        text:document.getElementById('loading').textContent,
        saved:Object.keys(localStorage).some(k=>k.startsWith('almeria.partida.v1.')),
        last:JSON.parse(sessionStorage.getItem('almeria.diagnostico.v1'))
      }))
      assert.ok(data.saved)
      assert.match(data.text,/por software/)
      assert.equal(data.last.estado,'error')
      assert.equal(data.last.pérdidas,0)
      const cause=phase==='malla'?'reserva de malla fallida':'memoria WebGL insuficiente'
      assert.ok(data.last.sucesos.some(([,e])=>e===cause))
      console.log(phase==='malla'?'Falta el búfer de índices.':'OUT_OF_MEMORY tras la subida.',
        'Partida guardada y apertura por software disponible.')
      return
    }
    if(phase==='foto'){
      await page.keyboard.press('o')
      await page.waitForSelector('#air:not([hidden])')
      await wait(800)
      await page.evaluate(()=>{prueba.skip=1;document.getElementById('airShot').click()})
      await page.waitForFunction(()=>prueba.photo || document.querySelector('#loading .primary'),{timeout:30000})
      assert.ok((await info()).photo,'No se guardó la foto con el tamaño original')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#air[hidden]')
    }else if(phase==='calidad' || phase==='persistente'){
      await pause()
      await page.evaluate(()=>{prueba.skip=2})
      const initial=await report()
      await page.select('#quality',initial.nivel===2?'1':'2')
      if(phase==='persistente'){
        await page.waitForSelector('#loading .primary',{timeout:15000})
        await wait(1400)
        const failure=await info()
        assert.equal(failure.errors,2)
        assert.equal(navigations.length,1)
        assert.deepEqual(errors,[])
        const data=await page.evaluate(()=>({
          pref:JSON.parse(localStorage.getItem('almeria.ajustes.v2')).quality,
          saved:Object.keys(localStorage).some(k=>k.startsWith('almeria.partida.v1.')),
          text:document.getElementById('loading').textContent,
          last:JSON.parse(sessionStorage.getItem('almeria.diagnostico.v1'))
        }))
        assert.equal(data.pref,'auto')
        assert.ok(data.saved)
        assert.match(data.text,/por software/)
        assert.match(data.text,/diagnóstico/)
        assert.equal(data.last.estado,'error')
        assert.equal(data.last.pérdidas,0)
        assert.ok(data.last.sucesos.some(([,e])=>e==='reserva de imagen fallida'))
        console.log('Reserva rechazada dos veces. Partida guardada y botón de apertura por software.')
        return
      }
      await page.waitForSelector('#quality:enabled')
      await resume()
    }else if(phase==='atlas'){
      // Estable ya tiene el atlas de 256 px. Al salir del perfil hay
      // un segundo atlas en preparación cuando se gira la pantalla.
      await pause()
      await page.select('#quality','stable')
      await page.waitForSelector('#quality:enabled')
      assert.equal((await report()).capasPx,256)
      await page.evaluate(()=>{prueba.wait=new Promise(r=>{prueba.finish=r})})
      await page.select('#quality','auto')
      await page.waitForSelector('#quality:disabled')
      await page.evaluate(()=>{prueba.skip=1})
      await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
      await page.waitForFunction(()=>prueba.errors>0,{timeout:15000})
      await page.evaluate(()=>prueba.finish())
      await page.waitForSelector('#quality:enabled')
      await resume()
    }else if(phase==='giro' || phase==='textura'){
      await page.evaluate(texture=>{
        if(texture)prueba.texture=2
        else prueba.skip=1
      },phase==='textura')
      await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
    }
    await page.waitForFunction(()=>prueba.errors>0,{timeout:15000})
    await wait(1100)
    const after=await info()
    assert.equal(after.errors,phase==='denegada'?2:1)
    assert.deepEqual(errors,[])
    assert.equal(navigations.length,1)
    assert.equal(await page.$eval('#loading',el=>el.hidden),true)
    await pause()
    await page.waitForSelector('#quality:enabled')
    const result=await report()
    console.log(phase,after.downloads,'WebP,',after.duplicates,'repetidos ·',result.motor,result.gráficos,
      result.ancho+'×'+result.alto,result.texturasMiB,'MiB de texturas,',after.light,'ligeras,',after.bytes,'bytes')
    assert.equal(result.pérdidas,0)
    assert.equal(result.gráficos,phase==='foto'?'auto':'stable')
    assert.equal(result.preferencia,'auto')
    assert.ok(after.downloads>30)
    assert.equal(after.duplicates,0)
    if(hd){
      const small=await page.evaluate(()=>Object.keys(ALMERIA_LIGHT).length)
      // Si también se deniega el atlas pequeño, ya se había pedido la
      // primera capa comprimida antes de pasar al motor por software.
      const extra=phase==='denegada' && await page.evaluate(()=>!!globalThis.ALMERIA_ASTC)?1:0
      assert.equal(after.downloads,small+1+extra)
      if(phase==='mixta')assert.ok(after.light>0 && after.light<small)
      else assert.equal(after.light,small+extra)
    }
    if(['inicio','denegada','mixta','cielo','destino'].includes(phase)){
      assert.equal(result.motor,'software')
      assert.equal(result.capasPx,256)
      assert.ok(result.sucesos.some(([,name])=>name==='fallo al iniciar WebGL'))
      assert.equal(after.textures,0)
    }else{
      assert.ok(result.sucesos.some(([,e])=>e==='reserva de imagen fallida'))
      assert.equal(result.motor,'WebGL 2')
      assert.ok(after.draws>before.draws)
      assert.equal(result.capasPx,phase==='foto'?512:256)
      assert.equal(after.textures,result.texturas)
      assert.equal(result.destinos,5)
      assert.equal(result.programas,8)
      assert.equal(await page.evaluate(()=>document.getElementById('scene').getContext('webgl2').getError()),0)
      if(phase==='giro' || phase==='textura')assert.ok(result.alto>result.ancho)
      if(phase!=='foto'){
        await page.select('#quality','auto')
        await page.waitForSelector('#quality:enabled')
        const restored=await report()
        assert.equal(restored.capasPx,512)
        assert.equal((await info()).textures,restored.texturas)
      }
    }
  })
}
const modes=['inicio','cielo','destino','temprana','almacen','denegada','mixta','calidad','giro','textura','atlas','malla','datos','foto','persistente']
for(const phase of modes)if(!modes.some(k=>options.has('--'+k)) || options.has('--'+phase)){
  try{await trial(phase)}catch(error){
    console.error('Falló la prueba de',phase,error)
    process.exitCode=1
  }
}
