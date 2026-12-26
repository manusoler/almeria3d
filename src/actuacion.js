import { drawArm, drawLeg } from './limbs.js'
import { mul, point, pose } from './math.js'
import { bone, joint } from './transfer.js'

// Tanto los pies como los puntos de agarre se calculan en el sistema
// local del puesto. Al final se aplica el giro del escenario o del barco.
export function performer(items,rig,time,base,{hip,yaw,torso,head,limbs,first=false}){
  const right=[Math.cos(yaw),0,Math.sin(yaw)]
  const forward=[right[2],0,-right[0]]
  const draw=(mesh,model)=>items.push({mesh,model:mul(base,model),cast:true})
  if(!first){
    draw(rig.chest,torso)
    const face=mul(torso,head)
    if(rig.head.cap)draw(rig.head.cap,face)
    draw(rig.head.animated(time),face)
  }
  for(const s of [-1,1]){
    const {ankle,foot,hand,wrist,grip,elbowPole,kneePole}=limbs(s)
    if(!first){
      const start=hip.map((x,i)=>x+.094*s*right[i])
      const [knee,end]=joint(start,ankle,kneePole||forward.map((x,i)=>x+.133*s*right[i]),.451,.445)
      drawLeg(draw,rig,s,bone(start,knee,right),bone(knee,end,right))
      draw(rig.foot,pose(...end,...foot))
    }
    const shoulder=point(torso,[s*rig.shoulder,.433,0])
    const pole=elbowPole||right.map((x,i)=>.476*s*x-.36*forward[i]-(i===1?1:0))
    const [elbow,palm]=joint(shoulder,wrist,pole,.29,.261)
    drawArm(draw,rig,s,bone(shoulder,elbow,right),bone(elbow,palm,right))
    draw((grip?rig.grips:rig.hands.loose)[s>0?1:0],hand)
  }
}
