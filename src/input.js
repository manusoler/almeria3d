import { clamp, len2 } from './math.js'
import { shortcuts } from './teclado.js'
import { PadMenu } from './pad-menu.js'
const actions={KeyO:'air',KeyI:'garage',KeyU:'assist',KeyY:'service',KeyZ:'leftSignal',KeyX:'rightSignal',KeyJ:'hazards',Comma:'leftSignal',Period:'rightSignal',KeyG:'scooter',KeyF:'enter',KeyE:'enter',KeyV:'view',KeyC:'view',KeyR:'reset',KeyM:'map',
  Escape:'pause',KeyP:'pause',KeyH:'hud',KeyN:'sound',KeyK:'photo',KeyB:'horn',KeyT:'time',KeyL:'lights',Space:'jump'}
const controls=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',
  'ShiftLeft','ShiftRight','KeyQ','Space',...Object.keys(actions)])
const guitarKeys={ArrowLeft:'chordPrev',ArrowRight:'chordNext',ArrowUp:'strumUp',ArrowDown:'strum',
  Space:'strum',KeyR:'arpeggio',Backspace:'silence'}
for(let i=1;i<=6;i++)guitarKeys['Digit'+i]=guitarKeys['Numpad'+i]='string'+i
const guitarPad={enter:'pluck',jump:'enter',reset:'strum',view:'arpeggio',
  scooter:'cursorUp',horn:'cursorDown',service:'chordPrev',assist:'chordNext'}
const pianoKeys={ArrowLeft:'lowerKey',ArrowRight:'higherKey',ArrowUp:'octave',ArrowDown:'octave',
  KeyG:'pedal',KeyR:'lesson',Backspace:'silence',Space:{piano:'Space',pick:true}}
for(const [relative,key] of shortcuts.entries()){
  const codes=Number(key)?['Digit'+key,'Numpad'+key]:['Key'+key]
  for(const code of codes)pianoKeys[code]={piano:code,relative}
}
const pianoPad={enter:{piano:'pad',pick:true},jump:'enter',reset:'lesson',scooter:'octave',
  horn:'pedal',service:'lowerKey',assist:'higherKey'}
const dogKeys={ArrowLeft:'service',KeyA:'service',ArrowRight:'assist',KeyD:'assist',KeyG:'parkWalk'}
const barKeys={ArrowLeft:'barLeft',ArrowRight:'barRight',Space:'strike',KeyR:'echo',Backspace:'freePlay',KeyG:'birdWalk'}
for(let i=1;i<=8;i++)barKeys['Digit'+i]=barKeys['Numpad'+i]='bar'+i
const barPad={enter:'strike',jump:'enter',reset:'echo',service:'barLeft',assist:'barRight',horn:'freePlay',scooter:'birdWalk'}
const batonKeys={Space:'beat',ArrowUp:'faster',KeyW:'faster',ArrowDown:'slower',KeyS:'slower',
  ArrowLeft:'prevPart',KeyA:'prevPart',ArrowRight:'nextPart',KeyD:'nextPart'}
const batonPad={enter:'beat',jump:'enter',scooter:'faster',horn:'slower',service:'prevPart',assist:'nextPart'}
const scaleKeys={ArrowLeft:'fruitLeft',KeyA:'fruitLeft',ArrowRight:'fruitRight',KeyD:'fruitRight',
  ArrowDown:'undoFruit',Backspace:'undoFruit',KeyR:'clearFruit',KeyG:'parkWalk',Space:'weigh'}
for(let i=1;i<=3;i++)scaleKeys['Digit'+i]=scaleKeys['Numpad'+i]='fruit'+(i-1)
const scalePad={enter:'weigh',jump:'enter',reset:'clearFruit',scooter:'parkWalk',service:'fruitLeft',assist:'fruitRight',horn:'undoFruit'}
const damasKeys={ArrowLeft:'damasIzq',KeyA:'damasIzq',ArrowRight:'damasDer',KeyD:'damasDer',
  ArrowUp:'damasArriba',KeyW:'damasArriba',ArrowDown:'damasAbajo',KeyS:'damasAbajo',
  KeyR:'damasOtra',Space:'damasElegir',Enter:'damasElegir'}
const damasPad={enter:'damasElegir',jump:'enter',reset:'damasOtra',
  service:'damasIzq',assist:'damasDer',scooter:'damasArriba',horn:'damasAbajo'}
const presas={ArrowLeft:'presaIzq',KeyA:'presaIzq',ArrowUp:'presaArriba',KeyW:'presaArriba',
  ArrowRight:'presaDer',KeyD:'presaDer',ArrowDown:'presaBajar',KeyS:'presaBajar'}
// En las actividades A hace la acción principal y B sale. La faluca
// conserva A para volver a tierra: B es allí el freno, como al conducir.
const fuerza={enter:'jump',jump:'enter'}
const keysByMode={
  cabalgata:{Space:'enter',Enter:'enter',KeyG:'bajarReyes',Backspace:'salirReyes',ArrowLeft:'anteriorReyes',ArrowRight:'siguienteReyes',ArrowUp:'rey',ArrowDown:'ritmoReyes'},
  pesca:{Space:'enter',Enter:'enter',Backspace:'salirPesca'},uvas:{Space:'enter',Enter:'enter',Backspace:'salirUvas'},damas:damasKeys,escalada:presas,penaltis:{Space:{penalty:'key',pressed:true}},balanza:scaleKeys,agility:dogKeys,bars:barKeys,piano:pianoKeys,batuta:batonKeys,guitar:guitarKeys}
export const padByMode={
  cabalgata:{jump:'salirReyes',lights:'bajarReyes',service:'anteriorReyes',assist:'siguienteReyes',scooter:'rey',horn:'ritmoReyes'},
  pesca:{jump:'salirPesca'},uvas:{jump:'salirUvas'},damas:damasPad,rayuela:fuerza,monopatin:fuerza,cometa:fuerza,agility:{...fuerza,scooter:'parkWalk'},crossfit:fuerza,futbolin:fuerza,billar:fuerza,karaoke:fuerza,dardos:fuerza,escalada:{...fuerza,scooter:'presaArriba',horn:'presaBajar',service:'presaIzq',assist:'presaDer'},
  penaltis:{enter:{penalty:'pad',pressed:true},jump:'enter'},balanza:scalePad,bars:barPad,piano:pianoPad,batuta:batonPad,guitar:guitarPad}
// Standard gamepad layout. The bumpers are held to run and to look back,
// so they must not also switch a mode. Those two go on the D-pad.
export const padActions=[[0,'enter'],[1,'jump'],[2,'reset'],[3,'view'],[8,'map'],[9,'pause'],
  [10,'hazards'],[11,'lights'],[12,'scooter'],[13,'horn'],[14,'service'],[15,'assist']]
export const firstPad=pads=>{
  if(!pads?.length)return
  let first
  for(let i=0;i<pads.length;i++){
    const pad=pads[i]
    if(!pad?.connected)continue
    if(pad.mapping==='standard')return pad
    first??=pad
  }
  return first
}
function sticks(pad,umbral){
  if(pad.mapping==='standard')for(let i=0;i<4;i++)if(Math.abs(pad.axes[i])>umbral)return true
  return false
}
// Milliseconds a stick click must last to count as a press.
export const heldPress=350
const axis=(p,n)=>+(!!p)-+(!!n)
const dead=v=>Math.abs(v)<.17?0:Math.sign(v)*(Math.abs(v)-.17)/.83
// How hard and how long the pad shakes for a game event, or null.
export function rumbleFor(name,value){
  if(name==='picada')return {strong:.32,weak:.62,ms:222}
  if(name==='carrete')return {strong:.082,weak:.191,ms:69}
  if(name==='campanada')return {strong:.24,weak:.34,ms:164}
  if(name==='kick')return {strong:.14+.317*value,weak:.237,ms:83}
  if(name==='woodwork')return {strong:.496,weak:.726,ms:146}
  if(name==='glove')return {strong:.236,weak:.466,ms:86}
  if(name==='goal')return {strong:.28,weak:.543,ms:185}
  if(name==='board')return {strong:clamp(value*.46,0,.54),weak:.33,ms:72}
  if(name==='pop')return {strong:0,weak:.24,ms:48}
  if(name==='finishSkate')return {strong:.34,weak:.52,ms:156}
  if(name==='bump'){
    const speed=Math.abs(typeof value==='number'?value:value?.speed)||3
    const strong=Math.min(1,.25+speed*.06)
    return {strong,weak:Math.min(1,strong*.7),ms:Math.round(110+strong*170)}
  }
  // An ordinary jump lands softly. Only a drop from a height is felt.
  if(name==='land')return (+value||0)>1.1?{strong:Math.min(.6,value*.4),weak:.3,ms:90}:null
  if(name==='arrived' || name==='discover')return {strong:0,weak:.45,ms:140}
  return null
}
export class Input {
  constructor({act,look,unlock,active,drive,menu,device,scroll,playing,apuntar}) {
    this.keys=new Set()
    // Combinar teclado y tacto al recibir el evento. Al dibujar basta
    // con consultar una vez el estado de cada acción.
    const teclado=this.keyboard=new Set(),holds=this.holds=new Map()
    this.stick=[0,0]
    this.padState=[]
    this.act=act;this.active=active;this.drive=drive
    this.menu=menu;this.padMenu=new PadMenu();this.playing=playing
    this.scroll=scroll
    // Tells the interface which hints to show: pad buttons or keys.
    this.padMode=false
    const keys=()=>{if(this.padMode){this.padMode=false;device?.('keys')}}
    this.usePad=()=>{if(!this.padMode){this.padMode=true;device?.('pad')}}
    // Touch option: the lever also accelerates and brakes while driving.
    this.stickDrive=false
    this.vibration=true
    this.handheld=globalThis.matchMedia?.('(hover:none) and (pointer:coarse)')
    this.gesture=null
    // Quien usa el teclado necesita que el foco lo acompañe por los paneles.
    document.addEventListener('keydown',e=>{
      if(!e.ctrlKey && !e.metaKey && !e.altKey)document.body.classList.add('keyNav')
    },true)
    document.addEventListener('keydown',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey)return
      const mode=playing?.()
      const command=keysByMode[mode]?.[e.code]
      if(!command && !controls.has(e.code))return
      keys()
      if(e.target.matches('input,select,textarea') && e.code!=='Escape')return
      if(e.code==='Space' && e.target.matches('button') && !active())return
      if(!active() && !['Escape','KeyM','KeyP','KeyO'].includes(e.code))return
      e.preventDefault()
      if (e.repeat) return
      if(e.isTrusted)unlock()
      // En el zigzag sirven tanto una pulsación corta entre dos cuadros
      // como mantener la dirección hasta la siguiente señal.
      if(!command || mode==='agility'){
        teclado.add(e.code)
        this.keys.add(e.code)
      }
      const action=command||actions[e.code]
      if(action)act(action)
    })
    document.addEventListener('keyup',e=>{
      teclado.delete(e.code)
      if(!holds.get(e.code)?.size)this.keys.delete(e.code)
      // macOS no avisa de las teclas que se sueltan mientras se mantiene Cmd.
      if(e.key==='Meta'){
        for(const k of teclado)if(!holds.get(k)?.size)this.keys.delete(k)
        teclado.clear()
      }
      if(playing?.()==='penaltis'){
        if(e.key==='Meta')act({penalty:'key',cancel:true})
        if(e.code==='Space')act({penalty:'key',pressed:false})
      }
      if(pianoKeys[e.code]?.piano && playing?.()==='piano')act({piano:e.code})
    })
    document.addEventListener('pointerdown',e=>{
      if(e.isTrusted)unlock()
      document.body.classList.remove('padNav','keyNav')
      keys()
    },{passive:true,capture:true})
    for(const btn of document.querySelectorAll('[data-action]')){
      const use=()=>act(btn.dataset.action,true)
      if(!btn.hasAttribute('data-press'))btn.onclick=use
      else{
        // La orden responde al segundo dedo mientras el primero sigue
        // en la palanca. Con teclado y lector de pantalla se usa el clic.
        btn.addEventListener('pointerdown',e=>{
          if(btn.disabled || e.button!==0)return
          e.preventDefault()
          use()
        })
        btn.onclick=e=>{if(!e.detail)use()}
      }
    }
    // En iPhone, mantener pulsado inicia la lupa, la selección o el menú del
    // sistema antes de que el juego lo impida. Estas zonas sólo usan punteros,
    // así que se puede anular el toque sin perder ningún clic.
    for(const el of document.querySelectorAll('[data-hold],[data-press],#joystick,#scene,#planB,#atlas,#garageSpin,'+
      '#airDrag,#airJoystick,#airLift button,#pluckArea,#strikeArea,#pianoKeys,#penaltyAim,#penaltyKick'))
      el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
    document.addEventListener('contextmenu',e=>{
      if(this.handheld?.matches && !e.target.closest?.('input,textarea,pre,#credits a,#dataPage a,.newsLinks a'))e.preventDefault()
    })
    // El navegador sólo genera el clic del primer dedo. Con la palanca o el
    // acelerador pulsados, darlo también al soltar el segundo sobre un botón.
    // Los instrumentos ya atienden por su cuenta a todos los dedos.
    const taps=this.taps=new Map(),target=e=>e.target.closest?.('button,[role="button"]')
    document.addEventListener('pointerdown',e=>{
      const btn=target(e)
      if(e.pointerType!=='touch' || e.isPrimary || !active() || !btn || btn.disabled ||
        btn.hasAttribute('data-press') || btn.hasAttribute('data-hold') || btn.closest('[data-touch="own"]'))return
      taps.set(e.pointerId,{btn,x:e.clientX,y:e.clientY})
    })
    document.addEventListener('pointerup',e=>{
      const tap=taps.get(e.pointerId)
      taps.delete(e.pointerId)
      if(tap && active() && tap.btn.isConnected && !tap.btn.disabled &&
        Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<24 &&
        tap.btn.contains(document.elementFromPoint(e.clientX,e.clientY)))tap.btn.click()
    })
    document.addEventListener('pointercancel',e=>taps.delete(e.pointerId))
    for(const scene of document.querySelectorAll('#scene,#planB')){
      const puntero=e=>{
        if(this.playing?.()!=='billar' || !apuntar)return false
        const b=scene.getBoundingClientRect()
        apuntar((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,b.width,b.height)
        return true
      }
      scene.addEventListener('pointerdown',e=>{
        if(!active() || this.gesture)return
        this.gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
        scene.setPointerCapture(e.pointerId)
        puntero(e)
      })
      scene.addEventListener('pointermove',e=>{
        const g=this.gesture
        if(!active() || !g || g.id!==e.pointerId)return
        if(puntero(e))return
        const k=e.pointerType==='touch'?.006:.0041
        look((e.clientX-g.x)*k,(e.clientY-g.y)*k)
        g.x=e.clientX;g.y=e.clientY
      })
      const stop=e=>{if(this.gesture?.id===e.pointerId)this.gesture=null}
      scene.addEventListener('pointerup',stop);scene.addEventListener('pointercancel',stop)
      scene.addEventListener('lostpointercapture',stop)
      scene.addEventListener('contextmenu',e=>e.preventDefault())
    }
    // Un pedal puede tener dos dedos encima o compartir acción con una
    // tecla física. Cada liberación afecta solo al apoyo que la originó.
    for (const b of document.querySelectorAll('[data-hold]')) {
      const k=b.dataset.hold
      const ids=holds.get(k)||new Set()
      holds.set(k,ids)
      b.addEventListener('pointerdown',e=>{
        if(b.disabled || e.button!==0 || !active())return
        e.preventDefault();b.setPointerCapture(e.pointerId)
        ids.add(e.pointerId);this.keys.add(k);b.classList.add('held')
        if(k==='Space' && ids.size===1)act('jump')
      })
      const stop=e=>{
        if(!ids.delete(e.pointerId) || ids.size)return
        if(!teclado.has(k))this.keys.delete(k)
        b.classList.remove('held')
      }
      b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('lostpointercapture',stop)
    }
    const joy=document.getElementById('joystick'),knob=joy.firstElementChild
    const move=e=>{
      if(e.pointerId!==this.joyId)return
      const box=joy.getBoundingClientRect(),r=box.width*.36
      const x=(e.clientX-box.x-box.width*.5)/r,z=(e.clientY-box.y-box.height*.5)/r
      const d=Math.max(1,len2(x,z))
      this.stick=[x/d,z/d]
      knob.style.transform='translate('+x*r/d+'px,'+z*r/d+'px)'
    }
    joy.addEventListener('pointerdown',e=>{
      if(this.joyId!=null || e.button!==0 || !active())return
      this.joyId=e.pointerId;joy.setPointerCapture(e.pointerId);move(e)
    })
    joy.addEventListener('pointermove',move)
    const stop=e=>{
      if(e && this.joyId!==e.pointerId)return
      this.joyId=null;this.stick=[0,0];knob.style.transform=''
    }
    joy.addEventListener('pointerup',stop);joy.addEventListener('pointercancel',stop);joy.addEventListener('lostpointercapture',stop)
    this.stopJoystick=stop
    window.addEventListener('focus',()=>{this.blurred=false})
    window.addEventListener('blur',()=>{
      this.blurred=true
      this.waitPad=true
      this.clear()
      if(playing?.()==='piano')act('releasePiano')
      if(playing?.()==='penaltis')act({penalty:'all',cancel:true})
    })
  }
  // Shake the pad in use. Nothing happens with keys, touch or a pad without motors.
  // A phone buzzes on impacts only, and never while a pad is the active device.
  rumble(name,value){
    if(!this.vibration)return
    const effect=rumbleFor(name,value)
    if(!effect)return
    if(!this.padMode){
      if(effect.strong && this.handheld?.matches)try {navigator.vibrate?.(Math.round(effect.ms*.45))}catch{}
      return
    }
    try {
      firstPad(navigator.getGamepads?.())?.vibrationActuator?.playEffect('dual-rumble',
        {duration:effect.ms,strongMagnitude:effect.strong,weakMagnitude:effect.weak})?.catch?.(()=>{})
    }catch{}
  }
  clear(){
    this.keys.clear();this.keyboard.clear();this.taps.clear();this.gesture=null;this.stopJoystick()
    for(const ids of this.holds.values())ids.clear()
    document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
  }
  sample(){
    const down=k=>this.keys.has(k), drive=this.drive()
    let x=0,y=0,rx=0,ry=0,brake=false,sprint=false,back=false,horn=false
    let pad
    if(!this.blurred)try {pad=firstPad(navigator.getGamepads?.())}catch{}
    // El bucle de los paneles solo necesita ir a ritmo de pantalla con mando.
    this.withPad=!!pad
    // El navegador sigue leyendo el mando de una ventana en segundo
    // plano. Al volver, esperar a que el jugador suelte los controles.
    if(this.waitPad && !this.blurred){
      if(pad && (sticks(pad,.17) || pad.buttons.some(b=>b?.pressed) ||
        pad.buttons[6]?.value>.05 || pad.buttons[7]?.value>.05))pad=null
      else this.waitPad=false
    }
    if(this.padState.length && (!pad || this.padIndex!==pad.index)){
      const held=this.padState[0]
      this.padState.length=0
      this.padMenu.reset()
      if(held && this.playing?.()==='piano')this.act({piano:'pad'})
      if(held && this.playing?.()==='penaltis')this.act({penalty:'pad',cancel:true})
    }
    this.padIndex=pad?.index
    // Only the four stick axes count: other layouts rest a trigger at −1.
    if(pad && (pad.buttons.some(b=>b?.pressed) || sticks(pad,.5)))this.usePad()
    const root=pad && this.menu?.()
    if(root){
      // An open panel takes the pad: move the focus, A activates, B closes.
      const press=i=>!!pad.buttons[i]?.pressed
      this.padMenu.move(pad,root)
      // The right stick scrolls the credits or pans the map, the triggers zoom.
      const sx=dead(pad.axes[2]||0),sy=dead(pad.axes[3]||0),zoom=(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0)
      if(sx || sy || Math.abs(zoom)>.05)this.scroll?.(sx,sy,zoom)
      for(const [i,name] of [[0,''],[1,'pause'],[8,'map'],[9,'pause']]){
        if(press(i) && !this.padState[i]){
          if(name)this.act(name)
          else this.padMenu.press(root)
        }
      }
      for(const [i] of padActions)this.padState[i]=press(i)
      // L3 usa una marca de tiempo durante la partida. Si ya estaba
      // pulsado en el menú, esperar a soltarlo antes de empezar a contar.
      if(this.padState[10])this.padState[10]=-1
    }else if (pad) {
      this.padMenu.reset()
      const press=i=>!!pad.buttons[i]?.pressed
      x=dead(pad.axes[0]||0)
      y=drive?(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0):-dead(pad.axes[1]||0)
      rx=dead(pad.axes[2]||0);ry=dead(pad.axes[3]||0)
      brake=press(1);sprint=press(4);back=press(5);horn=press(13)
      const modo=this.playing?.(),shooting=modo==='penaltis',cruceta=shooting || modo==='cometa' || modo==='futbolin' || modo==='billar'
      if(cruceta){
        x+=axis(press(15),press(14))
        y+=axis(press(12),press(13))
      }
      for (const [i,name] of padActions) {
        if(cruceta && i>=12){this.padState[i]=press(i);continue}
        if(shooting && !i && !press(0) && this.padState[0])this.act({penalty:'pad',pressed:false})
        // The left stick is easy to click while steering hard, so its
        // action waits for a deliberate hold.
        if(i===10){
          const now=performance.now()
          if(!press(i))this.padState[i]=0
          else if(!this.padState[i])this.padState[i]=now
          else if(this.padState[i]>0 && now-this.padState[i]>=heldPress){this.act(name);this.padState[i]=-1}
          continue
        }
        if(i===0 && !press(i) && this.padState[i] && this.playing?.()==='piano')this.act({piano:'pad'})
        if(press(i) && !this.padState[i]){
          const mode=this.playing?.()
          this.act(padByMode[mode]?.[name] || name)
        }
        this.padState[i]=press(i)
      }
    }
    const [sx,sy]=this.stick
    const arrows=axis(down('ArrowRight'),down('ArrowLeft'))
    return {
      right:clamp(x+axis(down('KeyD'),down('KeyA'))+dead(sx)+(drive?arrows:0),-1,1),
      forward:clamp(y+axis(down('KeyW')||down('ArrowUp')||down('SprintBike'),down('KeyS')||down('ArrowDown'))-(drive && !this.stickDrive?0:dead(sy)),-1,1),
      turn:drive?0:arrows, lookX:rx, lookY:ry,
      brake:brake||down('Space'), hand:brake||down('Space'), run:sprint||down('SprintBike')||down('ShiftLeft')||down('ShiftRight')||(!drive && len2(sx,sy)>.86),
      back:back||down('KeyQ'), horn:horn||down('KeyB')
    }
  }
}
