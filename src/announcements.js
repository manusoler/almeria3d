import { clips } from './voice-bank.js'
import { nextTurn } from './network.js'

// One small file, separate MP3s. Only decode the words in the current
// message. A whole-city decoded buffer would use >70 MB on mobile.
async function bank(){
  const url=globalThis.ALMERIA_FILES?.avisos || 'assets/avisos.bin'
  const response=await fetch(url)
  if(!response.ok)throw Error('Avisos sin conexión')
  return response.arrayBuffer()
}

export function stopClip(stop){
  // The number alone is ambiguous on imported or interurban services.
  const key=String(stop?.ref)
  return stop && clips[key]?.[2]===stop.name?key:null
}

export function turnClip(route,speed){
  const turn=nextTurn(route)
  if(!turn || turn.distance>Math.min(83,Math.max(14,Math.abs(speed)*4.7+6)))return null
  const key=turn.exit?(turn.exit<=8?'exit'+turn.exit:'roundabout'):
    Math.abs(turn.angle)>2.47?'reverse':turn.angle>0?'right':'left'
  return {key,turn:route.turns.find(t=>t.at-route.progress>.7)}
}

export class Announcements {
  constructor(settings={}){
    this.busVoice=settings.busVoice!==false
    this.gpsVoice=settings.gpsVoice!==false
    this.buffers=new Map()
  }
  async clip(ctx,key){
    const [start,size]=clips[key]
    this.file??=bank()
    const bytes=await this.file
    if(!this.buffers.has(key)){
      if(this.buffers.size>=12)this.buffers.delete(this.buffers.keys().next().value)
      this.buffers.set(key,ctx.decodeAudioData(bytes.slice(start,start+size)))
    }
    return this.buffers.get(key)
  }
  stop(interrupt=false){
    if(!this.speech)return
    if(interrupt)this.last=null
    for(const n of this.speech.nodes)n.stop()
    this.speech=null
  }
  async say(sound,bus,keys){
    if(this.failed)return
    this.stop()
    const ctx=sound.ctx,message=this.speech={bus,nodes:[]}
    try{
      const data=await Promise.all(keys.map(k=>this.clip(ctx,k)))
      if(this.speech!==message)return
      const speaker=ctx.createBiquadFilter(),gain=ctx.createGain()
      speaker.type='highpass';speaker.frequency.value=bus?225:112
      const filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=bus?4490:6900
      gain.gain.value=bus?.96:.81
      speaker.connect(filter).connect(gain).connect(sound.master)
      let t=ctx.currentTime+(bus?.125:.049)
      for(const buffer of data){
        const source=ctx.createBufferSource()
        source.buffer=buffer
        source.connect(speaker);source.start(t)
        t+=buffer.duration+.035
        message.nodes.push(source)
      }
      message.nodes.at(-1).onended=()=>{
        if(this.speech===message)this.speech=null
        gain.disconnect()
      }
    }catch{
      // Navigation, text displays and motor sounds remain available on
      // platforms without an MP3 decoder or an imported pack without audio.
      this.stop()
      this.failed=true
    }
  }
  update(sound,sim){
    const p=sim.passenger,c=sim.car
    const driver=sim.drive && c.bus && c.work
    const bus=p?.bus?p:driver
    const dialog=sim.neighbours?.message
    const voice=dialog?.who.entry.voice
    const active=bus?this.busVoice:this.gpsVoice && !p && !sim.room && !sim.ride && (sim.drive || sim.bike || sim.scooter)
    const source=voice?dialog:active && (bus || sim.bike || sim.scooter || c)
    if(source!==this.source){
      this.stop()
      this.source=source
      this.last=null
    }
    if(!source || this.failed)return
    if(voice){
      // Cada saludo tiene su propio inicio, también al pulsar B. No
      // reproducir a destiempo si se acaba de activar el sonido.
      if(!this.last && sim.time-dialog.start<.52){
        this.last=voice
        this.say(sound,false,[voice])
      }
      return
    }
    if(bus){
      const stop=p?p.next:driver.path?.departure.next
      if(!stop){
        if(!p && !driver.exchange && this.last!=='end'){
          this.last='end'
          this.say(sound,true,['end'])
        }
        return
      }
      if(p?p.wait||p.vehicle.speed<.43:driver.opened||driver.waiting||driver.exchange||c.speed<.43)return
      if(this.last===stop)return
      this.last=stop
      const key=stopClip(stop)
      if(key)this.say(sound,true,['next',key])
    }else{
      const move=turnClip(sim.route,sim.player.speed)
      if(!move || move.turn===this.last || this.speech?.arrival)return
      this.last=move.turn
      this.say(sound,false,[move.key])
    }
  }
  arrive(sound){
    if(!this.source || !this.gpsVoice || this.source.who || this.source.bus || this.source.kind==='bus')return
    this.say(sound,false,['arrive'])
    if(this.speech)this.speech.arrival=true
  }
}
