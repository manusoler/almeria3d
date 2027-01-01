import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { descomprimir,mezcla,MotorGrabado,onda as formar,porCiclo,regimen,regimenes,Turbo } from '../src/motor.js'
import { piezas,timbres } from '../src/motor-banco.js'
import { Sound } from '../src/audio.js'
import { newDriver } from '../src/simulation.js'

const banco=readFileSync(new URL('../assets/motor.bin',import.meta.url))
const onda=clave=>descomprimir(banco.subarray(piezas[clave][0],piezas[clave][0]+piezas[clave][1]))
const ondas=Object.fromEntries(regimenes.map(r=>[r,formar(timbres[r])]))
// Fuerza de un orden del cigüeñal. Un ciclo del motor son dos vueltas.
const orden=(y,o)=>{
  let a=0,b=0
  for(let i=0;i<y.length;i++){
    const w=4*Math.PI*o*i/porCiclo
    a+=y[i]*Math.cos(w);b+=y[i]*Math.sin(w)
  }
  return 2*Math.hypot(a,b)/y.length
}

// Contexto de audio mínimo: guarda las órdenes para poder comprobarlas.
function contexto(){
  const param=(v=0)=>({value:v,setTargetAtTime(x){this.value=x},setValueAtTime(){},exponentialRampToValueAtTime(){}})
  const nodo=()=>({gain:param(1),frequency:param(),detune:param(),Q:param(),pan:param(),threshold:param(),ratio:param(),
    offset:param(1),playbackRate:param(1),connect(n){(this.a??=[]).push(n);return n},start(){},stop(){}})
  class Contexto{
    constructor(){this.sampleRate=100;this.currentTime=0;this.destination=nodo();this.fuentes=[]}
    createBuffer(_,n){const datos=new Float32Array(n);return {getChannelData:()=>datos,length:n}}
    createBufferSource(){const n=nodo();this.fuentes.push(n);return n}
    resume(){return Promise.resolve()}
  }
  for(const k of ['Gain','DynamicsCompressor','BiquadFilter','Oscillator','StereoPanner','ConstantSource'])
    Contexto.prototype['create'+k]=nodo
  return Contexto
}
async function conBanco(hacer,respuesta=()=>new Response(banco)){
  const previa=globalThis.fetch
  globalThis.fetch=async()=>respuesta()
  try{return await hacer()}finally{globalThis.fetch=previa}
}
async function motor(){
  const ctx=new (contexto())(),m=new MotorGrabado(ctx,ctx.destination)
  await conBanco(()=>m.cargar())
  assert.ok(m.listo)
  const oir=(estado,t=.5)=>{
    for(let i=0;i<t*60;i++){ctx.currentTime+=1/60;m.update(estado)}
    return m
  }
  return {ctx,m,oir}
}

test('El banco del motor ocupa poco y cada pieza sigue a la anterior',()=>{
  let fin=0
  for(const [clave,[inicio,largo]] of Object.entries(piezas)){
    assert.equal(inicio,fin,clave)
    fin+=largo
    const y=onda(clave)
    assert.equal(y.length,(largo-4)*2)
    const cima=y.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
    assert.ok(cima>.25 && cima<=1,clave+' '+cima)
  }
  assert.equal(fin,banco.length)
  assert.ok(banco.length<150e3)
})

test('Cada régimen suena a seis cilindros, sin gorgoteo y sin chasquido al repetirse',()=>{
  for(const r of regimenes){
    const y=ondas[r],explosion=Math.max(...[3,6,9,12].map(o=>orden(y,o))),medios=[.5,1,1.5,2,2.5,3.5,4,4.5,5,5.5]
    for(const o of medios)assert.ok(orden(y,o)<explosion*(r<3200?.05:.4),r+' orden '+o)
    if(r>=3200)assert.ok(orden(y,3)===explosion,'manda la explosión a '+r)
    // La energía de cada ciclo apenas cambia: ahí estaba el gorgoteo.
    const ciclos=[]
    for(let i=0;i<y.length;i+=porCiclo){
      let e=0
      for(let j=0;j<porCiclo;j++)e+=y[i+j]**2
      ciclos.push(Math.sqrt(e/porCiclo))
    }
    const media=ciclos.reduce((a,b)=>a+b)/ciclos.length
    assert.ok(ciclos.every(e=>Math.abs(e/media-1)<.08),r+' '+Math.max(...ciclos)/media)
    let salto=0
    for(let i=1;i<y.length;i++)salto=Math.max(salto,Math.abs(y[i]-y[i-1]))
    assert.ok(Math.abs(y[0]-y.at(-1))<=salto,r)
  }
})

test('Al subir de vueltas se pasa de un régimen a otro sin huecos ni saltos',()=>{
  assert.equal(regimen(.126),900)
  assert.equal(regimen(0),900)
  assert.equal(regimen(1),7400)
  const fuerza=r=>{
    const pesos=mezcla(r),y=new Float32Array(ondas[900].length)
    regimenes.forEach((k,i)=>{if(pesos[i])for(let j=0;j<y.length;j++)y[j]+=pesos[i]*ondas[k][j]})
    return Math.sqrt(y.reduce((a,b)=>a+b*b,0)/y.length)
  }
  let antes=mezcla(700),nivel=fuerza(900)
  for(let rpm=700;rpm<8600;rpm+=10){
    const pesos=mezcla(rpm)
    // Con la misma fase en todas, los pesos suman uno y no se anula nada.
    assert.ok(Math.abs(pesos.reduce((a,b)=>a+b,0)-1)<1e-9,rpm)
    assert.ok(pesos.filter(k=>k>0).length<=2)
    assert.ok(pesos.every((k,i)=>Math.abs(k-antes[i])<.035),rpm)
    antes=pesos
    if(rpm>=900 && !(rpm%100)){
      const ahora=fuerza(rpm)
      assert.ok(Math.abs(ahora/nivel-1)<.1,rpm+' '+ahora/nivel)
      nivel=ahora
    }
  }
})

test('El turbo tarda en cargar, necesita vueltas y descarga una vez al levantar el pie',()=>{
  const probar=(hz,rev=.8)=>{
    const t=new Turbo(),curva=[],escapes=[]
    const pasar=(s,carga)=>{for(let i=0;i<s*hz;i++){const e=t.avanzar(1/hz,carga,rev);if(e)escapes.push(e)}}
    for(let i=0;i<4;i++){pasar(.5,1);curva.push(t.presion)}
    pasar(1,0)
    return {curva,escapes,final:t.presion}
  }
  const {curva,escapes,final}=probar(60)
  assert.ok(curva[0]>.3 && curva[0]<.8 && curva[3]>.9,curva.join(' '))
  assert.ok(curva.every((p,i)=>!i || p>curva[i-1]))
  assert.equal(escapes.length,1)
  assert.ok(escapes[0]>.9 && final<.05)
  // A pocas vueltas no hay presión que soltar.
  assert.deepEqual(probar(60,.15).escapes,[])
  for(const hz of [30,144])probar(hz).curva.forEach((p,i)=>assert.ok(Math.abs(p-curva[i])<.02,hz+' '+p))
})

test('El gas abre el escape, sube el volumen y todo cuelga de las mismas vueltas',async()=>{
  const {ctx,m,oir}=await motor()
  const leer=e=>{oir(e);return {rpm:m.vueltas.offset.value,filtro:m.filtro.frequency.value,volumen:m.salida.gain.value,
    soplo:m.soplo.gain.value,aire:m.aire.gain.value,corte:m.golpe.gain.value}}
  const fondo=leer({rev:.8,gas:1}),retencion=leer({rev:.8,gas:0}),quieto=leer({rev:.126,gas:0})
  assert.equal(fondo.rpm,retencion.rpm)
  assert.ok(fondo.filtro>3*retencion.filtro && fondo.volumen>1.4*retencion.volumen && fondo.soplo>.01 && fondo.aire>0)
  assert.ok(quieto.rpm===900 && quieto.volumen<retencion.volumen)
  const dentro=leer({rev:.8,gas:1,dentro:true})
  assert.ok(dentro.filtro<fondo.filtro*.5 && dentro.volumen<fondo.volumen)
  // El corte de inyección sólo aparece derrapando contra el tope.
  const derrape=leer({rev:.97,gas:1,patina:1,limite:1})
  assert.ok(derrape.rpm>fondo.rpm && derrape.corte>0 && derrape.corte<derrape.volumen)
  assert.equal(leer({rev:.8,gas:1}).corte,0)
  // Una escala por régimen y otra para los golpes del aire.
  assert.equal(m.vueltas.a.length,regimenes.length+1)
  assert.equal(new Set(m.vueltas.a.map(n=>n.gain.value)).size,1)
  // A pie se oye al ralentí y se pierde con la distancia. Sin coche, nada.
  const cerca=leer({rev:.9,gas:1,lejos:2}),lejos=leer({rev:.9,gas:1,lejos:40})
  assert.ok(cerca.rpm===900 && cerca.volumen>4*lejos.volumen)
  const nada=leer(null)
  assert.ok(nada.volumen===0 && nada.soplo===0 && nada.corte===0)
  assert.ok(ctx.fuentes.length<20,'las ondas no se vuelven a crear')
})

test('Acelerando de forma progresiva el volumen y las vueltas suben seguidos',async()=>{
  const {ctx,m}=await motor(),curva=[]
  for(let i=0;i<240;i++){
    ctx.currentTime+=1/60
    m.update({rev:.2+.7*i/240,gas:.2+.8*i/240})
    curva.push([m.salida.gain.value,m.vueltas.offset.value,m.filtro.frequency.value])
  }
  for(let i=1;i<curva.length;i++)for(let k=0;k<3;k++){
    assert.ok(curva[i][k]>=curva[i-1][k],i+' '+k)
    assert.ok(curva[i][k]/curva[i-1][k]<1.05,i+' '+k)
  }
  assert.equal(m.golpe.gain.value,0)
})

test('Al levantar el pie suena la válvula y al cambiar de marcha, la mitad',async()=>{
  const {m,oir}=await motor(),sonado=[]
  const sonar=m.sonar.bind(m)
  m.sonar=(clave,volumen,ritmo)=>{sonado.push([clave,volumen]);sonar(clave,volumen,ritmo)}
  const nuevas=(e,t)=>{const n=sonado.length;oir(e,t);return sonado.slice(n)}
  assert.equal(nuevas({rev:.8,gas:1},3).length,0)
  const soltar=nuevas({rev:.8,gas:0},1)
  assert.deepEqual(soltar.map(([k])=>k),['descarga','aleteo'])
  assert.ok(soltar[0][1]>.17 && soltar[1][1]>.11,soltar.join(' '))
  assert.equal(nuevas({rev:.8,gas:0},2).length,0)
  oir({rev:.8,gas:1},3)
  const cambio=nuevas({rev:.8,gas:1,cambio:true},.18)
  assert.ok(cambio.length>=1 && Math.abs(cambio[0][1]/soltar[0][1]-.5)<.05)
  oir({rev:.8,gas:1},3)
  // Con las ruedas patinando no se levanta el pie.
  assert.equal(nuevas({rev:.97,gas:1,patina:1,limite:1,cambio:true},.18).length,0)
  // Bajarse con el turbo cargado no lo deja soplando.
  assert.equal(nuevas(null,1).length,0)
})

test('El motor calla sus fuentes al rato de no oírse y no repite órdenes iguales',async()=>{
  const {ctx,m,oir}=await motor()
  const estado={rev:.5,gas:.4}
  oir(estado,8)
  let ordenes=0
  for(const p of m.parametros()){
    const enviar=p.setTargetAtTime
    p.setTargetAtTime=function(...a){ordenes++;return enviar.apply(this,a)}
  }
  oir(estado,1)
  assert.ok(ordenes<10,'velocidad constante: '+ordenes)
  const antes=ctx.fuentes.length,paradas=[...m.fuentes]
  let detenidas=0
  for(const f of paradas)f.stop=()=>{detenidas++}
  // Un silencio corto no desmonta nada. Uno largo, todo.
  oir(null,1)
  assert.ok(m.salida)
  oir(null,3)
  assert.equal(m.salida,null)
  assert.equal(detenidas,paradas.length)
  assert.equal(m.sent.size,0)
  // Desde lejos tampoco suena, ni se vuelve a montar.
  oir({rev:.126,gas:0,lejos:80},1)
  assert.equal(ctx.fuentes.length,antes)
  oir(estado,1)
  assert.ok(m.salida.gain.value>0 && ctx.fuentes.length===antes+paradas.length-2)
})

test('El claxon se carga sin preparar el motor',async()=>{
  const ctx=new (contexto())(),m=new MotorGrabado(ctx,ctx.destination)
  await conBanco(()=>m.cargarClaxon())
  assert.ok(m.buffers.claxon && !m.listo && !m.buffers.aire)
  assert.equal(ctx.fuentes.length,0)
  // El motor aprovecha el banco ya descargado.
  let pedidos=0
  await conBanco(()=>m.cargar(),()=>{pedidos++;return new Response(banco)})
  assert.ok(m.listo && !pedidos)
})

test('Si falta el banco sigue el motor sintético y se vuelve a pedir más tarde',async()=>{
  const ctx=new (contexto())(),m=new MotorGrabado(ctx,ctx.destination)
  let pedidos=0
  await conBanco(async()=>{
    await m.cargar()
    assert.equal(m.listo,false)
    m.update({rev:.5,gas:1})
    assert.equal(pedidos,1)
    ctx.currentTime=21
    await m.cargar()
    assert.equal(pedidos,2)
  },()=>{pedidos++;return new Response('',{status:404})})
  // Un archivo cortado tampoco sirve.
  ctx.currentTime=60
  await conBanco(()=>m.cargar(),()=>new Response(banco.subarray(0,5000)))
  assert.equal(m.listo,false)
  ctx.currentTime=90
  await conBanco(()=>m.cargar())
  assert.ok(m.listo)
})

test('Sólo el coupé lleva el motor grabado y nunca suenan los dos a la vez',async()=>{
  const previa=globalThis.window
  try{
    globalThis.window={AudioContext:contexto()}
    const sound=new Sound()
    sound.voice.update=()=>{}
    sound.start()
    const oir=(car={},extra={})=>{
      const c={...newDriver(),speed:14,rev:.7,chassis:{patinaje:0,shift:0},...car}
      sound.ctx.currentTime+=1/60
      sound.update({car:c,player:c,walker:c,drive:true,time:1,toCar:0,...extra},{forward:1,brake:false})
      return [sound.engine.gain.value,sound.motor.salida?.gain.value||0]
    }
    await conBanco(async()=>{
      const [sintetico,grabado]=oir()
      assert.ok(sintetico>0 && grabado===0,'mientras carga suena el sintético')
      await sound.motor.pedido
    })
    const [sintetico,grabado]=oir()
    assert.ok(sintetico===0 && grabado>0)
    for(const [car,extra] of [[{garage:3},{}],[{bus:true,line:3},{}],[{work:{kind:'taxi'}},{}]]){
      const [otro,coupe]=oir(car,extra)
      assert.ok(otro>0 && coupe===0,JSON.stringify(car))
    }
    // En un interior callan ambos.
    assert.deepEqual(oir({},{room:{id:1},roomState:{}}),[0,0])
    assert.ok(oir({},{drive:false,toCar:3})[1]>0)
  }finally{globalThis.window=previa}
})
