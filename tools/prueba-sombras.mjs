// Dibujar dos veces los mismos objetos y matrices, sin avanzar la física.
// Leer los píxeles obliga a esperar a la GPU. No medir aquí los FPS.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { meshVertex, depthFragment } from '../src/shaders.js'
import { instrumentar, interrupt, navegador } from './navegador.mjs'

function probe(){
  window.sombras={
    get renderer(){return renderer},
    get ready(){return !busy && !recovery.paused && !world.pending && !sim.transfer},
    get recovered(){return diagnostics.info.recuperaciones},
    visit(where,drive){
      return sim.visit(typeof where==='number'?places[where]:districtEntry(...where),!!drive)
    },
    night(){sim.hour=22},
    enter(id){
      const room=sim.city.rooms.get(id),[x,z]=room.doors[0]
      sim.travel(x,z,false)
      return sim.enterRoom(room)
    }
  }
}

function compare(vertex,fragment){
  const r=sombras.renderer,g=r.gl
  // Referencia anterior a la agrupación. La matriz del modelo se manda
  // una vez por llamada con el mismo programa de vértices de la escena.
  const p=g.createProgram()
  for(const [type,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
    const shader=g.createShader(type)
    g.shaderSource(shader,src)
    g.compileShader(shader)
    g.attachShader(p,shader)
    g.deleteShader(shader)
  }
  g.linkProgram(p)
  if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
  const uniform=name=>g.getUniformLocation(p,name==='uModels[0]'?'uModel':name)
  const reference={
    use:()=>g.useProgram(p),
    int:(name,value)=>g.uniform1i(uniform(name),value),
    mat:(name,value)=>g.uniformMatrix4fv(uniform(name),false,value),
    vec4:(name,...v)=>g.uniform4f(uniform(name),...v)
  }
  const pixels=()=>{
    const w=g.drawingBufferWidth,h=g.drawingBufferHeight,data=new Uint8Array(w*h*4)
    g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,data)
    return data
  }
  return new Promise((resolve,reject)=>{
    const {render,draw,depth,cast}=r,instanced=g.drawElementsInstanced
    r.render=function(...args){
      r.render=render
      const sizes=[]
      function frame(){
        r.keptShadow=null
        render.apply(r,args)
        return {llamadas:r.drawCalls,sombras:r.shadowCalls,triángulos:r.triangles}
      }
      try{
        frame()
        // Lo opaco y lo recortado usan programas distintos en las sombras.
        r.depth=r.cast=reference
        r.draw=function(items,program,planes,shadow,pass){
          if(!shadow)return draw.call(this,items,program,planes,false,pass)
          for(const obj of items)draw.call(this,[obj],program,planes,true,pass)
        }
        const before=frame(),a=pixels()
        r.depth=depth
        r.cast=cast
        // La escena también dibuja lotes. Contar solo los de las sombras.
        let shadows=false
        r.draw=function(items,program,planes,shadow,pass){
          shadows=!!shadow
          try{return draw.call(this,items,program,planes,shadow,pass)}
          finally{shadows=false}
        }
        g.drawElementsInstanced=function(...args){
          if(shadows)sizes.push(args[4])
          return instanced.apply(this,args)
        }
        const after=frame(),b=pixels()
        let different=0
        for(let i=0;i<a.length;i+=4)
          if(a[i]!==b[i] || a[i+1]!==b[i+1] || a[i+2]!==b[i+2] || a[i+3]!==b[i+3])different++
        resolve({antes:before,después:after,píxeles:a.length/4,diferentes:different,
          tamaños:sizes,error:g.getError()})
      }catch(e){reject(e)}
      finally{
        r.depth=depth
        r.cast=cast
        r.draw=draw
        g.drawElementsInstanced=instanced
        g.deleteProgram(p)
      }
    }
  })
}

await navegador(async({origin,page,errors,navigations})=>{
  await page.setViewport({width:960,height:600,deviceScaleFactor:1})
  navigations.length=0
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'free',quality:'0',
      tutorial:true,hour:17,cycle:false,sound:false}))
  })
  await page.goto(origin+'/?real&offline&ligero&webgl&barrio=Centro&vista=CalleEsclavas')
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  async function check(name){
    await page.waitForFunction(()=>sombras.ready)
    await wait(1350)
    const s=await page.evaluate(compare,meshVertex,depthFragment)
    console.log(JSON.stringify({lugar:name,...s}))
    assert.equal(s.error,0)
    assert.equal(s.antes.triángulos,s.después.triángulos)
    const saved=s.tamaños.reduce((sum,n)=>sum+n-1,0)
    assert.equal(s.antes.sombras-s.después.sombras,saved)
    assert.equal(s.antes.llamadas-s.después.llamadas,saved)
    assert.equal(s.diferentes,0)
    return saved
  }
  assert.ok(await check('San Pedro')>0)
  if(process.argv.includes('--recuperar')){
    assert.ok((await page.evaluate(interrupt)).paused)
    await wait(700)
    await page.evaluate(()=>restore())
    await page.waitForFunction(()=>sombras.recovered===1)
    assert.ok(await check('San Pedro tras recuperar WebGL')>0)
  }
  for(const [name,where,drive] of [['Calle Real',['Centro','PuertaPorron']],['Trajano',['Centro','EvaTrajano']],
    ['Purchena',2],['Coche',2,true],['Catedral',3],['Mar',4]]){
    assert.ok(await page.evaluate((where,drive)=>sombras.visit(where,drive),where,drive))
    await wait(900)
    await check(name)
  }
  await page.evaluate(()=>sombras.night())
  await check('Noche')
  assert.ok(await page.evaluate(()=>sombras.enter(1025)))
  await wait(900)
  await check('Interior')
  assert.equal(navigations.length,1)
  assert.deepEqual(errors,[])
},{script:await instrumentar(probe)})
