import { chords, instrument, musicDistance, musicFov } from './cuerdas.js'
import { bridge, nut, stringX, stringsZ } from './guitarra.js'
import { clamp } from './math.js'

// Proyección de la cuerda en el plano frontal. La separación se reduce
// hacia la cejuela y cambia con la orientación de la pantalla.
export function pickString(x,y,w,h){
  const scale=2*(musicDistance(w/h)-stringsZ)*Math.tan(musicFov/2)/h
  const at=clamp(instrument.x-(x-w/2)*scale,bridge,nut)
  const space=stringX(0,at)-stringX(1,at)
  return clamp(Math.floor(3+(y-h/2)*scale/space),0,5)
}

// El barrido puede saltar sobre varias notas entre dos eventos. Cada
// dedo lleva su propio registro y toca las que atraviesa en orden.
export function playSurface(surface,gestures,position,pick){
  surface.onpointerdown=e=>{
    if(e.button!==0)return
    const i=position(e)
    if(i==null)return
    e.preventDefault()
    surface.setPointerCapture(e.pointerId)
    gestures.set(e.pointerId,i)
    pick(i)
  }
  surface.onpointermove=e=>{
    const from=gestures.get(e.pointerId)
    if(from==null)return
    const i=position(e)
    if(i==null || i===from)return
    for(let step=1;step<=Math.abs(i-from);step++)pick(from+step*Math.sign(i-from))
    gestures.set(e.pointerId,i)
  }
  surface.onlostpointercapture=e=>gestures.delete(e.pointerId)
}

// Tras un barrido rápido algunos navegadores descartan el siguiente
// clic sintético. Se confirma al soltar dentro del mismo botón.
export function musicButtons(el){
  el.dataset.touch='own'
  el.addEventListener('touchend',e=>{
    const button=e.target.closest('button[data-action]')
    if(!button || !e.cancelable)return
    e.preventDefault()
    const {clientX,clientY}=e.changedTouches[0]
    if(button.contains(document.elementFromPoint(clientX,clientY)))button.click()
  },{passive:false})
}

export class GuitarPanel{
  constructor(el,act){
    this.el=el
    musicButtons(el)
    this.title=el.querySelector('#chordName')
    const keys=el.querySelector('#strings'),area=el.querySelector('#pluckArea')
    const pick=i=>act('string'+(6-i))
    this.buttons=Array.from({length:6},(_,i)=>{
      const b=document.createElement('button')
      b.innerHTML='<small>'+(6-i)+'</small><b></b>'
      b.onclick=e=>{if(!e.detail)pick(i)}
      keys.appendChild(b)
      return b
    })
    const gestures=this.gestures=new Map()
    for(const surface of [keys,area]){
      const position=e=>{
        const {left,top,width,height}=(surface===keys?keys:el).getBoundingClientRect()
        if(surface===keys)return clamp(Math.floor(6*(e.clientX-left)/width),0,5)
        return pickString(e.clientX-left,e.clientY-top,width,height)
      }
      playSurface(surface,gestures,position,pick)
    }
  }
  update(sim){
    const s=sim.roomState,playing=!!s?.playing && !s.piano && !s.conductor
    if(this.el.hidden===playing){
      this.el.hidden=!playing
      if(!playing)this.gestures.clear()
    }
    if(!playing)return
    const chord=chords[s.chord]
    if(this.chord!==chord){
      this.chord=chord
      this.title.textContent=chord.name
      this.title.setAttribute('aria-label',chord.name+' · Apagar las cuerdas')
      this.buttons.forEach((b,i)=>{
        b.lastChild.textContent=chord.labels[i]
        b.setAttribute('aria-label','Cuerda '+(6-i)+' · '+(chord.notes[i]==null?'Apagada':chord.labels[i]))
        b.setAttribute('aria-disabled',String(chord.notes[i]==null))
      })
    }
    this.buttons.forEach((b,i)=>{
      const age=sim.time-s.struck[i]
      b.classList.toggle('plucked',age>=0 && age<.281)
      b.classList.toggle('cursor',i===s.cursor)
    })
  }
}
