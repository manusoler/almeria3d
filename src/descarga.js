import { clamp, mix, mul, offset, pose, smooth, TAU } from './math.js'

// Cotas compartidas por bodegas, cabezas de las plumas, cucharas y tolvas.
// La grúa se construye en el origen y recoge la carga hacia su +Z local.
export const hold=21.4,reach=32.4,head=46.82,axisHeight=17.6
const turn=TAU/3,hook=2.477
export const bin=[hold+reach*Math.sin(turn),reach*Math.cos(turn)]
const transit=22.36,ship=10.061,discharge=19.437

// Giro con velocidad, aceleración y tirón nulos en los dos extremos.
// El cable se desvía por la aceleración tangencial y la centrífuga.
// Evaluamos el movimiento en el instante de dibujo, sin acumular pasos.
function swivel(start,t,rate){
  const u=clamp((t-start)/22,0,1),v=u*(1-u),k=rate/22
  return {
    angle:turn*u**4*(35+u*(-84+u*(70-20*u))),
    speed:turn*140*v**3*k,
    acceleration:turn*420*v*v*(1-2*u)*k*k
  }
}

function unloading(time,side){
  const rate=side===1?1:.94
  const t=((time*rate+(side===1?4:27))%70+70)%70
  const out=swivel(9,t,rate),back=swivel(42,t,rate)
  const yaw=-side*(out.angle-back.angle)
  const alpha=-side*(out.acceleration-back.acceleration),omega=out.speed-back.speed
  const y=mix(ship,transit,smooth(3.2,12,t)-smooth(62,70,t))-
    (transit-discharge)*(smooth(29,35,t)-smooth(39.5,45,t))
  const open=.81*(1-smooth(0,3.2,t)+smooth(35,37.6,t))
  const length=head-y-hook
  const dx=reach*alpha/9.81,dz=reach*omega*omega/9.81
  const dy=length/Math.hypot(1,dx,dz)
  return {yaw,open,dx:dx*dy,dy,dz:dz*dy,release:(t-35.28)/rate}
}

export function craneMotion(crane,time){
  const {x,z,base,yaw,side}=crane
  const {yaw:angle,dx,dy,dz,open,release}=unloading(time,side)
  const a=yaw+angle
  const tower=pose(x,base,z,a)
  const cable=mul(tower,pose(0,head,reach))
  // La columna Y del modelo lleva el tramo [-1,0] de cada cable desde
  // su polea a la misma traviesa que sostiene la cuchara.
  cable[4]=-Math.cos(a)*dx+Math.sin(a)*dz
  cable[5]=dy
  cable[6]=-Math.sin(a)*dx-Math.cos(a)*dz
  const [u,v]=offset([x,z],dx,reach+dz,a)
  const grab=pose(u,base+head-dy-hook,v,a)
  const jaws=[0,Math.PI].map(q=>mul(grab,pose(0,0,0,q,-open)))
  return {tower,cable,grab,jaws,release}
}
