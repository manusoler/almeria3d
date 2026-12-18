import { bodySpec, personal } from './body-spec.js'
import { clamp, offset } from './math.js'

const coupe={w:.96,n:2.324,front:-1.394,rear:1.394,belt:.908}
const taxi=bodySpec(9)
const body=car=>personal(car)?.b||(car.work?.kind==='taxi'?taxi:coupe)
export const backing=car=>!car.bus && (car.reverse>0 || car.speed<-.114)

// The lens is just above the bumper. Its viewing direction includes the
// pitch of the road. Render to a wide target and mirror left/right once.
export function backupView(car){
  const b=body(car),width=b.w+.083,n=b.n+.031
  const height=b.belt-.102
  const tilt=.593+(car.pitch||0)
  const [x,z]=offset([car.x,car.z],0,n,car.yaw)
  const eye=[x,car.y+height-n*Math.sin(car.pitch||0),z]
  const dir=[-Math.sin(car.yaw)*Math.cos(tilt),-Math.sin(tilt),Math.cos(car.yaw)*Math.cos(tilt)]
  const k=Math.tan(car.steer||0)/(b.rear-b.front)
  return {eye,dir,fov:1.236,guide:[width,n,height,k]}
}

const sin=Math.sin(.593),cos=Math.cos(.593),f=Math.tan(1.236*.5)
// Intersect the ray with the road plane. The difference of squared
// radii stays finite at zero steering, unlike a turning-circle centre.
export function guideColor(x,y,[width,n,h,k]){
  const q=(1-2*y)*f,den=sin-q*cos
  if(den<=.066)return 0
  const depth=h*(cos+q*sin)/den
  if(depth<.459 || depth>3.64)return 0
  const u=(2*x-1)*f*2*h/den
  const d=Math.abs(u-.5*k*(u*u+depth*(depth+2*n)-width*width))
  const line=Math.abs(d-width)
  const bar=Math.min(Math.abs(depth-.603),Math.abs(depth-1.397),Math.abs(depth-2.744))
  if(line>.031+depth*.014 && !(bar<.042+depth*.042 && d<width && d>width*.49))return 0
  return depth<.944?0xff4340ff:depth<2.031?0xff3dcdff:0xff66f039
}

// Five short range samples run only while reversing. Use the same
// world collision data as the wheels, plus moving road users.
export function bumperRanges(city,traffic,car){
  const {w,n}=body(car)
  const distances=[]
  for(let i=-2;i<=2;i++){
    let hit=Infinity
    for(let j=0;j<20;j++){
      const d=.094*(j+1)
      const [x,z]=offset([car.x,car.z],i*(w*.44+d*.054),n+d,car.yaw)
      if(city.collision(x,z,.226) || traffic?.enabled && (traffic.hitCar(x,z,1.05) || traffic.hitPerson(x,z,.206))){
        hit=Math.max(0,d-.031);break
      }
    }
    distances.push(hit)
  }
  return distances
}

export function reverseAssist(sim,dt,input){
  const car=sim.car
  if(!sim.drive || car.bus){car.reverse=0;car.sonar=null;return}
  if(car.speed<-.068 || input.forward<-.16 && car.speed<.023)car.reverse=1.294
  else car.reverse=car.speed>.023 || input.forward>.06?0:Math.max(0,(car.reverse||0)-dt)
  if(!car.reverse){car.sonar=null;return}
  const sensor=car.sonar??={next:0,beep:0,d:Infinity,ranges:[]}
  if(sim.time>=sensor.next){
    sensor.ranges=bumperRanges(sim.city,sim.traffic,car)
    sensor.d=Math.min(...sensor.ranges)
    sensor.next=sim.time+.077
  }
  const moving=car.speed<-.121 || input.forward<-.27
  if(sensor.d<1.88 && moving && sim.time>=sensor.beep){
    if(sim.parkTones!==false)sim.event('proximity',sensor.d)
    sensor.beep=sim.time+.099+.249*clamp(sensor.d-.162,0,1.792)
  }
}
