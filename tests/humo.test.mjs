import test from 'node:test'
import assert from 'node:assert/strict'
import { densidad,Humo } from '../src/humo.js'
import { iluminarHumo,prepararHumo,ruidoHumo } from '../src/humo-gl.js'
import { lighting,Renderer,TargetError } from '../src/render.js'
import { Sound } from '../src/audio.js'
import { driveCar } from '../src/driving.js'
import { inMotion } from '../src/ritmo.js'
import { newDriver } from '../src/simulation.js'
import { SURFACE } from '../src/terrain.js'

const flat=()=>0
function escena({speed=17,type=SURFACE.parking,muro=null}={}){
  const city={land:{base:flat,height:flat,type:()=>type},net:{surface:()=>null},collision:()=>null,
    buildingAt:(x,z,r)=>muro!=null && x+r>=muro?{}:null}
  const car=newDriver()
  car.speed=speed
  const sim={city,car,humo:new Humo(),time:0,distanceDriven:0,impact:0,lastNotice:0,event(){},announce(){}}
  // Igual que en el juego: un avance del humo por fotograma y la física del
  // coche en pasos de 1/120 s.
  const tick=(t,input={},hz=60)=>{
    for(let i=0;i<Math.round(t*hz);i++){
      sim.humo.avanzar(1/hz,sim)
      const pasos=Math.ceil(120/hz)
      for(let k=0;k<pasos;k++)driveCar(sim,1/hz/pasos,{forward:0,right:0,...input})
      sim.time+=1/hz
    }
  }
  const derrapar=(t,gas=1,hz=60)=>{
    tick(.3,{forward:gas,right:1,hand:true},hz)
    tick(t-.3,{forward:gas,right:1},hz)
  }
  return {sim,car,humo:sim.humo,tick,derrapar}
}
const suma=(h,f)=>h.bocanadas.reduce((a,p)=>a+f(p),0)
const volumen=h=>suma(h,p=>4.19*p.r*p.r*(p.r+p.largo))

test('El humo sale al derrapar con gas y aumenta con los segundos de derrape',()=>{
  const s=escena(),masas=[],volumenes=[]
  s.derrapar(.5)
  assert.ok(suma(s.humo,p=>p.masa)<.5)
  for(let i=0;i<6;i++){
    s.tick(1,{forward:1,right:1})
    masas.push(suma(s.humo,p=>p.masa));volumenes.push(volumen(s.humo))
  }
  assert.ok(s.car.chassis.deriva)
  for(let i=1;i<6;i++){
    assert.ok(masas[i]>masas[i-1]*1.05,masas.join(' '))
    assert.ok(volumenes[i]>volumenes[i-1]*1.2,volumenes.join(' '))
  }
  // El primer segundo es un hilo comparado con la nube del final.
  assert.ok(masas[0]<masas[4]*.08 && volumenes[0]<volumenes[4]*.03,masas+' / '+volumenes)
  // Humean las dos ruedas y la exterior se calienta antes.
  const otra=escena()
  otra.derrapar(2.2)
  assert.ok(otra.humo.calor[1]>.3 && otra.humo.calor[0]>otra.humo.calor[1],otra.humo.calor.join(' '))
})

test('Sin acelerador, sin derrape o sobre arena no hay humo ni sube el motor',()=>{
  const sinGas=escena(),recto=escena(),arena=escena({type:SURFACE.sand})
  sinGas.derrapar(2,0)
  recto.tick(3,{forward:1,right:.4})
  arena.derrapar(2.5)
  for(const s of [sinGas,recto,arena])assert.equal(s.humo.n,0)
  assert.equal(sinGas.car.chassis.patinaje,0)
  assert.equal(recto.car.chassis.patinaje,0)
  assert.ok(sinGas.car.rev<.7,sinGas.car.rev)
})

test('Al derrapar con gas el motor sube al corte y baja al soltarlo',()=>{
  const s=escena()
  s.tick(.2,{forward:1})
  const antes=s.car.rev
  s.derrapar(1.2)
  assert.ok(s.car.rev>.94 && s.car.rev>antes+.1,antes+' '+s.car.rev)
  // Con el freno de mano echado el motor también sube, embragado.
  const mano=escena()
  mano.tick(.9,{forward:1,right:1,hand:true})
  assert.ok(mano.car.rev>.9,mano.car.rev)
  const n=s.humo.serie
  s.tick(1.5,{right:1})
  assert.ok(s.car.rev<.6 && s.car.chassis.patinaje<.01,s.car.rev)
  assert.ok(s.humo.serie-n<16,'sigue saliendo humo sin gas')
  // La nube se deshace sola y no deja nada pendiente.
  s.tick(9)
  assert.equal(s.humo.n,0)
  assert.ok(s.humo.calor.every(t=>t<.05))
})

test('Cada bocanada se frena, crece, sube y se aclara sin atravesar el suelo',()=>{
  const s=escena({speed:0}),h=s.humo
  h.emitir(0,30,0,30,9,0,1,14)
  const [p]=h.bocanadas,r=p.r
  p.edad=.1;p.vida=6
  const inicial=densidad(p)
  let previo=p.r,vx=p.vx
  for(let i=0;i<180;i++){
    h.avanzar(1/60,s.sim)
    assert.ok(p.r>previo && p.y>=p.r*.5-1e-9)
    previo=p.r
  }
  assert.ok(p.vx<vx*.2,p.vx)
  assert.ok(p.r>r*3,p.r)
  assert.ok(densidad(p)<inicial*.03)
  // El calor levanta el humo: comparar muchas bocanadas, porque los
  // remolinos empujan cada una hacia un lado.
  const altura=frio=>{
    const {humo,sim}=escena({speed:0})
    for(let i=0;i<120;i++)humo.emitir(i%2,30+i*3,0,30+i*2,4,0,1,14)
    for(const p of humo.bocanadas){p.vida=9;if(frio)p.flota=0}
    for(let i=0;i<180;i++)humo.avanzar(1/60,sim)
    return suma(humo,p=>p.y-p.r*.5)/humo.n
  }
  assert.ok(altura(false)>altura(true)+.2,altura(false)+' '+altura(true))
})

test('El humo depende poco de los fotogramas, tiene un tope y respeta las fachadas',()=>{
  const medir=hz=>{
    const s=escena()
    s.derrapar(4,1,hz)
    return [s.humo.n,suma(s.humo,p=>p.masa),volumen(s.humo)]
  }
  const base=medir(60)
  for(const hz of [30,120]){
    const otra=medir(hz)
    for(const i of [0,1,2])assert.ok(Math.abs(otra[i]/base[i]-1)<.08,hz+' Hz '+otra+' / '+base)
  }
  const s=escena({muro:4})
  for(let i=0;i<900;i++)s.humo.emitir(i%2,0,0,0,6,0,1,14)
  assert.ok(s.humo.n<=208)
  for(let i=0;i<120;i++)s.humo.avanzar(1/60,s.sim)
  assert.ok(s.humo.n>0)
  assert.ok(s.humo.bocanadas.every(p=>p.x<4.6),Math.max(...s.humo.bocanadas.map(p=>p.x)))
  for(const p of s.humo.bocanadas)for(const k of ['x','y','z','r','vx','vy','vz'])assert.ok(Number.isFinite(p[k]))
})

test('El humo se ordena desde el fondo y se da sombra a sí mismo',()=>{
  const s=escena()
  s.derrapar(5)
  const datos=new Float32Array(256*15),vista={eye:[s.car.x,3,s.car.z+20],forward:[0,0,-1]}
  iluminarHumo(s.humo,lighting(13),[],s.car)
  const n=prepararHumo(s.humo,vista,datos)
  assert.ok(n>30 && n<=s.humo.n)
  let antes=Infinity,sombra=0
  for(let i=0;i<n;i++){
    const q=datos.subarray(i*15,i*15+15),d=(q[0]-vista.eye[0])**2+(q[1]-3)**2+(q[2]-vista.eye[2])**2
    assert.ok(d<=antes+.01 && q.every(Number.isFinite))
    antes=d
    sombra=Math.max(sombra,q[11])
  }
  assert.ok(sombra>.5,sombra)
  // De noche llega la luz de una farola y el rojo de los pilotos.
  iluminarHumo(s.humo,lighting(23),[[s.car.x,6,s.car.z,1]],s.car)
  assert.ok(s.humo.bocanadas.some(p=>p.luz[0]>.05 && p.luz[0]>p.luz[2]))
  const ruido=ruidoHumo(16)
  assert.ok(Math.max(...ruido)>220 && Math.min(...ruido)<30)
})

test('Sin humo, como en el dibujo por software, se derrapa igual y la pantalla puede reposar',()=>{
  const con=escena(),sin=escena()
  sin.sim.humo=null
  const mover=s=>{
    for(let i=0;i<360;i++)driveCar(s.sim,1/120,{forward:1,right:1,hand:i<36})
    return [s.car.x,s.car.z,s.car.yaw,s.car.rev]
  }
  assert.deepEqual(mover(sin),mover(con))
  assert.ok(con.humo.n>0)
  assert.equal(inMotion({player:{speed:0},neighbours:{},humo:null},{}),false)
})

// Lo justo de WebGL para seguir las reservas del pase de humo.
function motorGrafico(falla=()=>false){
  const vivos=new Set()
  const crear=tipo=>()=>{const o={tipo};vivos.add(o);return o}
  const borrar=o=>{vivos.delete(o)}
  const gl=new Proxy({createTexture:crear('textura'),createFramebuffer:crear('destino'),createBuffer:crear('bufer'),
    createVertexArray:crear('vao'),deleteTexture:borrar,deleteFramebuffer:borrar,deleteBuffer:borrar,deleteVertexArray:borrar},
  {get:(o,k)=>o[k]??(/^[A-Z]/.test(String(k))?1:()=>{})})
  const r=Object.create(Renderer.prototype)
  const programa=new Proxy({},{get:()=>()=>{}})
  Object.assign(r,{gl,textureSizes:new Map(),smoke:programa,width:200,height:100,quality:1,drawCalls:0,triangles:0,
    environment(){},bindTexture(){},checkBuffer(){if(falla())throw new TargetError('sin memoria')}})
  return {r,vivos}
}
const vista=s=>[s.humo,{eye:[s.car.x,3,s.car.z+20],forward:[0,0,-1],right:[1,0,0],up:[0,1,0],near:.11},lighting(13),1,true]

test('El humo no reserva nada hasta derrapar y devuelve su imagen al disiparse',()=>{
  const s=escena(),{r,vivos}=motorGrafico(),reloj=performance.now
  let ahora=1000
  performance.now=()=>ahora
  try{
    assert.equal(r.prepareSmoke(undefined),null)
    assert.equal(vivos.size,0)
    s.derrapar(5)
    // El grano se reparte entre varios fotogramas.
    let espera=0
    while(!r.prepareSmoke(s.humo))espera++
    assert.ok(espera>=6 && espera<=10,String(espera))
    iluminarHumo(s.humo,lighting(13),[],s.car)
    assert.equal(r.drawSmoke(...vista(s)),true)
    const lleno=vivos.size
    assert.equal(r.textureSizes.size,2)
    ahora+=4000
    r.prepareSmoke(undefined)
    assert.equal(vivos.size,lleno)
    ahora+=2000
    r.prepareSmoke(undefined)
    assert.equal(vivos.size,lleno-2)
    assert.equal(r.textureSizes.size,1)
    // Otro derrape reutiliza el grano y vuelve a pedir la imagen.
    assert.equal(r.prepareSmoke(s.humo),s.humo)
    assert.equal(r.drawSmoke(...vista(s)),true)
    assert.equal(vivos.size,lleno)
    r.nube.liberar()
    assert.equal(vivos.size+r.textureSizes.size,0)
  }finally{performance.now=reloj}
})

test('Si no cabe la imagen del humo, el juego sigue sin él',()=>{
  const s=escena(),{r,vivos}=motorGrafico(()=>true)
  s.derrapar(5)
  while(!r.prepareSmoke(s.humo));
  iluminarHumo(s.humo,lighting(13),[],s.car)
  assert.equal(r.drawSmoke(...vista(s)),null)
  assert.equal(vivos.size+r.textureSizes.size,0)
  assert.equal(r.prepareSmoke(s.humo),null)
})

test('El sonido revoluciona el motor sólo mientras se derrapa con gas',()=>{
  const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
  const nodo=()=>({gain:param(),frequency:param(),detune:param(),Q:param(),pan:param(),threshold:param(),ratio:param(),
    connect:n=>n,start(){},stop(){}})
  class AudioContext{
    constructor(){this.sampleRate=100;this.currentTime=0;this.destination=nodo()}
    createBuffer(){return {getChannelData:()=>new Float32Array(300)}}
    resume(){return Promise.resolve()}
  }
  for(const k of ['Gain','DynamicsCompressor','BiquadFilter','Oscillator','BufferSource','StereoPanner'])
    AudioContext.prototype['create'+k]=nodo
  const previa=globalThis.window
  try{
    globalThis.window={AudioContext}
    const sound=new Sound()
    sound.voice.update=()=>{}
    sound.start()
    const oir=(extra={},car={},forward=1)=>{
      const c={...newDriver(),speed:14,rev:.97,chassis:{patinaje:1},...car}
      sound.update({car:c,player:c,walker:c,drive:true,time:1,toCar:0,...extra},{forward,brake:false})
      return {tono:sound.notes[1].osc.frequency.value,corte:sound.golpeteo.gain.value,
        filtro:sound.motorFilter.frequency.value,volumen:sound.engine.gain.value}
    }
    const derrape=oir(),recta=oir({},{rev:.7,chassis:{patinaje:0}})
    assert.ok(derrape.tono>recta.tono*1.3 && derrape.filtro>recta.filtro+300 && derrape.volumen>recta.volumen)
    assert.ok(derrape.corte>.05 && derrape.corte<derrape.volumen)
    assert.equal(recta.corte,0)
    // A pie o en autobús el corte no puede quedarse sonando.
    oir()
    assert.equal(oir({drive:false}).corte,0)
    oir()
    assert.equal(oir({},{bus:true,line:3}).corte,0)
  }finally{globalThis.window=previa}
})

test('La pantalla mantiene la fluidez mientras quede humo en el aire',()=>{
  const sim={player:{speed:0},neighbours:{},humo:new Humo()},keys={}
  assert.equal(inMotion(sim,keys),false)
  sim.humo.emitir(0,0,0,0,0,0,1,14)
  assert.equal(inMotion(sim,keys),true)
})
