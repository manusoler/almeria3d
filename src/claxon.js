import { clamp, smooth } from './math.js'
import { claxon } from './motor-banco.js'

// Claxon de los coches. Suena mientras se mantiene pulsado: tras el ataque se
// repite un tramo de la grabación en el que las dos bocinas vuelven a
// coincidir. Al soltar se apaga como la membrana de verdad.
const minimo=.17,volumen=.32
function tocar(ctx,output,buffer,nivel,corte,pan){
  const t=ctx.currentTime
  const fuente=ctx.createBufferSource(),filtro=ctx.createBiquadFilter(),salida=ctx.createGain()
  const estereo=pan==null?null:ctx.createStereoPanner?.()
  fuente.buffer=buffer
  fuente.loop=true
  ;[fuente.loopStart,fuente.loopEnd]=claxon
  filtro.type='lowpass';filtro.frequency.value=corte;filtro.Q.value=.3
  salida.gain.value=nivel
  fuente.connect(filtro).connect(salida)
  if(estereo){estereo.pan.value=pan;salida.connect(estereo).connect(output)}
  else salida.connect(output)
  fuente.start(t)
  return {fuente,filtro,salida,estereo,desde:t}
}
function apagar(ctx,{fuente,salida},antes=0){
  const t=Math.max(ctx.currentTime,antes)
  salida.gain.setTargetAtTime(0,t,.021)
  fuente.stop(t+.3)
}
export class Claxon{
  constructor(ctx,output){
    this.ctx=ctx
    this.output=output
  }
  pulsar(buffer){
    if(!buffer)return false
    this.toque||=tocar(this.ctx,this.output,buffer,volumen*(this.dentro?.8:1),this.dentro?2600:12000)
    return true
  }
  // Un toque muy corto también tiene que oírse entero.
  update(pulsado,dentro=false){
    this.dentro=dentro
    if(this.toque && !pulsado)this.soltar(this.toque.desde+minimo)
  }
  soltar(antes=0){
    if(!this.toque)return
    apagar(this.ctx,this.toque,antes)
    this.toque=null
  }
}

// Cómo llega el claxon de otro coche. Con la distancia pierde fuerza y
// brillo, y dentro del coche lo amortiguan los cristales.
export function oirClaxon(sim,a){
  const dx=a.x-sim.player.x,dz=a.z-sim.player.z,d=Math.hypot(dx,dz)
  const dentro=sim.drive && sim.view===2,{yaw}=sim.camera||sim.player
  const lado=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(3,d)*(sim.lookBack?-1:1)
  return {
    nivel:.26*(1-smooth(35,60,d))/(1+(d/14)**2)*(dentro?.6:1),
    corte:(dentro?2400:12000)/(1+d/25),
    pan:.75*clamp(lado,-1,1)
  }
}
// Los claxones del tráfico. El final queda programado al empezar, para que
// ninguno se quede sonando si la circulación se detiene.
export class ClaxonesTrafico{
  constructor(ctx,output){
    this.ctx=ctx
    this.output=output
    this.voces=new Map()
  }
  update(pitidos,buffer,sim){
    for(const [p,voz] of this.voces)if(!pitidos.includes(p)){
      if(voz.toque && this.ctx.currentTime<voz.fin)apagar(this.ctx,voz.toque)
      this.voces.delete(p)
    }
    if(!buffer)return
    const t=this.ctx.currentTime
    for(const p of pitidos){
      const {nivel,corte,pan}=oirClaxon(sim,p.a),voz=this.voces.get(p)
      if(!voz){
        const toque=tocar(this.ctx,this.output,buffer,nivel,corte,pan),fin=t+Math.max(minimo,p.queda)
        apagar(this.ctx,toque,fin)
        this.voces.set(p,{toque,fin})
      }else if(voz.toque && t<voz.fin-.1){
        voz.toque.filtro.frequency.setTargetAtTime(corte,t,.05)
        voz.toque.estereo?.pan.setTargetAtTime(pan,t,.05)
      }
    }
  }
  // Quien ya sonaba no vuelve a empezar al salir de la pausa.
  soltar(){
    for(const voz of this.voces.values()){
      if(voz.toque && this.ctx.currentTime<voz.fin)apagar(this.ctx,voz.toque)
      voz.toque=null
    }
  }
}
