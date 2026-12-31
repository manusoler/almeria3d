import { balconera, vuelo } from './escaparates-centro.js'
import { dintel } from './fachada-puga.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const luz=0xe6e1d6,cal=0xfff5e1,arena=0xefd8ba,teja=0xc28269,coral=0xf4bea2,tierra=0xb69b87
const nogal=0x694736,forja=0x373439,roble=0x89624a,pizarra=0x393e3d

// Miradores con dos cantos acristalados. Importa más el perfil de
// las cajas salientes al pasear que el número de montantes de frente.
function mirador(o,x,y,w,h,d,c,divisiones){
  const m=o.m,v=y+h/2
  m.box(x,v,d/2,w,h,d,c,M.metal)
  paño(m,x,v,d+.012,w-.156,h-.221,0x646e6b,M.window)
  if(!o.detalle)return
  for(const s of [-1,1]){
    const a=x+s*(w/2+.011),p=(u,z)=>[a,v+u*(h/2-.109),d*z]
    m.quad(p(-1,.5+s*.38),p(-1,.5-s*.38),p(1,.5-s*.38),p(1,.5+s*.38),0x637679,M.window)
  }
  for(let i=1;i<divisiones;i++)
    paño(m,x+w*(i/divisiones-.5),v,d+.024,.049,h,c,M.metal)
  for(const k of [.346,.8])m.box(x,y+k*h,d,w,.044,.064,c,M.metal)
  m.box(x,y,d/2,w+.073,.098,d+.188,c,M.metal)
}

export function esquina(o){
  const {m,w,i,nivel,top,detalle,cota}=o
  muro(o,cal,arena,pizarra)
  if(i===1){
    const y=cota(0)
    for(const s of [-1,1])vitrina(m,s*w*.224,y+.499,w*.365,nivel-y-1.071,detalle,pizarra,M.services,2,s<0?.294:.711)
  }
  const h=(top-nivel-.321)/4,s=i===1?1:-1
  for(let j=0;j<4;j++){
    const y=nivel+.081+j*h
    mirador(o,(w/2-1.312)*s,y,1.754,h-.144,.441,pizarra,2)
    balconera(m,-1.074*s,y+.362,.906,h-.807,arena,detalle,false)
  }
}

export function madera(o){
  const {m,w,nivel,top,detalle,cota}=o
  muro(o,cal,arena,forja)
  porton(m,-1.405,cota(-1.405),1.565,2.428,detalle,forja)
  porton(m,1.567,cota(1.567),1.737,2.428,detalle,roble,true)
  numero(m,0,cota(0)+2.117,'3')
  const h=(top-nivel-.347)/2
  for(let j=0;j<2;j++){
    const y=nivel+h*j+.052
    mirador(o,.184,y,3.319,h-.096,.614,nogal,5)
    balconera(m,-w*.372,y,.917,h*.729,arena,detalle)
    vuelo(m,-w*.372,y,1.243,.354,arena,detalle)
  }
}

// Números pares por el paso más estrecho, entre Carmela y La Charka.
export function rejas(n,vanos,tono,zocalo=0){
  return o=>{
    const {m,w,cota,nivel,detalle}=o
    muro(o,tono,arena,zocalo)
    balcones(o,vanos,n===10?2:1,{persiana:nogal,curvo:true,salida:.369,ancho:1.168})
    const d=w/vanos
    for(let i=0;i<vanos;i++){
      const x=d*(i+.5)-w*.5,y=cota(x),puerta=i===(n===6?0:vanos-1)
      const alto=Math.min(nivel-y-.413,2.897),a=Math.min(d-.913,puerta?1.722:1.307)
      const piso=y+(puerta?0:.518)
      if(n===10 && !puerta){
        paño(m,x,y+alto/2,.083,d-.374,alto,luz,M.shutter)
      }else{
        porton(m,x,piso,a,y+alto-piso,detalle,puerta?nogal:forja,!puerta || n===6)
        dintel(m,x,piso,y+alto+.217,a+.152,detalle)
      }
      if(puerta && n)numero(m,x+(n===6?1:-1)*(a/2+.369),y+2.041,n+'')
    }
  }
}

export const seis=rejas(6,3,coral)
export const balconajes=rejas(0,2,arena)
export const portillo=rejas(0,1,coral,tierra)
export const diez=rejas(10,3,cal,tierra)
export const esquinaVieja=rejas(0,4,0xeed4b9,tierra)
export function pares(o){
  muro(o,cal,arena)
  balcones(o,3,2,{salida:.177,persiana:pizarra,ancho:1.027})
}
export function rosa(o){
  muro(o,coral,teja)
  balcones(o,3,1,{ancho:1.371,persiana:roble,curvo:true,corrido:true})
}
export function albero(o){
  muro(o,0xe6b448,cal)
  balcones(o,3,1,{ancho:1.431,salida:.352,persiana:roble})
}
export function ventana(o){
  const {m,w,nivel,top,detalle,filas,cota}=o
  muro(o,luz,arena,tierra)
  const h=(top-nivel-.392)/2
  if(!filas)porton(m,0,cota(0),2.122,2.548,detalle,nogal,true)
  const n=Math.max(2,Math.round(w/2.87))
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    balconera(m,x,nivel+h*j+.529,1.045,h*.558,arena,detalle,false)
  }
}
