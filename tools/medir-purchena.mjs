// Camino reproducible por el Paseo con la física y el tráfico del juego.
// La instrumentación se añade exclusivamente al JavaScript que sirve este
// proceso en 127.0.0.1. No modifica dist ni la partida del navegador normal.
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { instrumentar, interrupt as lose, navegador, procesos } from './navegador.mjs'

const flags=new Set(process.argv.slice(2))
const stable=flags.has('--estable'),capture=flags.has('--captura')
const interrupt=flags.has('--interrumpir'),plaza=flags.has('--desde-plaza')
const recover=flags.has('--recuperar')
assert.ok(!interrupt || !recover,'Ensaya el cierre del proceso y la pérdida de WebGL por separado')
const mib=n=>n==null?undefined:round(n/1048576)
const round=x=>Math.round(x*100)/100

// Medida opcional para un grupo aislado de Linux con cgroup v2. Puede
// incluir otros procesos y dejar fuera parte del navegador. Se lee desde
// el controlador de la prueba, sin añadir trabajo al bucle del juego.
function sampleGroup(){
  if(!flags.has('--grupo') || interrupt)return
  const group=readFileSync('/proc/self/cgroup','utf8').match(/^0::(\/.*)$/m)?.[1]
  assert.ok(group && group!=='/' && !group.includes('..'),'Usa un grupo aislado con cgroup v2')
  const file='/sys/fs/cgroup'+group+'/memory.current'
  let max=0,samples=0
  const sample=()=>{
    max=Math.max(max,Number(readFileSync(file,'utf8')))
    samples++
  }
  sample()
  const timer=setInterval(sample,500)
  timer.unref()
  return ()=>{
    clearInterval(timer)
    sample()
    return {muestras:samples,máximoMiB:mib(max)}
  }
}

// Esta función se compila junto a main.js. Usa las mismas variables locales.
// Mantener la velocidad y la trayectoria con el volante, sin mover al jugador
// a mano una vez que ha empezado a conducir.
function route(){
  const frames=[]
  let road,origin,walking=false,driving=false,reverse=false,turn=false
  const sample=input.sample.bind(input)
  input.sample=()=>{
    const keys=sample()
    if(panel)return keys
    const c=sim.car
    if(walking && !sim.drive && !sim.transfer){
      if(sim.nearCar){walking=false;return keys}
      const d=Math.atan2(c.x-sim.walker.x,sim.walker.z-c.z)-sim.camera.yaw
      keys.forward=Math.cos(d)
      keys.right=Math.sin(d)
    }
    if(!driving || !sim.drive)return keys
    // El coche de la plaza está aparcado mirando hacia el noroeste.
    // Dar marcha atrás y girar para encarar la entrada del Paseo.
    if(reverse){
      if(Math.hypot(c.x-origin.x,c.z-origin.z)>=2)turn=true
      const d=c.yaw-road[0].yaw
      if(turn && Math.atan2(Math.sin(d),Math.cos(d))<.3)reverse=false
      else{
        keys.forward=c.speed< -3.5?0:-1
        keys.right=turn?1:0
        return keys
      }
    }
    const edge=road.find(e=>e.b[1]>c.z+12)??road.at(-1)
    const x=edge.a[0]+(c.z+12-edge.a[1])*edge.dx/edge.dz
    const d=Math.atan2(x-c.x,-12)-c.yaw
    keys.right=Math.max(-1,Math.min(1,Math.atan2(Math.sin(d),Math.cos(d))*2.2))
    keys.forward=c.speed>(origin && c.z< -110?12:14)?0:1
    return keys
  }
  window.paseo={
    get quiet(){return !busy && !world.pending && !sim.transfer},
    get beside(){return !walking && sim.nearCar},
    get ready(){return sim.drive && !sim.transfer},
    get arrived(){return sim.car.z>=105},
    get z(){return sim.car.z},
    get time(){return sim.time},
    get recoveries(){return diagnostics.info.recuperaciones},
    get menu(){return panel},
    stage(){
      const {x,z,speed,yaw}=sim.car
      return {x,z,speed,yaw,walking,reverse,turn,driving,drive:sim.drive,panel,near:sim.nearCar}
    },
    checkpoint(){
      const {x,z,speed}=sim.car
      return {x,z,speed,view:sim.view,drive:sim.drive,distance:sim.distanceDriven,
        saved:readGame(gameKeyFor(sim.city.map)),unexpected:diagnostics.unexpected,
        previous:diagnostics.previous?.actividad}
    },
    visit(){sim.visit(places[2],false)},
    prepare(fromPlaza){
      road=sim.city.net.names.get('Paseo de Almería').edges.filter(e=>e.paseo).sort((a,b)=>a.a[1]-b.a[1])
      if(fromPlaza){
        this.walked=sim.distanceWalked
        origin={x:sim.car.x,z:sim.car.z}
        reverse=true
      }else{
        // Salida controlada de la serie histórica de 260 metros.
        sim.visit(places[2],true)
        const first=road.find(e=>e.b[1]>-151 && e.a[1]<-130)||road[0]
        const x=first.a[0]+1.7*first.dx,z=first.a[1]+1.7*first.dz
        Object.assign(sim.car,{x,z,yaw:first.yaw,travel:first.yaw})
        sim.fitCar()
        sim.resetCamera()
        sim.traffic.reset(sim.player,sim.car)
        sim.interact()
      }
      const render=renderer.render.bind(renderer)
      renderer.render=(...args)=>{
        render(...args)
        if(driving)frames.push([performance.now(),renderer.drawCalls,renderer.triangles])
      }
    },
    walk(){walking=true},
    record(){
      const stream=document.getElementById('scene').captureStream(30)
      const record=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4000000})
      let bytes=0
      record.ondataavailable=event=>{bytes+=event.data.size}
      record.start(500)
      this.stop=()=>new Promise(resolve=>{
        record.onstop=()=>{
          for(const track of stream.getTracks())track.stop()
          resolve(bytes)
        }
        if(record.state!=='recording')throw Error('La captura se interrumpió antes de la llegada')
        record.stop()
      })
    },
    start(measure){
      this.begin=sim.distanceDriven
      driving=true
      if(!measure)return
      // Medir la operación completa, desde la foto de la partida hasta
      // que vuelve setItem. Excluir las llamadas sin cambio de posición.
      const save=keepGame
      const checks=this.checks={durations:[],largest:0}
      let previous=sim.distanceDriven
      const gap=()=>{checks.largest=Math.max(checks.largest,sim.distanceDriven-previous)}
      keepGame=()=>{
        const before=savedGame,start=performance.now()
        const ok=save()
        if(before!==savedGame){
          checks.durations.push(performance.now()-start)
          gap()
          previous=sim.distanceDriven
        }
        return ok
      }
      this.last=()=>{gap();keepGame=save}
    },
    finish(){
      driving=false
      this.last?.()
      const {meshCount,meshBytes,peakBytes,savedBytes,width,height}=renderer
      return {frames,meshCount,meshBytes,peakBytes,savedBytes,width,height,resources:renderer.resources(),checks:this.checks,
        meters:sim.distanceDriven-this.begin,walked:origin?sim.distanceWalked-this.walked:0,
        losses:diagnostics.info.pérdidas,recoveries:this.recoveries,active:sim.drive}
    }
  }
}

// Sólo bajo petición, cerrar el proceso de la página local de este ensayo
// y comprobar la vuelta al último punto guardado. No simula la causa de
// un cierre ni utiliza perfiles o pestañas existentes.
async function reopen({page,cdp,errors,navigations}){
  const checkpoint=()=>page.evaluate(()=>paseo.checkpoint())
  const board=await checkpoint()
  assert.ok(board.saved.drive)
  // Un panel del sistema puede quitar el foco aunque la pestaña aún
  // esté visible. Ensayar por separado esa señal y la ocultación real.
  await page.waitForFunction(()=>paseo.z>-132)
  const foco=await page.evaluate(()=>{
    dispatchEvent(new Event('blur'))
    const saved=paseo.checkpoint()
    dispatchEvent(new Event('focus'))
    return saved
  })
  assert.equal(await page.evaluate(()=>paseo.menu),'pause')
  const gap=Math.hypot(foco.x-foco.saved.car.x,foco.z-foco.saved.car.z)
  assert.ok(gap<.01,'Posición al perder el foco')
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>paseo.z>-108)
  await page.keyboard.press('v')
  await wait(520)
  const other=await page.browser().newPage()
  try{
    await other.bringToFront()
    await page.waitForFunction(()=>document.hidden,{polling:100})
    const time=await page.evaluate(()=>paseo.time)
    await wait(1300)
    await page.bringToFront()
    await wait(500)
    assert.equal(await page.evaluate(()=>paseo.time),time)
    assert.equal(await page.evaluate(()=>paseo.menu),'pause')
    await page.keyboard.press('Escape')
  }finally{await other.close()}
  await page.waitForFunction(()=>paseo.z>-12)
  const before=await checkpoint(),saved=before.saved
  assert.ok(saved.drive && saved.car.z>board.saved.car.z && saved.driven>0)
  // El servidor de la prueba es local y no almacena los recursos en caché.
  await page.setOfflineMode(false)
  await new Promise((ok,err)=>{
    const timeout=setTimeout(()=>err(Error('El proceso de prueba sigue abierto')),15000)
    page.once('error',()=>{clearTimeout(timeout);ok()})
    cdp.send('Page.crash').catch(()=>{})
  })
  assert.match(errors.pop(),/crash/i)
  await wait(800)
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForSelector('#loading[hidden]')
  await wait(800)
  const after=await checkpoint()
  assert.equal(after.drive,true)
  assert.equal(after.speed,0)
  assert.equal(after.view,saved.view)
  assert.equal(after.distance,saved.driven)
  assert.ok(Math.hypot(after.x-saved.car.x,after.z-saved.car.z)<.01)
  assert.equal(after.unexpected,true)
  assert.equal(after.previous,'coche')
  assert.equal(navigations.length,2)
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({interrupción:true,metrosAlPerderFoco:round(gap),metrosGuardados:saved.driven,
    metrosDesdeGuardado:round(Math.hypot(before.x-after.x,before.z-after.z)),vista:after.view},null,2))
}

// El servidor efímero de la prueba de WebKitGTK puede servir exactamente
// el mismo recorrido sin instalar Chromium ni Puppeteer.
if(flags.has('--sonda'))process.stdout.write(await instrumentar(route))
else await navegador(async({origin,page,errors,navigations})=>{
  const cdp=await page.createCDPSession()
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'auto',quality:'auto',hour:17,
      appearance:0,tutorial:true,sound:false,cycle:false}))
  })
  const settle=async()=>{
    await page.waitForFunction(()=>paseo.quiet,{timeout:45000})
    await wait(550)
  }
  const until=async(condition,timeout)=>{
    try{await page.waitForFunction(condition,{timeout})}
    catch(error){
      console.error(await page.evaluate(()=>paseo.stage()),errors)
      throw error
    }
  }
  const memory=async()=>{
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
    return {jsMiB:mib(usedSize),almacenamientoExternoMiB:mib(backingStorageSize),
      chromium:flags.has('--procesos')?await procesos(page):undefined}
  }
  await page.goto(origin+'/?real&offline&webgl&ligero'+(stable?'&estable':''))
  await page.waitForSelector('#loading[hidden]')
  assert.equal(await page.$eval('#scene',canvas=>canvas.hidden),false)
  await page.setOfflineMode(true)
  await settle()
  await page.evaluate(()=>paseo.visit())
  await settle()
  await page.evaluate(fromPlaza=>paseo.prepare(fromPlaza),plaza)
  await settle()
  await cdp.send('HeapProfiler.collectGarbage')
  const before=await memory()
  if(capture)await page.evaluate(()=>paseo.record())
  const stopGroup=sampleGroup()
  await wait(1000)
  if(plaza){
    await page.evaluate(()=>paseo.walk())
    await until(()=>paseo.beside,45000)
  }
  await page.keyboard.press('f')
  await wait(250)
  if(await page.evaluate(()=>paseo.menu==='choices'))await page.keyboard.press('f')
  await until(()=>paseo.ready,15000)
  await wait(500)
  await page.evaluate(measure=>paseo.start(measure),flags.has('--guardado'))
  if(interrupt)return reopen({page,cdp,errors,navigations})
  if(recover)for(const [i,z] of [-145,-40].entries()){
    await page.waitForFunction(z=>paseo.z>z,{timeout:45000},z)
    assert.ok((await page.evaluate(lose)).paused)
    const frozen=await page.evaluate(()=>[paseo.time,paseo.stage()])
    await wait(800)
    assert.deepEqual(await page.evaluate(()=>[paseo.time,paseo.stage()]),frozen)
    await page.evaluate(()=>restore())
    await page.waitForFunction(n=>paseo.recoveries===n && paseo.ready,{timeout:35000},i+1)
    assert.equal(await page.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError()),0)
  }
  await until(()=>paseo.arrived,80000)
  const m=await page.evaluate(()=>paseo.finish())
  const group=stopGroup?.()
  const during=await memory()
  const bytes=capture?await page.evaluate(()=>paseo.stop()):0
  await cdp.send('HeapProfiler.collectGarbage')
  const after=await memory()
  assert.equal(navigations.length,1)
  assert.deepEqual(errors,[])
  assert.equal(m.losses,recover?2:0)
  assert.equal(m.recoveries,m.losses)
  assert.ok(m.active)
  if(plaza)assert.ok(m.walked>20 && m.meters>=290 && m.meters<330)
  else assert.ok(m.meters>=255 && m.meters<280)
  if(capture)assert.ok(bytes>0)
  const f=m.frames
  assert.ok(f.length>1)
  const avg=i=>round(f.reduce((sum,row)=>sum+row[i],0)/f.length)
  const intervals=f.slice(1).map(([time],i)=>time-f[i][0]).sort((a,b)=>a-b)
  const elapsed=f.at(-1)[0]-f[0][0]
  let guardado
  if(m.checks){
    const times=m.checks.durations.sort((a,b)=>a-b)
    assert.ok(times.length>0)
    guardado={escrituras:times.length,totalMs:round(times.reduce((a,b)=>a+b,0)),
      p95Ms:round(times[Math.ceil(times.length*.95)-1]),máximoMs:round(times.at(-1)),
      metrosSinGuardar:round(m.checks.largest)}
  }
  console.log(JSON.stringify({modo:stable?'Estable':'Automático',captura:capture,bytesVídeoDescartados:bytes,guardado,
    aPieMetros:round(m.walked),recorridoMetros:round(m.meters),duraciónMs:round(elapsed),intervalos:intervals.length,
    fps:round(1000*intervals.length/elapsed),p95Ms:round(intervals[Math.ceil(intervals.length*.95)-1]),
    máximoMs:round(intervals.at(-1)),másDe100Ms:intervals.filter(x=>x>100).length,
    llamadas:avg(1),triángulos:avg(2),resolución:[m.width,m.height],mallas:m.meshCount,
    mallasMiB:mib(m.meshBytes),picoMallasMiB:mib(m.peakBytes),copiasMiB:mib(m.savedBytes),
    texturas:m.resources.count,texturasMiB:mib(m.resources.bytes),pérdidas:m.losses,recuperaciones:m.recoveries,
    memoria:{antes:before,llegada:during,trasRecoger:after},grupoLinux:group},null,2))
},{script:await instrumentar(route)})
