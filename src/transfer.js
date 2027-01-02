import { personal } from './body-spec.js'
import { steeringPose, steeringRadius } from './chassis.js'
import { drawArm, drawLeg } from './limbs.js'
import { angle, basis, clamp, diff, len2, mix, mul, offset, point, pose, smooth, unit3 } from './math.js'

const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const add=(a,b,k)=>Array.isArray(a)?[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]:a.map((v,i)=>v+b[i]*k)
const length=a=>Math.hypot(a[0],a[1],a[2])

function position(state,t){
  state.t=t
  state.door=state.limit*smooth(.018,.343,t)*(1-smooth(.717,.987,t))
  return state
}

// One reversible action from seated (0) to standing (1). Gameplay switches
// control immediately. The visual transition can be interrupted at any time.
export function beginTransfer(sim,before,into){
  if(sim.view===2 || sim.walker.jump>.04 || before.hideActor)return null
  const {car,walker,city,transfer}=sim
  const [u,v]=offset([0,0],walker.x-car.x,walker.z-car.z,-car.yaw)
  const side=u<0?-1:1
  if(Math.abs(u)<1.17 || Math.abs(v)>2.58 || Math.abs(u)>2.81)return null
  let limit=0
  for(let i=1;i<=12;i++){
    const a=1.074*i/12
    const blocked=[.39,.95,1.42,1.69].some(d=>{
      const p=offset([car.x,car.z],side*(.91+d*Math.sin(a)),-.902+d*Math.cos(a),car.yaw)
      return city.collision(...p,.136) || sim.traffic?.hitCar(...p,.82)
    })
    if(blocked)break
    limit=a
  }
  if(limit<.59)return null
  const t=transfer?.side===side?transfer.t:into?1:0
  return position({into,side,limit,before,initial:t},t)
}

export function advanceTransfer(state,dt,active){
  if(!state)return null
  const t=state.t+(state.into?-1:1)*dt*(active?2.54:.764)
  return t<=0 || t>=1?null:position(state,t)
}

export function transferView(sim,after){
  const {before,side,t,initial,into}=sim.transfer
  const blendT=smooth(0,1,into?(initial-t)/Math.max(initial,.01):(t-initial)/Math.max(1-initial,.01))
  if(blendT===0)return before
  if(blendT===1)return after
  const lift=Math.sin(blendT*Math.PI)
  let yaw=before.yaw+angle(after.yaw-before.yaw)*blendT
  const {car,city}=sim
  const sideAim=car.yaw-side*.857
  const arc=angle(sideAim-yaw)
  const across=smooth(1.41,2.1,Math.abs(arc))
  yaw+=clamp(arc*.863,-1.34,1.34)*lift
  const focus=blend(before.target,after.target,blendT)
  const seat=offset([car.x,car.z],side*.91,.15,car.yaw)
  const target=blend(focus,[seat[0],car.y+1.025,seat[1]],lift*.8)
  const depth=cam=>len2(cam.eye[0]-cam.target[0],cam.eye[2]-cam.target[2])
  const distance=mix(mix(depth(before),depth(after),blendT),4.39,lift)
  const high=mix(mix(before.eye[1],after.eye[1],blendT),car.y+1.97+across*1.584,lift)
  const eye=[target[0]-Math.sin(yaw)*distance,high,target[2]+Math.cos(yaw)*distance]
  // Keep the new orbit on the near side of a wall or a tree in alleys.
  for(let d=.69;d<distance+.19;d+=.215){
    const p=blend(target,eye,d/distance),ground=city.land.height(p[0],p[2])
    const obj=city.objectAt(p[0],p[2],.131)
    if(ground+.18>p[1] || city.buildingAt(p[0],p[2],.14,p[1]-ground) ||
      obj && (obj.height || (obj.type==='parked'?1.65:1.04))>p[1]-ground) {
      const k=clamp((d-.246)/distance,0,1)
      for(let j=0;j<3;j++)eye[j]=mix(target[j],eye[j],k)
      break
    }
  }
  return {...after,eye,target,yaw,fov:mix(before.fov,after.fov,blendT)}
}

// Vectores de trabajo de `joint` y `bone`: cada figura resuelve cuatro
// articulaciones y ocho huesos por dibujo, y cada uno creaba cuatro o cinco
// vectores que no salían de aquí. Ninguna de las dos funciones llama a la
// otra ni conserva estos vectores al volver. Las operaciones y su orden son
// los de `diff`, `cross` y `unit3`.
const ta=[0,0,0],tb=[0,0,0],tc=[0,0,0],ejeZ=[0,0,1],ejeY=[0,1,0]
const vector=a=>Array.isArray(a) && a.length===3
function resta(a,b,out){
  out[0]=a[0]-b[0];out[1]=a[1]-b[1];out[2]=a[2]-b[2]
  return out
}
function cruz(a,b,out){
  const x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0]
  out[0]=x;out[1]=y;out[2]=z
  return out
}
// Perpendicular a `y` y al eje, o a un eje fijo si son casi paralelos.
function atraves(y,axis,out){
  cruz(y,axis,out)
  return length(out)>.00001?out:cruz(y,Math.abs(y[2])<.9?ejeZ:ejeY,out)
}
export function joint(from,to,pole,upper,lower){
  // Tanto el alcance como la dirección parten de la distancia sin
  // recortar. Un punto con tipo conserva el redondeo de su formato.
  const dir=vector(to)?resta(to,from,ta):diff(to,from),dist=length(dir)
  const d=clamp(dist,Math.abs(upper-lower)+.002,upper+lower-.0001)
  if(dist<1e-8){
    dir[0]=0;dir[1]=-1;dir[2]=0
  }else{
    dir[0]/=dist;dir[1]/=dist;dir[2]/=dist
  }
  const along=(d*d+upper*upper-lower*lower)/(2*d)
  const perpendicular=normalize(cruz(atraves(dir,pole,tb),dir,tc))
  const bend=add(from,dir,along)
  const h=Math.sqrt(Math.max(0,upper*upper-along*along))
  for(let i=0;i<3;i++)bend[i]+=perpendicular[i]*h
  return [bend,add(from,dir,d)]
}
const normalize=v=>unit3(v[0],v[1],v[2],v)
// `hacer` permite pedir la matriz a la reserva del fotograma (`basisF`).
// Copia los tres ejes en la matriz y no los guarda.
export function bone(a,b,right,hacer=basis){
  const y=normalize(vector(a)?resta(a,b,ta):diff(a,b)),z=normalize(atraves(right,y,tb)),x=cruz(y,z,tc)
  return hacer(x,y,z,a)
}
function keys(t,frames){
  for(let i=1;i<frames.length;i++){
    const a=frames[i-1],b=frames[i]
    if(t<=b[0]){
      const f=clamp((t-a[0])/(b[0]-a[0]),0,1)
      const u=f*(.55+f*(1.35-.9*f))
      return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)]
    }
  }
  return frames.at(-1).slice(1)
}

// La mano se cierra alrededor de su eje X. Hacerlo tangente al aro en
// la posición de las diez y las dos y girar ambas manos con el volante.
const grips=[-1,1].map(s=>{
  const a=s*1.149
  return pose(steeringRadius*Math.sin(a),steeringRadius*Math.cos(a),0,0,0,-a)
})
const seat=[[0,.393,.445,.205],[.268,.416,.447,.21],[.417,.705,.462,.232],[.546,1.044,.57,.352],
  [.685,1.336,.761,.666],[.834,1.58,.911,1.058],[1,1.62,.967,1.086]]
const outsideLeg=[[0,.511,.317,-.441],[.206,.511,.336,-.421],[.331,.876,.47,.057],[.423,1.284,.335,.207],
  [.526,1.474,.096,.47],[.69,1.474,.096,.47],[.858,1.682,.162,.784],[1,1.714,.087,1.086]]
const insideLeg=[[0,.28,.311,-.457],[.353,.464,.353,-.412],[.49,.79,.523,.104],[.583,1.023,.402,.431],
  [.723,1.253,.175,.84],[.814,1.359,.086,1.031],[1,1.518,.087,1.086]]
const pedals=[outsideLeg,insideLeg].map(([[,x,y,z]])=>[-x,y,z])

// Solve the limbs in the car's frame. Plant the outside foot first, bring
// the second one across the sill and use the door pull to support the turn.
export function drawTransfer(items,sim,rig,shadow){
  const {car,walker}=sim
  const {side:s,t,door}=sim.transfer||{side:-1,t:0,door:0}
  const seated=1-smooth(.012,.236,t)
  const base=mul(pose(car.x,car.y,car.z,car.yaw,(car.pitch||0)*seated,(car.roll||0)*seated),
    pose(0,.003+(car.heave||0)*seated,0,0,(car.dive||0)*seated,(car.lean||0)*seated))
  const [x,z]=t?offset([0,0],walker.x-car.x,walker.z-car.z,-car.yaw):[0,0]
  const end=[x,t?walker.y-car.y:0,z]
  const endYaw=t?angle(walker.yaw-car.yaw):0
  const step=smooth(.691,1,t)
  const yaw=mix(s*1.168*smooth(.118,.37,t)*(1-smooth(.466,.851,t)),endYaw,step)
  const hip=keys(t,seat)
  const own=personal(car),taxi=car.work?.kind==='taxi' || !!own,lift=own?.lift||0
  // La cadera deja el asiento alto al cruzar el umbral.
  if(taxi){hip[1]+=(.071+lift)*(1-smooth(.268,.62,t));hip[2]-=.089*seated}
  // El asiento del conductor siempre está a la izquierda. Para usar la
  // otra puerta pasa sobre la consola mientras se abre y recoge los pies.
  const across=s>0?1-smooth(.012,.29,t):0
  const over=4*across*(1-across)
  hip[0]=s*hip[0]-2*seat[0][1]*across
  hip[1]+=.06*over
  if(step)for(let i=0;i<3;i++)hip[i]=mix(hip[i],end[i]+(i===1?.967:0),step)
  const lean=-.055-.452*smooth(.151,.37,t)*(1-smooth(.535,.859,t))-.16*over
  const torso=pose(...hip,yaw,lean,s*.118*Math.sin(t*Math.PI))
  const right=[Math.cos(yaw),0,Math.sin(yaw)],forward=[Math.sin(yaw),0,-Math.cos(yaw)]
  const draw=(mesh,model)=>items.push({mesh,model:mul(base,model),cast:true})
  draw(rig.chest,torso)
  const head=mul(torso,pose(0,.614,-.019,s*.204*Math.sin(t*Math.PI)+seated*.517*(car.steer||0),-.146*Math.sin(t*Math.PI)))
  draw(rig.head.animated(sim.time),head)
  draw(rig.head.cap,head)
  if(t>.48)items.push({mesh:shadow,model:mul(base,pose(hip[0],end[1],hip[2],yaw)),blend:true})
  const pull=smooth(.012,s>0?.36:.28,t)
  const release=smooth(.012,s>0?.25:.20,t)
  const wheel=pull<1?steeringPose(car.steer,taxi,lift):null
  const hold=1-smooth(.012,.126,t)
  for(const k of [-1,1]){
    const index=k>0?1:0
    const outside=k===s
    let footTarget=pedals[index]
    if(t){
      const ankle=keys(t,outside?outsideLeg:insideLeg)
      ankle[0]*=s
      ankle[1]+=end[1]*smooth(.27,.58,t)
      footTarget=across?blend(ankle,footTarget,across):ankle
      if(step)footTarget=blend(footTarget,add(add(end,right,k*.094),[0,1,0],.087),step)
    }
    const a=add(hip,right,k*.094)
    const [knee,foot]=joint(a,footTarget,add(forward,right,.252*k),.451,.445)
    drawLeg(draw,rig,k,bone(a,knee,right),bone(knee,foot,right))
    draw(rig.foot,pose(...foot,yaw+.089*k,-.05))
    const shoulder=point(torso,[rig.shoulder*k,.433,0])
    // Los dedos se abren al soltar el aro. La mano tarda más en llegar
    // al tirador y recorre una distancia mayor hacia la puerta derecha.
    const reach=outside?pull:release
    const grip=reach<1?mul(wheel,grips[index]):null
    const anchor=grip?point(grip,[0,.019,.047]):null
    let handTarget=anchor
    if(reach){
      const rest=point(torso,[k*(rig.shoulder+.062),-.19,.041])
      const gesture=outside?[s*(.78+1.097*Math.sin(door)),.687,-.902+1.097*Math.cos(door)]:
        blend([s*.28,.851,-.12],[s*.86,.462,.471],smooth(.32,.517,t))
      handTarget=blend(gesture,rest,outside?smooth(.805,1,t):smooth(.547,.832,t))
      if(anchor)handTarget=blend(anchor,handTarget,reach)
    }
    const [elbow,hand]=joint(shoulder,handTarget,add(add([0,-1,0],forward,-.67),right,k*.55),.29,mix(.307,.261,hold))
    const lower=bone(elbow,hand,right)
    drawArm(draw,rig,k,bone(shoulder,elbow,right),lower)
    if(hold){
      const wrist=point(lower,[0,-.261,0])
      for(let i=0;i<3;i++)grip[12+i]+=wrist[i]-anchor[i]
      draw(rig.grips[index],grip)
    }else draw(rig.hands.loose[index],mul(lower,pose(0,-.261,0,k*.148)))
  }
}
