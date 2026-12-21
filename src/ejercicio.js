import { clamp, damp, mix, offset, point, pose, smooth, TAU } from './math.js'
import { placeHips } from './marcha.js'

// El eje de cada péndulo está a la altura de la cadera. Las ruedas
// giran alrededor de Z. Mallas y articulaciones usan el mismo marco.
export const walker={name:'Caminador',axis:1.021,drop:.854,limit:.369,hz:.55}
export const skier={name:'Esquí de fondo',axis:1.021,drop:.854,limit:.334,hz:.51,levers:true}
export const wheels={name:'Ruedas',axis:1.354,radius:.181,span:.251,limit:2.324,hz:.261}
export const helm={name:'Timón',axis:1.334,radius:.288,limit:1.059,hz:.351}
export const peg=.109,rail=[.217,1.379,-.447],handle=[.306,.327,-.36]
export const tread=.155,axleZ=-.531

export function pivot(model,s,angle){
  if(model.drop)return pose(0,model.axis,0,0,s*angle)
  if(model.span)return pose(s*model.span,model.axis,axleZ,0,0,s*angle)
  return pose(0,model.axis,axleZ,0,0,angle)
}

export function exerciseStep(b,dt,calm,forward){
  const cycle=b.exercise,model=b.seat.exercise
  const stop=.694
  if(b.rising)cycle.brake+=dt
  // Integral exacta de la cadencia suavizada. Cambiar de ritmo o de
  // fotogramas por segundo no desplaza la fase ni añade repeticiones.
  const pace=1+.64*clamp(forward,0,1)
  const speed=damp(cycle.speed,pace,4,dt)
  cycle.turns+=(pace*dt+(cycle.speed-speed)/4)*model.hz
  cycle.speed=speed
  cycle.time+=dt
  if(!b.rising)cycle.reps=Math.floor(cycle.turns)
  cycle.extent=damp(cycle.extent,calm?.46:1,5,dt)
  const envelope=smooth(0,1.09,cycle.time)*(1-smooth(0,stop,cycle.brake))
  cycle.angle=model.limit*cycle.extent*envelope*Math.sin(cycle.turns*TAU)
  return clamp(cycle.brake-stop,0,dt)
}

// Tres apoyos para subir y los mismos en orden inverso para bajar. El
// punto guardado y la colisión del jugador se quedan en el acceso libre.
export function exerciseActor(p){
  const {t,gap,seat}=p.bench
  const step=smooth(0,.363,t),right=smooth(.374,.825,t),left=smooth(.836,1.211,t)
  const feet=[mix(mix(gap-.037,gap*.51,step),0,left),mix(gap+.037,0,right)]
  const v=(feet[0]+feet[1])/2
  const [x,z]=offset([seat.x,seat.z],0,v,seat.yaw)
  const lift=seat.exercise.drop?seat.exercise.axis-seat.exercise.drop:0
  return {...p,x,z,y:mix(p.y,seat.y,step),settle:{feet,step,shift:[left,right],v,extra:lift*smooth(.592,1.141,t)}}
}

export function exercisePosture(body,p){
  const {t,seat,exercise,startFeet,feet}=p.bench,model=seat.exercise
  const {step,shift,v}=p.settle
  const a=exercise?.angle||0,tilt=a/model.limit
  const weight=smooth(.56,1.049,t)
  const sway=-.036*Math.sin(Math.PI*step)+.047*Math.sin(Math.PI*(shift[0]-shift[1]))
  body.sway=body.sway*(1-step)+sway-(model.drop?.021:.012)*tilt
  body.height=.964+p.settle.extra-.034*Math.sin(step*Math.PI)-.014*tilt*tilt
  const hands=[]
  for(const [i,f] of body.feet.entries()){
    const s=i?1:-1,k=shift[i],frame=pivot(model,s,a)
    const [x,y,z]=model.drop?point(frame,[s*tread,-model.drop,0]):[.139*s,feet[i],0]
    const pitch=model.drop?s*a:0
    // Se eleva primero la punta de la zapatilla para salvar el borde.
    const lift=smooth(.04,.648,k)
    f.clearance=.124*Math.sin(k*Math.PI)+(i?0:.092*Math.sin(step*Math.PI))
    f.floor=seat.y-p.y+mix(startFeet[i],y,lift)
    f.y=f.floor+.087*Math.cos(pitch)+f.clearance
    f.x=mix(.119*s,x,k)
    f.z=p.settle.feet[i]+z+.087*Math.sin(pitch)-v
    f.yaw=s*.097*(1-k)
    f.pitch=f.incline=pitch
    const grip=model.levers?point(frame,[s*handle[0],handle[1],handle[2]]):
      model.drop?[s*rail[0],rail[1],rail[2]]:point(frame,[s*model.radius,0,peg])
    const bar=model.drop && !model.levers
    hands.push({pos:[grip[0]+(bar?0:s*.032),grip[1]+(bar?.033:0)+seat.y-p.y,grip[2]+.081-v],
      weight,absolute:true,pole:[s*.73,-1,.31],shape:'fist',up:[0,0,-1],across:bar?[0,s,0]:[1,0,0]})
  }
  body.height=placeHips(body.feet,body.height,body.sway)
  return {hands,twist:model.levers?-.119*tilt:0,lean:-.073*weight-.123*Math.sin(weight*Math.PI),
    tilt:.045*tilt,nod:.052*weight,glance:0}
}
