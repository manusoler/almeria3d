import test from 'node:test'
import assert from 'node:assert/strict'
import { Sound } from '../src/audio.js'

// Contexto simulado: cada parámetro guarda los objetivos que recibe.
let sends=0
const param=()=>({value:0,targets:[],setTargetAtTime(value,t,k){sends++;this.targets.push([value,t,k])},
  setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}})
function node(extra={}){
  const n={connect:to=>to,disconnect(){},start(){},stop(){},...extra}
  return n
}
class Context {
  constructor(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination=node()}
  createGain(){return node({gain:param()})}
  createDynamicsCompressor(){return node({threshold:param(),ratio:param()})}
  createBuffer(channels,length){return {getChannelData:()=>new Float32Array(length)}}
  createBiquadFilter(){return node({frequency:param(),Q:param()})}
  createOscillator(){return node({frequency:param()})}
  createBufferSource(){return node()}
  createStereoPanner(){return node({pan:param()})}
  resume(){this.change('running');return Promise.resolve()}
  suspend(){this.change('suspended');return Promise.resolve()}
  change(state){
    if(this.state===state)return
    this.state=state
    this.onstatechange?.()
  }
}
function sonido(run){
  const original=globalThis.window
  globalThis.window={AudioContext:Context}
  const sound=new Sound()
  try{
    sound.unlock()
    assert.ok(sound.ctx,'el contexto simulado basta para arrancar')
    run(sound)
  }finally{
    clearTimeout(sound.rest)
    if(original===undefined)delete globalThis.window
    else globalThis.window=original
  }
}
const coche=(extra={})=>({time:10,toCar:0,drive:true,view:1,player:{x:0,z:-4000},camera:{yaw:0},
  car:{speed:0,rev:0,slide:0,gear:1},...extra})
const keys={forward:0,brake:0}
function frame(sound,sim,input=keys){
  const before=sends
  sound.ctx.currentTime+=1/60
  sound.update(sim,input)
  return sends-before
}
const last=slot=>slot.targets.at(-1)

test('El sonido no repite los objetivos que no cambian',()=>sonido(sound=>{
  // Aparcado y al ralentí con el reloj detenido: todo se envía una vez.
  const sim=coche()
  const first=frame(sound,sim)
  assert.ok(first>=14,'primer fotograma completo: '+first)
  assert.equal(frame(sound,sim),0)
  assert.equal(frame(sound,sim),0)
  assert.equal(last(sound.master.gain)[0],.58)
  assert.equal(sound.master.gain.targets.length,1)
  // Un cambio inaudible se calla. Uno mayor se envía con su instante y ritmo.
  sim.car.speed=10
  const wind=sound.wind.gain.targets.length
  frame(sound,sim)
  assert.equal(sound.wind.gain.targets.length,wind+1)
  assert.deepEqual(last(sound.wind.gain),[.038+.25*10/45,sound.ctx.currentTime,.05])
  sim.car.speed=10.001
  assert.equal(frame(sound,sim),0)
  // La deriva lenta se compara con lo enviado, no con el fotograma anterior.
  let sent=0
  for(let i=1;i<=40;i++){sim.car.speed=10+i*.002;sent+=frame(sound,sim)}
  assert.ok(sent>0 && sent<40,'deriva: '+sent)
  const error=Math.abs(last(sound.wind.gain)[0]-(.038+.25*sim.car.speed/45))
  assert.ok(error<=.001*last(sound.wind.gain)[0])
}))

test('El sonido envía siempre la entrada y la salida del silencio',()=>sonido(sound=>{
  const sim=coche(),input={forward:0,brake:0}
  frame(sound,sim,input)
  assert.deepEqual(sound.skid.gain.targets.map(t=>t[0]),[0])
  // Un derrape mínimo sale de cero aunque sea muy pequeño.
  sim.car.slide=1.44
  frame(sound,sim,input)
  const quiet=last(sound.skid.gain)[0]
  assert.ok(quiet>0 && quiet<1e-4)
  assert.equal(sound.skid.gain.targets.length,2)
  sim.car.slide=0
  frame(sound,sim,input)
  assert.equal(last(sound.skid.gain)[0],0)
  assert.equal(sound.skid.gain.targets.length,3)
  assert.equal(frame(sound,sim,input),0)
}))

test('El sonido recupera cada canal al cambiar de vehículo',()=>sonido(sound=>{
  const sim=coche({car:{speed:12,rev:.4,slide:0,gear:2}})
  const pitch=()=>last(sound.notes[1].osc.frequency)[0]
  frame(sound,sim)
  const car=pitch(),engine=last(sound.engine.gain)[0]
  // En monopatín el motor calla y la rodadura cambia de ritmo.
  const skate={...sim,skate:{speed:3,air:false,turn:.2,distance:1}}
  frame(sound,skate)
  assert.equal(last(sound.engine.gain)[0],0)
  assert.equal(last(sound.road.gain)[2],.018)
  assert.equal(frame(sound,skate),0)
  frame(sound,sim)
  assert.equal(last(sound.engine.gain)[0],engine)
  assert.equal(last(sound.road.gain)[2],.05)
  assert.equal(pitch(),car)
  assert.equal(sound.notes[1].osc.frequency.targets.length,1,'el tono del coche no se había tocado')
  // Autobús: otro tono y otro filtro. Al volver, los del coche.
  const bus={...sim,car:{...sim.car,bus:true,line:2,speed:8}}
  frame(sound,bus)
  assert.equal(pitch(),34+8*3.3)
  // El eléctrico y el rotor reciben dos objetivos distintos por fotograma
  // en el autobús: se conservan ambos envíos y su orden.
  assert.equal(frame(sound,bus),4)
  assert.deepEqual(last(sound.rotor.frequency),[183+8*43,sound.ctx.currentTime,.049])
  frame(sound,sim)
  assert.equal(pitch(),car)
  assert.equal(last(sound.engine.gain)[0],engine)
  assert.equal(frame(sound,sim),0)
}))

test('El sonido vuelve a programar todos los canales tras una pausa o una suspensión',()=>sonido(sound=>{
  const sim=coche()
  const full=frame(sound,sim)
  assert.equal(frame(sound,sim),0)
  // Pausa y vuelta: el volumen general lo repone volume y el resto update.
  sound.togglePause(true)
  assert.equal(last(sound.master.gain)[0],0)
  assert.equal(frame(sound,sim),0,'en pausa no se programa nada')
  sound.togglePause(false)
  assert.equal(last(sound.master.gain)[0],.58)
  assert.equal(frame(sound,sim),full)
  assert.equal(frame(sound,sim),0)
  // El sistema suspende y reanuda el contexto por su cuenta.
  sound.ctx.change('suspended')
  sound.ctx.change('running')
  assert.equal(frame(sound,sim),full)
  assert.equal(frame(sound,sim),0)
  // Silenciar y volver a activar.
  sound.mute(true)
  sound.mute(false)
  assert.equal(frame(sound,sim),full)
  assert.equal(last(sound.master.gain)[0],.58)
}))
