import { catalogue } from './body-spec.js'
import { finishes } from './car.js'
import { clamp,damp } from './math.js'
import { Showroom } from './showroom.js'

const el=key=>document.getElementById('garage'+key)
const count=catalogue.length
const order=n=>String(n).padStart(2,'0')
const pressed=(button,on)=>el(button).setAttribute('aria-pressed',String(!!on))

export class Garage {
  constructor(renderer,car,choose,photo){
    this.car=car
    this.renderer=renderer
    this.photo=photo
    this.pointers=new Map()
    for(const {id,name} of catalogue)el('Models').add(new Option(name,String(id)))
    el('Models').onchange=e=>this.select(+e.target.value)
    for(const [index,[name,color]] of finishes.entries()){
      const button=document.createElement('button')
      button.style.backgroundColor='#'+color.toString(16).padStart(6,'0')
      button.title=name
      button.setAttribute('aria-label',name)
      button.onclick=()=>{this.state.color=index;this.update()}
      el('Paint').append(button)
    }
    el('Apply').onclick=()=>choose(this.state)
    el('Prev').onclick=()=>this.next(-1)
    el('Next').onclick=()=>this.next(1)
    el('View').onclick=()=>this.camera()
    el('Door').onclick=()=>{
      this.openDoor=!this.openDoor
      if(this.openDoor && Math.sin(this.state.rotation)<.12)this.state.rotation=2.27
      this.update()
    }
    el('Lamp').onclick=()=>{this.state.lights=!this.state.lights;this.update()}
    el('Shot').onclick=()=>{this.shoot=true;this.dirty=true}
    const scene=el('Spin')
    scene.onpointerdown=e=>{
      scene.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId,[e.clientX,e.clientY])
      this.dist=this.span()
    }
    scene.onpointermove=e=>{
      const prev=this.pointers.get(e.pointerId)
      if(!prev)return
      const state=this.state
      this.pointers.set(e.pointerId,[e.clientX,e.clientY])
      if(this.pointers.size===2){
        const d=this.span()
        if(this.dist>8)this.zoom(d/this.dist)
        this.dist=d
      }else{
        const mult=state.inside?-.0038:.008
        state.rotation+=(e.clientX-prev[0])*mult
        state.height=clamp(state.height-(e.clientY-prev[1])*Math.abs(mult)*.62,state.inside?-.83:.035,state.inside?.83:.997)
        this.dirty=true
      }
    }
    scene.onlostpointercapture=scene.onpointerup=scene.onpointercancel=e=>this.pointers.delete(e.pointerId)
    scene.onwheel=e=>{this.zoom(Math.exp(-e.deltaY*.0011));e.preventDefault()}
    scene.ondblclick=()=>{this.align();this.update()}
    document.addEventListener('keydown',e=>{
      if(el('').hidden || el('').inert || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('select'))return
      if(e.code==='Enter' && e.target.matches('button'))return
      const command={ArrowLeft:'Prev',ArrowRight:'Next',KeyA:'Prev',KeyD:'Next',KeyL:'Lamp',
        KeyF:'Door',KeyV:'View',Enter:'Apply',KeyK:'Shot'}[e.code]
      if(command){
        e.preventDefault()
        if(!e.repeat)el(command).click()
      }
    })
  }
  open(sim){
    this.stage??=new Showroom(this.renderer,this.car)
    this.state={style:-1,color:sim.car.color,inside:false,time:0,door:0,lights:false}
    this.pointers.clear()
    this.shoot=this.openDoor=false
    this.later=!!sim.car.work
    this.align()
    this.select(sim.car.garage??-1)
  }
  align(){
    const inside=this.state.inside
    this.state.zoom=1
    this.state.rotation=inside?(this.renderer.width<this.renderer.height?.049:.173):2.368
    this.state.height=inside?.212:.161
  }
  camera(){
    this.state.inside=!this.state.inside
    this.openDoor=false
    this.state.door=0
    this.align()
    this.update()
  }
  span(){
    const [a,b]=this.pointers.values()
    return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0
  }
  zoom(scale){
    this.state.zoom=clamp(this.state.zoom*scale,.78,1.93)
    this.dirty=true
  }
  select(style){
    this.index=Math.max(0,catalogue.findIndex(v=>v.id===style))
    this.state.style=catalogue[this.index].id
    this.update()
  }
  next(delta){
    this.select(catalogue[(this.index+delta+count)%count].id)
  }
  update(){
    const {style,color,inside,lights}=this.state
    el('Models').value=String(style)
    el('Order').textContent=order(1+this.index)+' / '+count+' · '+catalogue[this.index].category
    el('Colour').textContent='Pintura · '+finishes[color][0]
    for(const [i,button] of [...el('Paint').children].entries())button.setAttribute('aria-pressed',String(i===color))
    el('Inside').textContent=inside?'Exterior':'Interior'
    el('View').setAttribute('aria-label',inside?'Vista exterior':'Ver interior')
    el('Door').disabled=inside
    pressed('Door',this.openDoor)
    pressed('Lamp',lights)
    pressed('View',inside)
    el('Info').textContent=this.later?'Se aplicará a tu coche personal':inside?'Arrastra para mirar a tu alrededor':matchMedia('(pointer:coarse)').matches?'Arrastra para girar · Pellizca para acercar':'Arrastra para girar · Usa la rueda para acercar'
    this.dirty=true
  }
  draw(dt,force=false){
    const s=this.state
    const to=this.openDoor?1.069:0
    if(!this.dirty && !force && s.door===to)return
    s.time+=dt
    s.door=damp(s.door,to,7.16,dt)
    if(Math.abs(s.door-to)<.0025)s.door=to
    this.stage.render(s)
    this.dirty=false
    if(this.shoot){
      this.shoot=false
      this.photo(catalogue[this.index].name)
    }
  }
}
