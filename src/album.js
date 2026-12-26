import { guardarFicha,leerAlbum,retrato,siguiente } from './gente.js'
import { focusNav } from './pad-menu.js'

const el=id=>document.getElementById('album'+id)

function arte(nodo,tile){
  const [u,v,r,b]=retrato(tile)
  nodo.style.backgroundSize=100/(r-u)+'% '+100/(b-v)+'%'
  nodo.style.backgroundPosition=100*u/(1-r+u)+'% '+100*v/(1-b+v)+'%'
}

export class Album {
  constructor(handlers){
    this.handlers=handlers
    this.seen=leerAlbum(new Set())
    el('Close').onclick=()=>this.back()
    el('Return').onclick=()=>this.back()
    el('List').onclick=()=>this.index()
    el('Go').onclick=()=>this.handlers.visit(this.spot)
    el('Route').onclick=()=>this.handlers.route(this.destino)
    el('Reply').onclick=()=>{
      el('Reply').textContent='Tú · «Regular, regular».'
      el('Reply').disabled=true
      if(focusNav())el('Return').focus({preventScroll:true})
    }
  }
  progress(list=this.list){
    return list.filter(s=>this.seen.has(s.person.key)).length+' / '+list.length
  }
  open(sim,spot,from){
    this.lastPenalties=sim.lastPenalties
    this.parent=spot?'':from
    this.list=sim.city.encuentros
    this.spot=null
    if(spot){
      const nueva=guardarFicha(this.seen,spot.person)
      this.card(spot,true,nueva)
    }else{
      leerAlbum(this.seen)
      this.index()
    }
  }
  back(){
    if(this.spot && !this.onSite)this.index()
    else this.handlers.close(this.parent)
  }
  index(){
    const grid=el('Grid'),last=this.spot
    this.onSite=false
    this.spot=this.destino=null
    el('Index').hidden=false
    el('Card').hidden=el('List').hidden=el('Route').hidden=el('Go').hidden=true
    el('Return').hidden=false
    el('Return').textContent=this.parent?'Volver':'Seguir'
    el('Count').textContent=this.progress()
    const completa=this.list.every(s=>this.seen.has(s.person.key))
    el('Intro').textContent=completa?'¡Álbum completo! Vuelve a leer las fichas cuando quieras.':
      'Busca los retratos en la calle. Elige una ficha para ver su pista o volver a leerla.'
    grid.replaceChildren()
    let focus
    for(const spot of this.list){
      const {key,name,tile}=spot.person,conocido=this.seen.has(key)
      const button=document.createElement('button')
      button.dataset.key=key
      button.className=conocido?'known':'unknown'
      button.setAttribute('aria-label',name+(conocido?' · Volver a leer':' · Ver pista'))
      button.innerHTML='<span class="albumArt"></span><span></span>'
      arte(button.firstElementChild,conocido?tile:7)
      button.lastElementChild.textContent=name
      button.onclick=()=>this.card(spot)
      if(spot===last)focus=button
      grid.append(button)
    }
    const sello=document.createElement('div')
    sello.className='albumStamp'
    sello.innerHTML='<span class="albumArt"></span><span></span>'
    arte(sello.firstElementChild,completa?8:7)
    sello.lastElementChild.textContent=completa?'Cabo de Gata':'La Alcazaba'
    grid.append(sello)
    this.focus(focus||grid.firstElementChild)
  }
  card(spot,onSite=false,nueva=false){
    this.spot=spot
    this.onSite=onSite
    const p=spot.person,conocido=this.seen.has(p.key),cantante=p.key==='Cantante'
    const next=onSite && siguiente(this.list,this.seen,spot.access)
    this.destino=onSite?next:spot
    el('Count').textContent=this.progress()
    el('Index').hidden=true
    el('Card').hidden=el('List').hidden=false
    el('Status').textContent=nueva?'Nueva ficha':conocido?'En tu álbum':'Por descubrir'
    arte(el('Portrait'),conocido?p.tile:7)
    el('Where').textContent=p.where
    el('Name').textContent=p.name
    el('Quote').hidden=el('Origin').hidden=el('About').hidden=!conocido
    el('Quote').textContent=conocido?'«'+p.quote+'»':''
    el('Origin').textContent=cantante?'Saludo a sus seguidores':'Frase recreada para el juego'
    el('About').textContent=conocido?p.about:''
    const respuesta=el('Reply')
    respuesta.hidden=!onSite || !cantante || this.lastPenalties!==0
    respuesta.disabled=false
    respuesta.textContent='Contestar «Regular, regular»'
    const pista=el('Clue')
    pista.classList.toggle('complete',onSite && !next)
    el('Tip').textContent=onSite?next?'Siguiente pista':'¡Álbum completo!':conocido?'Dónde volver':'Pista'
    el('Hint').textContent=onSite?next?next.person.clue:'Has encontrado todos los retratos. El faro de Cabo de Gata cierra tu colección.':p.clue
    el('Route').hidden=!this.destino
    el('Route').title=this.destino?'Ruta GPS · '+this.destino.person.where:''
    el('Go').hidden=onSite
    el('Go').textContent=conocido?'Volver allí':'Ir'
    el('Return').hidden=!onSite
    el('Return').textContent='Seguir'
    this.focus(respuesta.hidden?el(onSite?'Return':'Go'):respuesta)
  }
  focus(button){
    el('Pages').scrollTop=0
    if(document.body.classList.contains('padInput'))document.body.classList.add('padNav')
    const grid=el('Grid').contains(button)
    const control=document.body.classList.contains('padNav') || grid && focusNav()
    const title=this.spot?el('Name'):el('Heading')
    const focus=control?button:title
    focus.focus({preventScroll:true})
    if(control && grid)button.scrollIntoView({block:'nearest'})
  }
}
