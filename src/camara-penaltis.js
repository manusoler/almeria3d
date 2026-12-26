import { clamp, mix, smooth } from './math.js'
import { goal, spotPoint } from './porteria.js'
import { aimPenalty } from './penaltis.js'

// La diana se proyecta en el plano de los postes. Al girar la pantalla
// o cambiar de vista conserva el mismo punto de la portería.
export function penaltyLens(s,aspect,height=Infinity,calm=false){
  if(s.phase==='finished' && !s.close){
    const board=s.spot.boards[1],distance=41.41,y=board.y-11.031
    const z=distance+board.z+s.spot.field.d-goal.mark
    return {x:0,y,z,angle:Math.atan2(board.y-y,distance)-.014,tan:Math.max(.166,.279/aspect)}
  }
  const follow=calm?0:smooth(.066,.682,s.flight)*smooth(.16,.41,s.power)
  const near=s.close
  // Mirar por el lado derecho deja la portería entera a la vista.
  // Al rebasar al lanzador podemos centrar de nuevo la cámara.
  const x=near?0:mix(1.283,1.482,smooth(.83,1.291,aspect))*(1-smooth(.602,1,follow))
  const compact=height<=490,sw=aspect*height
  // Dejar el balón por encima de la barra y los créditos también
  // con las dos líneas de la bandeja estrecha.
  const space=compact?(sw<=600?105:95):sw<=500?174:sw<=600?139:121
  const bottom=clamp(1-space/height,.592,.856)
  const width=Math.max(.35,aspect)
  function frame(z,y,foot,spread){
    const low=-Math.atan2(y,z-foot)
    const board=s.spot.boards[1]
    const top=Math.atan2(board.y+board.h*.5-y,goal.mark-s.spot.field.d-board.z+z)
    const tan=Math.max(spread/((goal.mark+z)*width),(top-low)*1.059/(bottom*2-.158))
    const angle=Math.min(.057,low+Math.atan(tan*(bottom*2-1)))
    return {z,y,tan,angle}
  }
  // Encajar una sola vez cada extremo. Si recalculásemos la focal
  // durante la carrera habría un salto al adelantar al lanzador.
  const start=near?frame(3.11,.741,.049,5.217):frame(5.627,1.021,1.371,6.19)
  if(!follow)return {x,...start}
  const end=frame(-1.314,1.336,-goal.mark+.224,4.596)
  return {x,z:mix(start.z,end.z,follow),y:mix(start.y,end.y,follow),
    tan:mix(start.tan,end.tan,follow),angle:mix(start.angle,end.angle,follow)}
}

export function penaltyView(sim,aspect,height){
  const s=sim.penalties,{spot}=s
  const {x:side,y,z,angle,tan}=penaltyLens(s,aspect,height,sim.calm)
  const yaw=side?Math.atan2(-side,goal.mark+z):0
  const [x,v]=spotPoint(spot,side,z),[u,w]=spotPoint(spot,side+10*Math.sin(yaw),z-10*Math.cos(yaw))
  const eyeY=spot.y+spot.s*y
  return {eye:[x,eyeY,v],target:[u,eyeY+10*spot.s*Math.tan(angle),w],
    yaw:spot.yaw+yaw,hideActor:s.close,fov:2*Math.atan(tan),hour:sim.hour}
}

export function penaltyTarget(s,aspect,height,x=s.aimX,h=s.aimY){
  const {x:side,z,y,tan,angle}=penaltyLens(s,aspect,height)
  const yaw=side?Math.atan2(-side,goal.mark+z):0,k=Math.cos(angle),v=Math.sin(angle)
  const d=(goal.mark+z)*Math.cos(yaw)+(x-side)*Math.sin(yaw)
  const size=2*tan*(d*k+(h-y)*v)
  return [.5+x*Math.cos(yaw)/(size*aspect),.5-((h-y)*k-d*v)/size]
}

export function aimAtScreen(s,aspect,height,u,v){
  if(s?.phase!=='aim')return
  const {x,z,y,tan,angle}=penaltyLens(s,aspect,height)
  const yaw=Math.atan2(-x,goal.mark+z),k=Math.cos(angle),n=Math.sin(angle)
  const h=(1-2*v)*tan,dy=(h*k+n)/(k-h*n)
  const dx=(2*u-1)*tan*aspect*(k+dy*n)
  const d=(goal.mark+z)/(Math.cos(yaw)-dx*Math.sin(yaw))
  aimPenalty(s,x+d*(Math.sin(yaw)+dx*Math.cos(yaw)),y+d*dy)
}
