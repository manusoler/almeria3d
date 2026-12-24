import { M, Mesh, UP } from './mesh.js'
import { clamp, mix, offset, pose, smooth } from './math.js'
import { placeHips } from './marcha.js'
import { nextRow, rows, spacing, targetRow, throwDelay, throwTime } from './rayuela.js'

const release=[.184,1.251,-.623]
const stoneX=s=>.223*s.aim

// Parábola en los ejes del tablero. Los instantes negativos prolongan
// la trayectoria unos centímetros hacia atrás para preparar el impulso.
function flight(s,seconds){
  const span=throwTime(s),t=seconds==null?1:Math.min(seconds/span,1)
  return [mix(release[0],stoneX(s),t),mix(release[1],.048,t)+4.905*span**2*t*(1-t),
    mix(release[2],-spacing*s.board.scale*targetRow(s),t)]
}

function held({phase,age,picked}){
  return picked || phase==='aim' || phase==='throw' && age<throwDelay || phase==='reach' && age>.474
}

// Recorrido común de la mano y la piedra en los ejes de la jugadora.
function grip(s,reach){
  if(s.phase!=='throw')return [mix(.302,-stoneX(s),reach),mix(.816,.048,reach),
    mix(-.127,-spacing*s.board.scale,reach)]
  const dt=s.age-throwDelay
  // La mano acompaña la piedra unos centímetros antes de abrir el brazo.
  if(dt>=0)return flight(s,dt*Math.exp(-dt/.023))
  const t=s.age/throwDelay,arc=smooth(.2,1,t),back=Math.sin(Math.PI*t)**2
  // Apartar el codo al cargar el brazo. Al soltar la piedra, el balanceo
  // termina con la misma velocidad que el vuelo de cada lanzamiento.
  const end=flight(s,dt*t**6)
  return [mix(.302,end[0],arc)+back*arc*.31,mix(.816,end[1],arc*arc)-back*.05,
    mix(-.127,end[2],arc)+back*.18]
}

export function stoneFrame({hop:{s,reach},x,y,z,yaw}){
  const {age,board,phase}=s
  if(held(s)){
    const [u,h,v]=grip(s,reach)
    const [a,b]=offset([x,z],u,v,yaw)
    return {x:a,y:y+h,z:b,held:true}
  }
  const [u,h,v]=flight(s,phase==='throw'?age-throwDelay:null)
  const [a,b]=offset(board.access,u,v,board.yaw)
  return {x:a,y:board.y+h,z:b,held:false}
}

function foot(row,sign,loaded){
  if(!row)return [sign*.121,0,.056]
  if(rows[row].length===2)return [sign*.345,0,.054]
  return sign===loaded?[sign*.028,0,.052]:[sign*.213,.264,.307]
}

export function hopPosture(body,p){
  const {s,t,from,to,tuck,compress,reach}=p.hop
  const loaded=s.round%2?1:-1
  const wind=s.phase==='throw'?Math.sin(Math.PI*clamp(s.age/.45,0,1)):0
  const single=i=>i>0 && rows[i].length===1
  const balance=loaded*mix(Number(single(from)),Number(single(to)),t)
  const hands=[]
  for(const [i,f] of body.feet.entries()){
    const sign=i?1:-1
    const a=foot(from,sign,loaded),b=foot(to,sign,loaded)
    const lift=mix(a[1],b[1],t)
    f.x=mix(a[0],b[0],t)
    f.z=mix(a[2],b[2],t)+tuck*(sign===loaded?-.085:.15)
    f.clearance=lift+.132*tuck
    f.y=.087+f.clearance
    f.pitch=-.483*tuck-.71*lift
    f.yaw=sign*(.095+Math.abs(f.x)*.22)
    f.contact=!f.clearance && !p.jump
    const spread=.246*Math.abs(balance)+.144*tuck
    const pos=[sign*(.329+spread),-.034+spread,-.178+sign*tuck*.268]
    hands.push({weight:1,shape:'loose',pole:[sign*.698,-.928,.579],across:[.11,0,sign],pos})
  }
  // Si la piedra queda a la izquierda al volver, acompañar la mano
  // derecha con el hombro y trasladar un poco el peso hacia ese lado.
  const across=reach*Math.max(0,stoneX(s))
  body.sway=balance*.047-.23*across
  body.height=placeHips(body.feet,.937-.153*compress-.081*tuck-.12*wind-.427*reach,body.sway)
  body.twist=.079*balance+.145*wind-1.42*across
  body.pitch=-.117-.24*compress-.185*wind-1.339*reach
  body.roll=.044*balance
  if(reach){
    // Al inclinar el tronco la mano libre se extiende hacia atrás.
    hands[0]={...hands[0],wristStart:hands[0].pos,absolute:true,weight:reach,pos:[-.642,.745,-.193],shape:'open'}
  }
  const carrying=held(s)
  if(carrying || s.phase==='reach' || s.phase==='throw'){
    const returning=s.phase==='reach'
    const [x,y,z]=grip(s,reach)
    const pos=[x,y+.092+.004*reach,z+.067-.04*reach]
    const weight=s.phase==='throw'?1-smooth(throwDelay,throwDelay+.28,s.age):returning?smooth(.012,.315,s.age):1
    if(weight)hands[1]={...hands[1],wristStart:hands[1].pos,weight,shape:carrying?'fist':'open',
      pos,absolute:true,up:[0,mix(-.806,.265,reach),mix(-.59,-.963,reach)]}
  }
  return {hands,twist:0,lean:0,tilt:0,nod:-.252+.277*reach,glance:0}
}

export function hopMeshes(renderer){
  const pebble=new Mesh(),shadow=new Mesh()
  pebble.ellipsoid(0,0,0,.124,.048,.101,0x52272b,M.stone,12,6)
  pebble.ellipsoid(.007,.026,0,.084,.026,.067,0xf5bd5e,M.plain,11,4)
  shadow.floor(0,0,0,.367,.284,0x241e15,M.shade)
  const markers=[0,spacing/2].map(extra=>{
    const focus=new Mesh()
    for(const t of [-1,1]){
      for(const [w,d,y,c,mat] of [[.42,.099,0,0x173748,M.plain],[.399,.051,.003,0xffed78,M.lamp]]){
        focus.floor(t*(w+extra-d/2),y,0,d,w*2,c,mat)
        focus.floor(0,y,t*(w-d/2),2*(w+extra-d),d,c,mat)
      }
      const a=t*(.621+extra)
      focus.tri([t*(.481+extra),.007,0],[a,.007,-t*.137],[a,.007,t*.137],0xffed78,M.lamp,UP)
    }
    return renderer.upload(focus)
  })
  return {pebble:renderer.upload(pebble),markers,shadow:renderer.upload(shadow)}
}

export function drawHop(items,meshes,p){
  const {s}=p.hop,{board,phase}=s
  const stone=stoneFrame(p)
  items.push({mesh:meshes.pebble,model:pose(stone.x,stone.y,stone.z,stone.held?p.yaw:board.yaw),cast:true})
  if(!stone.held)items.push({mesh:meshes.shadow,model:pose(stone.x,board.y+.011,stone.z,board.yaw),blend:true})
  if(phase==='finished')return
  const row=phase==='ready'||phase==='hop'?nextRow(s):targetRow(s)
  const [x,z]=offset(board.access,0,-row*spacing*board.scale,board.yaw)
  items.push({mesh:meshes.markers[rows[row].length-1],model:pose(x,board.y+.017,z,board.yaw)})
}
