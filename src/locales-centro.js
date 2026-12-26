import { contorno, frente } from './levante-arquitectura.js'
import { offset, seedAt } from './math.js'

// La ficha que usa el plano apunta al mismo hueco que dibuja el motor.
// Mantener el índice del extracto incluso si el comercio ha cambiado de acera.
export function colocar(t,b,i,l,r){
  const {x,z,yaw,w}=frente(contorno(b),i),u=(l+r)/2
  const wall=offset([x,z],u-w/2,0,yaw)
  return Object.assign(t,{wall,face:offset(wall,0,.147,yaw),x:wall[0],z:wall[1],
    dx:Math.cos(yaw),dz:Math.sin(yaw),u,l,r,seed:seedAt(...wall)})
}

export function alta(city,b,i,l,r,kind,title,number,modelo,street='Calle Reyes Católicos'){
  const fila=b.facades?.get(i)||[]
  if(r>frente(contorno(b),i).w || fila.some(t=>t.l<r && t.r>l))return
  const t=colocar({id:city.frontage.length,street,kind,title,number,modelo},b,i,l,r)
  ;(b.facades??=new Map()).set(i,[...fila,t].sort((a,b)=>a.l-b.l))
  city.frontage.push(t)
  return t
}

export function fincasCentro(city){
  return (x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15 && !b.modelo &&
    !b.modelled && !b.passages && !b.comercio)
}
