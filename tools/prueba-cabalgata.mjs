// Usar después de npm run web. El calendario se cambia solo dentro de
// este navegador de pruebas. El juego publicado no tiene un modo de ensayo.
import assert from 'node:assert/strict'
import { setTimeout as pausa } from 'node:timers/promises'
import { instrumentar, interrupt, navegador } from './navegador.mjs'

const cpu=process.argv.includes('--cpu')
const publica=process.argv.includes('--publica')
const entrega=publica || process.argv.includes('--entrega')

// Probar el enlace directo de la actividad sin sustituir el JavaScript de la web.
// Por defecto se usa dist/. Solo --publica contacta con el alojamiento.
async function verificarEnlace({origin,page,errors}){
  const url=(publica?'https://almeria3d.es':origin)+'/?real&offline&plan=Cabalgata'
  for(const dia of [4,5,6]){
    const reloj=await page.evaluateOnNewDocument(fecha=>{
      Date.now=()=>fecha+Math.floor(performance.now())
    },Date.UTC(2027,0,dia,11))
    await page.goto(url)
    await page.waitForSelector('#loading[hidden]')
    await page.setOfflineMode(true)
    const abierto=await page.$eval('#cabalgata',n=>!n.hidden)
    assert.equal(abierto,dia===5,'Disponibilidad el '+dia+' de enero')
    if(abierto){
      assert.equal(await page.$eval('#calleReyes',n=>n.textContent),'Puerta de Purchena')
      await page.click('#avanceReyes button')
      await page.waitForSelector('#tramosReyes button:nth-child(11)',{visible:true})
      await page.click('#tramosReyes button:last-child')
      await page.waitForFunction(()=>document.getElementById('calleReyes').textContent==='Anfiteatro de la Rambla')
    }else{
      assert.match(await page.$eval('#toast',n=>n.textContent),/solo se puede visitar el 5 de enero/)
    }
    console.log(dia+' de enero · '+(abierto?'recorrido completo':'aviso de fecha'))
    await page.removeScriptToEvaluateOnNewDocument(reloj.identifier)
    await page.setOfflineMode(false)
  }
  assert.deepEqual(errors,[])
}

function sonda(){
  window.reyes={
    get listo(){return !busy && !broken && !recovery.paused && !world.pending},
    get gl(){return !!renderer.gl},
    get recuperaciones(){return diagnostics.info.recuperaciones},
    get detenido(){return !!panel},
    get estado(){return sim.cabalgata},
    get memoria(){
      return [...(world.carrozas?.partes.values()||[])].reduce((n,m)=>n+m.bytes,0)
    },
    get disponible(){return !!activityEntry(sim,'Cabalgata')},
    abrir(){return beginActivity(sim,activityEntry(sim,'Cabalgata'))}
  }
}

if(entrega)await navegador(verificarEnlace,{desktop:true})
else await navegador(async({origin,page,errors,plan,navigations})=>{
  const apaisado={width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true}
  await page.setViewport(apaisado)
  await page.evaluateOnNewDocument(()=>{
    const inicio=performance.now()
    window.ahora=Date.parse('2027-01-05T05:30:00Z')
    Date.now=()=>Math.floor(ahora+performance.now()-inicio)
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'free',quality:'0',tutorial:true,sound:false}))
    const mando={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
    window.botones=mando.buttons
    Object.defineProperty(navigator,'getGamepads',{value:()=>[mando]})
  })
  const boton=async i=>{
    await page.evaluate(i=>{botones[i].pressed=true},i)
    await page.waitForFunction(()=>document.body.classList.contains('padInput'))
    await pausa(140)
    await page.evaluate(i=>{botones[i].pressed=false},i)
    await pausa(140)
  }
  navigations.length=0
  await page.goto(origin+'/?'+plan+'&offline&plan=Cabalgata&ligero&'+(cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  await page.waitForFunction(()=>reyes.listo && reyes.estado && reyes.memoria)
  assert.equal(await page.evaluate(()=>reyes.gl),!cpu)
  await page.tap('#pararReyes')
  await page.waitForFunction(()=>reyes.estado.pausa)
  for(const size of [apaisado,{...apaisado,width:390,height:844}]){
    await page.setViewport(size)
    await page.tap('#avanceReyes button')
    await page.waitForFunction(()=>reyes.estado.mapa)
    assert.equal(await page.$$eval('#tramosReyes button',list=>list.length),11)
    assert.ok(await page.evaluate(()=>{
      const cajas=['.guiaReyes','#mapaReyes','#notaReyes','#tramosReyes'].map(s=>document.querySelector(s).getBoundingClientRect())
      const volver=document.querySelector('.guiaReyes header button'),r=volver.getBoundingClientRect()
      return cajas.every(b=>b.left>=0 && b.top>=0 && b.bottom<=innerHeight+1 && b.right<=innerWidth+1) &&
        volver.contains(document.elementFromPoint(r.left+r.width*.6,r.top+r.height*.5))
    }),'El mapa y la vuelta deben caber en '+size.width)
    await page.tap('#tramosReyes button:nth-child(3)')
    await page.waitForFunction(()=>!reyes.estado.mapa)
    assert.match(await page.$eval('#calleReyes',p=>p.textContent),/bajada/)
  }
  await page.setViewport(apaisado)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  assert.match(await page.$eval('#calleReyes',p=>p.textContent),/bajada/)
  await boton(12)
  await page.waitForFunction(()=>reyes.estado.carroza===1)
  await boton(3)
  await page.waitForFunction(()=>reyes.estado.vista===1)
  await page.keyboard.press('v')
  await page.waitForFunction(()=>reyes.estado.vista===2)
  let max=0
  for(let i=0;i<6;i++){
    await page.keyboard.press('ArrowUp')
    await page.waitForFunction(()=>reyes.listo)
    max=Math.max(max,await page.evaluate(()=>reyes.memoria))
  }
  assert.ok(max>0 && max<600*1024)
  if(!cpu && process.argv.includes('--recuperar')){
    assert.ok((await page.evaluate(interrupt)).paused)
    await pausa(700)
    await page.evaluate(()=>restore())
    await page.waitForFunction(()=>reyes.recuperaciones===1 && reyes.listo && reyes.memoria)
    if(await page.evaluate(()=>reyes.detenido))await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!reyes.detenido)
    assert.equal(await page.evaluate(()=>reyes.estado.carroza),1)
  }
  await page.tap('#visitaReyes [data-action="bajarReyes"]')
  await page.waitForFunction(()=>!reyes.estado && !reyes.memoria)
  assert.ok(await page.evaluate(()=>reyes.abrir()))
  await page.waitForFunction(()=>reyes.memoria>0)
  await page.evaluate(()=>{window.ahora=Date.parse('2027-01-05T23:00:00Z')})
  await page.waitForFunction(()=>!reyes.estado && !reyes.memoria)
  assert.ok(!await page.evaluate(()=>reyes.disponible))
  await page.evaluate(()=>{window.ahora=Date.parse('2027-01-04T20:00:00Z')})
  assert.ok(!await page.evaluate(()=>reyes.disponible))
  assert.equal(navigations.length,1)
  assert.deepEqual(errors,[])
  console.log({plan,motor:cpu?'software':'WebGL 2',max,recuperaciones:await page.evaluate(()=>reyes.recuperaciones)})
},{script:await instrumentar(sonda)})
