// Ensayo de la interfaz y del arranque protegido en un perfil temporal.
// No usa ni el portapapeles ni los ajustes del navegador del jugador.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { navegador } from './navegador.mjs'

const cpu=process.argv.includes('--cpu')
function controls(){
  if(!localStorage.getItem('almeria.ajustes.v2'))
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({tutorial:true,sound:false,quality:'auto',hour:17,traffic:true}))
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  window.pad=(i,pressed)=>{pad.buttons[i]={pressed,value:pressed?1:0}}
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
  const click=HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click=function(){
    if(!this.download)return click.call(this)
    window.downloaded=fetch(this.href).then(r=>r.text())
  }
  // Simular una desaparición sin señal de salida previa, no un fallo
  // concreto del sistema operativo. Sólo se activa en las dos últimas cargas.
  for(const name of ['pagehide','visibilitychange'])window.addEventListener(name,event=>{
    if(window.omitirSalida)event.stopImmediatePropagation()
  },true)
}

await navegador(async({page,errors,navigations,origin,plan})=>{
  const external=[]
  page.on('request',req=>{
    const url=new URL(req.url())
    if(['https:','http:'].includes(url.protocol) && url.origin!==origin)external.push(url.origin)
  })
  await page.evaluateOnNewDocument(controls)
  async function ready(){
    await page.waitForFunction(()=>document.querySelector('#loading')?.hidden || document.querySelector('#loading .primary'))
    const note=await page.evaluate(()=>!document.querySelector('#loading').hidden && document.querySelector('#loadingNote').textContent)
    if(note)throw Error(note)
  }
  const pause=()=>page.waitForSelector('#pause:not([hidden])')
  const resume=()=>page.waitForSelector('#pause[hidden]')
  async function pad(i){
    await page.evaluate(i=>pad(i,true),i)
    await wait(350)
    await page.evaluate(i=>pad(i,false),i)
    await wait(300)
  }
  async function report(){
    await page.evaluate(()=>document.getElementById('diagnostic').open=true)
    await page.waitForFunction(()=>document.getElementById('reportText').value.length>0)
    const text=await page.$eval('#reportText',field=>field.value)
    await page.click('#copyReport')
    assert.equal(await page.evaluate(()=>copied),text)
    await page.click('#downloadReport')
    assert.equal(await page.evaluate(()=>downloaded),text)
    await page.evaluate(()=>document.getElementById('diagnostic').open=false)
    await page.waitForFunction(()=>!document.getElementById('reportText').value)
    const data=JSON.parse(text),now=data.actual
    assert.match(now.versión,/^[a-f0-9]{12}$/)
    assert.equal(now.motor,cpu?'software':'WebGL 2')
    assert.ok(now.mallas>0 && now.mallasMiB>0 && now.texturasMiB>0)
    assert.ok(now.índicesMiB>0 && now.índicesMiB<now.mallasMiB && now.profundidadMiB>0)
    if(!cpu){
      // Dos por malla y el de las matrices de los lotes.
      assert.equal(now.búferes,now.mallas*2+1)
      // 1024 px con 16 bits de profundidad.
      assert.equal(now.sombrasMiB,2)
      assert.ok(now.profundidadMiB>now.sombrasMiB)
    }
    assert.ok(now.fps>0 && now.p95Ms>0)
    assert.ok(text.length<8192 && !text.includes('127.0.0.1'))
    console.log(now.motor,now.gráficos,now.ancho+' × '+now.alto,'·',now.mallasMiB,'MiB de mallas ·',now.texturasMiB,'MiB de texturas')
    return data
  }
  async function rotate(width,height){
    const viewport=page.viewport()
    await page.evaluate(()=>{
      const canvas=document.getElementById('scene')
      window.pixels=[]
      for(const name of ['width','height']){
        const {get,set}=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,name)
        Object.defineProperty(canvas,name,{configurable:true,get,set(value){
          set.call(this,value)
          pixels.push(this.width*this.height)
        }})
      }
    })
    for(const [w,h] of [[viewport.height,viewport.width],[viewport.width,viewport.height]]){
      await page.setViewport({...viewport,width:w,height:h})
      await page.waitForFunction(([w,h])=>{
        const c=document.getElementById('scene')
        return c.width===w && c.height===h
      },{},w>h?[width,height]:[height,width])
    }
    const result=await page.evaluate(()=>{
      const canvas=document.getElementById('scene')
      delete canvas.width
      delete canvas.height
      const gl=canvas.getContext('webgl2')
      return {pico:Math.max(...pixels),depth:gl.getContextAttributes().depth,error:gl.getError()}
    })
    assert.deepEqual(result,{pico:width*height,depth:false,error:0})
    console.log('Giro sin reserva intermedia mayor que la imagen',result)
  }
  const query=cpu?'cpu&estable':'webgl&ligero'
  await page.goto(origin+'/?offline&'+plan+'&'+query)
  await ready()
  await wait(1500)
  await page.setOfflineMode(true)
  await page.tap('#pauseBtn')
  await pause()
  const {actual:first}=await report()
  assert.equal(first.capasPx,cpu?256:512)
  if(!cpu){
    await rotate(first.ancho,first.alto)
    for(const value of ['stable','0','stable','auto']){
      await page.select('#quality',value)
      await page.waitForSelector('#quality:enabled')
      await wait(350)
      const {actual:current}=await report()
      const stable=value==='stable'
      assert.equal(current.gráficos,value)
      assert.equal(current.capasPx,stable?256:512)
      assert.equal(current.texturas,first.texturas)
      // El atlas pequeño ocupa la cuarta parte, comprimido o no. En Estable los
      // rótulos pasan además de 1024 a 512 px: 4 MiB menos.
      const atlas=first.atlasMiB-current.atlasMiB
      assert.ok(stable?Math.abs(atlas-first.atlasMiB*.75)<.05:atlas===0)
      assert.ok(Math.abs(current.texturasMiB-first.texturasMiB+atlas+(first.ancho*first.alto-current.ancho*current.alto)*8/1048576+(stable?4:0))<.02)
      assert.equal(await page.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError()),0)
    }
  }
  await page.keyboard.press('Escape')
  await resume()
  await pad(9)
  await pause()
  await pad(1)
  await resume()
  assert.equal(navigations.length,1)
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  if(cpu)return

  await page.setOfflineMode(false)
  const reload=()=>page.reload({waitUntil:'domcontentloaded'})
  await reload()
  await ready()
  await wait(1100)
  await page.keyboard.press('Escape')
  await pause()
  const manual=await report()
  assert.equal(manual.actual.navegación,'reload')
  assert.equal(manual.actual.interrupciones,0)
  assert.equal(manual.anterior.estado,'salida')
  for(let i=1;i<=2;i++){
    await page.evaluate(()=>{window.omitirSalida=true})
    await reload()
    if(i===1)await ready()
    else{
      await page.waitForSelector('#loading .primary')
      assert.match(await page.$eval('#loadingNote',el=>el.textContent),/sin aviso/)
      assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.webp')).length),0)
      await page.tap('#loading .primary')
      await page.waitForSelector('#loading .primary',{hidden:true,timeout:10000})
      await ready()
    }
  }
  await wait(1100)
  await page.keyboard.press('Escape')
  await pause()
  const guarded=await report()
  assert.equal(guarded.actual.interrupciones,2)
  assert.equal(guarded.actual.gráficos,'stable')
  assert.equal(guarded.actual.preferencia,'auto')
  assert.equal(guarded.actual.capasPx,256)
  assert.equal(navigations.length,4)
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log('Recarga con salida, dos sin aviso e inicio protegido comprobados.')
})
