// Quitar solo la superficie del mar en una segunda pasada de la misma
// imagen. Las lecturas de píxeles sincronizan la GPU. No miden los FPS.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { instrumentar,navegador } from './navegador.mjs'

function probe(){
  window.agua={
    get renderer(){return renderer},
    get sea(){return world.background[1].mesh},
    get ready(){return !busy && !world.pending && !sim.transfer},
    visit(where){
      return sim.visit(typeof where==='number'?places[where]:districtEntry(...where),false)
    }
  }
}

function compare(south){
  const r=agua.renderer,g=r.gl
  const ext=g.getExtension('EXT_disjoint_timer_query_webgl2')
  return new Promise((resolve,reject)=>{
    const {render}=r
    r.render=function(items,camera,...args){
      r.render=render
      const samples=[]
      try{
        const sea=agua.sea
        const skip=items.filter(o=>o.mesh!==sea)
        if(items.length!==skip.length+1)throw Error('Falta el mar')
        if(south){
          const [x,y,z]=camera.eye
          camera={...camera,target:[x,y-1,z+4]}
        }
        const frame=on=>{
          r.keptShadow=null
          render.call(r,on?items:skip,camera,...args)
        }
        function read(w=1,h=1){
          const data=new Uint8Array(w*h*4)
          g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,data)
          return data
        }
        // Calentar ambas pasadas y comparar el color a resolución completa.
        frame(true)
        frame(false)
        frame(true)
        const before=read(r.width,r.height)
        const calls=r.drawCalls,n=r.triangles
        frame(false)
        const after=read(r.width,r.height)
        let diff=0
        for(let i=0;i<before.length;i+=4)
          if(before[i]!==after[i] || before[i+1]!==after[i+1] || before[i+2]!==after[i+2])diff++
        const report={llamadas:calls-r.drawCalls,triángulos:n-r.triangles,
          malla:sea.bytes,índices:sea.indexBytes,píxelesDistintos:diff,resolución:[r.width,r.height]}
        // Cada grupo dibuja seis veces. Alternar el orden y esperar a
        // que termine con una sola lectura, fuera del reloj de la GPU.
        for(const on of [true,false,false,true,false,true,true,false]){
          const q=ext?g.createQuery():null,start=performance.now()
          if(q)g.beginQuery(ext.TIME_ELAPSED_EXT,q)
          for(let j=0;j<6;j++)frame(on)
          if(q)g.endQuery(ext.TIME_ELAPSED_EXT)
          read()
          samples.push({mar:on,q,ms:(performance.now()-start)/6})
        }
        frame(true)
        let tries=0
        function finish(){
          try{
            const pending=samples.some(s=>s.q && !g.getQueryParameter(s.q,g.QUERY_RESULT_AVAILABLE))
            if(pending && ++tries<16)return setTimeout(finish,60)
            const valid=ext && !pending && !g.getParameter(ext.GPU_DISJOINT_EXT)
            for(const s of samples){
              if(valid && s.q)s.gpuMs=g.getQueryParameter(s.q,g.QUERY_RESULT)/6e6
              if(s.q)g.deleteQuery(s.q)
              delete s.q
            }
            resolve({...report,muestras:samples,error:g.getError()})
          }catch(error){reject(error)}
        }
        setTimeout(finish,120)
      }catch(error){reject(error)}
    }
  })
}

await navegador(async({origin,page,errors,navigations})=>{
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({
      traffic:true,pacing:'free',quality:'0',tutorial:true,hour:17,cycle:false,sound:false
    }))
  })
  await page.goto(origin+'/?real&offline&ligero&webgl&lugar=2&coche')
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  for(const [name,where,south] of [
    ['Coche en Purchena'],['Paseo',6],['San Pedro',['Centro','CalleEsclavas']],
    ['Alcazaba',0],['El Zapillo',4],['El Zapillo al sur',null,true],['Puerto',['Puerto de Almería'],true]
  ]){
    if(where!=null)assert.ok(await page.evaluate(w=>agua.visit(w),where),name)
    await wait(800)
    await page.waitForFunction(()=>agua.ready)
    await wait(800)
    const result=await page.evaluate(compare,south)
    console.log(JSON.stringify({lugar:name,...result}))
    assert.equal(result.error,0)
    assert.equal(result.malla,69552)
    assert.equal(result.índices,20160)
    assert.deepEqual(errors,[])
    assert.equal(navigations.length,1)
  }
},{script:await instrumentar(probe)})
