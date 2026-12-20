import { design, pivot, trailer } from './bus-types.js'
import { trailerPose } from './surbus.js'
import { riderGap } from './bus-traffic.js'
import { clamp,len2,nearest,turn } from './math.js'

// Complete an interrupted crossing. A rider can come to rest directly
// ahead of a yielding bumper, and then his normal look-ahead sees that
// same bumper. Steer into free space before following the path again.
export function clearCrossing(traffic,p,dt,bike=false){
  const v=p.crossing
  if(!v)return false
  const tail=bike && v.articulated && (p.z-v.z)*Math.cos(v.yaw)-(p.x-v.x)*Math.sin(v.yaw)>pivot
  const body=tail?trailerPose(v):v
  const dx=p.x-body.x,dz=p.z-body.z
  const rx=Math.cos(body.yaw),rz=Math.sin(body.yaw)
  const side=dx*rx+dz*rz,along=dx*rz-dz*rx
  const width=v.bus?2.45:2.17
  const ahead=along-(v.bus?-design(v).start:2.32)
  const end=bike && v.bus?(tail?trailer:design(v)).end+1.6:3
  const beside=bike && (tail || ahead< -1.65)
  if(ahead>3.74 || along< -end || !bike && v.speed>3 || !traffic.cars.includes(v) || ++p.clearTicks*dt>6){
    p.crossing=null
    return false
  }
  if(Math.abs(side)>width && (beside || !(v.stuck>0 && ahead<.69)) &&
    (!p.sweep || riderGap(p.sweep,p)>.34)){
    if(bike)p.waitFor={v,time:0}
    p.crossing=null
    return false
  }
  // En la parte trasera hay que dejar sitio al barrido del lateral,
  // sin recorrer el costado entero hacia la cabina.
  const direction=beside && side?Math.sign(side):p.rightOfWay
  const nx=rx*direction,nz=rz*direction
  const t=beside?0:clamp(.692-ahead,.01,1.3)
  const speed=Math.min(bike?2.92:2.07,Math.max(1.63,p.base))
  // A pedestrian squeezed along a narrow pavement can start closer than
  // the preferred clearance to a wall. Use the same body radius as normal
  // walking until the kerb opens up again.
  const radius=!bike && traffic.city.collision(p.x,p.z,.283)?.17:.283
  for(const f of [t,t+.81,0,-.55,3.8,-2.31,7.92,-6.39]){
    const ux=nx+rz*f,uz=nz-rx*f
    const backwards=bike && ux*Math.sin(p.yaw)-uz*Math.cos(p.yaw)<0
    const distance=(backwards?1.08:speed)*dt/Math.hypot(1,f)
    const mx=ux*distance,mz=uz*distance
    const x=p.x+mx,z=p.z+mz
    if(traffic.city.collision(x,z,radius))continue
    if(traffic.hitCar(x,z,.447) && !traffic.hitCar(p.x,p.z,.447))continue
    p.x=x;p.z=z
    p.yaw=turn(p.yaw,Math.atan2(mx,-mz)+(backwards?Math.PI:0),7.89,dt)
    p.speed=backwards?0:speed
    p.stuck=0
    p.gait=1
    if(bike)p.lean*=.837
    else p.phase+=speed*dt*3.74
    p.y=traffic.city.land.base(x,z)+.086
    const e=p.e
    if(e){
      const snap=nearest(x,z,e.a,e.b)
      p.dist=clamp((p.reverse?1-snap.t:snap.t)*e.len,0,e.len-.005)
    }
    return true
  }
  p.rightOfWay*=-1
  return true
}

// Cuando gira un coche, salir de delante del morro no basta. Mantén
// el hueco hasta que pase también la zaga y se pueda retomar el carril.
export function holdCrossing(traffic,p,dt){
  const {v}=p.waitFor
  const dx=p.x-v.x,dz=p.z-v.z
  const along=dx*Math.sin(v.yaw)-dz*Math.cos(v.yaw)
  p.waitFor.time+=dt
  const end=v.articulated?pivot+trailer.end-trailer.start:v.bus?design(v).end:2.79
  if(p.waitFor.time<3.6 && traffic.cars.includes(v) &&
    along> -end-1 && along<7 && len2(dx,dz)<end+7)return true
  p.waitFor=null
  return false
}

export function giveWay(v,p,sweep=null){
  if(!sweep && v.stuck<1.967 || p.crossing || v.door>.01)return
  const x=p.x-v.x,z=p.z-v.z
  if(!sweep && len2(x,z)>9.31)return
  const a=Math.sin(v.yaw),b=Math.cos(v.yaw)
  const side=b*x+a*z,forward=a*x-b*z
  if(!sweep && (Math.abs(side)>1.884 || forward<0 || forward> (v.bus?8.23:4.92)))return
  const crossing=Math.sin(p.yaw-v.yaw)
  p.rightOfWay=Math.sign((forward>(v.bus?6.26:2.7)&&Math.abs(crossing)>.45)?crossing:side)||1
  p.waitFor=null
  p.sweep=sweep
  p.crossing=v
  p.clearTicks=0
}
