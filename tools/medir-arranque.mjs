// Coste de abrir la aplicación compilada con una caché vacía. Una
// navegación por ejecución. No se inyecta código en el módulo del juego.
import assert from 'node:assert/strict'
import { parseArgs } from 'node:util'
import { setTimeout as wait } from 'node:timers/promises'
import { navegador, procesos } from './navegador.mjs'

const {values}=parseArgs({options:{
  cpu:{type:'boolean'},estable:{type:'boolean'},local:{type:'boolean'},procesos:{type:'boolean'},
  escritorio:{type:'boolean'},ligero:{type:'boolean'},inicio:{type:'string',default:'purchena'}
}})
const starts={
  purchena:'lugar=2',coche:'lugar=2&coche',pedro:'barrio=Centro&vista=CalleEsclavas',
  trajano:'barrio=Centro&vista=EvaTrajano',mar:'lugar=4&vista=Atardecer'
}
assert.ok(Object.hasOwn(starts,values.inicio),'Elige una vista de inicio disponible.')

await navegador(async({origin,page,errors,navigations,plan,files})=>{
  const cdp=await page.createCDPSession()
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'auto',quality:'auto',
      hour:17,appearance:0,tutorial:true,sound:false,cycle:false}))
  })
  const query=[plan,'offline',values.cpu?'cpu':'webgl',starts[values.inicio]]
  if(values.ligero)query.push('ligero')
  if(values.estable)query.push('estable')
  await page.goto(origin+'/?'+query.join('&'),{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#loading[hidden]')
  const initial=files.slice()
  await page.setOfflineMode(true)
  await wait(12000)
  if(values.escritorio)await page.click('#pauseBtn')
  else await page.tap('#pauseBtn')
  await page.waitForSelector('#pause:not([hidden])')
  await page.evaluate(()=>document.getElementById('diagnostic').open=true)
  await page.waitForFunction(()=>document.getElementById('reportText').value.length>0)
  const report=await page.$eval('#reportText',field=>JSON.parse(field.value).actual)
  assert.equal(report.motor,values.cpu?'software':'WebGL 2')
  const hd=values.escritorio && !values.cpu && !values.ligero &&
    await page.evaluate(()=>!matchMedia('(pointer:coarse)').matches && !(navigator.deviceMemory<=4))
  assert.equal(report.capasPx,values.estable?256:hd?1024:512)
  assert.equal(navigations.length,1)
  assert.equal(report.pérdidas,0)
  assert.deepEqual(errors,[])
  await cdp.send('HeapProfiler.collectGarbage')
  const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
  const chromium=values.procesos?await procesos(page):undefined
  const mib=n=>Math.round(n*100/1048576)/100
  const total=list=>list.reduce((sum,r)=>sum+r.bytes,0)
  const {sucesos,...metrics}=report
  console.log(JSON.stringify({inicio:values.inicio,plano:plan,escritorio:!!values.escritorio,ligero:!!values.ligero,respuestas:initial.length,
    bytesContenidoGzip:total(initial),bytesWebP:total(initial.filter(r=>r.path.endsWith('.webp'))),
    ...metrics,jsMiB:mib(usedSize),externoMiB:mib(backingStorageSize),chromium},null,2))
},{compress:true,desktop:values.escritorio})
