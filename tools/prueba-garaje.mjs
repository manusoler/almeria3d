// Dos pasadas por todo el catálogo en la misma página. La rotación, la
// iluminación y la hora se fijan al leer los píxeles de cada modelo.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { instrumentar, navegador } from './navegador.mjs'

function probe(){
  const resident=g=>g?.generation===renderer.generation?g.bytes:0
  const mib=x=>Math.round(x/10485.76)/100
  window.exposicion={
    get ready(){return !busy && !world.pending && !sim.transfer},
    get styles(){return catalogue.map(v=>v.id)},
    state(){
      const ids=[]
      let bytes=0
      for(const {id} of catalogue){
        const m=car.cab?.models[id]
        if(!m)continue
        const parts=[m.body,m.panes,...Object.values(m.openings).flatMap(Object.values)]
        const n=parts.reduce((sum,o)=>sum+resident(o),0)
        if(n)ids.push(id)
        bytes+=n
      }
      const {studio,floor}=garage.stage
      const set=[floor,...studio].reduce((sum,o)=>sum+resident(o.mesh),0)
      return {ids,selección:sim.car.garage,modelosMiB:mib(bytes),plataformaMiB:mib(set),
        mallasMiB:mib(renderer.meshBytes),copiasMiB:mib(renderer.savedBytes)}
    },
    async shot(style,inside){
      if(panel!=='garage' || garage.state.style!==style)throw Error('Selección de coche inesperada')
      const g=renderer.gl
      renderer.keptShadow=null
      renderer.lastProbe=null
      const before=performance.now()
      garage.stage.render({style,inside,time:3,lights:true})
      const work=performance.now()-before
      const w=g.drawingBufferWidth,h=g.drawingBufferHeight,data=new Uint8Array(w*h*4)
      g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,data)
      const error=g.getError()
      const hash=await crypto.subtle.digest('SHA-256',data)
      return {error,ms:Math.round(work*100)/100,hash:[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')}
    }
  }
}

await navegador(async({origin,page,errors,navigations})=>{
  const reference=process.argv.includes('--referencia')
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,tutorial:true,sound:false,hour:17,
      quality:'0',cycle:false,garage:-1,color:0}))
  })
  await page.goto(origin+'/?real&offline&ligero&webgl&lugar=2&coche')
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  await page.waitForFunction(()=>exposicion.ready)
  const models=await page.evaluate(()=>exposicion.styles)
  const images=new Map()
  for(let n=1;n<=2;n++){
    await page.keyboard.press('i')
    await page.waitForSelector('#garage:not([hidden])')
    await wait(400)
    for(const style of models){
      await page.select('#garageModels',String(style))
      const outside=await page.evaluate(id=>exposicion.shot(id,false),style)
      const inside=await page.evaluate(id=>exposicion.shot(id,true),style)
      const stats=await page.evaluate(()=>exposicion.state())
      for(const shot of [outside,inside])assert.equal(shot.error,0)
      const current=[outside.hash,inside.hash]
      console.log(JSON.stringify({vuelta:n,modelo:style,...stats,exteriorMs:outside.ms,interiorMs:inside.ms,huellas:current}))
      if(!reference)assert.deepEqual(stats.ids,style<0?[]:[style])
      assert.notEqual(current[0],current[1])
      if(n===1)images.set(style,current)
      else assert.deepEqual(current,images.get(style),'Se mantiene la imagen del modelo '+style)
    }
    if(n===1)await page.keyboard.press('Escape')
    else await page.click('#garageApply')
    await page.waitForSelector('#garage[hidden]')
    await wait(500)
    const stats=await page.evaluate(()=>exposicion.state())
    console.log(JSON.stringify({salida:n,...stats}))
    assert.equal(stats.selección,n===1?-1:models.at(-1))
    if(!reference){
      assert.deepEqual(stats.ids,n===1?[]:[models.at(-1)])
      assert.equal(stats.plataformaMiB,0)
    }
    assert.equal(navigations.length,1)
    assert.deepEqual(errors,[])
  }
},{script:await instrumentar(probe)})
