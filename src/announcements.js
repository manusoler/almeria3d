import { clips } from './voice-bank.js'
import { nextTurn } from './network.js'

// One small file, separate MP3s. Only decode the words in the current
// message. A whole-city decoded buffer would use >70 MB on mobile.
// Con servidor se pide sólo el tramo de cada aviso. Si no admite tramos,
// o en el juego en un único archivo, se guarda el banco completo.
class Offline extends Error {}
const place=()=>globalThis.ALMERIA_FILES?.avisos || 'assets/avisos.bin'
async function bank(range){
  let response
  try{response=await fetch(place(),range?{headers:{Range:range}}:{})}
  catch(cause){throw new Offline('Avisos sin conexión',{cause})}
  if(!response.ok)throw new Offline('Avisos sin conexión')
  try{return {part:response.status===206,bytes:await response.arrayBuffer()}}
  catch(cause){throw new Offline('Aviso cortado',{cause})}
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
    if(!this.buffers.has(key)){
      if(this.buffers.size>=12)this.buffers.delete(this.buffers.keys().next().value)
      const audio=this.bytes(key).then(bytes=>ctx.decodeAudioData(bytes))
      this.buffers.set(key,audio)
      audio.catch(()=>{if(this.buffers.get(key)===audio)this.buffers.delete(key)})
    }
    return this.buffers.get(key)
  }
  async bytes(key){
    const [start,size]=clips[key]
    if(!this.file && !/^(data|blob|file):/.test(new URL(place(),globalThis.location?.href||'http://localhost/').protocol)){
      const {part,bytes}=await bank('bytes='+start+'-'+(start+size-1))
      if(part && bytes.byteLength===size)return bytes
      if(!part)this.file??=Promise.resolve(bytes)
    }
    if(!this.file){
      const file=this.file=bank().then(({bytes})=>bytes)
      file.catch(()=>{if(this.file===file)this.file=null})
    }
    return (await this.file).slice(start,start+size)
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
    }catch(error){
      // Navigation, text displays and motor sounds remain available on
      // platforms without an MP3 decoder or an imported pack without audio.
      if(this.speech===message)this.stop()
      // Sin red se vuelve a intentar con el siguiente aviso.
      if(!(error instanceof Offline))this.failed=true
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
