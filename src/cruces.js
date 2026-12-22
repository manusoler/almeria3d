import { bounds } from './math.js'

export function reserveCrossings(plan,net,crossings){
  plan.crossings=crossings
  net.assignCrossings(crossings)
  // Reservar también las dos entradas de cada paso. En una esquina la
  // señal puede venir de la calle perpendicular, incluso de otro tramo.
  const {x0,z0,x1,z1}=bounds(crossings)
  const pads=crossings.map(([x,z])=>net.nearest(x,z,{drive:true,radius:5})).filter(Boolean)
  plan.onCrossing=(x,z)=>x>x0-10 && x<x1+10 && z>z0-10 && z<z1+10 && pads.some(p=>{
    const {dx,dz,road}=p.e,u=x-p.x,v=z-p.z
    return Math.abs(dx*u+dz*v)<2.06 && Math.abs(dz*u-dx*v)<road.width/2+2.42
  })
}
