import { feetFor, nextRow, rows, targetRow } from './rayuela.js'

export function hopCue(s){
  const n=rows[targetRow(s)][0]
  if(s.phase==='finished'){
    const faults=s.faults===0?'Sin fallos':s.faults===1?'Un fallo':s.faults+' fallos'
    return [s.record?'¡Nueva marca!':'¡Tres rondas completas!',s.points+' de 750 puntos · '+faults,'Otra partida']
  }
  if(s.phase==='aim')return ['Piedra al '+n,'Lanza con la marca en el centro.','Lanzar']
  if(s.phase==='throw')return ['Piedra al '+n,'Salta hasta el 10 sin pisar el '+n+'.','Lanzando…']
  if(s.phase==='collect' || s.phase==='reach')return ['Recoge la piedra','Antes de saltar, agáchate junto al '+n+'.','Recoger']
  const next=nextRow(s),pair=feetFor(next)===2
  const label=next===0?'Línea de salida':(pair?'Casillas ':'Casilla ')+rows[next].join(' y ')
  const retry=s.miss && s.phase==='ready'
  const cue=retry?(pair?'Repite con los dos pies':'Repite con un pie'):label
  const hint=retry?'Sigue en la misma casilla. Inténtalo otra vez.':
    s.row===0?'Lanzamiento +'+s.bonus+' · Empieza a la pata coja.':
    !next?'Vuelve con los dos pies.':
    Math.abs(next-s.row)===2?'Salta por encima del '+n+'.':
    s.returning?'Vuelta · Regresa a la salida.':next===8?'Salta y gira para volver.':'Ida · Avanza hasta el 10.'
  return [cue,hint,'Un pie']
}

export class HopPanel {
  constructor(el){
    this.el=el
    for(const k of ['Round','Points','Best','Cue','Hint','Gauge','Action'])this[k]=el.querySelector('#hop'+k)
    this.one=el.querySelector('[data-action=jump]')
    this.two=el.querySelector('[data-action=scooter]')
  }
  update(s){
    if(this.el.hidden===!!s)this.el.hidden=!s
    if(!s)return
    const aiming=s.phase==='aim',busy=['throw','hop','reach'].includes(s.phase)
    if(aiming)this.Gauge.firstElementChild.style.left=(50+48*s.aim).toFixed(2)+'%'
    // No repetir cada fotograma el anuncio del lector de pantalla.
    const key=[s.phase,s.row,s.round,s.miss,s.points,s.best].join('-')
    if(key===this.last)return
    this.last=key
    const [cue,hint,action]=hopCue(s)
    this.Round.textContent='Ronda '+(s.round+1)+' de 3'
    this.Points.textContent=s.points+' pt'
    this.Best.textContent=s.best?'Récord '+s.best:'Meta 750'
    this.Cue.textContent=cue
    this.Hint.textContent=hint
    this.Action.textContent=action
    this.Gauge.hidden=!aiming
    this.two.hidden=!(s.phase==='ready'||s.phase==='hop')
    this.one.disabled=this.two.disabled=busy
    this.el.classList.toggle('miss',s.miss && !busy)
    this.el.classList.toggle('finished',s.phase==='finished')
  }
}
