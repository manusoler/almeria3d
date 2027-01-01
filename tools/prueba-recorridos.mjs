// Vuelve a los mismos lugares en un solo documento. Las pausas de menú
// y la construcción del barrio quedan fuera de cada muestra de fluidez.
// Incluye los intervalos largos mientras se termina de cargar por separado.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import { instrumentar, interrupt, navegador, procesos } from './navegador.mjs'

const {values}=parseArgs({options:{
  vueltas:{type:'string',default:'2'},cpu:{type:'boolean'},estable:{type:'boolean'},
  'solo-ruta':{type:'boolean'},natural:{type:'boolean'},procesos:{type:'boolean'},cortes:{type:'boolean'},
  llegadas:{type:'boolean'},intervalos:{type:'boolean'},'mismo-coche':{type:'boolean'}
}})
const laps=Number(values.vueltas)
assert.ok(Number.isInteger(laps) && laps>0,'Indica un número entero de vueltas')
assert.ok(!values.cortes || !values.cpu && !values['solo-ruta'],'Los cortes necesitan WebGL y la vuelta completa')
assert.ok(!values['mismo-coche'] || !values['solo-ruta'],'El garaje se visita en la vuelta completa')
const route=[
  ['Puerta de Purchena',2],['Coche en Purchena',2,true],['Paseo de Almería',6],
  ['San Pedro',['Centro','CalleEsclavas']],
  ['Calle Real',['Centro','PuertaPorron']],['Trajano',['Centro','EvaTrajano']],['Alcazaba',0],
  ['Catedral',3],['El Zapillo',4],['Paseo marítimo',['El Zapillo']],
  ['Puerto',['Puerto de Almería']],
  ['Club de Mar',['Las Almadrabillas','ClubMar']],['Torrecárdenas',25],['Universidad',19],
  ['Costacabana',['Costacabana']],['Regreso a Purchena',2]
]

function probe(){
  let stage,ready,start,frames,last,longest,slow
  let times,detail
  function measure(object,key){
    const fn=object[key]
    object[key]=function(...args){
      if(stage!=='llegada')return fn.apply(this,args)
      const t=performance.now()
      try{return fn.apply(this,args)}
      finally{times[key]=(times[key]||0)+performance.now()-t}
    }
  }
  const state=()=>[sim,sim.time,sim.hour,sim.player.x,sim.player.z,sim.car,sim.car.yaw,sim.drive,sim.view,
    panel,sim.room,sim.roomState,sim.roomState?.practica,sim.cometa,sim.rayuela,
    garage.state?.style,garage.state?.inside,air.camera?.x,air.camera?.z,air.camera?.yaw]
  window.ronda={
    get quiet(){return !busy && !world.pending && !sim.transfer},
    get vehicle(){return sim.car.garage},
    get menu(){return panel},
    get rooms(){return [...sim.city.rooms.keys()]},
    // Comparar referencias y valores justo antes de pausar y de reanudar,
    // sin incluir el movimiento durante el siguiente fotograma de juego.
    watch(){
      const {pause,resume}=recovery
      let before
      recovery.pause=function(){
        before=state()
        return pause.call(this)
      }
      recovery.resume=function(){
        const same=state().every((v,i)=>Object.is(v,before[i]))
        resume.call(this)
        before=null
        ronda.last={same,number:this.losses,error:renderer.gl.getError()}
      }
    },
    install(trace){
      if(trace){
        // Tiempos de pared, incluidos los bloqueos del controlador.
        // advance y loadLandmark son parte de visible, no se suman otra vez.
        for(const key of ['visit','update'])measure(sim,key)
        for(const key of ['visible','advance','loadLandmark'])measure(world,key)
        measure(renderer,'render')
      }
      const render=renderer.render.bind(renderer)
      renderer.render=(...args)=>{
        render(...args)
        if(!stage)return
        const now=performance.now()
        if(stage==='muestra'){
          if(last)frames.frame((now-last)/1000,renderer)
        }else if(last){
          if(now-last>100)slow++
          if(now-last>longest){
            longest=now-last
            if(trace){
              const {visit=0,update=0,visible=0,render=0}=times
              detail={...times,resto:longest-visit-update-visible-render}
            }
          }
          if(trace)times={}
        }
        last=now
      }
    },
    visit(where,drive){
      frames=new diagnostics.stats.constructor()
      stage='llegada'
      times={}
      detail=undefined
      start=last=performance.now()
      longest=slow=0
      if(Array.isArray(where) && where[1] && !sim.city.vistasBarrio.get(where[0])?.has(where[1]))return false
      return sim.visit(typeof where==='number'?places[where]:districtEntry(...where),!!drive)
    },
    sample(){
      ready=performance.now()
      stage='muestra'
      last=0
    },
    finish(record){
      stage=null
      const info=diagnostics.save()
      const {mallas,mallasMiB,picoMallasMiB,texturas,texturasMiB,callesMiB,edificiosMiB,interioresMiB,programas,destinos}=info
      return {preparaciónMs:Math.round(ready-start),máximoAlLlegarMs:Math.round(longest),pausasAlLlegar:slow,
        intervaloMásLargoMs:detail,
        peatones:sim.traffic.peds.length,tráfico:sim.traffic.cars.length,
        // Como máximo la ventana del propio contador. Copiar solo en el
        // medidor, ya terminada la parada y fuera del tiempo de dibujo.
        intervalosMs:record?Array.from(frames.times.subarray(0,frames.count)):undefined,
        ...frames.read(),mallas,mallasMiB,picoMallasMiB,texturas,texturasMiB,callesMiB,edificiosMiB,interioresMiB,
        programas,destinos,copiasMiB:info.copiasMiB,límitesMiB:info.límitesMiB,fallos:info.pérdidas,errorGL:renderer.gl?.getError()||0,tiempo:sim.time}
    },
    activity(name){
      const item=activityEntry(sim,name)
      if(!item || !beginActivity(sim,item))return false
      if(name==='Dardos')return !!sim.roomState?.practica
      return !!sim[name==='Rayuela'?'rayuela':'cometa']
    },
    enter(id){
      if(sim.room)sim.leaveRoom()
      const room=sim.city.rooms.get(id),[x,z]=room.doors[0]
      sim.travel(x,z,false)
      return sim.enterRoom(room)
    },
    get inside(){return sim.room?.handle?sim.room.id:null},
    get halls(){
      const rooms=[...sim.city.rooms.values()].filter(r=>r.handle)
      return {salas:rooms.length,mallasMiB:renderer.meshBytes/1048576,interioresMiB:diagnostics.save().interioresMiB}
    },
    leave(){sim.leaveRoom()},
    get tiles(){return atlas.tiles.tiles.size+atlas.tiles.old.length},
    get traffic(){return sim.traffic.enabled},
    get hour(){return sim.hour}
  }
}

await navegador(async({origin,page,errors,navigations})=>{
  const cdp=await page.createCDPSession()
  await page.evaluateOnNewDocument(quality=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'free',quality,hour:17,
      appearance:0,tutorial:true,sound:false,cycle:false}))
  },values.estable?'stable':'0')
  await page.goto(origin+'/?real&offline&ligero&'+(values.cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  assert.equal(await page.$eval('#scene',canvas=>canvas.hidden),!!values.cpu)
  await page.setOfflineMode(true)
  await page.evaluate(trace=>ronda.install(trace),values.llegadas)
  if(values.cortes)await page.evaluate(()=>ronda.watch())
  const panel=async name=>{
    try{await page.waitForFunction(v=>ronda.menu===v,{timeout:15000},name)}
    catch(cause){
      const actual=await page.evaluate(()=>ronda.menu)
      throw Error('Se esperaba «'+name+'» y sigue en «'+actual+'». '+errors.join(' '),{cause})
    }
  }
  const key=button=>page.keyboard.press(button)
  const tap=selector=>page.tap(selector)
  const run=fn=>page.evaluate(fn)
  let cuts=0
  async function restoreIn(place){
    if(!values.cortes)return
    const n=++cuts
    assert.ok((await run(interrupt)).paused,place)
    await wait(800)
    await run(()=>restore())
    if(n>2){
      await page.waitForSelector('#loading:not([hidden]) .primary',{timeout:15000})
      await page.click('#loading .primary')
    }
    await page.waitForFunction(i=>ronda.last?.number===i,{timeout:35000},n)
    const {same,error}=await run(()=>ronda.last)
    assert.ok(same,place)
    assert.equal(error,0,place)
    assert.deepEqual(errors,[])
    assert.equal(navigations.length,1,place)
    console.log(JSON.stringify({corte:n,escena:place}))
    await wait(500)
  }
  const snapshots=[]
  let traffic=false,pedestrians=false
  async function visit(lap,[name,where,drive]){
    assert.ok(await page.evaluate((w,d)=>ronda.visit(w,d),where,drive),name)
    await wait(300)
    await page.waitForFunction(()=>ronda.quiet,{timeout:65000})
    await run(()=>ronda.sample())
    await wait(2300)
    const result=await page.evaluate(record=>ronda.finish(record),!!values.intervalos)
    assert.ok(result.muestras>0 && result.mallas>0,name)
    assert.equal(result.fallos,cuts,name)
    assert.equal(result.errorGL,0,name)
    assert.deepEqual(errors,[])
    if(result.tráfico)traffic=true
    if(result.peatones)pedestrians=true
    const row={vuelta:lap,lugar:name,...result}
    if(name==='Regreso a Purchena'){
      // El montón puede variar entre recogidas. En una sesión natural
      // se observa la misma pestaña sin provocar ninguna desde DevTools.
      const current=await cdp.send('Runtime.getHeapUsage')
      row.jsAntesMiB=current.usedSize/1048576
      row.externoAntesMiB=current.backingStorageSize/1048576
      if(!values.natural){
        await cdp.send('HeapProfiler.collectGarbage')
        const heap=await cdp.send('Runtime.getHeapUsage')
        row.jsMiB=heap.usedSize/1048576
        row.externoMiB=heap.backingStorageSize/1048576
      }
      // Medir también las ventanas, menús y escuchas de la misma página.
      // El tráfico y los textos transitorios pueden variar entre vueltas.
      const dom=await cdp.send('Memory.getDOMCounters')
      row.dom={documentos:dom.documents,nodos:dom.nodes,eventos:dom.jsEventListeners}
      if(values.procesos)row.chromium=await procesos(page)
      snapshots.push(row)
    }
    console.log(JSON.stringify(row,values.intervalos?null:(_,v)=>typeof v==='number'?Math.round(100*v)/100:v))
  }
  async function around(){
    await key('m')
    await panel('map')
    await page.waitForFunction(()=>ronda.tiles>0)
    await page.mouse.move(430,190)
    for(const deltaY of [170,170,-170,-170]){
      await page.mouse.wheel({deltaY})
      await wait(160)
    }
    await restoreIn('Mapa')
    await key('Escape')
    await panel('')
    assert.equal(await run(()=>ronda.tiles),0)
    assert.equal(await run(()=>{
      const c=document.getElementById('atlas')
      return c.width*c.height
    }),1)
    const car=await run(()=>ronda.vehicle)
    await key('i')
    await panel('garage')
    await tap('#garageNext')
    await wait(400)
    await tap('#garageView')
    await wait(500)
    await restoreIn('Garaje')
    if(values['mismo-coche']){
      await tap('#garagePrev')
      await wait(400)
    }
    await tap('#garageApply')
    await panel('')
    assert.equal((await run(()=>ronda.vehicle))===car,!!values['mismo-coche'])
    await key('o')
    await panel('air')
    await wait(2100)
    await restoreIn('Cámara aérea')
    await key('Escape')
    await panel('')
    await key('Escape')
    await panel('pause')
    await page.click('#albumButton')
    await panel('album')
    await restoreIn('Álbum')
    await key('Escape')
    await panel('pause')
    for(const hour of [23,17]){
      await page.$eval('#hour',(el,h)=>{el.value=h;el.dispatchEvent(new Event('input'))},hour)
      await page.click('#traffic')
      assert.equal(await run(()=>ronda.traffic),hour===17)
      assert.equal(await run(()=>ronda.hour),hour)
      await key('Escape')
      await panel('')
      await wait(1500)
      if(hour===23){await key('Escape');await panel('pause')}
    }
    for(const name of ['Cometa','Rayuela','Dardos']){
      assert.ok(await page.evaluate(k=>ronda.activity(k),name),name)
      await wait(1200)
      await restoreIn(name)
      if(name==='Dardos')await run(()=>ronda.leave())
    }
    const ids=await run(()=>ronda.rooms)
    assert.ok(ids.length)
    let peak=0,rooms=0
    for(const id of ids){
      assert.ok(await page.evaluate(i=>ronda.enter(i),id),'Sala '+id)
      await page.waitForFunction(n=>ronda.inside===n,{timeout:15000},id)
      const halls=await run(()=>ronda.halls)
      peak=Math.max(peak,halls.interioresMiB)
      rooms=Math.max(rooms,halls.salas)
      await wait(200)
      await run(()=>ronda.leave())
      await wait(170)
    }
    console.log(JSON.stringify({interiores:ids.length,máximoSimultáneo:rooms,picoInterioresMiB:peak,vehículo:await run(()=>ronda.vehicle)}))
  }
  for(let n=1;n<=laps;n++){
    for(const step of route.slice(0,-1))await visit(n,step)
    if(!values['solo-ruta'])await around()
    await visit(n,route.at(-1))
    assert.equal(navigations.length,1)
    assert.ok(traffic && pedestrians,'La vuelta incluye peatones y vehículos')
    traffic=pedestrians=false
  }
  for(const sample of snapshots){
    for(const stat of ['programas','destinos','texturas'])assert.equal(sample[stat],snapshots[0][stat],stat)
  }
  assert.deepEqual(errors,[])
},{script:await instrumentar(probe)})

// Un fichero interrumpido antes del regreso o con una aserción fallida
// no puede pasar por una sesión válida al comparar los resultados.
if(values.intervalos)console.log(JSON.stringify({
  recorrido:route,vueltas:laps,motor:values.cpu?'software':'WebGL 2',
  calidad:values.estable?'Estable':'Fluido',soloRuta:!!values['solo-ruta'],
  cortes:!!values.cortes,mismoCoche:!!values['mismo-coche'],natural:!!values.natural,
  llegadas:!!values.llegadas,procesos:!!values.procesos
}))
