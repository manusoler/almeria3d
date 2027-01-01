// Eventos de teclado y de pantalla táctil emulados en Chromium. El
// mando de disposición estándar es virtual. La física y la entrada del
// juego son las mismas que en una partida normal.
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { instrumentar, interrupt, navegador } from './navegador.mjs'

const cpu=process.argv.includes('--cpu')
function probe(){
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  let last=0,pulses=0,steps=0
  window.prueba={
    trigger(pressed){pad.buttons[7]={pressed,value:pressed?1:0}},
    install(){
      const update=sim.update
      sim.update=function(dt,keys){
        steps++
        last=keys.forward
        if(last>0)pulses++
        return update.call(this,dt,keys)
      }
    },
    get state(){
      return {steps,last,pulses,driving:sim.drive,waiting:!!input.waitPad,back:diagnostics.info.recuperaciones,
        paused:recovery.paused,ready:!busy && !world.pending && !sim.transfer && !panel}
    }
  }
}

await navegador(async({origin,page,errors,navigations,plan})=>{
  const cdp=await page.createCDPSession()
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'eco',quality:'0',
      tutorial:true,hour:17,cycle:false,sound:false}))
  })
  const state=()=>page.evaluate(()=>prueba.state)
  const press={
    async táctil(down){
      let touchPoints=[]
      if(down){
        const position=await page.$eval('.pedals [data-hold="KeyW"]',b=>{
          const {x,y,width,height}=b.getBoundingClientRect()
          if(!width || !height)throw Error('El acelerador táctil está oculto')
          return {x:x+width/2,y:y+height/2}
        })
        touchPoints=[position]
      }
      await cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints})
    },
    teclado:down=>down?page.keyboard.down('w'):page.keyboard.up('w'),
    mando:down=>page.evaluate(down=>prueba.trigger(down),down)
  }
  await page.goto(origin+'/?offline&ligero&lugar=2&coche&'+plan+'&'+(cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  await page.setOfflineMode(true)
  await page.waitForFunction(()=>prueba.state.ready)
  assert.ok((await state()).driving)
  await page.evaluate(()=>prueba.install())
  let back=0
  for(const [name,send] of Object.entries(press)){
    const start=await state()
    await send(true)
    await page.waitForFunction(n=>prueba.state.pulses>=n+2,{timeout:10000},start.pulses)
    if(!cpu){
      assert.ok((await page.evaluate(interrupt)).paused)
      const stopped=await state()
      await wait(720)
      assert.equal((await state()).steps,stopped.steps)
      await page.evaluate(()=>restore())
      if(++back>2){
        await page.waitForSelector('#loading .primary')
        await page.click('#loading .primary')
      }
      // Mantener pulsado hasta que hayan pasado varios fotogramas.
      await page.waitForFunction(({n,back})=>{
        const s=prueba.state
        return s.back===back && s.steps>=n+4
      },{timeout:40000},{n:stopped.steps,back})
      const resumed=await state()
      assert.equal(resumed.last,0,name)
      assert.equal(resumed.pulses,stopped.pulses,name)
      assert.equal(resumed.paused,false)
    }
    await send(false)
    await page.waitForFunction(()=>!prueba.state.waiting && !prueba.state.last,{timeout:10000})
    const after=await state()
    await send(true)
    await page.waitForFunction(n=>prueba.state.pulses>n,{timeout:10000},after.pulses)
    await send(false)
    await page.waitForFunction(()=>!prueba.state.last,{timeout:10000})
    assert.equal(navigations.length,1)
    assert.deepEqual(errors,[])
    console.log(name,'· se soltó el acelerador y respondió al volver a pulsar · cortes',back)
  }
},{script:await instrumentar(probe)})
