import { contorno, frente } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const verde=0x284944,baranda=0x476761,peldaño=0x716e62
const tiro=2.936,meseta=1.273,fondo=2.781

function pasamanos(m,x,y,d,h,z,detalle){
  for(const alto of [.194,1.016])
    m.tube([x,y+alto,z],[x+d,y+h+alto,z],.029,.029,verde,M.metal,5)
  const n=detalle?Math.ceil(Math.abs(d)/.146):2
  for(let j=0;j<=n;j++)
    m.box(x+d*j/n,y+h*j/n+.511,z,.022,1.013,.026,baranda,M.metal)
}

// Los rellanos mantienen el mismo lado de salida en cada piso.
// La primera zanca arranca en el patio, por debajo del umbral.
function tramo(m,s,y,h,detalle){
  const x=s*tiro*.5,z=s<0?.757:fondo-.676
  for(const lateral of [-.589,.589]){
    m.tube([x,y,z+lateral],[-x,y+h,z+lateral],.092,.092,verde,M.metal,4)
    pasamanos(m,x,y,-2*x,h,z+lateral,detalle)
  }
  const n=Math.ceil(h/.182)
  for(let j=0;j<n;j++)
    m.box(x*(1-(2*j+1)/n),y+(j+1)*h/n-.038,z,tiro/n+.028,.075,1.221,peldaño,M.metal)
  const a=-x-s*meseta/2
  m.box(a,y+h-.085,fondo/2,meseta,.165,fondo,verde,M.metal)
  pasamanos(m,a-meseta/2,y+h,meseta,0,fondo-.035,detalle)
  m.at(pose(a-s*meseta/2,0,0,Math.PI/2),()=>pasamanos(m,.027,y+h,fondo-.052,0,0,detalle))
}

function escalera(m,pie,h,n,detalle){
  for(let i=0;i<2*n;i++){
    const a=i?i*h*.5:pie
    tramo(m,i%2?-1:1,a,(i+1)*h*.5-a,detalle)
  }
  for(const s of [-1,1])for(const v of [.158,fondo-.123]){
    const x=s*(tiro/2+meseta-.12)
    m.box(x,(n*h+pie)/2-.345,v,.107,n*h-pie+.683,.106,verde,M.metal)
    if(detalle)m.box(x,pie-.071,v,.287,.304,.287,0xb5ab96,M.marble)
  }
}

// Las dos estructuras son de servicio. Registrar la huella al montar el
// colegio y dibujar los peldaños sólo al construir la malla de la fachada.
export function escaleraStella(city,b,i,x,umbral,h,n){
  const f=frente(contorno(b),i)
  const p=offset([f.x,f.z],x,fondo/2,f.yaw)
  const pie=city.land.base(...p)-city.land.base(b.cx,b.cz)-umbral
  city.solid(...p,tiro+2*meseta,fondo,f.yaw,h*n+1-pie)
  return (m,detalle)=>m.at(pose(x,umbral,0,0),()=>escalera(m,pie,h,n,detalle))
}
