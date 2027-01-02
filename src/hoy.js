import { categories } from './actividades.js'
import { rotuloDia } from './agenda.js'
import { tieneBocado } from './desayuno.js'
import { columnas, distintivos, laminas, misiones, porLamina, turnos } from './misiones.js'
import { focusNav } from './pad-menu.js'
import { icon } from './map.js'
import { highlight } from './hud.js'

const el=nombre=>document.getElementById('today'+nombre)
const numero=i=>String(i+1).padStart(2,'0')
const filas=Math.ceil(porLamina/columnas)
export function ilustrarPostal(nodo,id){
  const indice=misiones.findIndex(m=>m.id===id),i=indice%porLamina
  nodo.style.backgroundImage='var(--'+laminas[Math.floor(indice/porLamina)]+')'
  nodo.style.backgroundSize=columnas*100+'% '+filas*100+'%'
  nodo.style.backgroundPosition=100*(i%columnas)/(columnas-1)+'% '+100*Math.floor(i/columnas)/(filas-1)+'%'
}

const pistas={
  encajar:'Acércate despacio, centra el coche y para por completo. Si tardas en encontrar sitio, te daremos una pista.',
  mitades:'Elige a un lado del mostrador y al otro. Espera la caja y recógela. Si repites sabor, puedes volver a pedir.',
  dibujos:'Acelera sin girar y mantén el freno en los dos stop. Recuerda el orden de las figuras de colores.',
  taxi:'Sigue el GPS. Detén el taxi junto a la acera, deja al pasajero y recoge al siguiente con el botón de servicio.',
  parada:'Acelera con la guía conectada. Al pararte, abre las puertas y espera a que suban y bajen los viajeros.',
  teclas:'Pulsa tres teclas diferentes. Solo cuentan las que toques tú.',
  truco:'Sigue la guía del circuito y salta cuando aparezca «¡Salta!».',
  laminas:'En modo libre, golpea tres láminas de colores distintos.',
  cesta:'Sigue el pasillo de frescos hasta la panadería. Las marcas del plano señalan los productos.',
  caja:'Vuelve hacia la salida de Alcampo. Puedes pagar en cualquiera de las cajas.',
  boletin:'Entra en el estudio por el pasillo central y acércate a la mesa del micrófono.',
  cielo:'Un pie en las casillas sencillas, dos en las dobles. La piedra se salta.',
  camara:'Usa el cambio de vista mientras toca el cuarteto.',
  aclarar:'Mantén el coche entre los raíles y sigue adelante. La cinta limita la velocidad.',
  presas:'Sigue las flechas de la pared. Espera a que termine cada movimiento antes de hacer el siguiente.',
  respuesta:'Espera a que termine el pájaro y repite su canto en el mismo orden.',
  stop:'Acelera sin girar. Mantén el freno cuando la guía te pare ante el stop.',
  stopDos:'Vuelve a acelerar y mantén el freno en el segundo stop hasta que puedas continuar.',
  repetir:'Haz la primera repetición y vuelve a pulsar cuando la aguja entre en la zona verde.',
  pulsos:'Marca el primer pulso para empezar. Para el siguiente espera a que el indicador llegue al centro.',
  cerrarAgua:'Avanza hasta el volante rojo de la compuerta.',
  abrirAgua:'Si has vuelto a entrar, cierra la compuerta y ábrela de nuevo.',
  anden:'Sigue a bordo hasta la Alcazaba. Puedes adelantar el viaje con el freno.'
}

function pista(d){
  const {activa,paso,sim}=d
  if(activa && paso.tipo==='descenso'){
    const fallo=d.marca.bajada?.fallo
    return fallo?fallo+' Vuelve a salir desde el norte.':'Sigue el GPS. Puedes frenar y esperar. Si rozas algo, podrás volver a empezar.'
  }
  if(activa && paso.toma==='arroz')return 'Busca las dos caras. Cuando lancen el arroz, pulsa Guardar foto o K. Puedes repetir.'
  if(!activa)return 'Empieza allí o sigue el GPS desde donde estás. Tienes hasta medianoche, hora de Almería.'
  if(d.accion)return paso.tipo==='foto'?'Encuadra la vista y guarda la foto. También puedes usar K.':paso.texto
  if(paso.tipo==='cafe')return 'Busca la silla marcada. Quédate hasta '+(tieneBocado(paso.lugar.seat.cafe)?'dar el primer bocado.':'dar el primer sorbo.')
  if(paso.tipo==='aparcar')return 'Sigue el GPS y baja de tu coche a menos de 24 m del destino.'
  if(paso.tipo==='orilla')return 'Sigue recto hacia el mar desde el toldo de El Palmeral.'
  if(paso.tipo==='despensa')return 'Sigue de frente. Pasada la escalera, busca el segundo ramal, a la izquierda.'
  if(paso.tipo==='arrancar' && sim.roomState?.running)return 'Al volver a entrar, el tren está en marcha. Páralo y vuelve a arrancarlo.'
  if(paso.tipo==='noria')return 'Quédate en la cabina hasta ver el recinto desde arriba.'
  if(paso.tipo==='telon')return 'Entra y avanza unas filas por la alfombra del pasillo central.'
  if(paso.tipo==='pedido')return 'Usa la balanza del puesto. Pon una pera y una mandarina en el plato y entrega el pedido.'
  if(paso.tipo==='navegar')return 'Vuelve a embarcar si has bajado de la faluca. El piloto te puede llevar hasta el final.'
  if(paso.tipo==='meta')return 'Entra en el circuito e intenta seguir a Canela hasta la meta. Los fallos no restan.'
  if(paso.tipo==='prismaticos')return 'Sube los dos tramos de la escalera y rodea la cabina de la grúa.'
  return pistas[paso.tipo]||paso.lugar.hint
}

function premio(agenda){
  if(agenda.agotada)return '¡Álbum completo! Ya tienes las '+misiones.length+' postales y todos los distintivos.'
  const n=agenda.logros
  const titulo=distintivos.find(([meta])=>n===meta)
  if(titulo)return '¡Nuevo distintivo! '+titulo[1]+' · '+n+' misiones'
  const proximo=distintivos.find(([meta])=>n<meta)
  return (n===1?'1 misión completada':n+' misiones completadas')+
    (proximo?' · A las '+proximo[0]+' ganarás «'+proximo[1]+'».':' · ¡Todos los distintivos son tuyos!')
}

export class Hoy {
  constructor(diaria,acciones){
    this.d=diaria
    this.acciones=acciones
    el('Close').onclick=()=>this.volver()
    el('Book').onclick=()=>this.album()
    el('More').onclick=()=>this.pendientes()
    el('Suggestions').onclick=()=>{
      const {agenda}=diaria
      agenda.avisos(!agenda.sugerencias)
      this.aviso()
      this.opciones()
      if(agenda.sinGuardar)this.avisoError('El cambio durará solo esta sesión. El navegador no permite guardarlo.')
    }
    el('Later').onclick=()=>{
      diaria.aplazar()
      acciones.cerrar('')
    }
  }
  get estado(){
    const d=this.d
    return d.agenda.agotada?'Álbum completo':d.agenda.completa?'Completada':d.activa?'Paso '+(d.indice+1)+' de '+d.mision.pasos.length:
      d.hoy.paso || d.hoy.salida?'Pendiente':d.mision.min+' min'
  }
  get resumen(){
    const d=this.d
    return d.agenda.agotada?'Álbum completo':d.mision.titulo+(d.agenda.completa?' ✓':' · '+this.estado)
  }
  enMapa(){
    const boton=document.createElement('button')
    boton.className='openToday'
    boton.dataset.padColumn='plan'
    boton.innerHTML=icon('today',21)+'<span><b>Hoy en Almería</b><small></small></span>'+icon('right',17)
    boton.querySelector('small').textContent=this.resumen
    boton.onclick=this.acciones.abrir
    return boton
  }
  // Al entrar solo aparece una invitación breve. El objetivo se mantiene
  // a la vista únicamente cuando se ha aceptado la misión.
  aviso(motivo){
    const d=this.d,chip=el('Chip'),fin=d.agenda.completa
    el('Progress').textContent=this.estado
    this.acciones.interaccion(d.accion)
    clearTimeout(this.temporizador)
    // Un solo objetivo ocupa la esquina, también en pantallas pequeñas.
    const plan=!d.activa && this.acciones.objetivo?.()
    chip.dataset.action=plan?'cronica':'today'
    chip.setAttribute('aria-controls',plan?'album':'today')
    chip.firstElementChild.querySelector('use').setAttribute('href',plan?'#i-sail':'#i-today')
    // Señalar el avance de la crónica, no su primera aparición.
    const avanza=plan && !chip.hidden && plan.etapa>this.etapa
    this.etapa=plan?.etapa
    if(!plan)chip.classList.remove('flash')
    if(plan){
      el('Medal').hidden=true
      chip.hidden=false
      if(avanza)highlight(chip)
      chip.classList.toggle('earned',!!plan.fin)
      chip.querySelector('small').textContent=plan.titulo
      chip.querySelector('b').textContent=plan.texto
      return
    }
    const mostrar=d.activa || motivo==='fin' || d.agenda.sugerencias && !fin && d.disponible(d.mision) &&
      (motivo==='bienvenida' || motivo==='dia')
    chip.hidden=!mostrar
    const medalla=el('Medal')
    medalla.hidden=!mostrar || !fin
    if(!mostrar)return
    chip.classList.toggle('earned',fin)
    const otra=fin && d.agenda.sugerencias && d.propuesta
    if(fin){
      el('Short').textContent=otra?'¿Otra?':'Postal'
      medalla.lastElementChild.textContent=otra?'¡Postal! ¿Otra misión?':'Ver postal'
      medalla.title='Misión cumplida · Ver postal'+(otra?' · Siguiente · '+otra.titulo:'')
      medalla.setAttribute('aria-label',medalla.title)
    }
    chip.querySelector('small').textContent=fin?'¡Misión cumplida! · Ver postal':d.activa?'Hoy · '+this.estado:'Hoy en Almería · '+this.estado
    chip.querySelector('b').textContent=otra?'Siguiente · '+otra.titulo:fin?d.mision.postal:
      d.activa?d.accion||d.espera||d.paso.texto:d.mision.titulo
    if(!d.activa)this.temporizador=setTimeout(()=>{chip.hidden=el('Medal').hidden=true},fin&&!otra?5500:11500)
  }
  abrir(origen){
    this.origen=origen
    this.aviso()
    this.ficha()
  }
  // Un enlace permite encontrar un encargo concreto sin elegirlo por
  // el jugador ni alterar los pasos que haya dejado para luego.
  enlace(id){
    const d=this.d,m=misiones.find(m=>m.id===id)
    if(!m || d.mision.id===id)return
    if(d.agenda.postales.has(id))return this.ficha(m)
    if(!d.disponible(m))return this.avisoError('Para jugar a «'+m.titulo+'» elige el mapa incluido en Cartografía.')
    if(d.hoy.activa)return this.avisoError('Tienes una misión en curso. Puedes dejarla para luego y buscar «'+m.titulo+'» en Más misiones.')
    this.pendientes(id)
  }
  volver(){
    if(this.postal)this.album(this.postal)
    else if(!el('Album').hidden || !el('Pending').hidden)this.ficha()
    else this.acciones.cerrar(this.origen)
  }
  enfocar(boton,titulo=el('Name')){
    el('Pages').scrollTop=0
    if(document.body.classList.contains('padInput'))document.body.classList.add('padNav')
    const nodo=focusNav() && boton?boton:titulo
    nodo.focus({preventScroll:true})
    if(el('Grid').contains(nodo) || el('Answers').contains(nodo))nodo.scrollIntoView({block:'nearest'})
  }
  iniciar(ir){
    if(this.d.iniciar(ir))this.acciones.jugar()
    else if(this.d.agenda.completa || this.d.mision!==this.fichaActual)this.ficha()
    else this.avisoError('No se puede llegar ahora. Prueba a ir por tu cuenta.')
  }
  avisoError(texto){
    el('Warning').textContent=texto
    el('Warning').hidden=!texto
  }
  ficha(postal=null){
    this.postal=postal
    const d=this.d,{agenda,activa}=d,m=postal||d.mision
    this.fichaActual=d.mision
    const ganada=!!postal || agenda.completa
    const disponible=ganada || d.preparar()
    const responder=activa && !postal && d.accion && d.paso.tipo==='elegir'
    const pasos=el('Steps'),principal=el('Main'),aqui=el('Here')
    el('Card').hidden=el('Book').hidden=false
    el('Album').hidden=el('Pending').hidden=true
    el('Date').textContent=postal?'Postal '+numero(misiones.indexOf(m)):rotuloDia(d.hoy.dia)
    el('Book').lastElementChild.textContent='Postales · '+agenda.postales.size+'/'+misiones.length
    ilustrarPostal(el('Image'),m.id)
    el('Card').classList.toggle('earned',ganada)
    el('Caption').textContent=m.postal
    const tipo=agenda.destacada===m.id?'Destacada':'Opcional'
    el('Meta').textContent=postal?m.barrio:ganada?'Misión cumplida · '+m.barrio:tipo+' · '+m.barrio+' · '+m.min+' min'
    el('Name').textContent=postal?m.postal:ganada?'¡Postal conseguida!':m.titulo
    el('Story').textContent=ganada?m.dato:m.historia
    el('Hint').textContent=postal?'Misión · '+m.titulo:ganada?premio(agenda):disponible?pista(d):
      'Este plano no tiene todos los lugares de la misión. Puedes jugarla con el mapa incluido en Cartografía.'
    el('Later').hidden=!d.hoy.activa || ganada
    el('Challenge').hidden=!responder
    el('Hint').hidden=!!responder
    this.opciones()
    pasos.hidden=ganada || !!responder
    pasos.replaceChildren()
    if(!pasos.hidden)for(const [i,p] of m.pasos.entries()){
      const li=document.createElement('li'),marca=document.createElement('span')
      const hecho=i<d.indice
      if(hecho){
        marca.innerHTML=icon('check',16)
        marca.setAttribute('aria-label','Completado')
        li.className='done'
      }else marca.textContent=i+1
      if(activa && i===d.indice)li.setAttribute('aria-current','step')
      li.append(marca,p.texto)
      pasos.append(li)
    }
    this.avisoError(agenda.sinGuardar?'El navegador no permite guardar las misiones. El progreso durará solo esta sesión.':
      ganada && !postal && !agenda.agotada && !d.propuesta?'Hay más misiones en el mapa incluido. Puedes cambiarlo en Cartografía.':'')
    aqui.hidden=ganada || !disponible || !!responder
    principal.textContent=postal?'Volver a hoy':ganada?'Seguir jugando':!disponible?'Volver':responder?'Volver al juego':
      activa?d.accion||'Continuar misión':d.hoy.paso || d.hoy.salida?'Retomar misión':'Empezar misión'
    aqui.textContent=activa?'Ir al paso':'Ir por mi cuenta'
    aqui.onclick=()=>this.iniciar(activa)
    principal.onclick=()=>{
      if(postal)this.ficha()
      else if(ganada || responder)this.acciones.cerrar('')
      else if(!disponible)this.volver()
      else if(d.accion)this.acciones.actuar()
      else this.iniciar(!activa)
    }
    if(responder)this.pregunta(d.paso)
    this.enfocar(responder?el('Answers').firstElementChild:principal)
  }
  elegir(id){
    if(id!==this.d.hoy.id)this.d.elegir(id)
    this.ficha()
  }
  opciones(){
    const d=this.d,{agenda}=d,otra=el('Next')
    const propuesta=!this.postal && agenda.completa && agenda.sugerencias && d.propuesta
    otra.hidden=!propuesta
    if(propuesta){
      otra.querySelector('b').textContent=propuesta.titulo+' · '+propuesta.min+' min'
      otra.onclick=()=>this.elegir(propuesta.id)
    }
    el('Options').hidden=!!this.postal || agenda.agotada || !el('Challenge').hidden
    el('More').hidden=d.hoy.activa || !d.propuesta
    const avisos=el('Suggestions')
    avisos.textContent=agenda.sugerencias?'Ocultar sugerencias':'Mostrar sugerencias'
  }
  pendientes(primera){
    const d=this.d,{agenda}=d,filtro=el('Filter'),lista=el('List')
    el('Card').hidden=el('Album').hidden=el('Here').hidden=true
    el('Pending').hidden=false
    el('Date').textContent='Más misiones'
    el('Main').textContent='Volver a hoy'
    el('Main').onclick=()=>this.ficha()
    const pendientes=turnos.filter(m=>d.disponible(m) && !agenda.postales.has(m.id))
    const orden=m=>m.id===primera?-1:m.id===agenda.destacada?0:agenda.pausadas.has(m.id)?1:2
    pendientes.sort((a,b)=>orden(a)-orden(b))
    const tipo=m=>d.catalogo.get(m.pasos[0].plan)?.category
    const grupos=new Set(pendientes.map(tipo))
    filtro.replaceChildren(new Option('Todas',''),...Object.entries(categories).filter(([id])=>grupos.has(id))
      .map(([id,titulo])=>new Option(titulo,id)))
    filtro.onchange=()=>{
      const visibles=pendientes.filter(m=>!filtro.value || tipo(m)===filtro.value)
      el('Left').textContent=(visibles.length===1?'Una pendiente':visibles.length+' pendientes')+' · Elige una para ver los pasos.'
      lista.replaceChildren(...visibles.map(m=>{
        const boton=document.createElement('button')
        const estado=orden(m)===-1?'Del enlace · ':orden(m)===0?'Destacada · ':orden(m)===1?'Retomar · ':''
        boton.innerHTML='<small></small><b></b><span></span>'
        boton.firstElementChild.textContent=estado+m.min+' min · '+m.barrio
        boton.querySelector('b').textContent=m.titulo
        const pasos=!d.sim.city.survey && m.local?.pasos || m.pasos
        boton.lastElementChild.textContent=pasos[0].texto
        boton.onclick=()=>this.elegir(m.id)
        return boton
      }))
    }
    filtro.onchange()
    lista.scrollTop=0
    this.enfocar(filtro,el('Choose'))
  }
  pregunta(paso){
    el('Question').textContent=paso.pregunta
    el('Clue').textContent=''
    el('Answers').replaceChildren(...paso.opciones.map((texto,i)=>{
      const boton=document.createElement('button')
      boton.textContent=texto
      boton.onclick=()=>{
        if(!this.d.resolver(i)){
          el('Clue').textContent=paso.pista+' Prueba otra vez.'
          return
        }
        if(this.d.agenda.completa)this.ficha()
        else this.acciones.jugar()
      }
      return boton
    }))
  }
  album(ultima=null){
    const {postales,dias,logros}=this.d.agenda
    this.postal=null
    el('Album').hidden=false
    el('Card').hidden=el('Pending').hidden=el('Book').hidden=el('Here').hidden=el('Warning').hidden=true
    el('Date').textContent='Mi álbum'
    el('Count').textContent=postales.size+' de '+misiones.length+' postales'
    el('Days').textContent=dias.size===1?'1 día completado':dias.size+' días completados'
    el('Intro').textContent=(postales.size?'Toca una postal para volver a leerla. ':'Cada misión te regala una postal. ')+
      'Cada misión cuenta para los distintivos, incluso si haces varias el mismo día.'
    el('Main').textContent='Volver a hoy'
    el('Main').onclick=()=>this.ficha()
    el('Badges').replaceChildren(...distintivos.map(([meta,nombre])=>{
      const li=document.createElement('li')
      li.classList.toggle('earned',logros>=meta)
      li.innerHTML='<strong>'+(logros>=meta?icon('check',14):'')+meta+' misiones</strong>'
      li.append(nombre)
      return li
    }))
    let foco
    const recogida=new Map([...postales].map((id,i)=>[id,i+1]))
    const orden=misiones.slice().sort((a,b)=>(recogida.get(b.id)||0)-(recogida.get(a.id)||0))
    el('Grid').replaceChildren(...orden.map(m=>{
      const obtenida=postales.has(m.id)
      const tarjeta=document.createElement(obtenida?'button':'div')
      if(obtenida){
        tarjeta.innerHTML='<span class="postcardArt"></span>'
        ilustrarPostal(tarjeta.firstElementChild,m.id)
        tarjeta.append(m.postal)
        tarjeta.onclick=()=>this.ficha(m)
        if(!foco || m===ultima)foco=tarjeta
      }else{
        tarjeta.innerHTML=icon('postcard',25)+numero(misiones.indexOf(m))
        tarjeta.setAttribute('aria-hidden','true')
      }
      return tarjeta
    }))
    this.enfocar(foco||el('Main'),el('Count'))
  }
}
