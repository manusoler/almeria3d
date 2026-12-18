import { inside,len2,mix,offset } from './math.js'

// The two oblique paths meeting on the island are surveyed ways in OSM.
// The coping of the pond follows the rows of stone piers on the orthophoto.
function smooth(points){
  let edge=points
  for(let n=0;n<2;n++)edge=edge.flatMap(([x,z],i)=>{
    const [u,v]=edge[(i+1)%edge.length]
    return [[mix(x,u,.25),mix(z,v,.25)],[mix(x,u,.75),mix(z,v,.75)]]
  })
  return edge
}

export const shore=smooth([
 [2973.95,1448.4],[2976.44,1437.56],[2982.36,1430.28],[2991.37,1427.48],
 [3006.52,1426.93],[3020.07,1431.31],[3034.83,1438.85],[3046.67,1451.28],
 [3053.38,1466.61],[3058.92,1484.04],[3059.79,1507.15],[3058.48,1526.42],
 [3053.08,1541.48],[3047.51,1548.49],[3037.03,1552.57],[3020,1552.27],
 [2994.38,1549.03],[2986.95,1544.16],[2981.82,1535.12],[2983.33,1522.12],
 [2990.72,1511.72],[3000.06,1502.33],[2998.75,1492.23],[2996.03,1480.25],
 [2992.69,1469.08],[2980.96,1462.33],[2974.85,1455.63]
])
export const island=smooth([
 [3016.01,1471.53],[3019.79,1467.06],[3023.31,1469.91],[3026.94,1478.64],
 [3029.96,1486.34],[3026.22,1490.13],[3021.84,1489.09],[3018.75,1481.9]
])
export const bridge={x:3006.24,z:1484.875,a:-.3034,half:10.72}
export const localBridge=(x,z)=>offset([0,0],x-bridge.x,z-bridge.z,-bridge.a)
export const passing=(x,z)=>{
  const [u,v]=localBridge(x,z)
  return Math.abs(v)<1.674 && Math.abs(u)<bridge.half+2.74
}
export function pond(x,z){
  return x>2973 && x<3061 && z>1425 && z<1554 && inside(x,z,shore)
}
export function lakeCollision(x,z){
  if(!pond(x,z) || passing(x,z) || inside(x,z,island))return false
  const [u,v]=offset([0,0],x-3010.76,z-1548.23,-.1314)
  return Math.abs(u)>10.55 || Math.abs(v)>4.98
}
// A normal for each post avoids radial pinching at the narrowest inlet.
export function bank(points,shift){
  return points.map(([x,z],i)=>{
    const [x0,z0]=points.at(i-1),[x1,z1]=points[(i+1)%points.length]
    const w=shift/len2(x1-x0,z1-z0)
    return [x-(z1-z0)*w,z+(x1-x0)*w]
  })
}
export function setLake(land){
  const level=land.platform(3016.2,1489.18,49,74,0,9.28)
  land.lagoon={level}
}
