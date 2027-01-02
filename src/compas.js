import { beats, sections, title, voices } from './cuarteto.js'

const set=(el,text)=>{if(el.textContent!==text)el.textContent=text}

export class BatonPanel{
  constructor(el){
    this.el=el
    const get=selector=>el.querySelector(selector)
    this.title=get('strong')
    this.detail=get('[role=status]')
    this.timeline=get('.batonLine i')
    this.tempo=get('.tempo b')
    this.part=get('.soloPart b')
    this.beat=get('[data-action=beat] b')
    this.exit=get('.leaveMusic')
    this.pulses=[...el.querySelectorAll('.beatMeter i')]
    this.slower=get('[data-action=slower]')
    this.faster=get('[data-action=faster]')
  }
  update(s,pad,touch){
    const show=!!(s?.conductor && s.playing)
    if(this.el.hidden===show)this.el.hidden=!show
    if(!show)return
    const ready=s.mode==='ready',end=s.mode==='done'
    const bar=Math.min(beats/3,1+Math.floor((s.beat+1e-8)/3))
    const part=sections[Math.floor((bar-1)/8)]
    this.exit.setAttribute('aria-label',s.listening?'Volver y levantarte':'Volver y dejar la batuta')
    set(this.title,end?'Fin del ensayo':title)
    set(this.detail,s.listening?(end?'Julián Arcas · Cuarteto de cuerda':'Ensayo · '+part+' · '+bar+' / '+beats/3):ready?'Cuarteto de cuerda · 3/4':end?
      s.hits+' de '+beats+' pulsos · Racha de '+s.longest:
      part+' · '+bar+' / '+beats/3+' · '+s.hits+' pulsos')
    this.timeline.style.transform='scaleX('+s.beat/beats+')'
    this.slower.disabled=s.bpm<=54
    this.faster.disabled=s.bpm>=144
    set(this.tempo,s.bpm+' ppm')
    set(this.part,voices[s.focus]||'Cuarteto')
    set(this.beat,ready?'Empezar':end?'Repetir':s.listening?(s.mode==='play'?'Pausar':'Continuar'):s.flash?s.hint:'Marcar pulso')
    const onTime=s.flash>0 && s.last===s.tried
    this.el.classList.toggle('accent',onTime)
    for(const [i,dot] of this.pulses.entries()){
      const progress=(s.beat+3-i)%3
      dot.classList.toggle('current',!end && progress<.5)
      dot.style.setProperty('--arc',!ready && !end && progress>2?(progress-2)*360+'deg':'0deg')
    }
    const keys=pad||!touch
    set(this.tempo.previousElementSibling,keys?'↓ Tempo ↑':'Tempo')
    set(this.part.previousElementSibling,keys?'← Escuchar →':'Escuchar')
  }
}
