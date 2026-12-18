import { offset } from './math.js'

// North-east corner of the long brick frontage on Manuel Azaña. Positive
// u runs west along the shopfronts. The park is on the other side, at -v.
export const generalifeOrigin=[1664.75681,-344.86827,3.199363]
export function generalifePlot(x,z){
  if(x<1506 || x>1669 || z< -356 || z> -311)return false
  const [x0,z0,a]=generalifeOrigin
  const [u,v]=offset([0,0],x-x0,z-z0,-a)
  return u>-.27 && u<155.12 && v<.4 && v>(u<22?-32.38:-27.99)
}
export const passage=90.276
