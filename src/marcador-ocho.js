import { lapLength, ramps, skateLine } from './pista-ocho.js'

function set(el,value){
  if(el.textContent!==value)el.textContent=value
}

// Dar margen para reaccionar antes de la cresta. Un punto blanco sigue
// a la tabla y los cuatro puntos grandes se iluminan al aterrizar.
export function skateCue(s){
  if(s.air)return s.air.name
  if(s.notice>0)return s.message
  if(s.marks.length===ramps.length)return s.record?'¡Nueva marca!':'¡Reto completo!'
  const dx=Math.sin(s.yaw),dz=-Math.cos(s.yaw)
  const next=ramps.find(r=>{
    const u=r.x-s.u,v=r.z-s.v,d=u*dx+v*dz
    return !s.marks.includes(r) && Math.abs(v*dx-u*dz)<2 && d>-.87 && d<1.53+s.speed*.389
  })
  if(next)return next.name+' · ¡Salta!'
  return s.guide?'Salta en cada rampa':'Busca las rampas'
}

export class SkatePanel{
  constructor(el){
    this.el=el
    const get=selector=>el.querySelector(selector)
    this.points=get('#skatePoints')
    this.best=get('#skateBest')
    this.count=get('#skateCount')
    this.cue=get('#skateCue')
    this.hint=get('.skateHint')
    this.assist=get('[data-action=assist]')
    const svg=get('.skateProgress svg')
    const pts=Array.from({length:96},(_,i)=>skateLine(i*lapLength/96).slice(0,2).map(n=>n.toFixed(2)).join(' '))
    svg.firstElementChild.setAttribute('d','M'+pts.join('L')+'Z')
    this.marker=svg.lastElementChild
    this.goals=ramps.map(({x,z})=>{
      const mark=document.createElementNS(svg.namespaceURI,'circle')
      mark.setAttribute('cx',x)
      mark.setAttribute('cy',z)
      mark.setAttribute('r',1.7)
      svg.querySelector('g').append(mark)
      return mark
    })
  }
  update(s,pad,touch){
    if(this.el.hidden===!!s){
      this.el.hidden=!s
      document.body.classList.toggle('skating',!!s)
    }
    if(!s)return
    const done=s.marks.length===ramps.length
    set(this.points,s.points+' pts')
    set(this.best,s.best?'Marca '+s.best:'San Isidro')
    set(this.count,s.marks.length+' / '+ramps.length+' rampas')
    set(this.cue,skateCue(s))
    this.marker.setAttribute('transform','translate('+s.u.toFixed(2)+' '+s.v.toFixed(2)+')')
    this.goals.forEach((g,i)=>g.classList.toggle('done',s.marks.includes(ramps[i])))
    this.el.classList.toggle('finished',done)
    this.assist.setAttribute('aria-pressed',String(s.guide))
    set(this.assist.querySelector('b'),s.guide?'Guiada':'Libre')
    const mode=pad||touch
    set(this.hint,done?(pad?'X para repetir':touch?'Pulsa ↻ para repetir':'R para repetir'):
      s.guide?(mode?'Palanca ↔ al saltar para girar la tabla':'A o D al saltar para girar la tabla'):
      mode?'Palanca ↕ impulso y freno · ↔ girar':'W y S impulso y freno · A y D girar')
  }
}
