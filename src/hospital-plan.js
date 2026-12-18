import { offset } from './math.js'

// The four high wings around the central lift core define local axes.
// The maternal hospital has its own entrance on the west side. Only
// replace footprints inside this precinct on the surveyed map.
export const hospitalBase=[2030.53,-2508.07,-.2239]
export function hospitalPlot(x,z){
  if(x<1840||x>2152||z< -2607||z> -2396)return false
  const [u,v]=offset([0,0],x-hospitalBase[0],z-hospitalBase[1],-hospitalBase[2])
  return u> -150 && u<70 && v> -71 && v<68.5
}
