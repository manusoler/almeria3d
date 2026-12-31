import { TAU } from './math.js'
import { M, Mesh } from './mesh.js'

export function clockHand(radius,minute,color=0x1d2324){
  const m=new Mesh(32)
  m.tube([0,-radius*.107,0],[0,radius*(minute?.851:.598),0],radius*.057,radius*.031,color,M.metal,6)
  return m
}
export const handAngle=(hour,minute)=>-(hour??17+10/60)*TAU/(minute?1:12)

export function segundero(r){
  const m=new Mesh(512),rojo=0xe12717
  const p=(u,v)=>[u*r,v*r,.083*r]
  m.tube(p(0,-.209),p(0,.94),.019*r,.011*r,rojo,M.light,6)
  m.ellipsoid(...p(0,-.166),.052*r,.052*r,.016*r,rojo,M.light,10,5)
  m.ellipsoid(...p(0,0),.067*r,.067*r,.034*r,rojo,M.light,10,5)
  return m
}
