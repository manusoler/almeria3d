import { design } from './bus-types.js'
import { clamp,len2,nearest,turn } from './math.js'

// Complete an interrupted crossing. A rider can come to rest directly
// ahead of a yielding bumper, and then his normal look-ahead sees that
// same bumper. Steer into free space before following the path again.
export function clearCrossing(traffic,p,dt,bike=false){
  const v=p.crossing
  if(!v)return false
  const dx=p.x-v.x,dz=p.z-v.z
  const rx=Math.cos(v.yaw),rz=Math.sin(v.yaw)
  const side=dx*rx+dz*rz,along=dx*rz-dz*rx
  const width=v.bus?2.45:2.17
  const ahead=along-(v.bus?-design(v).start:2.32)
  if(ahead>3.74 || along< -3 || v.speed>3 || !traffic.cars.includes(v) || ++p.clearTicks*dt>6){
    p.crossing=null
    return false
  }
  if(Math.abs(side)>width && !(v.stuck>0 && ahead<.69)){
    p.crossing=null
    return false
  }
  const direction=p.rightOfWay
  const nx=rx*direction,nz=rz*direction
  const t=clamp(.692-ahead,.01,1.3)
  const step=Math.min(bike?2.92:2.07,Math.max(1.63,p.base))*dt
  // A pedestrian squeezed along a narrow pavement can start closer than
  // the preferred clearance to a wall. Use the same body radius as normal
  // walking until the kerb opens up again.
  const radius=!bike && traffic.city.collision(p.x,p.z,.283)?.17:.283
  for(const f of [t,t+.81,0,-.55,3.8,-2.31,7.92,-6.39]){
    const distance=step/Math.hypot(1,f)
    const mx=(nx+rz*f)*distance,mz=(nz-rx*f)*distance
    const x=p.x+mx,z=p.z+mz
    if(traffic.city.collision(x,z,radius))continue
    if(traffic.hitCar(x,z,.447) && !traffic.hitCar(p.x,p.z,.447))continue
    p.x=x;p.z=z
    p.yaw=turn(p.yaw,Math.atan2(mx,-mz),7.89,dt)
    p.speed=step/dt
    p.stuck=0
    p.gait=1
    if(bike){
      p.spin-=step/.123
      p.lean*=.837
    }else p.phase+=step*3.74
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

export function giveWay(v,p){
  if(v.stuck<1.967 || p.crossing || v.door>.01)return
  const x=p.x-v.x,z=p.z-v.z
  if(len2(x,z)>9.31)return
  const a=Math.sin(v.yaw),b=Math.cos(v.yaw)
  const side=b*x+a*z,forward=a*x-b*z
  if(Math.abs(side)>1.884 || forward<0 || forward> (v.bus?8.23:4.92))return
  const crossing=Math.sin(p.yaw-v.yaw)
  p.rightOfWay=Math.sign((forward>(v.bus?6.26:2.7)&&Math.abs(crossing)>.45)?crossing:side)||1
  p.crossing=v
  p.clearTicks=0
}
