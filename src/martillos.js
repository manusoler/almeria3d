import { tuningHz } from './cuerdas.js'
import { random, TAU } from './math.js'

// El martillo excita varias cuerdas casi al unísono. Las frecuencias
// altas se separan de los múltiplos enteros y se extinguen antes. La
// recurrencia evita calcular un seno por muestra y por parcial.
export function pianoSamples(samples,rate,note){
  samples.fill(0)
  const hz=tuningHz(note),stiffness=.00019*hz/440
  const rng=random(3819+note)
  const add=(freq,gain,decay)=>{
    if(freq>=rate*.46)return
    const a=TAU*freq/rate,b=Math.exp(-decay/rate)
    const p=2*Math.cos(a)*b,q=b*b
    let x=0,y=-Math.sin(a)*gain
    const n=Math.min(samples.length,Math.ceil(rate*9/decay))
    for(let i=0;i<n;i++){
      const v=x*p-y*q
      y=x
      x=v
      samples[i]+=x
    }
  }
  const weights=[.308,.159,.119,.043,.037,.014,.009,.017,.024,.013,.008,.004]
  const loss=.569+hz*.000742
  for(let k=1;k<=weights.length;k++){
    const pitch=k*hz*Math.sqrt((1+stiffness*k*k)/(1+stiffness))
    const fall=loss+.217*(k-1)**1.39
    add(pitch,weights[k-1],fall)
    if(k<=4){
      add(pitch*.99887,weights[k-1]*.288,fall*1.12)
      add(pitch*1.00164,weights[k-1]*.226,fall*1.73)
    }
  }
  const tap=rate*.029
  let hammer=0
  for(let i=0;i<samples.length;i++){
    if(i<tap){
      hammer+=.31*(rng()-.5-hammer)
      samples[i]+=hammer*.233*(1-i/tap)**2
    }
    const a=Math.min(1,i/(rate*.0037),(samples.length-1-i)/(rate*.14))
    samples[i]*=a
  }
}

// Una voz por nota. Al levantar el pedal, las teclas que todavía se
// mantienen pulsadas siguen sonando. La pausa apaga también las colas.
export class PianoSound{
  constructor(ctx,output){
    this.ctx=ctx
    this.output=output
    this.samples=new Map()
    this.voices=new Map()
    this.pedal=false
  }
  stop(note,quick=false){
    const voice=this.voices.get(note)
    if(!voice)return
    const t=quick?this.ctx.currentTime:Math.max(this.ctx.currentTime,voice.start+.088)
    voice.gain.setTargetAtTime(0,t,quick?.008:.053)
    voice.node.stop(t+(quick?.056:.287))
    this.voices.delete(note)
  }
  play({note,level,pedal}){
    const {ctx}=this
    this.stop(note,true)
    this.pedal=pedal
    if(!this.samples.has(note)){
      const rate=24000,buffer=ctx.createBuffer(1,rate*4.5,rate)
      pianoSamples(buffer.getChannelData(0),rate,note)
      this.samples.set(note,buffer)
    }
    const node=ctx.createBufferSource(),gain=ctx.createGain()
    node.buffer=this.samples.get(note)
    gain.gain.value=.496*level
    node.connect(gain).connect(this.output)
    const start=ctx.currentTime
    this.voices.set(note,{node,gain:gain.gain,start,held:true})
    node.onended=()=>{
      if(this.voices.get(note)?.node===node)this.voices.delete(note)
      node.disconnect()
      gain.disconnect()
    }
    node.start(start)
  }
  release(note){
    const voice=this.voices.get(note)
    if(!voice)return
    voice.held=false
    if(!this.pedal)this.stop(note)
  }
  sustain(on){
    this.pedal=on
    if(!on)for(const [note,voice] of this.voices)if(!voice.held)this.stop(note)
  }
  silence(){
    for(const note of this.voices.keys())this.stop(note,true)
    this.pedal=false
  }
}
