import { tuningHz } from './cuerdas.js'
import { random } from './math.js'

// Síntesis de Karplus y Strong. La media del lazo retrasa media muestra.
// Interpolar la parte fraccionaria del periodo mantiene afinados los trastes.
export function pluckSamples(samples,rate,note){
  const hz=tuningHz(note),period=rate/hz-.5
  const n=Math.floor(period),part=period-n,loss=Math.exp(-1.645/hz)
  const noise=random(761+note),pick=.212+noise()*.044
  const wave=new Float32Array(n+2)
  let sum=0
  for(let i=0;i<wave.length;i++){
    const t=i/wave.length
    wave[i]=Math.min(t/pick,(1-t)/(1-pick))+.092*(noise()-.5)
    sum+=wave[i]
  }
  for(let i=0;i<wave.length;i++)wave[i]-=sum/wave.length
  let prev=wave[0],dc=0,body=0
  // El ataque inicial es más brillante. El cuerpo mantiene una cola suave.
  const fadeIn=rate*.0034,fadeOut=rate*.121
  for(let i=0,j=0;i<samples.length;i++){
    const a=wave[(j+2)%wave.length],b=wave[(j+1)%wave.length]
    const tap=a+(b-a)*part
    const y=wave[j]=loss*(tap+prev)*.5
    dc+=(y-dc)*.003
    body+=(y-dc-body)*.24
    samples[i]=(body+.826*(y-dc-body))*Math.min(1,i/fadeIn,(samples.length-i-1)/fadeOut)
    prev=tap
    if(++j===wave.length)j=0
  }
}

// Las cuerdas resuenan juntas. Pulsar dos veces la misma corta la primera
// vibración sin producir un chasquido ni acumular voces durante un rasgueo.
export class GuitarSound{
  constructor(ctx,output){
    this.ctx=ctx
    this.output=output
    this.samples=new Map()
    this.voices=[]
  }
  stop(string,time=this.ctx.currentTime){
    const voice=this.voices[string]
    if(!voice)return
    voice.gain.setTargetAtTime(0,time,.005)
    voice.node.stop(time+.034)
    this.voices[string]=null
  }
  silence(){
    for(let i=0;i<6;i++)this.stop(i)
  }
  play({note,string,delay,level}){
    const {ctx}=this
    if(!delay || this.beat==null)this.beat=ctx.currentTime+.008
    const time=this.beat+delay
    this.stop(string)
    if(!this.samples.has(note)){
      const rate=24000,buffer=ctx.createBuffer(1,rate*3,rate)
      pluckSamples(buffer.getChannelData(0),rate,note)
      this.samples.set(note,buffer)
    }
    const node=ctx.createBufferSource(),output=ctx.createGain()
    node.buffer=this.samples.get(note)
    output.gain.value=.406*level
    node.connect(output).connect(this.output)
    this.voices[string]={node,gain:output.gain}
    node.onended=()=>{
      if(this.voices[string]?.node===node)this.voices[string]=null
      node.disconnect()
      output.disconnect()
    }
    node.start(time)
  }
}
