// Camino reproducible por el Paseo con la física y el tráfico del juego.
// La instrumentación se añade exclusivamente al JavaScript que sirve este
// proceso en 127.0.0.1. No modifica dist ni la partida del navegador normal.
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { instrumentar, interrupt as lose, navegador, procesos } from './navegador.mjs'

const flags=new Set(process.argv.slice(2))
const stable=flags.has('--estable'),capture=flags.has('--captura'),cpu=flags.has('--cpu')
const interrupt=flags.has('--interrumpir'),plaza=flags.has('--desde-plaza')
const desktop=flags.has('--escritorio')
const recover=flags.has('--recuperar'),profiling=flags.has('--asignaciones')
const rescue=flags.has('--rescate')
const cycles=Number([...flags].find(f=>f.startsWith('--pasadas='))?.split('=')[1]??1)
const cabin=flags.has('--cabina'),natural=flags.has('--natural') || cycles>1
assert.ok(Number.isSafeInteger(cycles) && cycles>0,'Indica un número entero de pasadas mayor que cero')
assert.ok(!(natural || cabin) || plaza && !recover && !interrupt && !rescue && !profiling,
  'Usa las pasadas continuas con --desde-plaza, sin interrupciones ni perfil de asignaciones')
assert.ok(!rescue || !interrupt && !capture && !cpu && !recover && !profiling,
  'Prueba la reapertura por software por separado')
assert.ok(!cpu || !recover,'La prueba de recuperación requiere WebGL')
assert.ok(!profiling || !interrupt && !capture && !recover,'Perfila las asignaciones en una pasada sin interrupciones ni captura.')
assert.ok(!interrupt || !recover,'Ensaya el cierre del proceso y la pérdida de WebGL por separado')
const mib=n=>n==null?undefined:round(n/1048576)
const round=x=>Math.round(x*100)/100

// Medida opcional para un grupo aislado de Linux con cgroup v2. Puede
// incluir otros procesos y dejar fuera parte del navegador. Se lee desde
// el controlador de la prueba, sin añadir trabajo al bucle del juego.
function sampleGroup(){
  if(!flags.has('--grupo') || interrupt || rescue)return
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
  let watching=false,road,origin,walking=false,driving=false,reverse=false,turn=false
  let blocked=null,dodge=null,dodges=0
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
    // Un corro de vecinos o un coche parado pueden cortar la línea recta:
    // nadie atraviesa a un peatón. Retroceder y rodearlo, como haría quien
    // conduce, alternando el lado si vuelve a quedar detenido.
    if(dodge!=null){
      const t=sim.time-dodge
      if(t<1.3 || t<3.4){
        keys.forward=t<1.3?(c.speed< -3.5?0:-1):c.speed>6?0:1
        keys.right=t<1.3?0:dodges%2?-1:1
        return keys
      }
      dodge=null
    }
    if(Math.abs(c.speed)>.3)blocked=null
    else if(blocked==null)blocked=sim.time
    else if(sim.time-blocked>1.5){
      blocked=null
      dodge=sim.time
      dodges++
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
    get view(){return sim.view},
    get meshMiB(){return Math.round(renderer.meshBytes*100/1048576)/100},
    get recoveries(){return diagnostics.info.recuperaciones},
    get menu(){return panel},
    stage(){
      const {x,z,speed,yaw}=sim.car
      return {x,z,speed,yaw,walking,reverse,turn,driving,drive:sim.drive,panel,near:sim.nearCar,
        brake:sim.car.brake,sonar:sim.car.sonar?.d,exit:!!sim.exitRequested,dodges}
    },
    checkpoint(){
      const {x,z,speed}=sim.car
      return {x,z,speed,view:sim.view,drive:sim.drive,distance:sim.distanceDriven,
        saved:readGame(gameKeyFor(sim.city.map)),unexpected:diagnostics.unexpected,
        previous:diagnostics.previous?.actividad}
    },
    visit(){sim.visit(places[2],false)},
    prepare(fromPlaza){
      frames.length=0
      turn=reverse=walking=driving=false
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
      // Una sola medición por dibujo, también si se repite el recorrido.
      if(watching)return
      watching=true
      const render=renderer.render.bind(renderer)
      renderer.render=(...args)=>{
        render(...args)
        if(driving)frames.push([performance.now(),renderer.drawCalls,renderer.triangles])
      }
    },
    walk(){walking=true},
    record(){
      const stream=document.getElementById(software?'planB':'scene').captureStream(30)
      const record=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4000000})
      let bytes=0
      record.ondataavailable=event=>{bytes+=event.data.size}
      record.start(500)
      this.stop=()=>new Promise(resolve=>{
        record.onstop=()=>{
          for(const track of stream.getTracks())track.stop()
          this.stop=null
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
      if(frames.length<2)throw Error('Faltan fotogramas de conducción')
      const round=x=>Math.round(x*100)/100
      const avg=i=>round(frames.reduce((sum,row)=>sum+row[i],0)/frames.length)
      const intervals=frames.slice(1).map(([time],i)=>time-frames[i][0]).sort((a,b)=>a-b)
      const elapsed=frames.at(-1)[0]-frames[0][0]
      const performanceStats={duraciónMs:round(elapsed),intervalos:intervals.length,
        fps:round(1000*intervals.length/elapsed),p95Ms:round(intervals[Math.ceil(intervals.length*.95)-1]),
        máximoMs:round(intervals.at(-1)),másDe100Ms:intervals.filter(x=>x>100).length,
        llamadas:avg(1),triángulos:avg(2),resolución:[width,height]}
      return {performanceStats,meshCount,meshBytes,peakBytes,savedBytes,resources:renderer.resources(),checks:this.checks,
        meters:sim.distanceDriven-this.begin,walked:origin?sim.distanceWalked-this.walked:0,dodges,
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
  // Cuando no hay devolución del contexto se puede pedir la reapertura.
  // El manejador de pérdida debe haber guardado la posición del corte.
  if(rescue)assert.ok((await page.evaluate(lose)).paused)
  const before=await checkpoint(),saved=before.saved
  assert.ok(saved.drive && saved.car.z>board.saved.car.z && saved.driven>0)
  // El servidor de la prueba es local y no almacena los recursos en caché.
  await page.setOfflineMode(false)
  if(rescue){
    await wait(900)
    assert.equal(navigations.length,1)
    await Promise.all([
      page.waitForNavigation({waitUntil:'domcontentloaded'}),
      page.evaluate(()=>[...document.querySelectorAll('#loading button')]
        .find(b=>b.textContent.includes('por software')).click())
    ])
    assert.equal(new URL(page.url()).searchParams.has('inicio'),false)
    await page.waitForSelector('#planB:not([hidden])')
  }else{
    await new Promise((ok,err)=>{
      const timeout=setTimeout(()=>err(Error('El proceso de prueba sigue abierto')),15000)
      page.once('error',()=>{clearTimeout(timeout);ok()})
      cdp.send('Page.crash').catch(()=>{})
    })
    assert.match(errors.pop(),/crash/i)
    await wait(800)
    await page.reload({waitUntil:'domcontentloaded'})
  }
  await page.waitForSelector('#loading[hidden]')
  await wait(800)
  const after=await checkpoint()
  assert.equal(after.drive,true)
  assert.equal(after.speed,0)
  assert.equal(after.view,saved.view)
  assert.equal(after.distance,saved.driven)
  assert.ok(Math.hypot(after.x-saved.car.x,after.z-saved.car.z)<.01)
  if(rescue)assert.ok(Math.hypot(before.x-after.x,before.z-after.z)<.01)
  assert.equal(after.unexpected,!rescue)
  assert.equal(after.previous,'coche')
  assert.equal(navigations.length,2)
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({interrupción:!rescue,reaperturaPorSoftware:rescue,metrosAlPerderFoco:round(gap),metrosGuardados:saved.driven,
    metrosDesdeGuardado:round(Math.hypot(before.x-after.x,before.z-after.z)),vista:after.view},null,2))
}

// Muestra de las asignaciones del montón durante la conducción, incluidas
// las que ya han pasado por el recolector. Los nombres se toman de una
// compilación sin minificar. Excluir esta pasada de los tiempos comparados.
function profileAllocations({head,samples},source,frames){
  const files=[]
  let name='inicio'
  for(const line of source.split('\n')){
    const next=line.match(/^\s*\/\/ (?:.*\/)?src\/([^/ ]+\.js)$/)
    if(next)name=next[1]
    files.push(name)
  }
  let total=0
  const bySource=new Map(),chains=new Map()
  const add=(m,key,size)=>m.set(key,(m.get(key)||0)+size)
  function read({callFrame:f,selfSize,children},parents){
    const file=f.lineNumber>=0 && f.url?.includes('/recursos/juego-')?files[f.lineNumber]||'motor':'otro'
    const label=file+' '+(f.functionName||'<función>')
    const next=[label,...parents.slice(0,2)]
    if(selfSize){
      total+=selfSize
      add(bySource,file,selfSize)
      add(chains,next.join(' ← '),selfSize)
    }
    for(const node of children||[])read(node,next)
  }
  read(head,[])
  const top=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([k,v])=>[k,mib(v)])
  return {muestras:samples.length,asignadosMiB:mib(total),kiBPorFotograma:round(total/frames/1024),
    módulosMiB:top(bySource),funcionesMiB:top(chains)}
}

// El servidor efímero de la prueba de WebKitGTK puede servir exactamente
// el mismo recorrido sin instalar Chromium ni Puppeteer.
const script=await instrumentar(route,{readable:profiling})
if(flags.has('--sonda'))process.stdout.write(script)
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
  const query=['real','offline',cpu?'cpu':'webgl']
  if(stable)query.push('estable')
  if(rescue)query.push('inicio')
  if(flags.has('--ligero'))query.push('ligero')
  await page.goto(origin+'/?'+query.join('&'))
  await page.waitForSelector('#loading[hidden]')
  assert.equal(await page.$eval(cpu?'#planB':'#scene',canvas=>canvas.hidden),false)
  await page.setOfflineMode(true)
  await settle()
  for(let cycle=1;cycle<=cycles;cycle++){
    // Entre pasadas solo se vuelve a situar al jugador en la plaza.
    // Se mantienen el documento, la sesión, el contexto y sus cachés.
    if(cycle>1 && cabin){
      await page.keyboard.press('v')
      await until(()=>paseo.view===0,5000)
    }
    await page.evaluate(()=>paseo.visit())
    await settle()
    await page.evaluate(fromPlaza=>paseo.prepare(fromPlaza),plaza)
    await settle()
    if(!natural)await cdp.send('HeapProfiler.collectGarbage')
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
    if(cabin){
      // Usar los mismos eventos que el teclado, sin modificar la cámara.
      for(let i=0;i<2 && await page.evaluate(()=>paseo.view!==2);i++){
        const view=await page.evaluate(()=>paseo.view)
        await page.keyboard.press('v')
        await page.waitForFunction(v=>paseo.view===(v+1)%3,{timeout:5000},view)
      }
      await settle()
    }
    if(profiling){
      await cdp.send('HeapProfiler.enable')
      await cdp.send('HeapProfiler.startSampling',{samplingInterval:65536,
        includeObjectsCollectedByMinorGC:true,includeObjectsCollectedByMajorGC:true})
    }
    await page.evaluate(measure=>paseo.start(measure),flags.has('--guardado'))
    if(interrupt || rescue)return reopen({page,cdp,errors,navigations})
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
    if(profiling){
      const {profile}=await cdp.send('HeapProfiler.stopSampling')
      assert.ok(profile.samples.length)
      console.log(JSON.stringify(profileAllocations(profile,script,m.performanceStats.intervalos+1),null,2))
      assert.equal(navigations.length,1)
      assert.deepEqual(errors,[])
      assert.equal(m.losses,0)
      assert.ok(m.active && m.meters>250)
      return
    }
    const during=await memory()
    const bytes=capture?await page.evaluate(()=>paseo.stop()):0
    if(!natural)await cdp.send('HeapProfiler.collectGarbage')
    const after=natural?undefined:await memory()
    assert.equal(navigations.length,1)
    assert.deepEqual(errors,[])
    assert.equal(m.losses,recover?2:0)
    assert.equal(m.recoveries,m.losses)
    assert.ok(m.active)
    // Cada rodeo añade una marcha atrás y un desvío: unos 25 m como mucho.
    assert.ok(m.dodges<=3)
    if(plaza)assert.ok(m.walked>20 && m.meters>=290 && m.meters<330+25*m.dodges)
    else assert.ok(m.meters>=255 && m.meters<280+25*m.dodges)
    if(capture)assert.ok(bytes>0)
    let guardado
    if(m.checks){
      const times=m.checks.durations.sort((a,b)=>a-b)
      assert.ok(times.length>0)
      guardado={escrituras:times.length,totalMs:round(times.reduce((a,b)=>a+b,0)),
        p95Ms:round(times[Math.ceil(times.length*.95)-1]),máximoMs:round(times.at(-1)),
        metrosSinGuardar:round(m.checks.largest)}
    }
    if(cabin)assert.equal(await page.evaluate(()=>paseo.view),2)
    if(!cpu)assert.equal(await page.evaluate(()=>document.getElementById('scene').getContext('webgl2').getError()),0)
    const result={escritorio:desktop,ligero:flags.has('--ligero'),cabina:cabin,natural,motor:cpu?'software':'WebGL 2',modo:stable?'Estable':'Automático',captura:capture,bytesVídeoDescartados:bytes,guardado,
      aPieMetros:round(m.walked),recorridoMetros:round(m.meters),...m.performanceStats,mallas:m.meshCount,
      mallasMiB:mib(m.meshBytes),picoMallasMiB:mib(m.peakBytes),copiasMiB:mib(m.savedBytes),
      texturas:m.resources.count,texturasMiB:mib(m.resources.bytes),pérdidas:m.losses,recuperaciones:m.recoveries,
      memoria:{antes:before,llegada:during,trasRecoger:after},grupoLinux:group}
    if(cycles>1)result.pasada=cycle
    console.log(JSON.stringify(result,null,cycles>1?0:2))
  }
},{script,desktop})
