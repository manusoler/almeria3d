import { etapas, titulares } from './cronica.js'
import { trialTime } from './cronometro.js'
import { guardarFicha,leerAlbum,retrato,siguiente } from './gente.js'
import { ilustrarPostal } from './hoy.js'
import { focusNav } from './pad-menu.js'

const el=id=>document.getElementById('album'+id)

const pistas=[
  'Acércate a la playa a pie para empezar el paseo.',
  'Sigue el paseo hasta el retrato de Carmen de Burgos y abre su ficha.',
  'Vuelve por el paseo y gira hacia el mar por la pasarela de El Palmeral.',
  'Pasa entre las ocho parejas de boyas. Puedes usar el piloto.'
]

function portada(c,terminada){
  const {mejor,titular}=c.datos
  let antetitulo='A pie y a vela',titulo='Del paseo a la bahía'
  let texto='Carmen de Burgos te pide un titular. Busca su retrato en el paseo y encuentra tu historia a bordo de la faluca.'
  if(c.empezada){
    antetitulo='Paso '+(c.etapa+1)+' de 4'
    texto=pistas[c.etapa]
  }else if(terminada){
    antetitulo=c.fin?'¡Travesía completada!':titular?'Recorte del álbum':'Te falta el titular'
    titulo=titular||'¿Qué titular le pondrías?'
    texto=titular?'De la playa al Auditorio, a bordo de la faluca Almariya.':
      'Elige un titular para guardar tu recorte en el álbum. También puedes hacerlo más tarde.'
  }
  el('Byline').textContent=antetitulo
  el('Headline').textContent=titulo
  el('StoryText').textContent=texto
  const tiempo=c.fin && c.fin>mejor?'Tu tiempo · '+trialTime(c.fin)+' · ':''
  el('Record').textContent=mejor?tiempo+'Mejor travesía · '+trialTime(mejor):''
  ilustrarPostal(el('Sea'),'faluca')
}

function arte(nodo,tile){
  const [u,v,r,b]=retrato(tile)
  nodo.style.backgroundSize=100/(r-u)+'% '+100/(b-v)+'%'
  nodo.style.backgroundPosition=100*u/(1-r+u)+'% '+100*v/(1-b+v)+'%'
}

export class Album {
  constructor(handlers){
    this.handlers=handlers
    const c=this.cronica=handlers.cronica
    this.seen=leerAlbum(new Set())
    el('Close').onclick=()=>this.back()
    el('Return').onclick=()=>{
      if(this.muelle)c.dejar(true)
      this.back()
    }
    el('List').onclick=()=>this.index()
    el('Go').onclick=()=>this.handlers.visit(this.spot)
    el('Route').onclick=()=>{
      if(!this.muelle)return this.handlers.route(this.destino)
      c.guiar(true)
      this.handlers.play()
    }
    el('StoryLink').onclick=()=>this.historia()
    el('StoryBack').onclick=()=>this.back()
    el('StoryStop').onclick=()=>{c.dejar(true);this.handlers.play()}
    el('StoryGPS').onclick=()=>this.empezar(false)
    el('StoryGo').onclick=()=>this.empezar(true)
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
    this.directa=spot==='cronica'
    this.parent=spot && !this.directa?'':from
    this.list=sim.city.encuentros
    this.spot=null
    if(this.directa)this.historia()
    else if(spot){
      const nueva=guardarFicha(this.seen,spot.person)
      this.card(spot,true,nueva)
    }else{
      leerAlbum(this.seen)
      this.index()
    }
  }
  back(){
    if(!el('Story').hidden){
      this.cronica.cerrar()
      if(!this.directa)return this.index()
    }
    if(this.spot && !this.onSite)this.index()
    else this.handlers.close(this.parent)
  }
  pagina(nombre){
    for(const id of ['Index','Card','Story'])el(id).hidden=id!==nombre
    el('Foot').hidden=nombre==='Story'
    el('StoryFoot').hidden=nombre!=='Story'
    el('Heading').textContent=nombre==='Story'?'Crónica del Zapillo':'Gente de Almería'
    this.muelle=false
    el('Route').classList.remove('primary')
    el('Return').classList.add('primary')
  }
  actualizar(){
    if(!el('Story').hidden)this.historia()
    else if(this.spot)this.card(this.spot,this.onSite)
    else el('StoryLink').querySelector('small').textContent=this.cronica.resumen
  }
  empezar(ir){
    if(this.cronica.iniciar(ir))return this.handlers.play()
    this.historia()
    el('Warning').hidden=false
    el('Warning').textContent='No se ha podido iniciar el tramo. Comprueba el paso actual o vuelve a intentarlo a pie.'
  }
  historia(){
    this.pagina('Story')
    const c=this.cronica,{titular,mejor}=c.datos
    const pendiente=c.empezada,terminada=mejor && !pendiente
    el('Count').textContent=c.resumen
    portada(c,terminada)
    const opciones=el('Headlines')
    opciones.hidden=!terminada || !!titular
    opciones.replaceChildren()
    if(!opciones.hidden)for(const texto of titulares){
      const boton=document.createElement('button')
      boton.textContent=texto
      boton.onclick=()=>{c.recortar(texto);this.historia()}
      opciones.append(boton)
    }
    const lista=el('Steps')
    lista.hidden=!opciones.hidden
    lista.replaceChildren()
    for(const [i,texto] of etapas.entries()){
      const li=document.createElement('li'),hecha=terminada || i<c.etapa
      li.textContent=(hecha?'✓':i+1)+' · '+texto
      if(hecha)li.className='done'
      else if(c.etapa===i)li.setAttribute('aria-current','step')
      lista.append(li)
    }
    const aviso=c.sinGuardar?'El navegador no permite guardar el plan fuera de esta sesión.':
      c.diaria.activa?'Al empezar, tu misión de hoy quedará en pausa.':!c.admiteGPS && !c.aBordo?'Para seguir el GPS, termina antes la actividad actual.':''
    el('Warning').textContent=aviso
    el('Warning').hidden=!aviso
    el('StoryStop').hidden=!pendiente
    el('StoryBack').textContent=!this.directa || this.parent?'Volver':pendiente || terminada?'Seguir':'Ahora no'
    el('StoryGPS').hidden=!c.admiteGPS
    el('StoryGo').hidden=c.aBordo
    el('StoryGo').textContent=pendiente?'Ir al tramo':mejor?'Repetir':'Empezar allí'
    this.focus(opciones.firstElementChild||el(c.aBordo || terminada?'StoryBack':pendiente && c.admiteGPS?'StoryGPS':'StoryGo'))
  }
  index(){
    const grid=el('Grid'),last=this.spot
    const desdeHistoria=!el('Story').hidden
    this.pagina('Index')
    this.onSite=false
    this.spot=this.destino=null
    el('List').hidden=el('Route').hidden=el('Go').hidden=true
    el('StoryLink').hidden=!this.cronica.disponible
    el('StoryLink').querySelector('small').textContent=this.cronica.resumen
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
    this.focus(desdeHistoria?el('StoryLink'):focus||grid.firstElementChild)
  }
  card(spot,onSite=false,nueva=false){
    this.spot=spot
    this.onSite=onSite
    const p=spot.person,conocido=this.seen.has(p.key),cantante=p.key==='Cantante'
    const next=onSite && siguiente(this.list,this.seen,spot.access)
    this.destino=onSite?next:spot
    el('Count').textContent=this.progress()
    this.pagina('Card')
    el('List').hidden=false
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
    this.muelle=onSite && this.cronica.activa && this.cronica.datos.paso===2 && p.key==='Colombine'
    if(this.muelle){
      el('Tip').textContent='Crónica del Zapillo · 3 de 4'
      el('Hint').textContent='Vuelve por el paseo y gira hacia la faluca en El Palmeral. Al embarcar puedes elegir el piloto.'
      el('Route').classList.add('primary')
      el('Return').classList.remove('primary')
    }
    el('Route').hidden=!this.muelle && !this.destino
    el('Route').title=this.muelle?'Seguir a pie hasta El Palmeral':this.destino?'Ruta GPS · '+this.destino.person.where:''
    el('RouteText').textContent=this.muelle?'Al muelle':'Ruta GPS'
    el('Go').hidden=onSite
    el('Go').textContent=conocido?'Volver allí':'Ir'
    el('Return').hidden=!onSite
    el('Return').textContent=this.muelle?'Dejar plan':'Seguir'
    this.focus(respuesta.hidden?el(this.muelle?'Route':onSite?'Return':'Go'):respuesta)
  }
  focus(button){
    el('Pages').scrollTop=0
    if(document.body.classList.contains('padInput'))document.body.classList.add('padNav')
    const grid=el('Grid').contains(button)
    const control=document.body.classList.contains('padNav') || grid && focusNav()
    const title=!el('Story').hidden?el('Headline'):this.spot?el('Name'):el('Heading')
    const focus=control?button:title
    focus.focus({preventScroll:true})
    if(control && (grid || el('Headlines').contains(button)))button.scrollIntoView({block:'nearest'})
  }
}
