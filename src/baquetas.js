import { angle, clamp, mix, mul, offset, point, pose, smooth } from './math.js'
import { placeHips } from './marcha.js'

// Un único teclado para la malla, los golpes y el puntero. La cabeza
// toca el centro de la lámina cuando la nota llega al reloj de audio.
export const barTop=.946,spacing=.096,head=.032,stick=.308,standGap=1.12,footing=.607
export const barX=i=>(i-3.5)*spacing
export const barDepth=i=>.49-.023*i
export const dock=s=>[s*.451,1.005,.183]

export function musicActor(p){
  const {t,gap,seat}=p.bench
  const shift=[smooth(0,.348,t),smooth(.358,.714,t)]
  const feet=shift.map((k,i)=>mix(gap+(i?.037:-.037),footing,k))
  const v=(feet[0]+feet[1])/2
  const [x,z]=offset([seat.x,seat.z],0,v,seat.yaw)
  const y=mix(p.y,seat.y,(shift[0]+shift[1])/2)
  return {...p,x,y,z,settle:{feet,shift,v}}
}

function stroke(music,i){
  const prev=music?.last[i],next=music?.queue.find(n=>n.side===i)
  const x=barX(prev?.key??(i?5:2))
  const age=prev?music.time-prev.at:Infinity
  const until=next?next.at-music.time:Infinity
  // En repiques rápidos se acortan el retroceso y la preparación a la
  // vez. Las dos manos pueden golpear notas diferentes en el mismo paso.
  const half=(age+until)*.5
  const attack=1-smooth(0,Math.min(.167,half),age)+1-smooth(0,Math.min(.086,half),until)
  const slide=next?smooth(0,1,1-until/.086):0
  return {x:next?mix(x,barX(next.key),slide):x,attack}
}

export function musicPosture(body,p){
  const {t,music,feet,seat,startFeet}=p.bench
  const {shift,v}=p.settle
  const reach=smooth(.437,.857,t),lift=smooth(.873,1.23,t)
  const arc=Math.sin(lift*Math.PI),step=Math.sin(Math.PI*(shift[0]+shift[1]))
  body.sway=body.sway*(1-shift[0])-.042*step
  body.height=.965-.029*Math.abs(step)-.027*reach
  const hands=[],sticks=[]
  let sway=0,beat=0
  for(const [i,f] of body.feet.entries()){
    const s=i?1:-1,k=shift[i]
    f.clearance=.084*Math.sin(k*Math.PI)
    f.floor=seat.y-p.y+mix(startFeet[i],feet[i],k)
    f.y=f.floor+.087+f.clearance
    f.x=s*.119
    f.z=p.settle.feet[i]-v
    f.yaw=s*.097
    f.pitch=f.incline=0

    const {x,attack}=stroke(music,i)
    const gx=x*.54+s*.099,pitch=mix(-.19,-.41,attack)
    const dz=Math.sqrt((stick*Math.cos(pitch))**2-(x-gx)**2)
    const gz=dz+.037*(1-attack)
    const gy=barTop+head+stick*Math.sin(.41)+.018*(1-attack)
    const [u,h,w]=dock(s)
    const pos=[mix(u,gx,lift),mix(h,gy,lift)+.086*arc+seat.y-p.y,mix(w,gz,lift)-v]
    const rod=pose(...pos,Math.atan2(x-gx,dz)*lift,pitch*lift+.226*arc)
    sticks.push(rod)
    // El mango pasa entre el pulgar y el índice. La muñeca gira al
    // recogerlo del soporte y conserva el mismo punto de apoyo al tocar.
    const grip=mul(rod,pose(0,0,.007,0,mix(1.154,1.625,lift),s*mix(.203,-.313,lift)))
    hands.push({pos:point(grip,[s*.023,.085,0]),grip,weight:reach,absolute:true,
      pole:[s*.73,-1,.31],shape:'fist'})
    sway+=s*attack
    beat=Math.max(beat,attack)
  }
  body.height=placeHips(body.feet,body.height,body.sway)
  return {hands,sticks,twist:.043*sway,lean:-.216*reach+.094*lift-.024*beat,
    tilt:.034*sway,nod:-.262*reach-.071*beat,glance:.107*sway}
}

// En vertical se abre el ángulo sin alejar la cámara de las manos.
// La proyección inversa corta el rayo del dedo con el plano de las notas.
const hEye=.688,back=.602
const tangent=aspect=>Math.max(.657,.66/aspect)
export function musicView(seat,close,hour,aspect){
  const {x,y,z,yaw}=seat
  const cam=(u,h,v)=>{
    const [l,b]=offset([x,z],u,v,yaw)
    return [l,y+h,b]
  }
  if(!close){
    const dist=Math.min(1.43,Math.max(1,.734/aspect))
    return {hour,eye:cam(-1.59*dist,1.72,-1.647*dist),target:cam(0,.977,.32),
      fov:2*Math.atan(Math.max(.525,.405/aspect/dist)),yaw:yaw+Math.atan2(1.59,-1.647-.32/dist)}
  }
  return {hour,eye:cam(0,barTop+hEye,back*hEye),target:[x,y+barTop,z],
    fov:2*Math.atan(tangent(aspect)),yaw,inside:true,hideActor:true}
}

// En primera persona la mirada baja con las manos. Al salir por la
// escalera con el GPS, dejar libre la dirección nueva de la cámara.
export function approachBars(view,bench,aspect){
  const turn=angle(bench.seat.yaw-view.yaw)
  const t=smooth(.192,1.21,bench.t)*smooth(.12,.87,Math.cos(turn))
  if(t>0){
    const close=musicView(bench.seat,true,view.hour,aspect)
    for(const key of ['eye','target']){
      view[key]=view[key].map((v,i)=>mix(v,close[key][i],t))
    }
    view.fov=mix(view.fov,close.fov,t)
    view.yaw+=turn*t
  }
  return view
}

export function barAt(x,y,w,h){
  const scale=tangent(w/h)/h
  const vertical=(h-2*y)*scale
  const d=hEye/(1-back*vertical)
  const u=(2*x-w)*scale*d*Math.hypot(1,back)
  const v=hEye*back-d*(back+vertical)
  const i=clamp(Math.floor(u/spacing+4),0,7)
  if(Math.abs(u)<4.1*spacing && Math.abs(v)<barDepth(i)/2+.042)return i
}
