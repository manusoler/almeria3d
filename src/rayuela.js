import { clamp, heading, mix, offset, smooth } from './math.js'

// Las filas se cuentan desde la raya de salida. Números, pisadas y
// lanzamiento usan el mismo eje y la misma separación que la pintura.
export const rows=[[0],[1],[2],[3,4],[5],[6],[7,8],[9],[10]]
export const spacing=.78
const targets=[2,5,7]
const last=rows.length-1
export const targetRow=s=>targets[s.round]
export const throwDelay=.31, crouch=.101, settle=.147

export function startRayuela(sim,board=sim.nearbyRayuela){
  if(!board || board!==(sim.rayuela?.board||sim.nearbyRayuela))return false
  sim.target(null)
  const [x,z]=board.access
  sim.rayuela={board,round:0,points:0,best:sim.rayuelaBest||0,record:false,side:sim.rayuela?.side||false,
    phase:'aim',age:0,row:0,returning:false,picked:false,miss:false,faults:0,aim:sim.calm?0:-.92}
  sim.neighbours.reset()
  sim.lookBack=false
  // La posición de paseo, y por tanto la de reanudación, es la raya.
  // Durante la partida la posición dibujada sigue cada salto.
  sim.placeWalker(x,z,board.yaw)
  sim.resetCamera()
  sim.camera.yaw=board.yaw
  sim.camera.pitch=.269
  return true
}

export function nextRow(s){
  const dir=s.returning?-1:1
  const row=s.row+dir
  return row===targetRow(s)?row+dir:row
}

export const feetFor=row=>row===0?2:rows[row].length
export const throwTime=s=>.427+.061*targetRow(s)
export const airTime=s=>Math.abs(s.row-nextRow(s))===2?.478:.366
export const aimAt=(age,round)=>Math.sin(age*(2.03+round*.347)-1.17)

function phase(s,name){
  s.phase=name
  s.age=0
}

// Se puede pensar todo el tiempo necesario entre saltos. Fallar el apoyo
// descuenta cinco puntos de ese salto una sola vez y permite repetirlo.
export function hop(sim,feet){
  const s=sim.rayuela
  if(s.phase==='finished')return feet===1 && startRayuela(sim,s.board)
  if(s.phase==='aim' || s.phase==='collect'){
    if(feet!==1)return false
    // Al salir de la pausa puede llegar la orden de lanzar antes de que
    // el primer paso de simulación aplique el ajuste de cámara estable.
    if(s.phase==='aim' && sim.calm)s.aim=0
    phase(s,s.phase==='aim'?'throw':'reach')
    return true
  }
  if(s.phase!=='ready')return false
  if(feet!==feetFor(nextRow(s))){
    if(!s.miss)s.faults++
    s.miss=true
    return false
  }
  phase(s,'hop')
  return true
}

export function rayuelaStep(sim,dt){
  const s=sim.rayuela
  s.age+=dt
  if(s.phase==='aim')s.aim=sim.calm?0:aimAt(s.age,s.round)
  if(s.phase==='throw' && s.age>=throwDelay+throwTime(s)){
    s.bonus=100-Math.round(80*clamp((Math.abs(s.aim)-.113)/.887,0,1))
    s.points+=s.bonus
    phase(s,'ready')
  }else if(s.phase==='reach' && s.age>=.896){
    s.picked=true
    s.points+=10
    phase(s,'ready')
  }else if(s.phase==='hop' && s.age>=crouch+airTime(s)+settle){
    s.row=nextRow(s)
    s.points+=s.miss?5:10
    s.miss=false
    if(s.row===last)s.returning=true
    if(s.row===0){
      s.returning=false
      if(s.round===targets.length-1){
        phase(s,'finished')
        s.record=s.points>s.best
        if(s.record)sim.rayuelaBest=s.best=s.points
        sim.event('finishRayuela')
      }else{
        s.round++
        s.picked=false
        s.aim=sim.calm?0:aimAt(0,s.round)
        phase(s,'aim')
      }
    }else phase(s,s.returning && !s.picked && s.row===targetRow(s)+1?'collect':'ready')
  }
}

// El cambio de sentido en el 10 y el giro de salida se hacen en el
// aire. La compresión de las rodillas precede al despegue y al reposo.
export function hopFrame(s){
  const {age,phase,row,board}=s
  const to=phase==='hop'?nextRow(s):row
  const t=phase==='hop'?clamp((age-crouch)/airTime(s),0,1):0
  const tuck=4*t*(1-t),jump=9.81*airTime(s)**2*tuck/8
  const compress=phase!=='hop'?0:age<crouch?smooth(0,crouch*.68,age)*(1-smooth(crouch*.68,crouch,age)):
    Math.sin(Math.PI*clamp((age-crouch-airTime(s))/settle,0,1))
  const turn=phase==='hop' && (to===last || to===0)?smooth(.02,.98,t):0
  const yaw=board.yaw+Math.PI*(Number(s.returning)+turn)
  const [x,z]=offset(board.access,0,-spacing*board.scale*mix(row,to,t),board.yaw)
  const reach=phase==='reach'?smooth(.023,.44,age)*(1-smooth(.515,.896,age)):0
  return {x,z,y:board.y+jump,yaw,jump,phase:0,speed:0,
    hop:{s,t:smooth(.03,.944,t),from:row,to,tuck,compress,reach}}
}

export function rayuelaView(sim,aspect,height=Infinity){
  const s=sim.rayuela,{board,side}=s
  const portrait=1-smooth(.693,1.36,aspect)
  const compact=(height<=570 && aspect*height<=626) || height<=340
  const half=spacing*board.scale*last/2
  const mid=-half+(side || compact?0:portrait*.864)
  const centre=offset(board.access,0,mid,board.yaw)
  // Cámara fija para no balancear la escena con cada salto. El encuadre
  // lateral necesita más distancia cuando la pantalla es vertical.
  const eyeY=side?4.674:7.13
  let dx=side?5.764:1.946,dz=side?2.86:4.584
  let tan=side?Math.max(.463,.601/aspect):Math.max(.572+.319*portrait,.337/aspect)
  let targetY=.416
  if(compact){
    // Con la botonera en horizontal encajar desde los pies en la raya
    // hasta la cabeza en el 10 entre el marcador y el recuadro inferior.
    const top=height<=430?68:116,bottom=height<310 && aspect*height<355?135:115
    const d=side?6.4:5,angle=(side?.43:1.19)*smooth(234,530,height)
    dx=d*Math.cos(angle)
    dz=d*Math.sin(angle)
    const depth=Math.max(.63,(half+.25)*dz/d)
    const a=Math.atan2(eyeY-1.99,d+depth),b=Math.atan2(eyeY+.12,d-depth)
    const space=Math.max(.18,1-(top+bottom)/height)
    tan=Math.max(.273,(side?.622:.503)/aspect,1.077*Math.tan((b-a)/2)/space)
    targetY=eyeY-d*Math.tan((a+b)/2+Math.atan((bottom-top)*tan/height))
  }
  const [x,z]=offset(centre,dx,dz,board.yaw)
  const fov=2*Math.atan(tan)
  return {hour:sim.hour,eye:[x,board.y+eyeY,z],target:[centre[0],board.y+targetY,centre[1]],
    yaw:heading([x,z],centre),fov}
}
