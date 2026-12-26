import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'

const azul=0x07549b,cobalto=0x0044a2,aluminio=0xc6cbce,blanco=0xfffdf5

// Continuidad del rótulo y de las lunas al volver la esquina. La
// puerta de doble hoja y el cajero quedan en la fachada principal.
function oficina(m,w,h,detalle,abanca,vuelta){
  const n=Math.max(3,Math.floor(w/1.53)),a=w/n,y=h-.762
  const tinta=abanca?cobalto:azul,letra=abanca?blanco:azul
  paño(m,0,h/2-.223,.024,w,h+.446,aluminio,M.metal)
  m.box(0,y+.444,.178,w,.659,.389,abanca?cobalto:blanco,M.metal)
  m.box(0,y+.059,.199,w,.121,.439,tinta,M.metal)
  letters(m,abanca?'ABANCA':'Ibercaja',[vuelta?0:-.129*w,y+.431,.391],[1,0],
    Math.min(w-.426,3.682),.528,letra,null,abanca?M.backlit:M.decal)
  const puerta=Math.floor(n/2)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*a
    const acceso=!vuelta && i===puerta,cajero=!vuelta && i===0
    const pie=acceso?0:.289
    if(cajero){
      paño(m,x,y/2,.048,a-.09,y,0x51677c,M.metal)
      terminal(m,x)
      continue
    }
    paño(m,x,(y+pie)/2,.046,a-.067,y-pie,0x586673,M.window)
    paño(m,x,1.103,.083,a-.071,.229,abanca?0x9ec2df:aluminio,M.glass)
    if(!detalle)continue
    for(const z of [.949,1.266])paño(m,x,z,.107,a-.074,.056,tinta)
    m.box(x+(a-.051)/2,y/2,.097,.083,y,.141,aluminio,M.metal)
    if(acceso){
      m.box(x,y/2,.105,.052,y,.122,aluminio,M.metal)
      for(const s of [-1,1])m.box(x+s*.141,1.167,.203,.044,.735,.111,aluminio,M.chrome)
      m.box(x,2.369,.122,a,.128,.179,blanco,M.metal)
    }else if(!vuelta && i===n-1){
      paño(m,x,1.519,.119,.844,1.168,blanco)
      paño(m,x,1.656,.124,.741,.763,tinta)
      for(let j=0;j<3;j++)paño(m,x,1.201-.084*j,.126,.583,.028,tinta)
    }
  }
  return true
}

export const abanca=(m,t,w,h,detalle)=>oficina(m,w,h,detalle,true,false)
export const lateralAbanca=(m,w,h,detalle)=>oficina(m,w,h,detalle,true,true)
export const ibercaja=(m,t,w,h,detalle)=>oficina(m,w,h,detalle,false,false)
export const lateralIbercaja=(m,w,h,detalle)=>oficina(m,w,h,detalle,false,true)
