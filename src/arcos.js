import { noteAt } from './cuarteto.js'

// Armónicos de cuerda frotada con resonancias de la caja. Se calcula
// una onda por altura y tamaño de caja y se reutiliza en cada entrada.
export const frequency=pitch=>440*2**((pitch-69)/12)
export function spectrum(hz,i){
  const k=[1,1.04,1.28,2.073][i]
  const harmonics=new Float32Array(33)
  const peak=(f,c,w)=>1/(1+((f-c)/w)**2)
  for(let n=1;n<harmonics.length;n++){
    const f=hz*n*k
    const body=.407+.743*peak(f,468,144)+.581*peak(f,753,116)+.87*peak(f,2454,699)
    harmonics[n]=(n%2?1:-.904)*body/(n**1.084*(1+(n*hz/5831)**2))
  }
  return harmonics
}

export class BowSound{
  constructor(ctx,output){
    this.ctx=ctx
    this.output=output
    this.waves=new Map()
    this.voices=new Map()
  }
  start(note,i){
    const c=this.ctx,t=c.currentTime,hz=frequency(note.pitch)
    const key=i*128+note.pitch
    if(!this.waves.has(key)){
      const imaginary=spectrum(hz,i)
      this.waves.set(key,c.createPeriodicWave(new Float32Array(imaginary.length),imaginary))
    }
    const tone=c.createOscillator(),vibrato=c.createOscillator()
    tone.setPeriodicWave(this.waves.get(key))
    tone.frequency.value=hz
    tone.detune.setValueAtTime(-8,t)
    tone.detune.setTargetAtTime(0,t+.017,.018)
    const extent=c.createGain()
    vibrato.frequency.value=[5.818,5.384,5.029,4.817][i]
    extent.gain.setValueAtTime(1,t)
    extent.gain.setTargetAtTime(note.length>1?12:6,t+.104,.068)
    vibrato.connect(extent).connect(tone.detune)
    const envelope=c.createGain(),level=c.createGain()
    envelope.gain.setValueAtTime(0,t)
    envelope.gain.linearRampToValueAtTime(.148*note.gain,t+(i===3?.066:.032))
    envelope.gain.setTargetAtTime(.113*note.gain,t+.079,.117)
    level.gain.value=0
    tone.connect(envelope).connect(level)
    if(c.createStereoPanner){
      const pan=c.createStereoPanner()
      pan.pan.value=[-.628,-.219,.208,.588][i]
      level.connect(pan).connect(this.output)
    }else level.connect(this.output)
    tone.start(t)
    vibrato.start(t)
    // Incluso si la pestaña queda suspendida sin otro cuadro.
    tone.stop(t+4.1)
    vibrato.stop(t+4.1)
    const voice={note,tone,vibrato,level:level.gain}
    this.voices.set(i,voice)
    return voice
  }
  release(voice){
    const t=this.ctx.currentTime
    voice.level.cancelScheduledValues(t)
    voice.level.setTargetAtTime(0,t,.029)
    voice.tone.stop(t+.161)
    voice.vibrato.stop(t+.161)
  }
  silence(){
    for(const voice of this.voices.values())this.release(voice)
    this.voices.clear()
    this.state=null
  }
  // Al reanudar, volver a empezar o cambiar de tempo basta leer el arco
  // que toca en este instante. Nunca se encolan notas de compases futuros.
  update(s){
    if(!s?.conductor || !s.playing || s.mode!=='play'){
      if(this.state)this.silence()
      return
    }
    if(this.state!==s || this.pass!==s.pass){
      this.silence()
      this.state=s
      this.pass=s.pass
    }
    for(let i=0;i<4;i++){
      const n=noteAt(s,i)
      let voice=this.voices.get(i)
      if(n!==voice?.note){
        if(voice)this.release(voice)
        voice=this.start(n,i)
      }
      const focus=s.focus===-1?1:s.focus===i?1.48:.237
      const gain=focus*(1+.433*s.accent)
      if(voice.gain!==gain){
        voice.gain=gain
        voice.level.setTargetAtTime(gain,this.ctx.currentTime,.017)
      }
    }
  }
}
