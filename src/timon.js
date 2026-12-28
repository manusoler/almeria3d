import { distance } from './math.js'
import { bearing } from './travesia.js'

function set(el,value){
  if(el.textContent!==value)el.textContent=value
}
function hint(t,pad,touch){
  if(t.finish)return t.cronica || 'Llegada a '+t.to.name+' · '+Math.round(t.distance)+' m'
  if(t.edge)return 'Límite del recorrido · Gira hacia la flecha'
  if(t.assisted)return 'Piloto automático · Gira para tomar el timón'
  if(touch || pad)return 'Palanca ↕ vela · ↔ timón'+(pad?' · B frenar':'')
  return 'W y S vela · A y D timón · Espacio frenar'
}

// La aguja apunta al paso entre boyas en relación con la proa, también
// al mirar de lado o por la popa. El velocímetro convierte m/s a nudos.
export class Helm {
  constructor(el){
    this.el=el
    this.needle=el.querySelector('.compass svg')
    this.gate=el.querySelector('#sailGate')
    this.to=el.querySelector('#sailTo')
    this.metres=el.querySelector('#sailMetres')
    this.speed=el.querySelector('#sailSpeed')
    this.sheet=el.querySelector('#sailSheet')
    this.hint=el.querySelector('.helmHint')
    this.assist=el.querySelector('[data-action=assist]')
    this.back=el.querySelector('[data-action=enter]')
    this.controls=el.querySelector('.helmDrive')
    this.walk=el.querySelector('#sailWalk')
  }
  update(trip,pad,touch){
    if(this.el.hidden===!!trip){
      this.el.hidden=!trip
      document.body.classList.toggle('sailing',!!trip)
    }
    if(!trip)return
    const {index,gates,finish,assisted}=trip
    this.needle.style.transform='rotate('+bearing(trip)+'rad)'
    this.el.classList.toggle('finished',finish)
    this.controls.hidden=finish
    this.walk.hidden=!finish
    set(this.to,trip.to.name)
    set(this.gate,finish?'En destino':'Paso '+index+'/'+(gates.length-1))
    set(this.metres,finish?'':Math.round(distance([trip.x,trip.z],gates[index].p))+' m')
    set(this.speed,(trip.speed*3600/1852).toFixed(1).replace('.',',')+' kn')
    set(this.sheet,'Vela '+Math.round(trip.sheet*100)+' %')
    set(this.hint,hint(trip,pad,touch))
    set(this.back.querySelector('b'),finish?'Desembarcar':'Volver')
    this.back.setAttribute('aria-label',(finish?'Desembarcar en '+trip.to.name:'Volver a '+trip.from.name))
    this.assist.setAttribute('aria-pressed',String(assisted))
    set(this.assist.querySelector('b'),assisted?'Manual':'Piloto')
  }
}
