// Coste de apartar y recuperar la pestaña con varias vistas ya visitadas.
// El servidor local no instrumenta el juego publicado.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { instrumentar, navegador, procesos } from './navegador.mjs'

const options=new Set(process.argv.slice(2))
const cpu=options.has('--cpu')
function probe(){
  let departure,atHide
  function state(){
    return [sim,sim.time,sim.hour,sim.player.x,sim.player.z,sim.car,sim.car.yaw,sim.drive,sim.view,
      sim.room,sim.roomState,sim.roomState?.practica,sim.cometa,sim.rayuela]
  }
  window.ocultar={
    get quiet(){return !busy && !world.pending && !sim.transfer},
    get menu(){return panel},
    get time(){return sim.time},
    get inside(){return sim.room?.handle?sim.room.id:null},
    get rooms(){return [...sim.city.rooms.keys()]},
    enter(id){
      if(sim.room)sim.leaveRoom()
      const room=sim.city.rooms.get(id),[x,z]=room.doors[0]
      sim.travel(x,z,false)
      return sim.enterRoom(room)
    },
    visit(where,drive){
      if(sim.room)sim.leaveRoom()
      return sim.visit(typeof where==='number'?places[where]:districtEntry(...where),!!drive)
    },
    get previous(){return atHide},
    get freeze(){return departure && state().every((v,i)=>Object.is(v,departure[i]))},
    info(){
      const {mallas,mallasMiB,texturasMiB,callesMiB,edificiosMiB,interioresMiB}=diagnostics.save()
      let streets=0,buildings=0,rooms=0
      for(const block of world.cache.values())if(block.used!==world.frame)streets+=block.bytes
      for(const obj of world.landmarks)if(obj.plan && obj.mesh && obj.last!==world.frame &&
        !world.local?.objects.includes(obj))buildings+=obj.mesh.bytes
      for(const room of world.city.rooms.values())if(room!==sim.room && room.handle)for(const obj of room.handle)rooms+=obj.mesh.bytes
      const mib=n=>Math.round(n*100/1048576)/100
      return {mallas,mallasMiB,texturasMiB,callesMiB,edificiosMiB,interioresMiB,
        bytes:renderer.meshBytes,inactivos:streets+buildings+rooms,
        callesInactivas:mib(streets),edificiosInactivos:mib(buildings),otrasSalas:mib(rooms),
        tiempo:sim.time,error:renderer.gl?.getError()||0,panel}
    }
  }
  document.addEventListener('visibilitychange',()=>{
    // Tomar la referencia justo al ocultar. El navegador aún puede
    // dibujar entre la apertura de la otra pestaña y este aviso.
    if(document.hidden){
      departure=state()
      atHide=ocultar.info()
    }
  },true)
}

await navegador(async({origin,page,errors,navigations})=>{
  await page.evaluateOnNewDocument(quality=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'auto',quality,hour:17,
      appearance:0,tutorial:true,sound:false,cycle:false}))
  },options.has('--estable')?'stable':'auto')
  await page.goto(origin+'/?real&offline&ligero&'+(cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  assert.equal(await page.$eval('#scene',canvas=>canvas.hidden),cpu)
  await page.setOfflineMode(true)
  const ready=async()=>{
    await wait(350)
    await page.waitForFunction(()=>ocultar.quiet,{timeout:65000})
    await wait(450)
  }
  const go=async(place,drive=false)=>{
    assert.ok(await page.evaluate((p,d)=>ocultar.visit(p,d),place,drive))
    await ready()
  }
  const info=async()=>{
    const fields=await page.evaluate(()=>ocultar.info())
    if(options.has('--procesos'))fields.procesos=await procesos(page)
    return fields
  }
  async function check(name){
    const muestra=await info()
    const other=await page.browser().newPage()
    let pausa,antes
    try{
      await other.bringToFront()
      await page.waitForFunction(()=>document.hidden,{polling:100})
      await wait(1300)
      antes=await page.evaluate(()=>ocultar.previous)
      antes.procesos=muestra.procesos
      pausa=await info()
      assert.equal(pausa.panel,'pause')
      assert.equal(await page.evaluate(()=>ocultar.freeze),true)
    }finally{await other.close()}
    await page.bringToFront()
    await page.waitForFunction(()=>!document.hidden && ocultar.menu==='pause')
    assert.equal(await page.evaluate(()=>ocultar.freeze),true)
    const start=Date.now()
    await page.keyboard.press('Escape')
    await page.waitForFunction(t=>ocultar.menu==='' && ocultar.quiet && ocultar.time>t,{timeout:20000},pausa.tiempo)
    const regresoMs=Date.now()-start
    await wait(600)
    const después=await info()
    console.log(JSON.stringify({lugar:name,antes,pausa,después,regresoMs}))
    assert.equal(pausa.error,0)
    assert.equal(después.error,0)
    assert.equal(navigations.length,1)
    assert.deepEqual(errors,[])
    if(!options.has('--referencia')){
      assert.equal(pausa.bytes,antes.bytes-antes.inactivos,name)
      assert.equal(pausa.callesInactivas,0)
      assert.equal(pausa.edificiosInactivos,0)
      assert.equal(pausa.otrasSalas,0)
    }
  }
  await ready()
  await go(2,true)
  await go(6)
  await go(['Centro','CalleEsclavas'])
  await check('San Pedro')
  await go(19)
  await go(['Costacabana'])
  await go(2,true)
  await check('Regreso a Purchena')
  const rooms=await page.evaluate(()=>ocultar.rooms)
  for(const id of rooms){
    assert.ok(await page.evaluate(id=>ocultar.enter(id),id))
    await page.waitForFunction(id=>ocultar.quiet && ocultar.inside===id,{},id)
    await wait(120)
  }
  await ready()
  await check('Última de '+rooms.length+' salas')
  await go(2,true)
  await check('De vuelta al coche')
},{script:await instrumentar(probe)})
