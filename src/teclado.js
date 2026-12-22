import { noteNames } from './cuerdas.js'
import { clamp, mix, offset, pose, smooth } from './math.js'

// El eje del piano mira a la derecha del escenario. El frente de la
// primera fila de teclas es Z=0, las cuerdas se extienden hacia −Z.
export const piano={x:-.924,z:-17.548,y:7*.164,a:Math.PI/2,level:.748,pitch:.02346,back:-.169,bench:.571}
export const shortcuts=['1','W','2','E','3','4','T','5','Y','6','U','7','8']
let white=0
export const keyboard=Array.from({length:88},(_,i)=>{
  const note=21+i,black=[1,3,6,8,10].includes(note%12)
  const x=(white-26+(black?0:.5))*piano.pitch
  if(!black)white++
  return {x,black,note,index:note-60,label:noteNames[note%12],octave:Math.floor(note/12)-1}
})
export const keys=keyboard.filter(k=>k.index>=0 && k.index<=24)
const frame=(x,z)=>offset([piano.x,piano.z],x,z,piano.a)
export function pianoPose(room){
  const [u,v]=room.point(piano.x,piano.z)
  return pose(u,room.y+piano.y,v,room.yaw+piano.a)
}

// Brisa de levante. Ocho compases de 6/8. Cada entrada indica la tecla
// de la melodía, su duración en corcheas y, a veces, el bajo del pulso.
export const score=[
  [14,2,2],[17,1],[21,2,9],[19,1],
  [17,3,10],[14,2,5],[12,1],
  [16,2,0],[19,1],[22,2,7],[21,1],
  [19,3,0],[16,3,4],
  [17,2,5],[19,1],[21,2,0],[24,1],
  [22,3,10],[19,2,5],[17,1],
  [16,2,9],[14,1],[13,2,4],[16,1],
  [14,6,2]
]
const beat=.327
const empty=()=>({playing:false,piano:true,wide:false,pedal:false,cursor:0,selecting:false,octave:0,mode:'free',
  index:0,held:new Map(),keys:keys.map(()=>null),fingers:[null,null],bass:0})
const guided=s=>s.mode==='follow' || s.mode==='listen'
export const nextNote=s=>guided(s)?score[s.index][0]:null

// Cada tecla gira sobre su apoyo trasero. El estado que usa una cámara
// se mantiene estable durante las demás pasadas del mismo fotograma.
export function keyDepth(s,i,time){
  const k=s?.keys[i]
  return k?smooth(0,.034,time-k.down)*(1-smooth(0,.097,time-k.up)):0
}
// Una mano por registro. El desplazamiento parte de la posición que
// tenía en el instante del ataque, también en pasajes muy rápidos.
export function fingertip(s,side,time){
  const move=s.fingers[side>0?1:0]
  const i=move?.i??(side>0?19:4)
  const {x,black}=keys[i]
  const press=keyDepth(s,i,time)
  const to=[x,piano.level+(black?.016:0)+.032-.039*press,black?-.103:-.042]
  if(!move)return to
  const t=smooth(0,.069,time-move.start)
  to[1]+=.021*4*t*(1-t)
  return to.map((v,k)=>mix(move.from[k],v,t))
}

function release(sim,source){
  const s=sim.roomState,n=s.held.get(source)
  if(n==null)return
  s.held.delete(source)
  if([...s.held.values()].includes(n))return
  const k=s.keys[n]
  s.keys=s.keys.slice()
  s.keys[n]={down:k.down,up:Math.max(k.down+.096,sim.time)}
  sim.event('pianoRelease',n+60)
}
function hit(sim,source,n,level=1){
  const s=sim.roomState
  if(s.held.get(source)===n)return
  release(sim,source)
  if(!keys[n])return
  s.held.set(source,n)
  const right=n>=12
  const from=fingertip(s,right?1:-1,sim.time)
  s.fingers=s.fingers.slice()
  s.fingers[right?1:0]={i:n,start:sim.time,from}
  s.keys=s.keys.slice()
  s.keys[n]={down:sim.time,up:Infinity}
  sim.event('piano',{note:60+n,level,pedal:s.pedal})
}
function bass(sim){
  const s=sim.roomState,n=score[s.index][2]
  if(n==null)return
  hit(sim,'bass',n,.57)
  s.bass=sim.time+beat*(s.index===score.length-1?5.65:2.65)
}

export function silencePiano(sim){
  const s=sim?.roomState
  if(!s?.piano || !s.playing)return
  s.held.clear()
  s.keys=keys.map(()=>null)
  s.fingers=[null,null]
  s.bass=0
  s.pedal=false
  sim.event('pianoStop')
}

function lesson(sim,mode){
  const s=sim.roomState
  silencePiano(sim)
  s.mode=mode
  s.selecting=false
  s.index=0
  if(mode==='free')return
  s.octave=1
  s.cursor=nextNote(s)
  s.next=sim.time+.153
  s.played=false
}

function advanceMotion(s,dt,sim){
  if(!s?.playing)return
  if(s.bass && sim.time>=s.bass){
    release(sim,'bass')
    s.bass=0
  }
  if(s.mode!=='listen')return
  if(s.played && sim.time>=s.lift)release(sim,'song')
  if(sim.time<s.next)return
  if(s.played){
    release(sim,'song')
    if(s.index+1===score.length)return lesson(sim,'follow')
    s.index++
  }
  s.played=true
  s.cursor=nextNote(s)
  hit(sim,'song',s.cursor,.89)
  bass(sim)
  s.next+=score[s.index][1]*beat
  s.lift=s.next-.064
}

export function playPiano(sim,command){
  const s=sim.roomState
  if(!s?.piano || !s.playing)return false
  if(command==='releasePiano')silencePiano(sim)
  else if(command==='view')s.wide=!s.wide
  else if(command==='pedal'){
    s.pedal=!s.pedal
    sim.event('pedal',s.pedal)
  }else if(command==='lesson'){
    lesson(sim,s.mode==='listen'?'follow':s.mode==='follow'?'free':'listen')
  }else if(command==='silence')lesson(sim,'free')
  else if(command==='octave'){
    if(guided(s))return true
    s.octave=1-s.octave
    s.cursor=clamp(s.cursor+(s.octave?12:-12),0,24)
  }else if(command==='lowerKey' || command==='higherKey'){
    s.selecting=true
    s.cursor=clamp(s.cursor+(command==='lowerKey'?-1:1),guided(s)?12:0,24)
    if(s.cursor!==12)s.octave=+(s.cursor>12)
  }else if(command?.piano){
    const {piano:source,absolute,relative,pick}=command
    if(absolute==null && relative==null && !pick){
      release(sim,source)
      return true
    }
    const n=pick?s.cursor:absolute??(s.octave*12+relative)
    if(!keys[n] || s.held.get(source)===n)return true
    if(s.mode==='listen')lesson(sim,'free')
    if(s.mode==='done')s.mode='free'
    hit(sim,source,n)
    s.selecting=!!pick
    if(s.mode!=='follow' && n!==12)s.octave=+(n>12)
    if(s.mode!=='follow' || n>=12)s.cursor=n
    if(s.mode==='follow' && n===nextNote(s)){
      bass(sim)
      if(++s.index===score.length)s.mode='done'
    }
  }else return false
  return true
}

// La proyección de las etiquetas y la pulsación táctil usan el mismo
// objetivo y encuadre que la vista cenital, también al girar el móvil.
const tilt=.937,sn=Math.sin(tilt),cs=Math.cos(tilt),fov=.727
export function keyboardLens(aspect,octave){
  const single=aspect<1.083
  const span=single?.224:.422
  const d=Math.max(.155,span*.5/aspect)/Math.tan(fov/2)
  const x=keys[single?octave*12+6:12].x
  return {x,z:-.083,d,single}
}

export function keyPoint(i,w,h,octave){
  const k=keys[i],lens=keyboardLens(w/h,octave)
  const dz=(k.black?-.117:-.034)-lens.z
  const dy=k.black?.016:0
  const scale=h*.5/Math.tan(fov/2)/(lens.d-dy*sn-dz*cs)
  return [w*.5+(k.x-lens.x)*scale,h*.5+(dz*sn-dy*cs)*scale,piano.pitch*scale]
}
export function pickKey(x,y,w,h,octave){
  const lens=keyboardLens(w/h,octave),unit=2*Math.tan(fov/2)/h
  const v=(h*.5-y)*unit
  for(const black of [true,false]){
    const depth=(lens.d*sn-(black?.016:0))/(sn-v*cs)
    const u=lens.x+(x-w*.5)*unit*depth
    const z=lens.z+(lens.d-depth)*cs-depth*v*sn
    if(z<piano.back || z>(black?-.072:0))continue
    const key=keys.find(k=>k.black===black && Math.abs(k.x-u)<(black?.007:piano.pitch*.5))
    if(key)return key.index
  }
}

export const rehearsal={
  actionIcon:'piano',playAt:'Piano',arrivals:{Piano:[...frame(1.132,.631),Math.atan2(.631,1.132),.19]},
  hint:'Sube al escenario para tocar el piano',
  start:empty,advanceMotion,
  action(s,x,z){
    if(s.playing)return 'Dejar de tocar'
    const [u,v]=offset([0,0],x-piano.x,z-piano.z,-piano.a)
    if(Math.abs(u)<1.618 && v>-.178 && v<1.483)return 'Tocar el piano'
  },
  operate(s,sim){
    if(s.playing){
      silencePiano(sim)
      Object.assign(s,empty())
    }else s.playing=true
  },
  playView(hour,aspect,s){
    const at=(u,y,v)=>{
      const [x,z]=this.point(...frame(u,v))
      return [x,this.y+piano.y+y,z]
    }
    if(s.wide){
      const size=Math.max(1.158,1.31/aspect)
      return {hour,eye:at(2.28*size,1.839*size,.84*size),target:at(0,aspect>1?.392:.639,-1.128),
        fov:.941,inside:true,hideActor:true,yaw:this.yaw+piano.a-.861}
    }
    const {x,z,d}=keyboardLens(aspect,s.octave)
    return {hour,eye:at(x,piano.level+sn*d,z+cs*d),target:at(x,piano.level,z),fov,
      inside:true,hideActor:true,yaw:this.yaw+piano.a}
  }
}
