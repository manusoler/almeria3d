import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Claxon,ClaxonesTrafico,oirClaxon } from '../src/claxon.js'
import { Sound } from '../src/audio.js'
import { descomprimir } from '../src/motor.js'
import { claxon,frecuencia,piezas } from '../src/motor-banco.js'
import { catalogue } from '../src/body-spec.js'
import { newDriver } from '../src/simulation.js'

const banco=readFileSync(new URL('../assets/motor.bin',import.meta.url))
const onda=descomprimir(banco.subarray(piezas.claxon[0],piezas.claxon[0]+piezas.claxon[1]))

// Contexto mínimo que anota arranques, paradas y volúmenes.
function contexto(){
  const param=(v=0)=>({value:v,setTargetAtTime(x,t){this.value=x;this.desde=t},setValueAtTime(){},exponentialRampToValueAtTime(){}})
  const nodo=()=>({gain:param(1),frequency:param(),detune:param(),Q:param(),pan:param(),threshold:param(),ratio:param(),
    offset:param(1),playbackRate:param(1),connect(n){return n},start(t){this.inicio=t},stop(t){this.fin=t}})
  class Contexto{
    constructor(){this.sampleRate=100;this.currentTime=0;this.destination=nodo();this.fuentes=[]}
    createBuffer(_,n){const datos=new Float32Array(n);return {getChannelData:()=>datos,length:n}}
    createBufferSource(){const n=nodo();this.fuentes.push(n);return n}
    resume(){return Promise.resolve()}
    suspend(){return Promise.resolve()}
  }
  for(const k of ['Gain','DynamicsCompressor','BiquadFilter','Oscillator','StereoPanner','ConstantSource'])
    Contexto.prototype['create'+k]=nodo
  return Contexto
}

test('El claxon son dos bocinas firmes y el tramo que se repite no se nota',()=>{
  const nivel=(hz,a,n)=>{
    let c=0,s=0
    for(let i=0;i<n;i++){
      const w=2*Math.PI*hz*i/frecuencia,v=.5-.5*Math.cos(2*Math.PI*i/n)
      c+=onda[a+i]*v*Math.cos(w);s+=onda[a+i]*v*Math.sin(w)
    }
    return Math.hypot(c,s)/n
  }
  const [desde,hasta]=claxon.map(t=>Math.round(t*frecuencia))
  assert.ok(desde>0 && hasta<onda.length && hasta-desde>.5*frecuencia)
  const bocinas=[355,415.3].map(f=>nivel(f,desde,24000)),fuera=[300,385,470].map(f=>nivel(f,desde,24000))
  assert.ok(Math.min(...bocinas)>5*Math.max(...fuera),bocinas+' / '+fuera)
  // Lo que viene tras el final es lo mismo que sigue al principio.
  let resta=0,suma=0
  for(let i=0;i<400;i++){resta+=(onda[hasta+i]-onda[desde+i])**2;suma+=onda[desde+i]**2}
  assert.ok(resta<suma*.01,resta/suma)
  const ventana=2400,fuerzas=[]
  for(let i=desde;i+ventana<=hasta;i+=ventana)fuerzas.push(Math.sqrt(onda.subarray(i,i+ventana).reduce((a,b)=>a+b*b,0)/ventana))
  assert.ok(Math.max(...fuerzas)/Math.min(...fuerzas)<1.12,fuerzas.join(' '))
})

test('Un toque suena entero, mantenerlo lo alarga y al soltar se apaga',()=>{
  const ctx=new (contexto())(),c=new Claxon(ctx,ctx.destination),buffer={}
  assert.equal(c.pulsar(null),false,'sin banco se usa el sintético')
  assert.equal(c.pulsar(buffer),true)
  const [toque]=ctx.fuentes
  assert.ok(toque.loop && toque.loopStart===claxon[0] && toque.loopEnd===claxon[1])
  ctx.currentTime=.02
  c.update(false)
  assert.ok(toque.fin>.4 && toque.fin<.6)
  // Un segundo toque arranca de nuevo.
  ctx.currentTime=.3
  c.pulsar(buffer)
  assert.equal(ctx.fuentes.length,2)
  for(let i=0;i<300;i++){ctx.currentTime+=1/60;c.update(true);c.pulsar(buffer)}
  assert.equal(ctx.fuentes.length,2,'mantener no amontona sonidos')
  assert.equal(ctx.fuentes[1].fin,undefined)
  c.update(false)
  assert.ok(Math.abs(ctx.fuentes[1].fin-ctx.currentTime-.3)<1e-9)
  assert.doesNotThrow(()=>{c.update(false);c.soltar()})
})

test('El tráfico usa la misma grabación, situada y más floja cuanto más lejos',()=>{
  const player={x:0,z:0,yaw:0},camera={yaw:0},sim={player,camera,drive:true,view:0}
  const cerca=oirClaxon(sim,{x:6,z:0}),lejos=oirClaxon(sim,{x:-40,z:0})
  assert.ok(cerca.pan>.5 && lejos.pan<-.5)
  assert.ok(oirClaxon({...sim,lookBack:true},{x:6,z:0}).pan<-.5)
  assert.ok(cerca.nivel>5*lejos.nivel && cerca.nivel<.32 && cerca.corte>lejos.corte)
  assert.equal(oirClaxon(sim,{x:70,z:0}).nivel,0)
  const dentro=oirClaxon({...sim,view:2},{x:6,z:0})
  assert.ok(dentro.nivel<cerca.nivel && dentro.corte<cerca.corte)

  const ctx=new (contexto())(),t=new ClaxonesTrafico(ctx,ctx.destination),buffer={},pito={a:{x:6,z:0},queda:.9}
  t.update([pito],null,sim)
  assert.equal(ctx.fuentes.length,0,'espera al banco')
  t.update([pito],buffer,sim)
  const [voz]=ctx.fuentes
  assert.equal(voz.buffer,buffer)
  assert.ok(voz.loop && voz.loopStart===claxon[0] && voz.loopEnd===claxon[1])
  // El final ya está previsto aunque nadie vuelva a llamar.
  assert.ok(Math.abs(voz.fin-1.2)<1e-9)
  for(let i=0;i<20;i++){ctx.currentTime+=.02;t.update([pito],buffer,sim)}
  assert.equal(ctx.fuentes.length,1)
  // En pausa se corta y al volver no empieza otra vez.
  t.soltar()
  assert.ok(Math.abs(voz.fin-ctx.currentTime-.3)<1e-9)
  t.update([pito],buffer,sim)
  assert.equal(ctx.fuentes.length,1)
  t.update([],buffer,sim)
  assert.equal(t.voces.size,0)
})

test('Todos los coches comparten el claxon, y calla en pausa, al silenciar o al bajarse',async()=>{
  const previas=[globalThis.window,globalThis.fetch]
  try{
    globalThis.window={AudioContext:contexto()}
    globalThis.fetch=async()=>new Response(banco)
    const sound=new Sound()
    sound.voice.update=()=>{}
    sound.start()
    const tonos=[]
    sound.hit=hz=>tonos.push(hz)
    const cuadro=(horn,car={},extra={})=>{
      const c={...newDriver(),speed:9,rev:.5,chassis:{patinaje:0,shift:0},...car}
      sound.ctx.currentTime+=1/60
      sound.update({car:c,player:c,walker:c,drive:true,time:1,toCar:0,...extra},{forward:0,brake:false,horn})
    }
    const pitar=(car,extra)=>{
      cuadro(false,car,extra)
      tonos.length=0
      sound.effect('horn')
      cuadro(true,car,extra)
      return [!!sound.claxon.toque,tonos.length>0]
    }
    assert.deepEqual(pitar(),[false,true],'mientras carga suena el sintético')
    await sound.motor.pedido
    assert.deepEqual(pitar(),[true,false])
    cuadro(true)
    assert.ok(sound.claxon.toque)
    cuadro(false)
    assert.equal(sound.claxon.toque,null)
    const coches=[...catalogue.map(({id})=>({garage:id})),{work:{kind:'taxi'}}]
    assert.ok(coches.length>5)
    for(const car of coches){
      assert.deepEqual(pitar(car),[true,false],JSON.stringify(car))
      cuadro(false,car)
      assert.equal(sound.claxon.toque,null)
    }
    // Los del tráfico también, salvo cuando no se les puede oír.
    const pitidos={activos:[{a:{x:5,z:0},queda:.5}]},traffic={enabled:true,pitidos}
    cuadro(false,{},{traffic})
    assert.equal(sound.ajenos.voces.size,1)
    cuadro(false,{},{traffic,passenger:{}})
    assert.equal(sound.ajenos.voces.size,0)
    // El autobús lleva su propia bocina.
    assert.deepEqual(pitar({bus:true,line:3}),[false,true])
    for(const callar of [()=>sound.togglePause(true),()=>sound.mute(true),()=>cuadro(true,{},{drive:false,toCar:2})]){
      sound.enabled=true;sound.paused=false
      assert.deepEqual(pitar(),[true,false])
      callar()
      assert.equal(sound.claxon.toque,null)
    }
    clearTimeout(sound.rest)
    // Sin pasar antes por el coupé, otro coche también pide el banco.
    const otro=new Sound()
    otro.voice.update=()=>{}
    otro.start()
    const c={...newDriver(),garage:catalogue.find(e=>e.id>=0).id,speed:9,rev:.5,chassis:{patinaje:0,shift:0}}
    otro.update({car:c,player:c,walker:c,drive:true,time:1,toCar:0},{forward:0,brake:false})
    await otro.motor.pedido
    otro.effect('horn')
    assert.ok(otro.claxon.toque)
  }finally{[globalThis.window,globalThis.fetch]=previas}
})
