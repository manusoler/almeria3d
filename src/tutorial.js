import { icon } from './map.js'

// La misma propuesta se conserva al volver atrás. Sólo «Otra idea» la
// cambia y, si hay elección, siempre lleva a un plan distinto.
export function suggest(plans,previous,random=Math.random){
  const pool=plans.length>1?plans.filter(p=>p!==previous):plans
  return pool[Math.floor(random()*pool.length)]
}

export class Tutorial {
  constructor(root,{plans,openMap,play,today}){
    this.root=root
    this.plans=plans
    this.today=today
    const get=id=>root.querySelector('#intro'+id)
    this.body=get('Body')
    this.pages=[...root.querySelectorAll('.lesson')]
    this.steps=[...root.querySelectorAll('.introProgress i')]
    this.count=get('Count')
    this.skip=get('Skip')
    this.previous=get('Prev')
    this.next=get('Next')
    this.map=get('Map')
    this.play=get('Play')
    this.here=get('Here')
    this.shuffle=get('Shuffle')
    this.example=get('Example')
    this.travel=get('Travel')
    this.all=get('All')
    this.mission=get('Today')
    this.name=get('Mission')
    this.previous.onclick=()=>this.page(this.index-1)
    this.next.onclick=()=>this.page(this.index+1)
    this.map.onclick=()=>openMap(this.item)
    this.play.onclick=()=>play(this.item)
    this.shuffle.onclick=()=>this.pick()
    root.addEventListener('keydown',e=>{
      if(e.altKey || e.ctrlKey || e.metaKey)return
      if(e.code==='Tab'){
        const visible=[...root.querySelectorAll('button')].filter(el=>!el.closest('[hidden]'))
        const to=e.shiftKey?visible.at(-1):visible[0]
        if(e.target!==(e.shiftKey?visible[0]:visible.at(-1)))return
        e.preventDefault()
        to.focus()
      }else if(e.repeat && (e.code==='Enter' || e.code==='Space')){
        // Nunca saltar de página y empezar una actividad con una sola pulsación.
        e.preventDefault()
      }
    })
  }
  open(replay){
    this.replay=replay
    this.root.querySelector('#firstParking').hidden=replay
    this.page(0)
  }
  resume(){
    this.page(this.pages.length-1)
  }
  close(){
    // Los planes contienen referencias al mapa que se puede sustituir.
    this.options=null
    this.item=null
  }
  page(index){
    this.index=index
    const last=index===this.pages.length-1
    this.count.textContent=(index+1)+' de '+this.pages.length
    // En el último paso del primer tutorial ya sale por el botón principal.
    this.skip.textContent=this.replay?'Volver a Pausa':'Saltar tutorial'
    this.skip.hidden=last && !this.replay
    this.steps.forEach((step,i)=>step.classList.toggle('filled',i<=index))
    this.pages.forEach((page,i)=>page.hidden=i!==index)
    if(last && !this.options){
      this.options=this.plans()
      this.pick()
    }
    if(last && this.today)this.name.textContent=this.today()
    this.previous.hidden=index===0
    // El botón principal deja jugar donde se está. El plan sugerido, que
    // traslada al instante, queda como acción secundaria.
    this.next.hidden=last
    this.here.hidden=!last
    this.play.hidden=this.map.hidden=!last || !this.item
    this.body.scrollTop=0
    const target=last?(this.today?this.mission:this.item?this.map:this.all):this.next
    // Al avanzar con Intro se mantiene el mismo botón. Volver a enfocarlo
    // permite que el lector de pantalla anuncie las instrucciones nuevas.
    target.blur()
    target.setAttribute('aria-describedby','introCount '+this.pages[index].id)
    target.focus({preventScroll:true})
  }
  pick(){
    const item=this.item=suggest(this.options,this.item)
    this.example.hidden=this.travel.hidden=!item
    this.shuffle.hidden=this.options.length<2
    if(!item)return
    this.root.querySelector('#introIcon').innerHTML=icon(item.icon,30)
    this.root.querySelector('#introName').textContent=item.name
    this.root.querySelector('#introVenue').textContent=item.description
    this.root.querySelector('#introHint').textContent=item.hint
  }
}
