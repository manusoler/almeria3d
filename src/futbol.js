import { cross, dot, mul, pose, unit } from './math.js'
import { M, Mesh } from './mesh.js'
import { bone } from './transfer.js'
import { drawArm, drawLeg } from './limbs.js'
import { ballRadius } from './porteria.js'
import { keeperFrame } from './portero.js'
import { showScore } from './videomarcador.js'

// Al recortar cada arista del icosaedro a un tercio salen los doce
// pentágonos negros y los veinte hexágonos blancos de un balón cosido.
export function football(){
  const m=new Mesh(),phi=(1+Math.sqrt(5))*.5,points=[]
  for(const a of [-1,1])for(const b of [-phi,phi])points.push([0,a,b],[a,b,0],[b,0,a])
  const cut=(a,b)=>unit(a.map((x,i)=>2*x+b[i]))
  const panel=(vertices,color)=>{
    const centre=unit(vertices.reduce((a,b)=>a.map((v,i)=>v+b[i]),[0,0,0]))
    const vertex=(v,shade)=>m.vertex(v.map(x=>ballRadius*x),v,color,M.plain,0,0,shade)
    const mid=vertex(centre,1)
    const edge=vertices.map(v=>vertex(v,.789))
    for(let i=0;i<edge.length;i++)m.index(mid,edge[i],edge[(i+1)%edge.length])
  }
  for(const [i,a] of points.entries()){
    const horizontal=cross(a,[0,1,0]),vertical=cross(a,horizontal)
    const angle=b=>Math.atan2(dot(b,vertical),dot(b,horizontal)*Math.hypot(...a))
    const row=points.filter(b=>Math.abs(dot(a,b)-phi)<.001).sort((b,c)=>angle(b)-angle(c))
    panel(row.map(b=>cut(a,b)),0x172030)
    for(const [j,b] of row.entries()){
      const c=row[(j+1)%row.length]
      if(points.indexOf(b)>i && points.indexOf(c)>i)
        panel([cut(a,b),cut(b,a),cut(b,c),cut(c,b),cut(c,a),cut(a,c)],0xfffdf3)
    }
  }
  return m
}

function mitts(renderer){
  const m=new Mesh()
  m.tube([0,.045,0],[0,-.018,0],.049,.055,0x141d2a,M.rubber,10)
  m.tube([0,.034,0],[0,.01,0],.051,.055,0xc0fe30,M.rubber,10)
  m.ellipsoid(0,-.059,0,.076,.073,.049,0xe6eefa,M.plain,13,7)
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*.035
    m.ellipsoid(x,-.116,0,.022,.074-.012*Math.abs(i),.036,0xeef2f6,M.plain,8,7)
    m.ellipsoid(x,-.113,.023,.016,.042,.016,0x24b58a,M.rubber,7,5)
  }
  return renderer.upload(m)
}

function drawKeeper(items,people,s,model,time){
  const frame=keeperFrame(s)
  if(!frame)return
  const rig=people.keeperRig(),{torso,limbs,x,z}=frame
  const draw=(mesh,model)=>items.push({mesh,model,cast:true})
  const chain=(a,b)=>mul(model,bone(a,b,[torso[0],torso[1],torso[2]]))
  const chest=mul(model,torso)
  draw(rig.chest,chest)
  const head=mul(chest,pose(0,.613,-.026,frame.turn*1.498,.151))
  if(rig.head.cap)draw(rig.head.cap,head)
  draw(rig.head.animated(time),head)
  for(const {sgn,hip,knee,foot,shoulder,elbow,wrist,glove} of limbs){
    drawLeg(draw,rig,sgn,chain(hip,knee),chain(knee,foot))
    draw(rig.foot,mul(model,pose(...foot,Math.PI+sgn*.163)))
    drawArm(draw,rig,sgn,chain(shoulder,elbow),chain(elbow,wrist))
    draw(people.gloves??=mitts(people.renderer),chain(wrist,glove))
  }
  items.push({mesh:people.shadow,model:mul(model,pose(x,0,z)),blend:true})
}

function ballMeshes(renderer){
  const shadow=new Mesh(4)
  shadow.shade(0,.023,0,.433,.429,.884)
  return {mesh:renderer.upload(football()),shadow:renderer.upload(shadow)}
}

export function drawFootballs(items,people,sim,camera){
  const {penalties:s}=sim
  for(const spot of sim.city.penaltySpots){
    const {access:[x,z],yaw,y,s:scale}=spot
    const active=s?.spot===spot
    if(!active && (x-camera.eye[0])**2+(z-camera.eye[2])**2>88**2)continue
    const model=pose(x,y,z,yaw)
    for(let i=0;i<12;i++)model[i]*=scale
    const b=active?s.ball:{x:0,y:ballRadius,z:0,spin:0}
    const {mesh,shadow}=people.football??=ballMeshes(people.renderer)
    items.push({mesh,model:mul(model,pose(b.x,b.y,b.z,0,b.spin,.228)),cast:true})
    items.push({mesh:shadow,model:mul(model,pose(b.x,0,b.z)),blend:true})
    if(active){
      drawKeeper(items,people,s,model,sim.time)
      showScore(items,people.renderer,people.score??={},sim)
    }
  }
}
