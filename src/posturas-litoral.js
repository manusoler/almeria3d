import { gripPose } from './faluca.js'
import { performer } from './actuacion.js'
import { clamp, mul, point, pose } from './math.js'
import { fingertip, piano, pianoPose } from './teclado.js'
import { quarterdeck, shipPose, shipRoll } from './travesia.js'

export function drawHelm(items,rig,camera){
  const {voyage:t,time,eye}=camera
  if(camera.onDeck || Math.hypot(eye[0]-t.x,eye[2]-t.z)>104)return
  const base=shipPose(t,time)
  const heel=shipRoll(t,time)
  const yaw=1.419
  const hip=[-.476-.173*t.rudder,quarterdeck+.916-.089*Math.abs(heel),6.204]
  const lean=-.277+.082*t.rudder-.331*heel
  const torso=pose(...hip,yaw,lean,.023*Math.sin(time*1.949))
  const head=pose(0,.614,-.019,-1.088+.249*t.turnRate,.093,-.126*lean)
  performer(items,rig,time,base,{hip,yaw,torso,head,limbs(s){
    const hand=gripPose(t.rudder,s)
    return {hand,grip:true,wrist:point(hand,[0,.029,.056]),
      ankle:[-.524+.053*s,quarterdeck+.087,6.204+.262*s],foot:[yaw+s*.275,0]}
  }})
}

export function drawPianist(items,rig,camera){
  const {room,roomState:s,time}=camera
  if(!s.wide)return
  const base=pianoPose(room)
  const hip=[.081,.587,piano.bench+.023]
  const left=fingertip(s,-1,time),right=fingertip(s,1,time)
  const focus=left[0]+right[0]-2*hip[0]
  const yaw=.091*focus
  const torso=pose(...hip,yaw,-.326+.019*Math.cos(time*2.095),-.179*focus)
  const head=pose(0,.614,-.019,.595*focus,-.371-.023*Math.sin(time*2.095))
  performer(items,rig,time,base,{hip,yaw,torso,head,limbs(side){
    const [x,y,z]=side<0?left:right
    // En Si y Do contiguos se abren las muñecas y se aproxima el pulgar.
    const delta=clamp(.092-(right[0]-left[0]),0,.092)*.5
    const wrist=[x+side*(delta+.01),y+.081,z+.142]
    const hand=mul(pose(...wrist,-side*delta*6.79,1.411),pose(0,0,0,-side*Math.PI/2))
    if(side<0)return {hand,wrist,ankle:[-.061,.087,.227],foot:[-.14,0]}
    return {hand,wrist,ankle:[.086,.108,.107],foot:[-.138,s.pedal?.213:.324]}
  }})
}
