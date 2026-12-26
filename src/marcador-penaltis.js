import { attempts, finalMessage, resultNames } from './penaltis.js'
import { aimAtScreen, penaltyTarget } from './camara-penaltis.js'

export function shotCue(s,pad,touch){
  if(s.phase==='finished')
    return [finalMessage(s),s.points+' de '+attempts+' · Mejor marca '+s.best,'Revancha']
  if(s.phase==='result'){
    const next=s.round===attempts-1?'Ver resultado':'Siguiente'
    const hint=s.result==='goal'?(s.wood?'¡Rebote y dentro!':s.saved?'¡Se le escapó!':'Un gol más en el marcador.'):
      s.result==='save'?'Fíjate en qué pie apoya el portero.':
      s.result==='short'?'Mantén el botón hasta llegar a la franja verde.':
      s.power>.825?'Prueba con menos fuerza.':'Prueba un poco más al centro.'
    return [resultNames[s.result],hint,next]
  }
  if(s.phase!=='aim')return [s.phase==='run'?'Toma carrera…':'¡Va el balón!',s.wood?resultNames[s.wood]:s.saved?'¡La toca el portero!':'','Chutar']
  const aim=pad?'Apunta con la palanca':touch?'Toca la portería':'Apunta con las flechas'
  const hold=pad?'A':touch?'Chutar':'Espacio'
  const title='Tiro '+(s.round+1)+' de '+attempts+' · '+(s.round?'Vigila al portero':'A puerta vacía')
  if(!s.held)return [title,aim+'. Mantén '+hold+' y suelta en verde.','Chutar']
  if(s.power>.825)return [title,'Con mucha fuerza el balón sube más.','¡Suelta!']
  if(s.power>=.413)return [title,'¡Ahora! Suelta para chutar.','¡Suelta!']
  return [title,'Mantén pulsado hasta la franja verde.','Cargando']
}

export class PenaltyPanel {
  constructor(el,act){
    this.el=el
    for(const id of ['Goals','Attempts','Best','Aim','Target','Gauge','Cue','Hint','Kick','Action','Photo'])
      this[id]=el.querySelector('#penalty'+id)
    const {Aim,Kick}=this
    for(let i=0;i<attempts;i++)this.Attempts.append(document.createElement('i'))
    // Apuntar y cargar con dedos distintos. Cada captura dura hasta
    // que se levanta ese dedo, también fuera de la zona de inicio.
    const aim=e=>{
      if(this.pointer===e.pointerId)aimAtScreen(this.game,innerWidth/innerHeight,innerHeight,
        e.clientX/innerWidth,e.clientY/innerHeight)
    }
    Aim.onpointerdown=e=>{
      if(this.pointer!=null || e.button!==0)return
      this.pointer=e.pointerId
      Aim.setPointerCapture(e.pointerId)
      aim(e)
    }
    Aim.onpointermove=aim
    Aim.onlostpointercapture=Aim.onpointercancel=Aim.onpointerup=e=>{
      if(this.pointer===e.pointerId)this.pointer=null
    }
    Kick.onpointerdown=e=>{
      if(this.kicker!=null || e.button!==0 || Kick.disabled)return
      e.preventDefault()
      this.kicker=e.pointerId
      Kick.setPointerCapture(e.pointerId)
      act({penalty:'touch',pressed:true})
    }
    Kick.onlostpointercapture=Kick.onpointercancel=Kick.onpointerup=e=>{
      if(this.kicker!==e.pointerId)return
      this.kicker=null
      act({penalty:'touch',pressed:false,cancel:e.type!=='pointerup'})
    }
    Kick.onclick=e=>{
      // Activación sin puntero, por ejemplo con un lector de pantalla.
      if(!e.detail)act({penalty:'click',pressed:this.game?.held!=='click'})
    }
  }
  photoResult(blob){
    this.Hint.textContent=blob?'Foto guardada':'No se pudo guardar la foto'
  }
  update(s,pad,touch){
    if(this.game!==s){
      this.game=s
      this.last=null
      this.pointer=this.kicker=null
    }
    if(this.el.hidden===!!s)this.el.hidden=!s
    if(!s)return
    const aim=s.phase==='aim',done=s.phase==='finished',result=s.phase==='result'
    const ready=result && s.age>.409
    if(aim){
      const [x,y]=penaltyTarget(s,innerWidth/innerHeight,innerHeight)
      this.Target.style.left=(x*100).toFixed(3)+'%'
      this.Target.style.top=(y*100).toFixed(3)+'%'
      const power=Math.round(s.power*100)
      this.Gauge.firstElementChild.style.left=power+'%'
      this.Gauge.setAttribute('aria-valuenow',power)
    }
    const charge=!s.held?'':s.power>.825?'high':s.power>=.413?'good':'low'
    const key=[s.phase,s.round,s.best,s.record,s.result,s.wood,s.saved,ready,charge,pad,touch].join('/')
    if(key===this.last)return
    this.last=key
    this.el.dataset.charge=charge
    this.el.classList.toggle('finished',done)
    this.el.classList.toggle('celebrate',result && s.result==='goal' || done && s.record)
    this.Goals.textContent=s.points+' / '+attempts
    this.Best.textContent='Marca '+s.best
    this.Attempts.setAttribute('aria-label',s.results.map(r=>resultNames[r]).join(' ')||'Sin lanzar')
    for(const [i,cell] of [...this.Attempts.children].entries()){
      const status=s.results[i]
      cell.className=status?status==='goal'?'scored':'missed':s.round===i?'current':''
      cell.textContent=status?status==='goal'?'✓':'×':''
    }
    const [cue,hint,action]=shotCue(s,pad,touch)
    this.Cue.textContent=cue
    this.Hint.textContent=hint
    this.Action.textContent=action
    this.Aim.hidden=this.Gauge.hidden=!aim
    this.Photo.hidden=!done
    this.Kick.disabled=!aim && !ready && !done
  }
}
