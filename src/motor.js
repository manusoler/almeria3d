import { clamp,mix,random,smooth } from './math.js'
import { programar } from './parametros.js'
import { fases,frecuencia,piezas,soplos,timbres } from './motor-banco.js'

// Motor del coupé: un seis cilindros en línea con turbo. Cada régimen lleva la
// fuerza de sus órdenes, medida en la grabación de un Supra, y aquí se vuelve
// a formar la onda. Los trozos de grabación repetidos gorgotean, sobre todo a
// velocidad sostenida. tools/motor.py explica de dónde salen los datos.
export const regimenes=Object.keys(timbres).map(Number).sort((a,b)=>a-b)
const ralenti=900,corte=7400
// Metros a los que deja de oírse al ralentí y segundos en silencio antes de
// soltar sus fuentes.
const alcance=60,reposo=3

// El cuentavueltas del juego va de cero a uno y descansa en .126.
export const regimen=rev=>mix(ralenti,corte,clamp((rev-.126)/.874,0,1))

// Peso de cada régimen. Todas las ondas llevan la misma fase, así que al
// mezclar dos vecinas la fuerza de cada orden pasa en línea recta.
export function mezcla(rpm){
  const x=Math.log(rpm)
  return regimenes.map((r,i)=>{
    const antes=regimenes[i-1],despues=regimenes[i+1]
    if(rpm<r && antes)return Math.max(0,(x-Math.log(antes))/Math.log(r/antes))
    if(rpm>r && despues)return Math.max(0,(Math.log(despues)-x)/Math.log(despues/r))
    return 1
  })
}

// Un ciclo son dos vueltas. Cada orden respira muy despacio, lo justo para que
// no parezca un órgano, y el dibujo vuelve a empezar donde terminó.
const puntos=512,ciclos=64
export const porCiclo=puntos
export function onda(niveles){
  const y=new Float32Array(puntos*ciclos),coseno=new Float32Array(puntos)
  for(let i=0;i<puntos;i++)coseno[i]=Math.cos(2*Math.PI*i/puntos)
  const azar=random(2993)
  niveles.forEach((nivel,i)=>{
    const h=i+1,fase=fases[i],hondo=h===6?.015:.06
    const giros=[1,2,3].map(()=>azar()*2*Math.PI)
    if(nivel<4)return
    const fuerza=c=>nivel/1e4*(1+hondo*giros.reduce((a,g,k)=>a+Math.sin(2*Math.PI*(k+1)*c/ciclos+g),0))
    for(let c=0;c<ciclos;c++){
      const a=fuerza(c),paso=(fuerza(c+1)-a)/puntos
      for(let j=0;j<puntos;j++)y[c*puntos+j]+=(a+paso*j)*coseno[h*j+fase&puntos-1]
    }
  })
  return y
}

const pasos=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,
  173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,
  2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,
  15289,16818,18500,20350,22385,24623,27086,29794,32767]
const ajuste=[-1,-1,-1,-1,2,4,6,8]

// IMA ADPCM, cuatro bits por muestra. Cada navegador recorta a su manera el
// principio de un MP3 y al repetirse se oiría el corte.
export function descomprimir(bytes){
  let valor=(bytes[0]|bytes[1]<<8)<<16>>16,indice=bytes[2]
  const salida=new Float32Array((bytes.length-4)*2)
  for(let i=0;i<salida.length;i++){
    const byte=bytes[4+(i>>1)],c=i&1?byte>>4:byte&15,paso=pasos[indice]
    let d=paso>>3
    if(c&4)d+=paso
    if(c&2)d+=paso>>1
    if(c&1)d+=paso>>2
    valor=clamp(c&8?valor-d:valor+d,-32768,32767)
    indice=clamp(indice+ajuste[c&7],0,88)
    salida[i]=valor/32768
  }
  return salida
}

// Presión del turbo, de cero a uno. Tarda en llegar y necesita vueltas. Al
// levantar el pie con presión, el aire sobrante sale por la válvula.
export class Turbo{
  constructor(){
    this.presion=0
    this.armado=false
  }
  avanzar(dt,carga,rev){
    const meta=carga*smooth(.2,.6,rev)
    this.presion+=(meta-this.presion)*(1-Math.exp(-dt/(meta>this.presion?mix(.85,.4,rev):.4)))
    if(carga>.5)this.armado=true
    if(carga>.25 || !this.armado)return 0
    this.armado=false
    const suelta=this.presion
    this.presion*=.3
    return suelta>.22?suelta:0
  }
}

export class MotorGrabado{
  constructor(ctx,output,sent=new Map()){
    this.ctx=ctx
    this.output=output
    this.sent=sent
    this.turbo=new Turbo()
    this.buffers={}
    this.listo=false
    this.reintento=0
  }
  // Pedir el banco la primera vez que hace falta. Si falla, el motor
  // sintético sigue sonando y se vuelve a intentar más tarde. El claxon
  // viaja en el mismo archivo y no necesita preparar el motor.
  cargar(){return this.listo?undefined:this.pedir(true)}
  cargarClaxon(){return this.buffers.claxon?undefined:this.pedir(false)}
  pedir(entero){
    if(this.pedido || this.ctx.currentTime<this.reintento)return this.pedido
    this.pedido=this.leer(entero).catch(()=>{
      this.reintento=this.ctx.currentTime+20
    }).finally(()=>{this.pedido=null})
    return this.pedido
  }
  async leer(entero){
    if(!this.banco){
      const respuesta=await fetch(globalThis.ALMERIA_FILES?.motor||'assets/motor.bin')
      if(!respuesta.ok)throw new Error('Falta el banco del motor.')
      const banco=new Uint8Array(await respuesta.arrayBuffer())
      if(Object.values(piezas).some(([inicio,largo])=>inicio+largo>banco.length))throw new Error('Banco del motor incompleto.')
      this.banco=banco
    }
    if(!this.buffers.claxon)this.extraer('claxon')
    if(!entero)return
    for(const clave of Object.keys(piezas))if(!this.buffers[clave])this.extraer(clave)
    // Una onda por turno, para no parar el dibujo mientras se forman. Se
    // conservan para volver a montar el motor sin calcularlas otra vez.
    const ondas=[]
    for(const rpm of regimenes){
      ondas.push(this.guardar(onda(timbres[rpm])))
      await new Promise(seguir=>setTimeout(seguir))
    }
    this.ondas=ondas
    this.golpeo=this.guardar(onda([0,0,0,0,0,1e4]))
    this.banco=null
    this.listo=true
  }
  extraer(clave){
    const [inicio,largo]=piezas[clave]
    this.buffers[clave]=this.guardar(descomprimir(this.banco.subarray(inicio,inicio+largo)))
  }
  guardar(datos){
    const buffer=this.ctx.createBuffer(1,datos.length,frecuencia)
    buffer.getChannelData(0).set(datos)
    return buffer
  }
  montar(){
    const {ctx}=this,t=ctx.currentTime+.05
    const ganancia=(valor,destino)=>{
      const g=ctx.createGain()
      g.gain.value=valor
      g.connect(destino)
      return g
    }
    this.salida=ganancia(0,this.output)
    this.filtro=ctx.createBiquadFilter()
    this.filtro.type='lowpass';this.filtro.frequency.value=1200;this.filtro.Q.value=.4
    this.filtro.connect(this.salida)
    // Una sola señal lleva las revoluciones a todas las ondas. Si cada una
    // tuviera la suya, el redondeo acabaría separando sus explosiones.
    this.vueltas=ctx.createConstantSource()
    this.vueltas.offset.value=ralenti
    // Corte de inyección, unas quince veces por segundo.
    this.pulso=ctx.createOscillator()
    this.pulso.type='triangle';this.pulso.frequency.value=15
    this.vaiven=ctx.createGain();this.vaiven.gain.value=0
    this.golpe=ganancia(0,this.salida.gain)
    this.pulso.connect(this.vaiven)
    this.pulso.connect(this.golpe)
    const girar=(buffer,destino)=>{
      const fuente=ctx.createBufferSource()
      fuente.buffer=buffer
      fuente.loop=true
      fuente.playbackRate.value=0
      fuente.connect(destino)
      const escala=ganancia(puntos/(120*frecuencia),fuente.playbackRate)
      this.vueltas.connect(escala)
      this.vaiven.connect(escala)
      fuente.start(t)
      this.fuentes.push(fuente)
    }
    this.fuentes=[this.vueltas,this.pulso]
    this.voces=this.ondas.map(buffer=>{
      const nivel=ganancia(0,this.filtro)
      girar(buffer,nivel)
      return nivel.gain
    })
    // El aire del escape sale a golpes, uno por explosión.
    this.aire=ganancia(0,this.filtro)
    this.golpes=ganancia(0,this.aire.gain)
    girar(this.golpeo,this.golpes)
    const aire=this.bucle('aire',this.aire)
    aire.start(t)
    this.soplo=ganancia(0,this.output)
    this.silbido=this.bucle('silbido',this.soplo)
    this.silbido.start(t)
    this.vueltas.start(t)
    this.pulso.start(t)
    this.fuentes.push(aire,this.silbido)
  }
  // Las fuentes se calculan aunque su volumen sea cero. Parado el motor un
  // rato se sueltan todas y se vuelven a montar cuando haga falta.
  desmontar(){
    for(const fuente of this.fuentes)fuente.stop()
    for(const nodo of [this.salida,this.soplo])nodo.disconnect?.()
    for(const p of this.parametros())this.sent.delete(p)
    this.salida=this.soplo=this.golpe=this.filtro=this.aire=this.golpes=this.vaiven=this.vueltas=this.pulso=this.silbido=null
    this.fuentes=this.voces=null
  }
  parametros(){
    return [this.vueltas.offset,...this.voces,this.aire.gain,this.golpes.gain,this.vaiven.gain,this.filtro.frequency,
      this.salida.gain,this.golpe.gain,this.silbido.playbackRate,this.soplo.gain]
  }
  bucle(clave,destino){
    const fuente=this.ctx.createBufferSource()
    fuente.buffer=this.buffers[clave]
    fuente.loop=true
    fuente.connect(destino)
    return fuente
  }
  sonar(clave,volumen,ritmo=1){
    const fuente=this.ctx.createBufferSource(),g=this.ctx.createGain()
    fuente.buffer=this.buffers[clave]
    fuente.playbackRate.value=ritmo
    g.gain.value=volumen
    fuente.connect(g).connect(this.output)
    fuente.start()
  }
  // Sin estado, el coche no se oye. gas y patina van de cero a uno, limite
  // marca el corte y lejos es la distancia de quien lo oye desde fuera.
  update(estado){
    // De lejos ya no se oye.
    if(estado?.lejos>alcance)estado=null
    if(estado)this.cargar()
    if(!this.listo)return
    const t=this.ctx.currentTime,dt=clamp(t-(this.antes??t),0,.1)
    this.antes=t
    const poner=(p,v,k=.045)=>programar(this.sent,p,v,t,k)
    if(!estado){
      this.turbo.presion=0
      this.turbo.armado=false
      if(!this.salida)return
      this.callado??=t
      if(t-this.callado>reposo)return this.desmontar()
      for(const p of [this.salida,this.soplo,this.golpe])poner(p.gain,0)
      return
    }
    this.callado=null
    if(!this.salida)this.montar()
    const {rev,gas,patina=0,limite=0,cambio=false,dentro=false,lejos=null}=estado
    // Entre marcha y marcha se levanta el pie. Con las ruedas patinando, no.
    const carga=lejos!=null || cambio && patina<.5?0:gas
    const rpm=regimen(lejos!=null?.126:rev)+450*limite,pesos=mezcla(rpm)
    poner(this.vueltas.offset,rpm,.03)
    pesos.forEach((k,i)=>poner(this.voces[i],k,.03))
    const soplo=pesos.reduce((a,k,i)=>a+k*soplos[regimenes[i]],0)
    poner(this.aire.gain,soplo)
    poner(this.golpes.gain,soplo*.45)
    poner(this.vaiven.gain,limite*170)
    // En retención el escape se cierra: queda el zumbido grave.
    const abierto=mix(1150+900*rev,10500,carga**.8)
    poner(this.filtro.frequency,abierto*(dentro?.34:1),.05)
    const nivel=lejos!=null?.13/(1+lejos*.35)*(1-smooth(alcance*.7,alcance,lejos)):(.12+.21*rev+carga*(.22+.3*rev))*(dentro?.88:1)
    poner(this.salida.gain,nivel)
    poner(this.golpe.gain,limite*nivel*.42)
    const escape=this.turbo.avanzar(dt,carga,rev),{presion}=this.turbo
    if(escape){
      const volumen=(cambio?.5:1)*escape*(dentro?.8:1)
      this.sonar('descarga',.2*volumen,mix(.82,1.04,escape))
      if(escape>.45)this.sonar('aleteo',.13*volumen,mix(.9,1.05,escape))
    }
    poner(this.silbido.playbackRate,mix(3300,10600,presion**.7)/piezas.silbido[2],.03)
    poner(this.soplo.gain,.034*presion*presion*(dentro?1.25:1),.03)
  }
}
