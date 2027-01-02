import { clamp, angle, heading } from './math.js'
import { icon } from './map.js'
import { asDistance, at } from './simulation.js'
import { nextTurn } from './network.js'
import { trialTime } from './cronometro.js'
import { indicacionVial } from './autoescuela.js'
import { destination } from './almeria.js'
import { touchNotice, padNotice } from './choices.js'
import { labelKeys } from './pad-menu.js'
import { scopeReading } from './prismaticos.js'
import { letrero59 } from './dinamo.js'
import { señalTaller } from './torculo.js'
import { señalCanicas } from './canicas.js'
import { señalPeonza } from './peonza.js'
import { señalCromos } from './cromos.js'
import { señalTiteres } from './titeres.js'
import { BatonPanel } from './compas.js'
import { PianoPanel } from './ensayo.js'
import { GuitarPanel } from './tocar.js'
import { PercussionPanel } from './percusion.js'
import { ScalePanel } from './pedidos.js'
import { mostrarPesca } from './marcador-pesca.js'
import { mostrarUvas } from './marcador-uvas.js'
import { MarcadorReyes } from './marcador-reyes.js'
import { MarcadorDamas } from './marcador-damas.js'
import { aros } from './cometa.js'
import { Helm } from './timon.js'
import { HopPanel } from './marcador-rayuela.js'
import { PenaltyPanel } from './marcador-penaltis.js'
import { MarcadorSala, entrenamientoHelp } from './marcador-sala.js'
import { SkatePanel } from './marcador-ocho.js'
import { DogPanel } from './marcador-canino.js'

export const byId=id=>document.getElementById(id)
export function formatTime(t){
  const n=Math.floor((t+1e-6)*60)%1440
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
export function write(el,text){
  if(el.textContent!==String(text)) el.textContent=text
}

// Destello breve de un aviso que cambia sin que lo pida el jugador. La
// animación espera a que se cierre el panel y la clase se va con ella.
export function highlight(el){
  el.classList.add('flash')
  // Dos cambios seguidos vuelven a encenderlo.
  for(const a of el.getAnimations())if(a.animationName==='flash')a.currentTime=0
  el.onanimationend=el.onanimationcancel=()=>el.classList.remove('flash')
}

function mostrarCometa(s,pad,touch){
  const panel=byId('cometaPanel')
  if(panel.hidden===!!s){
    panel.hidden=!s
    document.body.classList.toggle('cometa',!!s)
  }
  if(!s)return
  const fin=s.indice===aros.length
  const marcas=byId('vueloAros')
  if(!marcas.childElementCount)for(const _ of aros)marcas.append(document.createElement('i'))
  if(marcas.dataset.indice!==String(s.indice)){
    marcas.dataset.indice=s.indice
    panel.classList.toggle('finished',fin)
    for(let i=0;i<aros.length;i++)marcas.children[i].classList.toggle('acierto',i<s.indice)
    write(byId('vueloMeta'),fin?'¡Vuelo libre!':'Aros · '+s.indice+' de '+aros.length)
  }
  write(byId('vueloAyuda'),fin?'Serie completa':pad?'Palanca o cruceta':touch?'Mueve la palanca':'Flechas o WASD')
}

export const dayIcon=hour=>hour>=7 && hour<20?'sun':'moon'
export const htmlIcon=(el,id)=>{
  if(el.dataset.icon!==id || !el.firstChild){el.innerHTML=icon(id);el.dataset.icon=id}
}
function navigationArrow(nav,turn,rotation,walking=false){
  const arrow=nav.firstElementChild
  if(walking){
    if(arrow.dataset.angle!=='walk'){
      arrow.innerHTML='<use href="#i-walk"></use>'
      arrow.dataset.angle='walk'
      arrow.style.transform=''
    }
    return
  }
  // The driving direction stays at six o'clock. Follow the circle
  // counterclockwise and point the arrow at the selected exit.
  if(turn?.exit){
    const a=clamp(Math.round(turn.angle*8/Math.PI),-7,7)*Math.PI/8
    if(arrow.dataset.angle!==String(a)){
      const x=Math.sin(a),z=-Math.cos(a)
      const xy=(u,v=0)=>[12+x*u-z*v,12+z*u+x*v].map(n=>n.toFixed(2)).join(' ')
      const arc='M12 23V17.42 A5.42 5.42 0 '+(a<0?1:0)+' 0 '+xy(5.42)+' L'+xy(10.49)
      const tip=' M'+xy(7.81,-2.62)+' L'+xy(10.49)+' L'+xy(7.81,2.62)
      arrow.innerHTML='<circle cx="12" cy="12" r="5.42" opacity=".27"/><path d="'+arc+tip+'"/>'
      arrow.dataset.angle=a
      arrow.style.transform=''
    }
  }else{
    if(arrow.dataset.angle){
      arrow.innerHTML='<use href="#i-up"></use>'
      delete arrow.dataset.angle
    }
    arrow.style.transform='rotate('+rotation+'rad)'
  }
}

const start=Math.PI*.765,span=Math.PI*1.47
function arc(g,from,to,c,w){
  g.beginPath();g.strokeStyle=c;g.lineWidth=w
  g.arc(100,100,91,start+span*from,start+span*to);g.stroke()
}
// El fondo, el arco gris y las marcas no cambian: se pintan una vez en
// un lienzo auxiliar del tamaño del visible. Las marcas acaban en el
// radio 82 y los arcos empiezan en el 88, así que copiarlas antes del
// arco de revoluciones deja la misma imagen que pintarlas después.
function dialFace(px){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=px
  const g=canvas.getContext('2d'),scale=px/200
  g.setTransform(scale,0,0,scale,0,0)
  const grad=g.createRadialGradient(100,100,6,100,100,99)
  grad.addColorStop(0,'#09101a8c');grad.addColorStop(.8,'#0c1620bd');grad.addColorStop(1,'#0b152100')
  g.fillStyle=grad;g.fillRect(0,0,200,200)
  g.lineCap='round'
  arc(g,0,1,'#ffffff45',5.1)
  g.lineCap='butt'
  for(let i=0;i<=48;i++){
    const a=start+span*i/48, length=i%6===0?10:4
    g.strokeStyle=i>42?'#ff8b6a':i%6===0?'white':'#ffffffae'
    g.lineWidth=i%6===0?2.45:1.41
    g.beginPath()
    for(const r of [82,82-length])g.lineTo(100+Math.cos(a)*r,100+Math.sin(a)*r)
    g.stroke()
  }
  return canvas
}
export class Dial {
  constructor(canvas){
    this.canvas=canvas
    this.size=0
    this.rev=-1
  }
  // Tras girar la pantalla o cambiar de vista hay que volver a medir.
  // Entre tanto se evita la lectura de maquetación de cada repintado.
  measure(){this.size=0}
  // Con la esfera fuera de la vista se devuelve la capa fija. El lienzo
  // visible conserva su dibujo y la capa se rehace en el siguiente cambio.
  release(){
    if(this.face)this.face.width=this.face.height=0
    this.face=null
    this.rev=-1
  }
  draw(rpm){
    const {canvas}=this,size=this.size||=canvas.clientWidth
    if(!size) return
    const px=Math.round(size*Math.min(2,window.devicePixelRatio || 1)),scale=px/200
    const rev=Math.max(.061,rpm)
    // Con menos de medio píxel de recorrido en el extremo del arco la
    // imagen sería la misma: se conserva la anterior.
    if(canvas.width===px && Math.abs(rev-this.rev)*span*91*scale<.5)return
    if(canvas.width!==px)canvas.width=canvas.height=px
    if(this.face?.width!==px){
      this.release()
      this.face=dialFace(px)
    }
    const g=canvas.getContext('2d')
    g.setTransform(1,0,0,1,0,0)
    g.clearRect(0,0,px,px)
    g.drawImage(this.face,0,0)
    g.setTransform(scale,0,0,scale,0,0)
    g.lineCap='round'
    arc(g,0,rev,'#ffcb55',5.6)
    arc(g,.9,1,'#ff815e',4)
    this.rev=rev
  }
}
function controls(key,title,action){
  return '<button data-hint="'+action+'"><kbd>'+key+'</kbd>'+title+'</button>'
}

function seatAction(seat,activity){
  if(!seat)return ''
  if(seat.exercise){
    if(!activity)return 'Usar '+seat.exercise.name.toLowerCase()
    return activity.rising?'Parando…':'Parar'
  }
  if(seat.swing)return activity?'Bajarse':'Columpiarse'
  if(seat.bars)return activity?'Dejar de tocar':'Tocar el '+seat.bars.name.toLowerCase()
  if(activity)return 'Levantarse'
  if(seat.cafe?.tomate)return seat.cafe.zumo?'Zumo y tostada':'Café y tostada'
  if(seat.cafe?.zumo)return 'Tomar un zumo'
  if(seat.cafe?.americano)return 'Tomar un americano'
  if(seat.cafe?.tostada)return 'Café y media tostada'
  if(seat.cafe?.cherigan)return 'Probar un chérigan'
  if(seat.cafe?.churro)return 'Café con churros'
  return seat.cafe?'Tomar un café':'Sentarse'
}

function walkMode(sim,speed,looking){
  const seat=sim.walker.bench?.seat
  if(seat?.exercise)return seat.exercise.name
  if(seat?.cafe?.tomate)return 'Pan con tomate en el Lupión'
  if(seat?.cafe?.zumo)return 'Zumo de naranja'
  if(seat?.cafe?.americano)return 'Americano en Amalia'
  if(seat?.cafe?.tostada)return 'Atún con queso en Sandra'
  if(seat?.cafe?.cherigan)return 'Un chérigan en el Bar Barro'
  if(seat?.cafe)return seat.cafe.churro?'Café con churros':'Tomando café'
  if(seat?.bars)return seat.bars.name
  if(seat)return seat.swing?'Columpio':'Descansando'
  if(sim.ride)return 'Noria'
  if(looking)return 'Prismáticos'
  return sim.walker.jump>0?'Saltando':speed>3.1?'Corriendo':'A pie'
}

export class Hud {
  constructor(act) {
    this.touch=globalThis.matchMedia?.('(hover:none) and (pointer:coarse)')
    for(const el of document.querySelectorAll('[data-icon]'))htmlIcon(el,el.dataset.icon)
    this.last=''
    this.elapsed=0
    this.miniWait=0
    this.nextMini=0
    this.slow=0
    this.dialWait=0
    this.dial=new Dial(byId('dial'))
    this.silent=false
    this.timer=0
    this.hidden=false
    this.instrument=new GuitarPanel(byId('instrument'),act)
    this.baton=new BatonPanel(byId('batuta'))
    this.piano=new PianoPanel(byId('piano'),act)
    this.percussion=new PercussionPanel(byId('percussion'),act)
    this.hops=new HopPanel(byId('rayuela'))
    this.penalties=new PenaltyPanel(byId('penaltis'),act)
    this.deporte=new MarcadorSala(byId('salaDeporte'))
    this.skate=new SkatePanel(byId('skate'))
    this.dogs=new DogPanel(byId('dogPanel'))
    this.scale=new ScalePanel(byId('balanza'))
    this.damas=new MarcadorDamas(byId('damas'),act)
    this.reyes=new MarcadorReyes(act)
    this.helm=new Helm(byId('helm'))
    addEventListener('resize',()=>{this.fitStreet();this.dial.measure()})
    byId('tips').addEventListener('click',e=>{
      const button=e.target.closest('button')
      if (button)act(button.dataset.hint)
    })
    byId('radar').onclick=byId('navigation').onclick=()=>act('map')
    byId('credit').onclick=e=>{if(e.target.nodeName==='BUTTON')act('data')}
    byId('audio').onclick=()=>act('sound')
    byId('pauseBtn').onclick=()=>act('pause')
    byId('screen').onclick=()=>act('fullscreen')
  }
  audio(enabled){
    htmlIcon(byId('audio'),enabled?'sound':'mute')
    byId('audio').setAttribute('aria-pressed',String(!!enabled))
  }
  // Show pad buttons in place of keys while a gamepad is the active device.
  device(kind){
    const pad=kind==='pad'
    if(pad===!!this.pad)return
    this.pad=pad
    document.body.classList.toggle('padInput',pad)
    if(this.sim && !byId('pause').hidden)this.pauseHelp()
    this.labels()
    this.fitStreet()
  }
  pauseHelp(){
    const el=byId('activityHelp'),touch=this.touch?.matches
    const {voyage,roomState}=this.sim
    let text=''
    if(this.sim.kart){
      text='En la vuelta guiada, frena en los dos stop. Gira para salir de la guía y tomar los desvíos del circuito. '+(
        this.pad?'RT acelera, LT frena y A te deja bajar. Pulsa → para cambiar de modo.':
        touch?'Pulsa gas para avanzar y mantén el freno en las paradas. Toca la guía para cambiar de modo.':
        'W acelera, S o Espacio frenan. Pulsa U para cambiar de modo y F para bajar.')
    }else if(this.sim.bike){
      text=this.pad?'RT pedalea y LT frena. Mantén LB para esprintar y B girando para derrapar. Usa ↓ como timbre, → para seguir el carril bici y A para bajar.':
        touch?'Pedalea con ↑ o usa el esprint. Pulsa Mano para parar, o mantenlo girando para derrapar, y el botón de caminar para bajar y aparcar la bici.':
        'W pedalea y Mayús esprinta. Gira con A y D. S frena y Espacio bloquea la rueda trasera: mantenlo girando para derrapar. B toca el timbre, L enciende la luz y U sigue el carril bici. F aparca la bici y R la devuelve.'
    }else if(roomState?.practica){
      text=entrenamientoHelp(roomState.practica,this.pad,touch)
    }else if(this.sim.penalties){
      text='Lanza cinco penaltis. El primero es a puerta vacía. Luego fíjate en el portero y apunta al otro lado. Si te pasas de fuerza, el balón sube más. '+(this.pad?
        'Apunta con la palanca izquierda o la cruceta. Mantén A y suelta en verde. Y cambia la vista y guarda la foto al final. X reinicia y B sale.':
        touch?'Toca la portería donde quieras apuntar. Mantén Chutar y suelta en verde. Al terminar elige Foto o Revancha.':
        'Apunta con las flechas, WASD o el ratón. Mantén Espacio y suelta en verde. V cambia la vista, R reinicia, K guarda la foto y F sale.')
    }else if(this.sim.rayuela){
      text='Salta hasta el 10 sin pisar la casilla de la piedra y recógela al volver. Apoya los dos pies en las casillas dobles y en la salida. '+(this.pad?
        'B lanza, salta con un pie y recoge. ↑ salta con los dos. Y cambia de vista, X repite y A sale.':
        touch?'Pulsa Lanzar al pasar por el centro. Elige Un pie o Dos pies para cada salto. Pulsa Recoger al volver.':
        'Espacio lanza, salta con un pie y recoge. G salta con los dos. V cambia de vista, R repite y F sale.')
    }else if(this.sim.cometa){
      text='Lleva el sol de la cometa al centro de cada aro. Al acertar los cinco puedes volar libremente. '+
        (this.pad?'Usa la palanca izquierda o la cruceta. Y cambia de vista, X reinicia y A sale.':touch?
          'Dirige la cometa con la palanca. Toca la cámara para mirar desde el mar o desde la arena.':
          'Usa las flechas o WASD. V cambia de vista, R reinicia y F sale.')
    }else if(this.sim.damas){
      text='Captura tantas piezas como puedas en cada turno. Al llegar al otro extremo consigues una dama. '+
        (this.pad?'Elige con la cruceta y pulsa A. B vuelve a la plaza.':touch?
          'Toca una ficha y después su destino.':'Usa las flechas y Espacio o pulsa sobre la mesa. F vuelve a la plaza.')
    }else if(this.sim.weighing){
      text='Iguala el peso de cada pedido con un máximo de seis piezas. '+(this.pad?
        'Elige con ← y →. Pulsa A para añadir o entregar, ↓ para deshacer, X para vaciar y B para salir.':
        touch?'Toca una fruta para añadirla al plato. Usa Deshacer para quitar la última pieza. Toca Entregar al acertar el peso.':
        'Añade fruta con 1, 2 y 3 o elige con ← y → y pulsa Espacio. ↓ deshace, R vacía el plato, Espacio entrega el pedido y F sale.')
    }else if(this.sim.skate){
      text='Salta en las cuatro rampas de El Ocho. '+(this.pad?
        'B salta y ↑ hace un kickflip. Inclina la palanca a un lado al saltar para girar la tabla. Pulsa → para patinar libremente, X para repetir y A para salir.':
        touch?'Pulsa Saltar o Kickflip. Inclina la palanca a un lado al saltar para girar la tabla. Toca Guiada para patinar libremente y ↻ para repetir.':
        'Espacio salta y G hace un kickflip. Añade A o D para girar la tabla. Cambia a libre con U. Usa W y S para impulsarte y frenar, R para repetir y F para salir.')
    }else if(voyage){
      text=this.pad?'Palanca izquierda para ajustar la vela y girar. B frena y → activa el piloto. Al llegar, pulsa ↑ para volver a pie.':
        touch?'Mueve la palanca arriba o abajo para ajustar la vela y a los lados para girar. Toca Piloto para seguir las boyas. Al llegar, puedes volver a pie.':
        'W y S ajustan la vela. A y D mueven el timón. Espacio frena y U activa el piloto. Al llegar, pulsa G para volver a pie.'
    }else if(roomState?.listening){
      text=this.pad?'A pone en pausa el ensayo o lo reanuda. Y cambia de vista. ← y → destacan un instrumento. B te levanta de la butaca.':
        touch?'Pulsa la cámara para ver a un músico de cerca. Elige a quién escuchar con las flechas y pulsa Volver para levantarte.':
        'Espacio pausa y reanuda. Cambia de vista con V y de instrumento con ← y →. Pulsa R para repetir y F para levantarte.'
    }else if(roomState?.conductor && roomState.playing){
      text=this.pad?'A empieza y marca los pulsos. Ajusta el tempo con ↑ y ↓. Con ← y → destaca una voz. Y cambia de vista, X reinicia y B deja la batuta.':
        touch?'Pulsa Empezar. Marca el pulso cuando se ilumine cada número. Ajusta el tempo con + y − y destaca una voz con las flechas.':
        'Espacio empieza y marca cada pulso. ↑ y ↓ ajustan el tempo. ← y → destacan una voz. V cambia de vista, R reinicia y F deja la batuta.'
    }else if(roomState?.piano && roomState.playing){
      text=this.pad?'Elige la nota con ← y → y toca con A. Usa ↑ para la octava y ↓ para el pedal. Pulsa X para escuchar o ensayar y B para dejar el piano.':
        touch?'Desliza un dedo por las teclas o toca un acorde con varios dedos. Pulsa Escuchar y después sigue las teclas verdes a tu ritmo.':
        'Toca las blancas con 1 a 8 y las negras con W, E, T, Y, U. Cambia de octava con ↑ o ↓. Pulsa G para el pedal, R para escuchar o ensayar y F para dejar el piano.'
    }
    el.hidden=!text
    write(el,text)
  }
  // Un nombre largo de calle aparta primero la barra de teclas centrada, si
  // a su derecha queda sitio, y solo se parte en más líneas con lo que falte.
  fitStreet(){
    const street=byId('street'),bar=byId('tips')
    street.style.maxWidth=''
    bar.style.marginLeft=''
    const tips=bar.getBoundingClientRect(),name=street.getBoundingClientRect()
    if(!tips.width || name.left>=tips.left || name.bottom<=tips.top || name.top>=tips.bottom)return
    const over=name.right+14-tips.left
    if(over<=0)return
    const foot=byId('footStatus').getBoundingClientRect()
    const room=(foot.width?foot.left:innerWidth)-14-tips.right
    const shift=Math.max(0,Math.min(over,room))
    if(shift)bar.style.marginLeft=shift+'px'
    if(over>shift)street.style.maxWidth=Math.max(110,tips.left+shift-name.left-14)+'px'
  }
  labels(){
    labelKeys(byId('hud'),!!this.pad)
    labelKeys(byId('choices'),!!this.pad)
  }
  note(message,duration=2700) {
    clearTimeout(this.timer)
    const el=byId('toast')
    write(el,this.pad?padNotice(message):this.touch?.matches?touchNotice(message):message)
    el.hidden=false
    this.timer=setTimeout(()=>el.hidden=true,duration)
  }
  toggle() {
    this.hidden=!this.hidden
    document.body.classList.toggle('clean',this.hidden)
    if(this.hidden)this.dial.release()
    if(this.hidden)this.note('Interfaz oculta. H para mostrarla',2400)
    else byId('toast').hidden=true
  }
  encounter(cronica){
    if(this.hidden)return
    const {contact,message}=this.sim.neighbours
    const balloon=byId('dialogue')
    const visible=!!(contact || message)
    if(balloon.hidden===visible)balloon.hidden=!visible
    const invita=!!(visible && cronica?.invitacion)
    if(visible && (this.lastTalk!==message || this.lastContact!==contact || this.invita!==invita)){
      write(byId('words'),message?message.who.entry.line:'Saludar otra vez')
      byId('invite').hidden=!invita
      balloon.classList.toggle('speaking',!!message)
      balloon.title=invita?'Ver el plan de la faluca':'Volver a saludar (B a pie)'
    }
    this.invita=invita
    this.lastTalk=message
    this.lastContact=contact
  }
  // Señalar que la instrucción del GPS es otra, no que queden menos metros.
  // La primera de cada destino solo se anota. En una ruta con paradas, la
  // siguiente sí se señala. Sin ruta todavía no hay instrucción que comparar.
  turnChanged(nav,text,at){
    const {sim}=this
    if(nav.hidden){
      this.turnText=null
      nav.classList.remove('flash')
      return
    }
    if(!text)return
    const same=this.turnGoal===sim.goal || sim.tour?.index>0
    // Dos giros seguidos pueden leerse igual. En la misma ruta los
    // distingue su sitio. Al recalcularla solo cuenta lo que se lee.
    const next=text!==this.turnText || this.turnRoute===sim.route && at!==this.turnAt
    if(next && same && this.turnText)highlight(nav)
    this.turnText=text;this.turnAt=at
    this.turnGoal=sim.goal;this.turnRoute=sim.route
  }
  bind(sim,atlas) {
    this.sim=sim;this.atlas=atlas
    const map=sim.city.map
    const attr='© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    const extra=map.source==='tiles'?' · <a href="https://www.openmaptiles.org" target="_blank" rel="noopener">© OpenMapTiles</a>':''
    const mdt=map.heights?.mdt?' · <a href="https://www.scne.es/" target="_blank" rel="noopener" title="Obra derivada del IGN">PNOA · MDT05 CC BY 4.0 scne.es</a>':''
    byId('credit').innerHTML=(map.source==='local'?'<button>Plano aproximado · Cartografía</button>':attr+extra)+mdt
    byId('mapCredit').innerHTML=attr+extra+' · ODbL'
    byId('housingSource').hidden=!sim.city.survey
    byId('extraCredit').innerHTML=extra
    write(byId('source'),map.source==='local'?'Plano aproximado':'OpenStreetMap')
    write(byId('mapButton'),map.source==='local'?'Plano local':'OpenStreetMap')
    this.last=''
    this.turnText=null
    this.elapsed=0
    this.update(0,true)
  }
  update(dt,force=false) {
    if(this.hidden&&!force && !this.sim.uvas && !this.sim.pesca && !this.sim.cabalgata &&
      !document.body.classList.contains('cabalgata') &&
      !document.body.classList.contains('pesca') && !document.body.classList.contains('uvas'))return
    const sim=this.sim, car=sim.car, rider=sim.rider, walking=!sim.drive&&!rider
    mostrarUvas(sim.uvas,this.pad,this.touch?.matches)
    mostrarPesca(sim.pesca,this.pad,this.touch?.matches)
    if(sim.cabalgata || this.reyes.visible)this.reyes.update(sim)
    if(sim.uvas || sim.pesca || sim.cabalgata)return
    this.instrument.update(sim)
    this.percussion.update(sim)
    this.baton.update(sim.roomState,this.pad,this.touch?.matches)
    this.piano.update(sim,this.pad,this.touch?.matches)
    this.skate.update(sim.skate,this.pad,this.touch?.matches)
    this.dogs.update(sim.agility,this.pad,this.touch?.matches)
    this.hops.update(sim.rayuela)
    this.penalties.update(sim.penalties,this.pad,this.touch?.matches)
    this.deporte.update(sim.roomState?.practica,this.pad,this.touch?.matches)
    this.scale.update(sim.weighing)
    this.damas.update(sim.damas,this.pad,this.touch?.matches)
    mostrarCometa(sim.cometa,this.pad,this.touch?.matches)
    this.helm.update(sim.voyage,this.pad,this.touch?.matches)
    document.body.classList.toggle('playing',!!(sim.penalties||sim.rayuela||sim.weighing||sim.damas||sim.music||sim.roomState?.playing||sim.roomState?.practica))
    const passenger=sim.passenger
    const looking=!!sim.camera.scope,optic=byId('optics')
    const reading=!!sim.camera.scope?.lens.placa,binoculars=looking && !reading
    const hud=byId('hud')
    if(reading && !hud.classList.contains('placa'))byId('toast').hidden=true
    hud.classList.toggle('placa',reading)
    hud.classList.toggle('teatro',!!sim.camera.titeres)
    hud.classList.toggle('primerPlano',!!(sim.camera.torculo || sim.camera.recuerdo59))
    if(optic.hidden===binoculars)optic.hidden=!binoculars
    if(binoculars)write(optic.lastElementChild,scopeReading(sim.camera))
    const training=sim.training,panel=byId('runPanel')
    if(panel.hidden===!!training)panel.hidden=!training
    if(training){
      const {meters,progress,finish,time,started,partial,split}=training
      const touch=matchMedia('(pointer:coarse)').matches
      write(byId('runTime'),trialTime(time))
      write(byId('runMeters'),Math.floor(progress)+' / '+meters+' m')
      const last=split && time-partial<3.12
      const run=touch?'Palanca a fondo':'Mayús + W'
      write(byId('runLabel'),finish?'Meta':last?split*100+' m · '+trialTime(partial):started?(meters===100?'Calle 4':'Calle 1'):run)
      write(byId('runAction'),(touch?'':'U · ')+(finish?'Repetir':'Salir'))
      panel.classList.toggle('finished',finish)
      byId('runLine').firstElementChild.style.transform='scaleX('+progress/meters+')'
    }
    // Derrapando, el marcador cuenta también la velocidad de lado.
    const deriva=sim.drive && sim.car.chassis?.deriva
    const speed=deriva?Math.hypot(sim.car.speed,sim.car.chassis.side):Math.abs(sim.player.speed)
    this.elapsed=speed>.185?this.elapsed+dt:0
    this.miniWait-=dt;this.slow-=dt;this.dialWait-=dt
    if (!sim.skate && !sim.agility && !sim.cometa && !sim.penalties && (this.miniWait<=0 || force)) {
      // Waiting at the kerb doesn't change the street plan. Check the
      // camera and navigation often so movement is reflected straight away.
      const yaw=sim.voyage?.yaw??sim.camera.yaw
      if(force || sim.voyage || sim.time>=this.nextMini || speed>.05 || this.miniGoal!==sim.goal ||
         this.miniRoute!==sim.route || Math.abs(yaw-this.miniYaw)>.001 || sim.room!==this.miniRoom){
        this.atlas.mini(byId('mini'),sim)
        this.miniGoal=sim.goal;this.miniRoute=sim.route;this.miniRoom=sim.room
        this.miniYaw=yaw
        this.nextMini=sim.time+.75
      }
      this.miniWait=sim.voyage?1/15:1/25
    }
    const display=passenger?'passenger':walking?'walk':rider?sim.bike?'bike':sim.kart?'kart':'scooter':sim.view===2?'cockpit':'drive'
    document.body.classList.toggle('inside',sim.view===2)
    if (display!==this.last || force){
      this.last=display
      document.body.classList.toggle('walking',walking)
      document.body.classList.toggle('passenger',!!passenger)
      document.body.classList.toggle('cockpit',display==='cockpit'||!!rider)
      document.body.classList.toggle('scooting',!!rider)
      byId('sprintBike').hidden=!sim.bike
      byId('bellTouch').hidden=walking
      byId('bellTouch').setAttribute('aria-label',rider && !sim.kart?'Timbre':'Claxon')
      byId('footStatus').hidden=!walking
      byId('meter').hidden=walking
      htmlIcon(byId('enterTouch'),walking?'car':'walk')
      this.slow=0
      this.dialWait=0
      // La esfera no se ve a pie, en cabina ni sobre dos ruedas.
      this.dial.measure()
      if(walking || rider || display==='cockpit')this.dial.release()
    }
    if(this.dialWait<=0&&!walking) {
      this.dialWait=1/30
      if(!rider && display!=='cockpit')this.dial.draw(car.rev)
      write(byId('speed'),Math.round(speed*3.6))
      write(byId('gear'),sim.bike?'BICI':sim.kart?'KART':rider?'PATINETE':car.reverse>0?'R':speed<.14?'N':car.speed<0?'R':car.gear)
    }
    const sensor=sim.drive && !car.bus && car.sonar
    const sonar=byId('sonar')
    sonar.hidden=!sensor
    if(sensor && sensor.ranges!==this.ranges){
      this.ranges=sensor.ranges
      const d=sensor.d
      write(sonar.lastElementChild,d<.235?'ALTO':d<1.86?d.toFixed(1).replace('.',',')+' m':'Atrás')
      for(let i=0;i<5;i++){
        const a=sensor.ranges[i]
        sonar.children[1].children[i].style.background=a<.433?'#ff634e':a<1.048?'#ffd253':a<1.86?'#63ecaf':'#95b3c352'
      }
    }
    const flash=sim.drive && (sim.time*1.41)%1<=.52
    const indicator=car.signal||car.indicated
    // On a touch screen the two arrows stay in view, dimmed, as the switches.
    const manual=!!this.touch?.matches && !!sim.drive
    for(const [id,side] of [['turnLeft',-1],['turnRight',1]]){
      const lit=flash && (car.hazards || indicator*side>0),el=byId(id)
      el.hidden=!lit && !manual
      // Sin pantalla táctil son sólo los testigos del cuadro.
      el.tabIndex=manual?0:-1
      el.classList.toggle('off',!lit)
    }
    byId('hazardTouch').hidden=!manual
    byId('hazardTouch').classList.toggle('off',!(car.hazards && flash))
    if (this.slow<=0 || force) {
      this.slow=.15
      const {area,name}=sim.location
      write(byId('street'),name); write(byId('district'),area)
      write(byId('clock'),formatTime(sim.hour))
      htmlIcon(byId('dayIcon'),dayIcon(sim.hour))
      const offer=sim.boarding,activity=sim.walker.bench,exercise=activity?.seat.exercise
      byId('exerciseHint').hidden=!exercise || activity.rising
      const jump=exercise?'Parar':activity?'Salir':'Saltar'
      write(byId('brakeTouch'),passenger?'×6':walking?jump:sim.kart?'Freno':'Mano')
      byId('onBoard').hidden=!passenger
      if(passenger){
        const {bus,train,wait,called,next,remaining}=passenger
        const title=passenger.title.split(' · ')
        write(byId('serviceBadge'),title[0])
        write(byId('serviceName'),!bus && !train?(called?'Deteniéndose':'Destino'):(passenger.alight && !called?'Bajar en '+passenger.alight.name:(called?'Parada solicitada':wait?'En parada':'Próxima parada')+' · '+title[1]))
        write(byId('nextStop'),wait?passenger.stop.name:next?.name||'Fin de línea')
        write(byId('stopDistance'),wait?'':asDistance(remaining))
        byId('onBoard').classList.toggle('requested',!!called)
        byId('doorHint').classList.toggle('requested',!!called)
        write(byId('walkMode'),train?'Tren turístico':bus?'Surbus':'Taxi')
        write(byId('walked'),Math.round(speed*3.6)+' km/h')
      }else if(walking){
        byId('doorHint').classList.remove('requested')
        write(byId('walkMode'),reading?'Paseo de la Fama':walkMode(sim,speed,looking))
        const progress=sim.ride?Math.ceil(sim.ride.until-sim.time)+' s':asDistance(sim.distanceWalked)
        write(byId('walked'),exercise?(activity.rising?'Terminando…':'Avanza para acelerar'):progress)
      }
      const doorway=sim.doorway,door=byId('doorHint')
      const ride=sim.canRide || !!sim.ride
      const canUse=walking && !sim.cometa && !sim.room && !sim.ride && !passenger && !sim.walker.onDeck && !looking && !sim.skate && !sim.agility && !sim.weighing && !sim.rayuela && !sim.penalties && !sim.voyage
      byId('scooterTouch').hidden=!canUse
      const cycle=canUse && !offer && sim.bikePickup
      const pickup=cycle || canUse && !sim.nearCar && !doorway && !offer && !ride && sim.nearbyRide
      const pickName=cycle?cycle===sim.parkedBike?'Volver a la bici':'Coger bicicleta':
        pickup===sim.parkedRide?'Volver al patinete':'Coger patinete'
      const free=canUse && !pickup && !ride && !doorway && !offer && !sim.nearCar && !sim.canBoard
      const star=reading || free && sim.nearbyStar
      const scope=reading?'Volver al paseo':star?'Ver estrella':looking?'Dejar prismáticos':free && sim.nearbyScope?'Usar prismáticos':''
      const seat=activity?.seat||(free && sim.nearbyBench?.seat)
      const seatIcon=seat?.exercise?'exercise':seat?.swing?'swing':seat?.cafe?'cafe':seat?.bars?'music':'bench'
      const bench=seatAction(seat,activity)
      const uvas=sim.juntoReloj,pesca=sim.juntoPesca
      const vitrina=free && sim.juntoAl59
      const taller=free && sim.nearbyPress
      const canicas=free && sim.nearbyMarbles
      const peonza=free && sim.nearbyTop
      const cromos=free && sim.nearbyStickers
      const chicles=free && sim.nearbyGumballs
      const titeres=free && sim.nearbyPuppets
      const llave=free && sim.nearbyValve
      const abierta=llave && sim.riego?.toma===llave && sim.time<sim.riego.fin
      const lever=vitrina?letrero59(sim):titeres?señalTiteres(sim):taller?señalTaller(sim):canicas?señalCanicas(sim):
        peonza?señalPeonza(sim):cromos?señalCromos(sim):chicles?'Girar la manivela':
        llave?abierta?'Cerrar el riego':'Regar '+llave.cultivo:sim.roomAction
      const rayuela=sim.nearbyRayuela,penalty=sim.nearbyPenalty
      const scale=sim.nearbyScale
      const damas=sim.nearbyDamas,cometa=sim.nearbyKite
      const school=sim.nearbySchool,kart=sim.nearbyKart
      const rink=free && sim.nearbyRink
      const course=free && sim.nearbyCourse
      const walk=free && !scope && !bench && !llave && !titeres && !peonza && !canicas && !taller && !vitrina && !cromos && sim.nearbyWalk
      const harbour=sim.nearbyHarbour
      const plan=sim.nearbyPlan
      const portrait=plan?.start.person?plan.start:!plan && free && !scope && !bench && !walk && sim.nearbyEncounter
      byId('enterTouch').dataset.action=cycle && !plan && !pesca && !uvas && !this.accionDiaria?'bike':'enter'
      const use=this.accionDiaria || (pesca?'Pescar con caña':uvas?'Tomar las uvas':portrait?'Ver ficha · '+portrait.name:plan?plan.goal?'Empezar paseo':plan.name:kart?'Conducir el coche de prácticas':school?'Practicar en patinete':penalty?'Jugar a los penaltis':rayuela?'Jugar a la rayuela':damas?'Jugar a las damas':cometa?'Volar la cometa':scale?'Pesar fruta':rink?'Patinar en El Ocho':harbour?'Navegar en la faluca':course?'Jugar con '+course.dog:walk?.label||scope||bench||lever)
      const light=byId('riderLight')
      const lamp=rider||(sim.drive?car:null)
      light.hidden=!lamp
      light.classList.toggle('car',!rider || !!sim.kart)
      if(lamp){
        light.setAttribute('aria-pressed',String(!!lamp.lights))
        const label=sim.bike?'Luz de la bici':rider && !sim.kart?'Luz del patinete':'Faros'
        if(light.title!==label+' (L)'){light.title=label+' (L)';light.setAttribute('aria-label',label)}
      }
      const line=byId('otherLine')
      line.hidden=!(offer?.count>1 || offer?.taxi)
      if(!line.hidden){
        line.dataset.action=offer.taxi?'service':'horn'
        write(line.firstElementChild,offer.taxi?'Y':'B')
        write(line.lastElementChild,offer.taxi?'Conducir taxi':'Otra línea · '+(offer.index+1)+'/'+offer.count)
      }
      const driveBus=byId('driveBus'),assist=byId('lineAssist')
      driveBus.hidden=!offer?.departure
      if(!driveBus.hidden)write(driveBus.lastElementChild,'Conducir L'+offer.departure.line)
      const inBus=sim.drive && car.bus
      assist.hidden=rider?!sim.onCycleTrack:!inBus || !car.work.path
      if(!assist.hidden){
        const on=rider?!!rider.lane:car.work.assist
        write(assist.lastElementChild,rider?.lane?.practica?indicacionVial(rider.lane):
          sim.kart?'Reiniciar vuelta':rider?(rider.lane?.end?'Fin del carril':on?'Siguiendo carril':'Seguir carril'):'L'+car.line+' · '+(on?'Asistida':'Manual'))
        assist.classList.toggle('free',!on)
        assist.setAttribute('aria-pressed',String(on))
        assist.title=sim.kart?(on && !rider.lane.end?'Pasar a dirección manual (U)':'Reiniciar vuelta (U)'):
          'Cambiar asistencia de dirección'
      }
      const service=sim.serviceHint
      door.dataset.action=service?'service':'enter'
      write(door.firstElementChild,service?'Y':'F')
      const exit=sim.room?.exitLabels?.[sim.exitDoor]
      door.hidden=!exit && !doorway && !ride && !offer && !passenger && !service && !pickup && !use
      if(use)write(door.lastElementChild,exercise?use+' · '+(activity.exercise?.reps||0)+' rep.':use)
      else if(service){
        write(door.lastElementChild,service)
        door.classList.toggle('requested',!!car.work?.due || !!car.work?.waiting)
      }else if(passenger)write(door.lastElementChild,!passenger.bus && !passenger.train?(passenger.called?'Continuar':'Bajar del taxi'):passenger.wait?'Bajar aquí':passenger.called?'Cancelar aviso':'Pedir parada')
      else if(offer)write(door.lastElementChild,offer.label)
      else if(ride)write(door.lastElementChild,sim.ride?'Bajar de la noria':'Subir a la noria')
      else if(cycle && sim.bikeTarget!=null)write(door.lastElementChild,pickName)
      else if(doorway)write(door.lastElementChild,'Entrar · '+doorway.label)
      else if(cycle && sim.nearCar)write(door.lastElementChild,'Subir al vehículo')
      else if(exit)write(door.lastElementChild,exit)
      else if(pickup)write(door.lastElementChild,pickName)
      if(walking)htmlIcon(byId('enterTouch'),this.accionDiaria?'today':pesca?'fish':uvas?'bell':portrait?'album':plan?plan.icon:kart?'car':school?'scooter':penalty?'football':rayuela?'rayuela':damas?'damas':cometa?'kite':scale?'scale':rink?'skate':harbour?'sail':course?'paw':walk?'nav':star?'star':scope?'scope':bench?seatIcon:cromos?'album':titeres?sim.camera.titeres?.saltos.length===3?'back':'bell':lever?sim.room?.actionIcon||'valve':passenger?.train||offer?.train?'train':passenger?.bus||offer?.stop?'bus':cycle?'bike':pickup?'scooter':sim.room||doorway||ride?'door':'car')
      if(walking)htmlIcon(byId('footStatus').firstElementChild,passenger?passenger.train?'train':passenger.bus?'bus':'car':reading?'star':looking?'scope':activity?seatIcon:'walk')
      byId('enterTouch').setAttribute('aria-label',use||(pickup?pickName:'Subir o bajar'))
      const main=rider?(rider.exit?'Cancelar':'Bajar'):ride?sim.ride?'Bajar':'Subir a la noria':walking?sim.room?'Salir':doorway?'Entrar':sim.canBoard?'Subir al mirador':sim.canLeaveDeck?'Bajar del mirador':pickup?pickName:sim.nearCar?'Subir':'Recuperar coche':sim.exitRequested?'Cancelar':'Bajar'
      const move=exercise?controls('W/↑','Acelerar','info'):controls('WASD',looking?'Apuntar':walking?'Caminar':sim.bike?'Pedalear':'Conducir','info')
      const hint=reading?controls('F','Volver al paseo','enter')+controls('V',sim.camera.scope.index?'Ver completa':'Ampliar','view'):
        passenger?controls('V','Cámara','view')+controls('M','Mapa','map')+'<span><kbd>Espacio</kbd> Mantén para avanzar ×6</span>':(sim.ride?'':move)+
        (use?controls('F',use,'enter'):walking && !ride && !doorway && !pickup && !sim.room && !sim.nearCar && !sim.canBoard && !sim.canLeaveDeck?(offer || sim.walker.onDeck?controls('R','Recuperar coche','reset'):controls('F','Opciones','enter')):controls('F',main,'enter'))+
        (canUse?controls('G','Patinete','scooter'):rider?controls('B',sim.kart?'Claxon':'Timbre','horn'):'')+
        controls('V',looking?'Aumentos':'Cámara','view')+controls('M','Mapa','map')
      if (hint!==this.hint) {this.hint=hint;byId('tips').innerHTML=hint;this.fitStreet()}
      byId('tips').classList.toggle('fade',!reading && (!!service || !!offer || !!pickup || ride || !!doorway || this.elapsed>3.5 && !passenger && (!walking || !sim.nearCar)))
      if(this.pad)this.labels()
      const nav=byId('navigation')
      nav.hidden=!sim.goal || !!sim.agility || !!sim.room || !!sim.ride || !!passenger || looking
      if(nav.hidden)this.turnChanged(nav)
      else{
        const route=sim.route,turn=nextTurn(route)
        const point=route?.points[Math.min(route.cursor+1,route.points.length-1)] || destination(sim.goal,sim.drive)
        const rotation=turn?turn.angle:angle(heading(at(sim.player),point)-sim.camera.yaw)
        if(!nav.firstChild)nav.innerHTML=icon('up',26)+'<div><div><b></b> <span></span></div><small></small><i></i></div>'
        const recover=!!sim.streetRecovery
        nav.classList.toggle('noExit',recover)
        const tail=sim.lastMetres && (rider || sim.drive)
        const foot=sim.walkPreview || tail && sim.goal.continueOnFoot && sim.goal.parkWalk
        this.turnChanged(nav,recover?'sin salida':foot?'a pie':turn?turn.action+' · '+turn.name:route && 'destino',
          recover || foot?undefined:turn?.at)
        if(recover){
          write(nav.querySelector('b'),'Calle sin salida')
          write(nav.querySelector('span'),'')
          write(nav.querySelector('small'),(this.pad?'X · ':this.touch?.matches?'Pausa → ':'R · ')+'Recuperar coche')
          write(nav.querySelector('i'),'')
          return
        }
        navigationArrow(nav,turn,rotation,!!foot)
        if(foot){
          write(nav.querySelector('b'),asDistance(foot.total))
          write(nav.querySelector('span'),'a pie')
          write(nav.querySelector('small'),sim.goal.activity?sim.goal.name:sim.goal.description)
          write(nav.querySelector('i'),'')
          return
        }
        write(nav.querySelector('b'),asDistance(turn?turn.distance:sim.remaining))
        write(nav.querySelector('span'),turn?turn.action:route?'Hasta el destino':'En línea recta')
        const stop=inBus && car.work.signal?'Semáforo · ':inBus && sim.goal.busStop && car.requested?'Parada solicitada · ':sim.tour?(sim.tour.index+1)+'/'+sim.stopCount+' · ':sim.drive && car.work?.kind==='taxi' && car.work.customer?'Taxi · ':''
        const name=sim.goal.parkWalk && !sim.goal.activity?sim.goal.description:sim.goal.name
        write(nav.querySelector('small'),tail?'Sigue a pie · '+name:stop+(turn?.name||name))
        write(nav.querySelector('i'),turn && !tail?' · '+asDistance(sim.remaining):'')
      }
    }
  }
}
