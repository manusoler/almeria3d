import { AirCamera, panoramas, airStart } from './panoramas.js'
import { places } from './almeria.js'
import { districtCorners } from './rincones.js'
import { Traffic } from './traffic.js'
import { Sports } from './pistas.js'
import { byId, dayIcon, formatTime, htmlIcon, write } from './hud.js'
import { focusNav } from './pad-menu.js'
import { firstPad } from './input.js'
import { clamp, len2 } from './math.js'

const el=key=>byId('air'+key)
const keys=new Set(['KeyW','KeyS','KeyA','KeyD','KeyR','KeyF','KeyQ','KeyE','ArrowUp','ArrowDown',
  'ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','Equal','Minus','NumpadAdd','NumpadSubtract'])
const commands={KeyV:'Top',Space:'Orbit',KeyH:'Hide',KeyK:'Shot',KeyT:'Hour',Home:'Reset',
  Enter:'Foot',KeyC:'Car'}
const compass=['N','NE','E','SE','S','SO','O','NO']
const pressed=(button,on)=>el(button).setAttribute('aria-pressed',String(!!on))
const limit=v=>clamp(v,-1,1)
const gap=points=>{
  if(points.size!==2)return 0
  const [a,b]=points.values()
  return Math.hypot(a[0]-b[0],a[1]-b[1])
}

// The camera owns its transform, time of day, and any remote street
// population. Looking around never drives or advances the player's trip.
export class AirPanel{
  constructor(onArrival){
    this.arrive=onArrival
    this.keys=new Set()
    this.pointers=new Map()
    this.stick=[0,0]
    this.street={x:0,z:0,speed:0,yaw:0}
    el('Exit').onpointerdown=()=>this.clear()
    el('Places').onchange=e=>{
      this.choose(this.spots[e.target.selectedIndex].item)
      if(!focusNav())e.target.blur()
    }
    el('Reset').onclick=()=>{this.camera.reset();this.update()}
    el('Top').onclick=()=>{this.camera.overhead();this.update()}
    el('Orbit').onclick=()=>{this.camera.orbit=!this.camera.orbit;this.update()}
    el('Hide').onclick=el('Show').onclick=()=>{
      el('Controls').hidden=!el('Controls').hidden
      el('Show').hidden=!el('Controls').hidden
      this.clear()
    }
    el('Hour').onclick=()=>{
      const a=this.camera
      a.hour=[7.55,13.4,17+10/60,19.65,22.25].find(h=>h>a.hour+.05)??7.55
      this.update()
    }
    el('Shot').onclick=()=>{this.shutter=true;this.note('Preparando foto…',20000)}
    el('Foot').onclick=()=>this.land(false)
    el('Car').onclick=()=>this.land(true)
    this.bindGestures()
    // A mouse click should not make subsequent Space/Enter commands
    // click that same tool again. Preserve focus for keyboard navigation.
    byId('air').addEventListener('click',e=>{
      if(e.detail)e.target.closest('button')?.blur()
    })
    document.addEventListener('keydown',e=>{
      if(!this.camera || byId('air').inert || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('select,input'))return
      if((e.code==='Enter'||e.code==='Space') && e.target.matches('button')){
        if(e.target.dataset.rise){
          e.preventDefault()
          this.lift=Number(e.target.dataset.rise)
        }
        return
      }
      if(!commands[e.code] && !keys.has(e.code))return
      e.preventDefault()
      if(commands[e.code]){
        if(!e.repeat)el(commands[e.code]).click()
      }else this.keys.add(e.code)
    })
    document.addEventListener('keyup',e=>{
      this.keys.delete(e.code)
      if((e.code==='Enter'||e.code==='Space') && e.target.dataset?.rise){
        e.preventDefault()
        this.lift=0
      }
    })
    window.addEventListener('blur',()=>this.clear())
  }
  bindGestures(){
    const drag=el('Drag')
    drag.oncontextmenu=e=>e.preventDefault()
    drag.onpointerdown=e=>{
      drag.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId,[e.clientX,e.clientY])
    }
    drag.onpointermove=e=>{
      const p=this.pointers.get(e.pointerId)
      if(!p || !this.camera)return
      const d=gap(this.pointers)
      this.pointers.set(e.pointerId,[e.clientX,e.clientY])
      if(this.pointers.size===2){
        const distance=gap(this.pointers)
        if(distance>9 && d>9)this.camera.zoom(d/distance)
      }else{
        const speed=e.pointerType==='touch'?.0061:.0042
        this.camera.look((e.clientX-p[0])*speed,(e.clientY-p[1])*speed)
      }
      this.update()
    }
    drag.onpointerup=drag.onpointercancel=drag.onlostpointercapture=e=>this.pointers.delete(e.pointerId)
    drag.ondblclick=()=>el('Hide').click()
    drag.onwheel=e=>{
      const dy=e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?241:1)
      this.camera.zoom(Math.exp(clamp(dy*.00135,-.84,.84)))
      e.preventDefault()
    }
    for(const button of el('Lift').querySelectorAll('button')){
      // Un lector de pantalla activa el botón sin tecla ni puntero.
      button.onclick=e=>{
        if(e.detail || this.lift)return
        this.lift=Number(button.dataset.rise)
        setTimeout(()=>{this.lift=0},420)
      }
      button.onblur=()=>{this.lift=0}
      button.onpointerdown=e=>{
        e.preventDefault()
        button.setPointerCapture(e.pointerId)
        this.lift=Number(button.dataset.rise)
        button.classList.add('press')
      }
      button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{
        this.lift=0
        button.classList.remove('press')
      }
    }
    const joy=el('Joystick')
    joy.onpointermove=e=>{
      if(e.pointerId!==this.joy)return
      const b=joy.getBoundingClientRect(),r=b.width*.369
      const x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5
      const d=Math.max(r,len2(x,y))
      this.stick=[x/d,-y/d]
      joy.firstElementChild.style.transform='translate('+x*r/d+'px,'+y*r/d+'px)'
    }
    joy.onpointerdown=e=>{
      joy.setPointerCapture(e.pointerId)
      this.joy=e.pointerId
      joy.onpointermove(e)
    }
    joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>this.releaseStick()
  }
  releaseStick(){
    this.stick=[0,0]
    el('Joystick').firstElementChild.style.transform=''
    this.joy=null
  }
  clear(){
    this.pointers.clear()
    this.keys.clear()
    this.lift=0
    this.releaseStick()
    for(const b of el('Lift').querySelectorAll('button'))b.classList.remove('press')
  }
  open(sim,place=null){
    this.sim=sim
    this.last=null
    this.clear()
    el('Message').hidden=el('Show').hidden=true
    el('Controls').hidden=false
    el('Credit').innerHTML=byId('credit').innerHTML
    this.shutter=false
    this.remote=null
    this.spots=[{item:null,name:'Mi posición'}]
    if(place && (!panoramas.has(place.id) || !sim.city.survey)){
      const label=place.district && place.corner && sim.resolve(place).description
      this.spots.push({item:place,name:label || place.name})
    }
    if(sim.city.survey)for(const id of panoramas.keys())this.spots.push({name:places[id].name,item:places[id]})
    else for(const item of places)if(place?.id==null || item.id!==place.id)this.spots.push({name:item.name,item})
    if(sim.city.survey)for(const item of districtCorners(sim.city)){
      if(!item.panorama || item.name===place?.name && item.corner===place.corner)continue
      if(item.lugarId!=null && item.lugarId===place?.id)continue
      this.spots.push({name:item.description,item})
    }
    if(place?.id===undefined && !place?.name)place=null
    const index=place?Math.max(1,this.spots.findIndex(e=>e.item===place ||
      place.id!=null && e.item?.id===place.id)):0
    el('Places').replaceChildren(...this.spots.map(({name},i)=>new Option(name,String(i))))
    el('Places').selectedIndex=index
    this.camera=null
    this.choose(this.spots[index].item)
  }
  close(){
    this.clear()
    this.camera=this.remote=this.sports=this.sim=null
    this.shutter=false
    this.spots=[]
  }
  choose(item){
    const active=this.sim
    this.selected=item?active.resolve(item):null
    this.camera=new AirCamera(active.city,airStart(active,this.selected),this.camera?.hour??active.hour)
    this.remote=null
    this.clear()
    this.update()
  }
  update(){
    pressed('Orbit',this.camera.orbit)
    pressed('Top',this.camera.former!=null)
    write(el('Clock'),formatTime(this.camera.hour))
    htmlIcon(el('Hour').firstElementChild,dayIcon(this.camera.hour))
  }
  note(text,delay=2300){
    write(el('Message'),text)
    el('Message').hidden=false
    this.until=performance.now()+delay
  }
  land(drive){
    const {x,z,moved}=this.camera
    const known=!moved && this.selected
    let ok
    if(known && !known.parked)ok=this.sim.visit(known,drive)
    else {
      const spot=this.sim.city.safeSpawn(x,z,drive)
      if(!spot || Math.hypot(x-spot.x,z-spot.z)>125){
        this.note('Acércate a una calle para bajar aquí')
        return
      }
      ok=this.sim.travel(x,z,drive)
    }
    if(ok)this.arrive()
    else this.note('No se ha encontrado una calle libre cerca')
  }
  movement(pad){
    const k=key=>Number(this.keys.has(key))
    const [x,y]=this.stick
    let rise=this.lift+k('KeyR')-k('KeyF')
    try{
      const buttons=firstPad(navigator.getGamepads?.())?.buttons
      rise+=(buttons?.[7]?.value||0)-(buttons?.[6]?.value||0)
    }catch{}
    return {
      right:limit(k('KeyD')-k('KeyA')+x+pad.right),
      forward:limit(k('KeyW')-k('KeyS')+y+pad.forward),
      fast:!!(k('ShiftLeft')||k('ShiftRight')||pad.run||len2(x,y)>.923),
      turn:limit(k('KeyE')-k('KeyQ')+k('ArrowRight')-k('ArrowLeft')+pad.lookX),
      tilt:limit(k('ArrowDown')-k('ArrowUp')+pad.lookY),
      zoom:k('Minus')+k('NumpadSubtract')-k('Equal')-k('NumpadAdd'),
      rise:limit(rise)
    }
  }
  frame(dt,pad,aspect){
    const air=this.camera
    if(!this.shutter){
      const input=this.movement(pad)
      air.step(dt,input)
      if(input.turn||input.tilt)this.update()
    }
    const view=air.viewpoint(aspect,dt)
    view.time=this.sim.time
    view.swing=this.sim.swing
    view.exercise=this.sim.exercise
    view.music=this.sim.musicFrame
    view.agility=this.sim.agility
    view.voyage=this.sim.voyage
    view.flights=this.sim.flights
    if(performance.now()>this.until)el('Message').hidden=true
    const direction=(Math.round(air.yaw*4/Math.PI)%8+8)%8
    write(el('Cardinal'),compass[direction])
    el('Compass').style.transform='rotate('+(-air.yaw-Math.PI*.25)+'rad)'
    write(el('Height'),Math.round(view.altitude)+' m')
    return view
  }
  context(){
    const {x,z}=this.camera,p=this.sim.player
    if(!this.sim.room && Math.hypot(p.x-x,p.z-z)<121)return {traffic:this.sim.traffic,player:p,near:true}
    if(!this.remote || len2(x-this.street.x,z-this.street.z)>71){
      this.street={x,z,speed:0,yaw:this.camera.yaw}
      this.remote??=new Traffic(this.sim.city)
      this.remote.enabled=this.sim.traffic.enabled
      this.remote.quality=this.sim.traffic.quality
      this.remote.reset(this.street)
      // Congela la jugada en el instante en que se abrió el mapa, sin
      // trasladar al protagonista ni cambiar las colisiones.
      this.sports??=new Sports(this.sim)
      this.sports.update(this.sim,this.street)
    }
    return {traffic:this.remote,player:this.street,near:false,sports:this.sports}
  }
}
