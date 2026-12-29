import test from 'node:test'
import assert from 'node:assert/strict'
import { entorno, mando } from './entrada-simulada.mjs'

test('Tacto · girar y frenar, incluso si otro dedo roza la palanca',t=>{
  const {input,palanca,freno}=entorno(t)
  palanca.emitir('pointerdown',1,{clientX:88})
  freno.emitir('pointerdown',2)
  assert.equal(input.sample().right,1)
  assert.ok(input.sample().brake)
  palanca.emitir('pointerdown',3,{clientX:15})
  palanca.emitir('pointerup',3)
  assert.equal(input.sample().right,1)
  freno.emitir('pointercancel',2)
  assert.ok(!input.sample().brake)
  palanca.emitir('lostpointercapture',1)
  assert.equal(input.sample().right,0)
  assert.equal(palanca.firstElementChild.style.transform,'')
})

test('Tacto · soltar un dedo o la tecla W mantiene el otro apoyo en el acelerador',t=>{
  const {input,gas,doc}=entorno(t)
  gas.emitir('pointerdown',1)
  gas.emitir('pointerdown',2)
  gas.emitir('pointerup',1)
  gas.emitir('lostpointercapture',1)
  assert.equal(input.sample().forward,1)
  assert.ok(gas.classList.has('held'))
  doc.emitir('keydown',null,{code:'KeyW'})
  gas.emitir('pointerup',2)
  assert.equal(input.sample().forward,1)
  assert.ok(!gas.classList.has('held'))
  gas.emitir('pointerdown',3)
  doc.emitir('keyup',null,{code:'KeyW'})
  assert.equal(input.sample().forward,1)
  gas.emitir('lostpointercapture',3)
  assert.equal(input.sample().forward,0)
})

test('Tacto · mirar con el acelerador pisado y perder la captura de la cámara',t=>{
  const {input,escena,gas,giros}=entorno(t)
  gas.emitir('pointerdown',1)
  escena.emitir('pointerdown',2)
  escena.emitir('pointermove',2,{clientX:75})
  assert.deepEqual(giros,[[.15,0]])
  escena.emitir('lostpointercapture',2)
  escena.emitir('pointermove',2,{clientY:24})
  assert.equal(giros.length,1)
  assert.equal(input.sample().forward,1)
})

test('Tacto · Meta suelta solo las teclas y no cancela un pedal pulsado',t=>{
  const {input,gas,doc}=entorno(t)
  doc.emitir('keydown',null,{code:'KeyW'})
  doc.emitir('keydown',null,{code:'KeyA'})
  gas.emitir('pointerdown',1)
  doc.emitir('keyup',null,{code:'MetaLeft',key:'Meta'})
  assert.equal(input.sample().right,0)
  assert.equal(input.sample().forward,1)
  gas.emitir('pointerup',1)
  assert.equal(input.sample().forward,0)
})

test('Tacto · cambiar de cámara con el segundo dedo y descartar toques interrumpidos',t=>{
  const {input,doc,ventana,vista,acciones}=entorno(t)
  const tocar=tipo=>doc.emitir(tipo,2,{target:vista,isPrimary:false})
  tocar('pointerdown');tocar('pointerup')
  assert.deepEqual(acciones,['view'])
  tocar('pointerdown');tocar('pointercancel');tocar('pointerup')
  tocar('pointerdown');input.clear();tocar('pointerup')
  tocar('pointerdown');ventana.emitir('blur');ventana.emitir('focus');tocar('pointerup')
  tocar('pointerdown');doc.elementFromPoint=()=>null;tocar('pointerup')
  assert.deepEqual(acciones,['view'])
})

test('Tacto · perder el foco suelta teclas y pedales aunque llegue tarde la liberación',t=>{
  const {input,doc,ventana,palanca,gas}=entorno(t)
  palanca.emitir('pointerdown',1,{clientX:86})
  doc.emitir('keydown',null,{code:'KeyQ'})
  gas.emitir('pointerdown',2)
  ventana.emitir('blur')
  const s=input.sample()
  assert.ok(!s.right && !s.forward && !s.back && !gas.classList.has('held'))
  ventana.emitir('focus')
  gas.emitir('pointerdown',3)
  gas.emitir('lostpointercapture',2)
  assert.equal(input.sample().forward,1)
})

test('Mando · al desconectar se sueltan el volante, el gatillo y los botones de acción',t=>{
  const {input,mandos,acciones}=entorno(t)
  const pad=mando()
  pad.axes[0]=1
  pad.buttons[7]={pressed:true,value:.7}
  pad.buttons[3].pressed=true
  mandos.push(pad)
  assert.equal(input.sample().forward,.7)
  assert.equal(input.sample().right,1)
  pad.connected=false
  const salida=input.sample()
  assert.ok(!salida.forward && !salida.right)
  const nuevo=mando()
  nuevo.buttons[3].pressed=true
  mandos[0]=nuevo
  input.sample();input.sample()
  assert.deepEqual(acciones,['view','view'])
})

test('Mando · al recuperar el foco hay que soltar el acelerador antes de conducir',t=>{
  const {input,ventana,mandos}=entorno(t)
  const pad=mando()
  pad.buttons[7]={pressed:true,value:1}
  mandos.push(pad)
  assert.equal(input.sample().forward,1)
  ventana.emitir('blur')
  assert.equal(input.sample().forward,0)
  ventana.emitir('focus')
  assert.equal(input.sample().forward,0)
  pad.buttons[7]={pressed:false,value:0}
  input.sample()
  pad.buttons[7]={pressed:true,value:1}
  assert.equal(input.sample().forward,1)
})

test('Mando · un gatillo a medio pulsar tampoco acelera al volver desde el teclado',t=>{
  const {input,ventana,mandos,doc}=entorno(t)
  const pad=mando()
  pad.buttons[7]={pressed:false,value:.32}
  mandos.push(pad)
  assert.equal(input.sample().forward,.32)
  doc.emitir('keydown',null,{code:'KeyA'})
  ventana.emitir('blur');ventana.emitir('focus')
  assert.equal(input.sample().forward,0)
  doc.emitir('keydown',null,{code:'KeyD'})
  assert.equal(input.sample().right,1)
  pad.buttons[7].value=.01
  input.sample()
  pad.buttons[7].value=.32
  assert.equal(input.sample().forward,.32)
})

test('Mando · al cambiar de mando sin un fotograma vacío se reconoce la primera pulsación',t=>{
  const {input,mandos,acciones}=entorno(t)
  const a=mando(),b=mando()
  b.index=1
  a.buttons[3].pressed=b.buttons[3].pressed=true
  mandos.push(a,b)
  input.sample()
  a.connected=false
  input.sample();input.sample()
  assert.deepEqual(acciones,['view','view'])
})

test('Mando · conectar con la ventana en segundo plano no provoca una acción al volver',t=>{
  const {input,ventana,mandos,acciones}=entorno(t)
  ventana.emitir('blur')
  const pad=mando()
  mandos.push(pad)
  pad.buttons[0].pressed=true
  input.sample()
  ventana.emitir('focus')
  input.sample()
  assert.deepEqual(acciones,[])
  pad.buttons[0].pressed=false
  input.sample()
  pad.buttons[0].pressed=true
  input.sample()
  assert.deepEqual(acciones,['enter'])
})

test('Mando · mantener L3 al cerrar un panel no enciende las luces de emergencia',t=>{
  const {input,mandos,acciones}=entorno(t)
  const pad=mando()
  mandos.push(pad)
  input.menu=()=>true
  input.padMenu.move=()=>{}
  let ahora=4200
  t.mock.method(performance,'now',()=>ahora)
  pad.buttons[10].pressed=true
  input.sample()
  input.menu=()=>null
  ahora+=500;input.sample()
  assert.deepEqual(acciones,[])
  pad.buttons[10].pressed=false;input.sample()
  pad.buttons[10].pressed=true;input.sample()
  ahora+=360;input.sample()
  assert.deepEqual(acciones,['hazards'])
})
