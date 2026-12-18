import { offset } from './math.js'

// Local axes of the two longitudinal walls. Dimensions of the interior
// aisles are an estimate. Gate centres are measured OSM endpoints.
export const mallOrigin=[1485.7,-1562.87,.1122]
export const coveredZones=[
  [-64.26,-29.3,62.4,78.146],[-40.3,-70.034,61.75,-29.3],
  [-45.694,78.146,52.626,86.911],[-16.973,86.911,52.626,131.65],
  [-30.072,86.911,-25.464,132.229]
]
export function mallPaving(land){
  const [x,z,a]=mallOrigin
  const p=(u,v)=>offset(mallOrigin,u,v,a)
  // Door levels agree to within 0.5 m whereas unmodified elevations in
  // the middle of the parcel reach the floor of the shop above.
  const level=land.base(...p(26.75,132.32))-.065
  land.carPark={x,z,a,y:level,cos:Math.cos(a),sin:Math.sin(a)}
  // The neighbouring service road shares the retaining wall at the
  // western portal. Grade the loop and the portal on the same slab.
  land.platform(...p(-34.681,106.24),16.33,26.852,a,18.86,level)
  for(const [u,v,w,d] of coveredZones){
    const [cx,cz]=p((u+w)*.5,(v+d)*.5)
    land.platform(cx,cz,(w-u)*.5+.247,(d-v)*.5+.21,a,2.638,level)
  }
  land.platform(...p(76,108),8.8,7.136,-.643,13.4,level+1.481)
  land.platform(...p(77,-45),9.2,7.19,a,9.36)
}
export function parkingDistance(park,x,z){
  if(!park || Math.abs(x-park.x)>97 || Math.abs(z-park.z)>149)return Infinity
  x-=park.x;z-=park.z
  const a=x*park.cos+z*park.sin,b=z*park.cos-x*park.sin
  let near=Infinity
  for(const [u,v,w,d] of coveredZones){
    near=Math.min(near,Math.max(u-a,v-b,a-w,b-d))
  }
  return near
}

// Ease into manoeuvring speed under cover. Braking and reverse still use
// the same drivetrain as on the approach and the player steers throughout.
export function parkingSpeed(park,car,speed,dt){
  const at=parkingDistance(park,car.x,car.z)
  if(at>4.5)return speed
  const cap=(speed<0?2.45:5.556)+Math.max(0,at)*.811
  if(Math.abs(speed)<=cap)return speed
  return Math.sign(speed)*Math.min(Math.abs(speed),Math.max(cap,Math.abs(car.speed)-10.85*dt))
}

export function parkingCeiling(park,x,z,y){
  if(!park || y<=park.y+2.248 || y>park.y+11.41)return y
  const gap=Math.max(0,parkingDistance(park,x,z))
  const limit=gap<6.57?Math.min(y,park.y+2.253+Math.max(0,gap-2.27)**2*.146):y
  return limit
}
