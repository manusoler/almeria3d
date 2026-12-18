import { mix,offset,smooth } from './math.js'

// The two buildings are almost parallel. Positive v points from Elena
// Pezzi to the line of palms on Paseo Marítimo Carmen de Burgos.
export const villaOrigin=[886,1209,.519]
function frame(x,z){
  return offset([0,0],x-886,z-1209,-.519)
}
export function villaHomes(x,z){
  if(x<846 || x>944 || z<1174 || z>1254)return false
  const [u,v]=frame(x,z)
  return (u>-25.46 && u<-10.6 && v>-20.2 && v<26.76) ||
    (u>14.54 && u<30.34 && v>-21.77 && v<31.12) ||
    (u>30.3 && u<31.44 && Math.abs(v-.77)<.42)
}
export function villaPlaza(x,z){
  if(x<856 || x>914 || z<1181 || z>1246)return false
  const [u,v]=frame(x,z)
  return u>-12.48 && u<16.19 && v>-21.42 && v<31.31
}
// Keep the natural fall towards the sea and remove small bumps in
// the elevation grid below the two facing arcades and the footpath.
export function villaGrade(x,z,h){
  const [u,v]=frame(x,z)
  const k=Math.max(smooth(17,26,Math.abs(u-1.42)),smooth(30,35,v),smooth(36,47,-v))
  return mix(4.016-v*.0344,h,k)
}
