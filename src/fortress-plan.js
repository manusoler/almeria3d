import { clamp, mix, smooth } from './math.js'

// The ascent turns twice against the south wall. Heights are in metres,
// stepped between landings. A separate profile keeps the lower approach
// well below the gardens even when both share one elevation raster cell.
export const climb=[
  [-555,-.15,28.517],[-559,-3.12,29.3],[-572,-6.07,31.29],
  [-578.88,-8.56,32.43],[-585.81,-13.68,34.87],[-593.21,-15.31,35.9],
  [-603.05,-17.1,37.41],[-611.32,-19.02,39.16],[-612.69,-20.47,39.86],
  [-612.81,-22.34,40.65],[-610.98,-24.05,41.37],[-603.24,-25.03,42.08],
  [-595.92,-25.74,43.14],[-593.48,-27.42,44.08],[-593.67,-30.89,45.46],
  [-598.41,-35.13,47.41],[-604.19,-40.04,49.94],[-603.54,-44.57,51.63],
  [-593.07,-48.12,53.79],[-588.87,-50.18,54.39]
]
// La cara sur bordea el sendero de la ladera. Si coinciden los dos
// trazados, el generador de arcos abre el muro en toda su longitud.
export const fortBelt=[
  [-884,-150.9],[-856.1,-173],[-810.2,-185],[-772,-197.6],[-711.6,-181.7],[-663.4,-164.5],
  [-630.4,-142.6],[-587.6,-115.4],[-563,-103],[-537,-91],[-514,-77],[-483,-66],[-468,-54],
  [-478,-38],[-512,-43],[-540,-29],[-572,-21],[-589,-52],[-627.3,-44.5],[-675,-65],
  [-704.4,-73.9],[-744,-94.6],[-803.3,-121.1],[-836.5,-127.6]
]
export function rampGround(x,z,h){
  if(x < -618 || x> -551 || z>3 || z< -56)return h
  let best=32,y
  for(let i=1;i<climb.length;i++){
    const a=climb[i-1],b=climb[i],dx=b[0]-a[0],dz=b[1]-a[1]
    const u=x-a[0],v=z-a[1]
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz),0,1)
    const d2=(u-t*dx)**2+(v-t*dz)**2
    if(d2>=best)continue
    best=d2
    y=mix(a[2],b[2],t)-.214
  }
  return best===32?h:mix(y,h,smooth(1.979,5.63,Math.sqrt(best)))
}
