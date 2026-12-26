import { TAU } from './math.js'
import { M, Mesh } from './mesh.js'

export function clockHand(radius,minute,color=0x1d2324){
  const m=new Mesh(32)
  m.tube([0,-radius*.107,0],[0,radius*(minute?.851:.598),0],radius*.057,radius*.031,color,M.metal,6)
  return m
}
export const handAngle=(hour,minute)=>-(hour??17+10/60)*TAU/(minute?1:12)
