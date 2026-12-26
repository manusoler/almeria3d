import { offset } from './math.js'

// +X recorre el panel de izquierda a derecha visto desde la colchoneta.
// La inclinación indica cuánto sobresale cada metro de ascenso.
export const colchon=.271
const bloque=5.56,alto=4.36
export const turquesa=0x13a0b0,arena=0xedd8a3,grafito=0x3e4955
export const colores=[0x25ae43,0xe93145,0xfabf09,0x2373d0,0x9b58bb,0xff682c,0x374051,0xfffaf0]
const paneles=[]
for(const s of [-1,1]){
  const inclinaciones=s<0?[.027,-.033,.149,.079,.12]:[.185,.285,.087,.194,.074]
  for(let i=0;i<5;i++){
    paneles.push({u:s*4.76,v:8.56-bloque*i,yaw:s*Math.PI/2,nivel:colchon,
      ancho:bloque,alto,pendiente:inclinaciones[i],s,i})
  }
}
paneles.push({u:0,v:-18.18,yaw:0,nivel:colchon,ancho:10.18,alto:6.96,pendiente:.087,s:0,i:0})
export { paneles }

// Cada avance cambia una mano y un pie. Las dos posturas de arranque se
// numeran -1 y 0. Las posiciones las comparten la malla, la guía y la animación.
function via(id,nombre,tono,origen,movimientos){
  const panel=paneles[id],{u,v,yaw,alto,pendiente}=panel,color=colores[tono]
  const pasos=movimientos.length,dy=(alto-.277-1.719)/pasos
  let x=origen
  const apoyos=[]
  for(let j=-1;j<=pasos;j++){
    const signo=j%2===0?1:-1,direccion=j>0?movimientos[j-1]:0
    x+=direccion*.171
    const h=.951+Math.max(0,j)*dy
    const y=h+.768+(j===-1?-.169:.026*Math.sin(j*2.7))
    const b=h-.698+(j===-1?-.169:.023*Math.sin(j*3.47))
    const mano=[x+signo*(.281+.047*Math.sin(j*2.117)),y,pendiente*y]
    const pie=[x+signo*(.22+.06*Math.cos(j*2.475)),b,pendiente*b]
    // Si el pie alcanza la zona de manos, abre la zancada para dejar
    // espacio a las dos presas en vez de superponerlas.
    while(apoyos.some(({mano:[a,b]})=>Math.hypot(pie[0]-a,pie[1]-b)<.178))pie[0]+=signo*.046
    apoyos.push({j,x,h,signo,mano,pie,direccion})
  }
  const acceso=[...offset([u,v],origen,1.676,yaw),1.585]
  const sitio={...panel,nombre,color,pasos,apoyos,acceso,tono,accion:'Escalar · '+nombre}
  panel.via=sitio
  return sitio
}

export const vias=[
  via(0,'Mónsul',0,-.394,[0,1,1,0,-1,-1,0,1,1,1,0]),
  via(6,'La Chanca',1,-.38,[1,1,0,1,1,-1,-1,-1,0,-1,1,1]),
  via(3,'La Vela',3,.516,[-1,-1,-1,0,1,1,0,-1,-1,-1,0]),
  via(10,'Calar Alto',2,-.715,[1,1,0,-1,0,-1,-1,0,1,1,0,1,1,1,1,-1,-1,0,1,1,0,1,0])
]

export function llegadaVia(sitio){
  const [u,v]=sitio.acceso
  return [u,v,sitio.yaw,-.151]
}
