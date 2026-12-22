import { cue } from './circuito-canino.js'
import { trialTime } from './cronometro.js'

const commands={
  left:['service','A / ←','←','Izquierda'],
  right:['assist','D / →','→','Derecha'],
  jump:['jump','Espacio','B','Saltar']
}

function instruction(race,hint,pad,touch){
  if(race.finish)return ['reset',(pad?'X · ':touch?'':'R · ')+'Repetir']
  if(hint?.prompt){
    const [action,key,button,verb]=commands[hint.mark.command]
    return [action,(pad?button+' · ':touch?'':key+' · ')+verb]
  }
  if(!race.started || !race.speed)return ['',pad?'Palanca ↑ · LB para correr':
    touch?'Palanca ↑ · A fondo para correr':'W para avanzar · Mayús para correr']
  if(race.ready)return ['',hint.mark.command==='jump'?'¡Salta!':'¡Vamos!']
  return ['','']
}

// El texto de la orden solo cambia al llegar al obstáculo. El cronómetro
// queda fuera de la zona de avisos de los lectores de pantalla.
export class DogPanel {
  constructor(el){
    this.el=el
    this.time=el.querySelector('#dogTime')
    this.marks=el.querySelector('#dogMarks')
    this.next=el.querySelector('#dogNext')
    this.best=el.querySelector('#dogBest')
    this.prompt=el.querySelector('#dogCue')
    this.walk=el.querySelector('[data-action=parkWalk]')
  }
  update(race,pad,touch){
    if(this.el.hidden===!!race){
      this.el.hidden=!race
      document.body.classList.toggle('canine',!!race)
    }
    if(!race)return
    const {course,index,best,finish,record}=race
    const hint=cue(race)
    if(this.course!==course){
      this.course=course
      this.el.querySelector('#dogName').textContent=course.dog+' · '+course.name
      this.marks.replaceChildren(...course.marks.map(()=>document.createElement('i')))
      this.walk.hidden=!course.walk
      this.walk.querySelector('b').textContent=course.long?'Al lago':'Al cine'
      this.walk.title='Ir a pie al '+(course.long?'lago del Andarax':'cine del Parque de las Familias')+' con el GPS (G)'
      this.index=null
    }
    const now=trialTime(race.time)
    if(this.time.textContent!==now)this.time.textContent=now
    if(this.index!==index || this.finish!==finish || this.lastBest!==best){
      this.index=index
      this.finish=finish
      this.lastBest=best
      this.el.classList.toggle('finished',finish)
      this.next.textContent=finish?(record?'¡Mejor marca!':'¡Meta!'):
        hint?hint.mark.name+' · '+(index+1)+'/'+course.marks.length:'Hasta la meta'
      const stops=race.stops===0?'Sin paradas':race.stops===1?'1 parada':race.stops+' paradas'
      this.best.textContent=finish && record?stops:best?'Mejor '+trialTime(best):Math.round(course.total)+' m'
      for(const [i,tick] of [...this.marks.children].entries()){
        tick.classList.toggle('done',i<index)
        tick.classList.toggle('next',i===index)
      }
    }
    const [action,label]=instruction(race,hint,pad,touch)
    if(this.prompt.textContent!==label){
      this.prompt.textContent=label
      this.prompt.disabled=!action
      this.prompt.dataset.action=action
      this.prompt.hidden=!label
    }
  }
}
