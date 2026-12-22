import { clamp } from './math.js'
import { keyPoint, keyboardLens, keys, nextNote, piano, pickKey, score, shortcuts } from './teclado.js'
import { musicButtons } from './tocar.js'

function set(el,text){
  if(el.textContent!==text)el.textContent=text
}

const describe=key=>key.label+' '+key.octave
function freePrompt(s,pad,touch){
  if(s.held.size){
    const notes=[...new Set(s.held.values())].sort((a,b)=>a-b)
    return notes.length>3?notes.length+' notas':notes.map(i=>describe(keys[i])).join(' · ')
  }
  if(pad)return '← → Nota · A Tocar'
  if(s.selecting)return describe(keys[s.cursor])+' · Espacio para tocar'
  return touch?'Pulsa o desliza sobre las teclas':'Pulsa 1 a 8 o toca las teclas'
}

export class PianoPanel{
  constructor(el,act){
    this.el=el
    musicButtons(el)
    this.title=el.querySelector('#pianoTitle')
    this.prompt=el.querySelector('#pianoPrompt')
    this.progress=el.querySelector('#pianoLine')
    this.octave=el.querySelector('[data-action=octave]')
    this.octaveName=this.octave.querySelector('b')
    this.lesson=el.querySelector('[data-action=lesson] b')
    this.pedal=el.querySelector('[data-action=pedal]')
    const area=this.area=el.querySelector('#pianoKeys')
    this.buttons=keys.map(({index,black,label,octave})=>{
      const b=document.createElement('button')
      b.dataset.key=index
      b.className=black?'sharp':'natural'
      b.setAttribute('aria-label',label+' '+octave)
      b.innerHTML='<small></small><b>'+label+'</b>'
      b.onclick=e=>{
        if(e.detail)return
        act({piano:'click',absolute:index})
        act({piano:'click'})
      }
      area.appendChild(b)
      return b
    })
    // Un dedo por voz. Al deslizar por la parte baja del teclado sólo
    // se oyen las blancas, aunque haya negras entre ellas.
    const active=this.active=new Map()
    const at=(x,y)=>{
      let i
      if(this.wide){
        const b=document.elementFromPoint(x,y)?.closest('[data-key]')
        if(area.contains(b))i=Number(b.dataset.key)
      }else i=pickKey(x,y,this.w,this.h,this.high)
      if(i!=null && !this.buttons[i].hidden)return i
    }
    const play=({pointerId:id,clientX:x,clientY:y})=>{
      // Puede haber varias notas entre dos muestras de un glissando.
      // Recorremos el segmento en pantalla para distinguir las dos filas.
      const prev=active.get(id)||{x,y}
      const dx=x-prev.x,dy=y-prev.y
      const steps=clamp(Math.ceil(Math.hypot(dx,dy)/this.step),1,64)
      let note=prev.note
      for(let j=1;j<=steps;j++){
        const i=at(prev.x+dx*j/steps,prev.y+dy*j/steps)
        if(i===note)continue
        note=i
        act({piano:'touch'+id,absolute:i})
      }
      active.set(id,{x,y,note})
    }
    area.onpointerdown=e=>{
      if(e.button!==0)return
      e.preventDefault()
      area.setPointerCapture(e.pointerId)
      play(e)
    }
    area.onpointermove=e=>{if(active.has(e.pointerId))play(e)}
    area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
      if(active.delete(e.pointerId))act({piano:'touch'+e.pointerId})
    }
  }

  layout(w,h,wide,octave){
    this.w=w
    this.h=h
    this.high=octave
    this.wide=wide
    this.el.classList.toggle('wide',wide)
    const single=wide || keyboardLens(w/h,octave).single
    const base=octave*12
    this.step=(wide?this.area.clientWidth/8:keyPoint(base,w,h,octave)[2])*.34
    for(const {index:i,black,x} of keys){
      const b=this.buttons[i],hot=shortcuts[i-base]
      b.hidden=single && !hot
      if(b.hidden)continue
      set(b.firstChild,hot||'')
      if(wide){
        const left=(.5+(x-keys[base].x)/piano.pitch)/8
        b.style.removeProperty('--key')
        b.style.left=left*100+'%'
        b.style.top=''
      }else{
        const [u,v,unit]=keyPoint(i,w,h,octave)
        b.style.left=u+'px'
        b.style.top=v+'px'
        b.style.setProperty('--key',Math.min(black?45:62,unit*(black?.532:.905))+'px')
      }
    }
  }

  update(sim,pad,touch){
    const s=sim.roomState,playing=!!(s?.piano && s.playing)
    if(this.el.hidden===playing){
      this.el.hidden=!playing
      this.active.clear()
    }
    if(!playing)return
    if(this.w!==innerWidth || this.h!==innerHeight || this.wide!==s.wide || this.high!==s.octave)
      this.layout(innerWidth,innerHeight,s.wide,s.octave)
    const mode=s.mode,follow=mode==='follow',listen=mode==='listen',done=mode==='done'
    const next=nextNote(s),key=keys[next??s.cursor]
    const note=describe(key)
    const number=(s.index+1)+'/'+score.length
    set(this.title,mode==='free'?'Piano de cola':'Brisa de levante')
    set(this.prompt,follow?'Toca '+note+' · '+number:listen?'Escucha · '+note+' · '+number:
      done?'Pieza completa · '+score.length+' notas':freePrompt(s,pad,touch))
    this.progress.hidden=!follow && !listen
    if(!this.progress.hidden)this.progress.firstChild.style.width=(s.index+(listen?1:0))*100/score.length+'%'
    this.octave.disabled=listen || follow
    set(this.octaveName,'Octava '+(s.octave+4))
    set(this.lesson,listen?'Ensayar':follow?'Tocar libre':'Escuchar')
    this.pedal.setAttribute('aria-pressed',String(s.pedal))
    this.buttons.forEach((b,i)=>{
      if(b.hidden)return
      const k=s.keys[i]
      b.classList.toggle('pressed',!!k && sim.time<k.up+.076)
      b.classList.toggle('expected',follow && i===next)
      b.classList.toggle('cursor',(pad || s.selecting) && i===s.cursor)
    })
  }
}
