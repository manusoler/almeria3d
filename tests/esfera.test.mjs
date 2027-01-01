import test from 'node:test'
import assert from 'node:assert/strict'
import { Dial } from '../src/hud.js'

// Lienzo simulado que cuenta las órdenes de dibujo y las lecturas de tamaño.
function lienzo(lado=0){
  const calls={}
  const count=name=>(...args)=>{(calls[name]||=[]).push(args)}
  const g={createRadialGradient:()=>({addColorStop(){}})}
  for(const name of ['setTransform','clearRect','fillRect','beginPath','arc','stroke','lineTo','drawImage'])g[name]=count(name)
  const canvas={width:0,height:0,calls,reads:0,lado,getContext:()=>g}
  Object.defineProperty(canvas,'clientWidth',{get(){this.reads++;return this.lado}})
  return canvas
}
function entorno(run){
  const {window,document}=globalThis
  const made=[]
  globalThis.window={devicePixelRatio:2}
  globalThis.document={createElement:()=>{const c=lienzo();made.push(c);return c}}
  try{run(made)}
  finally{
    for(const [key,value] of [['window',window],['document',document]]){
      if(value===undefined)delete globalThis[key]
      else globalThis[key]=value
    }
  }
}
const n=(canvas,name)=>canvas.calls[name]?.length||0

test('La esfera fija se pinta una vez y cada repintado solo traza el arco de revoluciones',()=>entorno(made=>{
  const canvas=lienzo(150),dial=new Dial(canvas)
  dial.draw(.3)
  assert.equal(canvas.width,300)
  assert.equal(canvas.height,300)
  assert.equal(made.length,1)
  const face=made[0]
  assert.equal(face.width,300)
  // Fondo, arco gris y 49 marcas en la capa. Arcos amarillo y rojo en el visible.
  assert.equal(n(face,'fillRect'),1)
  assert.equal(n(face,'arc'),1)
  assert.equal(n(face,'stroke'),50)
  assert.equal(n(canvas,'arc'),2)
  assert.equal(n(canvas,'stroke'),2)
  assert.deepEqual(canvas.calls.drawImage,[[face,0,0]])
  dial.draw(.5)
  assert.equal(made.length,1)
  assert.equal(n(face,'stroke'),50)
  assert.equal(n(canvas,'stroke'),4)
  assert.equal(n(canvas,'drawImage'),2)
  assert.equal(n(canvas,'clearRect'),2)
  assert.equal(canvas.reads,1,'solo se mide al empezar')
  // El arco amarillo llega a la fracción pedida, con su mínimo visible.
  const end=canvas.calls.arc.at(-2)[4],start=canvas.calls.arc.at(-2)[3]
  assert.ok(Math.abs((end-start)/(Math.PI*1.47)-.5)<1e-12)
  dial.rev=-1
  dial.draw(0)
  assert.ok(Math.abs((canvas.calls.arc.at(-2)[4]-start)/(Math.PI*1.47)-.061)<1e-12)
}))

test('La esfera no se repinta si el arco se mueve menos de medio píxel',()=>entorno(()=>{
  const canvas=lienzo(150),dial=new Dial(canvas)
  // 300 px de lado: el arco mide 91·1,5·1,47π ≈ 630 px.
  const pixel=1/(91*1.5*Math.PI*1.47)
  dial.draw(.4)
  for(let i=0;i<30;i++)dial.draw(.4)
  dial.draw(.4+.4*pixel)
  dial.draw(.4-.4*pixel)
  assert.equal(n(canvas,'drawImage'),1)
  // La deriva lenta se compara con lo dibujado y acaba repintando.
  for(let i=1;i<=10;i++)dial.draw(.4+.2*pixel*i)
  assert.equal(n(canvas,'drawImage'),4)
  // Por debajo del mínimo visible el arco no cambia.
  dial.draw(.03)
  dial.draw(0)
  dial.draw(.06)
  assert.equal(n(canvas,'drawImage'),5)
}))

test('La esfera rehace la capa al cambiar de tamaño y la devuelve al ocultarse',()=>entorno(made=>{
  const canvas=lienzo(150),dial=new Dial(canvas)
  dial.draw(.4)
  canvas.lado=104
  dial.draw(.4)
  assert.equal(canvas.width,300,'sin aviso no se vuelve a medir')
  dial.measure()
  dial.draw(.4)
  assert.equal(canvas.width,208)
  assert.equal(made.length,2)
  assert.equal(made[0].width,0,'la capa anterior se devuelve')
  assert.equal(made[1].width,208)
  assert.equal(n(canvas,'drawImage'),2)
  // Mismo tamaño tras medir: nada que repintar.
  dial.measure()
  dial.draw(.4)
  assert.equal(n(canvas,'drawImage'),2)
  dial.release()
  assert.equal(made[1].width,0)
  assert.equal(dial.face,null)
  dial.draw(.4)
  assert.equal(made.length,3)
  assert.equal(n(canvas,'drawImage'),3)
  // Oculta en cabina no tiene tamaño: ni dibuja ni reserva.
  dial.release();dial.measure()
  canvas.lado=0
  dial.draw(.7)
  assert.equal(made.length,3)
  assert.equal(n(canvas,'drawImage'),3)
  // Otra densidad cambia el lienzo sin necesidad de aviso.
  canvas.lado=104
  dial.draw(.7)
  window.devicePixelRatio=1
  dial.draw(.7)
  assert.equal(canvas.width,104)
  assert.equal(made.at(-1).width,104)
}))
