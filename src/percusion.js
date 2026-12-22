import { barAt } from './baquetas.js'
import { colors, phrase, solfa } from './eco.js'
import { clamp } from './math.js'
import { musicButtons, playSurface } from './tocar.js'

const label=i=>i===7?'Do agudo':solfa[i]
function showNote(el,i){
  el.style.setProperty('--tone','#'+colors[i].toString(16).padStart(6,'0'))
  el.innerHTML='<small>'+(i+1)+'</small><b>'+solfa[i]+'</b>'
  el.setAttribute('aria-label',(i+1)+' · '+label(i))
}

export class PercussionPanel{
  constructor(el,act){
    this.el=el
    musicButtons(el)
    this.title=el.querySelector('#birdName')
    this.prompt=el.querySelector('#echoPrompt')
    this.score=el.querySelector('#melody')
    this.echo=el.querySelector('[data-action=echo] b')
    this.free=el.querySelector('[data-action=freePlay]')
    this.walk=el.querySelector('[data-action=birdWalk]')
    const row=el.querySelector('#notes'),area=this.area=el.querySelector('#strikeArea')
    const pick=i=>act('bar'+(i+1))
    this.buttons=solfa.map((_,i)=>{
      const b=document.createElement('button')
      showNote(b,i)
      b.onclick=e=>{if(!e.detail)pick(i)}
      row.appendChild(b)
      return b
    })
    const gestures=this.gestures=new Map()
    playSurface(row,gestures,e=>{
      const {left,width}=row.getBoundingClientRect()
      return clamp(Math.floor(8*(e.clientX-left)/width),0,7)
    },pick)
    playSurface(area,gestures,e=>{
      const {left,top,width,height}=area.getBoundingClientRect()
      return barAt(e.clientX-left,e.clientY-top,width,height)
    },pick)
  }
  update(sim){
    const s=sim.music
    if(this.el.hidden===!!s){
      this.el.hidden=!s
      if(!s)this.gestures.clear()
    }
    if(!s)return
    if(this.area.hidden===s.close)this.area.hidden=!s.close
    const {mode,round,count,miss}=s
    const [bird,notes]=phrase(s)
    const active=mode==='listen'||mode==='answer'||mode==='won'
    const status=[s.tone,mode,round,count,miss].join('/')
    if(this.status!==status){
      this.status=status
      const target=s.tone==='metal'?'xilófono':'metalófono'
      this.walk.hidden=!sim.city.birdWalk?.points
      this.walk.querySelector('b').textContent='Al '+target
      this.walk.title='Ir a pie al '+target+' con el GPS (G)'
      this.title.textContent=active?bird+' · '+(round+1)+'/3':sim.walker.bench.seat.bars.name
      this.prompt.textContent={
        free:'Toca una nota o prueba el eco',listen:'Escucha',won:'¡Muy bien!',
        answer:miss?'Prueba con '+label(notes[count]):'Tu turno',
        finale:'Los tres cantos juntos',done:'¡Has completado los tres ecos!'
      }[mode]
      this.free.hidden=mode==='free'
      this.echo.textContent=mode==='free'?'Jugar al eco':active?'Repetir':'Otro eco'
      this.score.replaceChildren()
      if(active)for(const [i,key] of notes.entries()){
        const note=document.createElement('span')
        showNote(note,key)
        note.classList.toggle('heard',i<count)
        note.classList.toggle('next',mode==='answer' && i===count)
        this.score.appendChild(note)
      }
    }
    for(const [i,button] of this.buttons.entries()){
      button.classList.toggle('struck',s.time-s.struck[i]<.218)
      button.classList.toggle('cursor',i===s.cursor)
      button.classList.toggle('selected',s.select && i===s.cursor)
      button.classList.toggle('goal',mode==='answer' && notes[count]===i)
    }
  }
}
