// Cada vuelta alterna el plano de la ciudad y el plano aproximado en un
// único documento. Forzar el GC sirve para buscar referencias persistentes.
// Excluir estos tiempos de las estadísticas de juego.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { instrumentar, navegador, procesos } from './navegador.mjs'

const options=new Set(process.argv.slice(2))
const rounds=Number(process.argv.find(arg=>arg.startsWith('--vueltas='))?.slice('--vueltas='.length)??2)
assert.ok(Number.isInteger(rounds) && rounds>0,'Indica un número entero de vueltas')
const cpu=options.has('--cpu')
function probe(){
  let previous=[]
  window.escenas={
    get ready(){return !busy && !world.pending},
    get prior(){return previous.filter(([,ref])=>ref.deref()).map(([key])=>key)},
    get current(){
      return {incluido:sim.city.map===originalMap,plano:sim.city.map.source,
        motor:renderer.gl?'WebGL 2':'software',mallas:renderer.meshCount,
        bytes:renderer.meshBytes,texturas:renderer.resources().bytes}
    },
    switch(local){
      previous=Object.entries({world,sim,atlas,city:sim.city,net:sim.city.net,land:sim.city.land,horizon:world.horizon,
        traffic:sim.traffic,car:sim.car,walker:sim.walker}).filter(([,v])=>v).map(([k,v])=>[k,new WeakRef(v)])
      return activate(local?fallbackMap():originalMap)
    }
  }
}

await navegador(async({origin,page,errors,navigations})=>{
  const cdp=await page.createCDPSession()
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'eco',quality:'0',
      tutorial:true,hour:17,cycle:false,sound:false,aerial:false}))
  })
  await page.goto(origin+'/?real&offline&ligero&lugar=2&coche&'+(cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  async function check(n,local){
    await page.waitForFunction(()=>escenas.ready)
    const scene=await page.evaluate(()=>escenas.current)
    assert.equal(scene.incluido,!local)
    assert.equal(scene.motor,cpu?'software':'WebGL 2')
    const mib=n=>Math.round(n*100/1048576)/100
    let retained
    // No consultar WeakRef y forzar el GC en el mismo turno de JS.
    for(const delay of [180,1200,2400]){
      await wait(delay)
      await cdp.send('HeapProfiler.collectGarbage')
      retained=await page.evaluate(()=>escenas.prior)
      if(!retained.length)break
    }
    const heap=await cdp.send('Runtime.getHeapUsage')
    const dom=await cdp.send('Memory.getDOMCounters')
    const pss=options.has('--procesos')?await procesos(page):undefined
    console.log(JSON.stringify({vuelta:n,...scene,retenidos:retained,jsMiB:mib(heap.usedSize),
      externosMiB:mib(heap.backingStorageSize),dom,pss}))
    if(!options.has('--referencia'))assert.deepEqual(retained,[],'Quedan referencias a la escena anterior')
    assert.deepEqual(errors,[])
    assert.equal(navigations.length,1)
  }
  await check(0,false)
  for(let n=1;n<=rounds;n++){
    if(options.has('--paneles')){
      for(const [key,panel] of [['i','garage'],['o','air'],['m','map']]){
        await page.keyboard.press(key)
        await page.waitForSelector('#'+panel+':not([hidden])')
        if(panel==='map')await page.waitForSelector('#matches button')
        await wait(1200)
        await page.keyboard.press('Escape')
        await page.waitForSelector('#'+panel+'[hidden]')
      }
    }
    for(const local of [true,false]){
      assert.ok(await page.evaluate(local=>escenas.switch(local),local))
      await check(n,local)
    }
  }
},{script:await instrumentar(probe)})
