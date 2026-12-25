import { along, pose } from './math.js'
import { M } from './mesh.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { drawFronts } from './tiendas.js'
import { letrero } from './edificios-comerciales-portales.js'

const caliza=0xebe9e2,hueso=0xf5f3ec,oscuro=0x333e43,gris=0x8c9393
const planos=[[5.734,618.395],[19.63,607.614],[39.547,611.678],[45.6,603.12],[14.89,588.37],[-3.89,614.06]]

function caras(m,p,y,fn){
  for(let i=0;i<p.length;i++){
    const {x,z,yaw,w}=frente(p,i)
    m.at(pose(x,y,z,yaw),()=>fn(i,w))
  }
}

function vestibulo(m,b,city,p,y,detalle){
  caras(m,p,y,(i,w)=>{
    const a=city.land.base(...p[i])-y-.414,c=city.land.base(...p[(i+1)%p.length])-y-.414
    m.quad([-w/2,a,0],[w/2,c,0],[w/2,7.763,0],[-w/2,7.763,0],caliza,M.porcelain,[0,0,w/3,2.4])
    if(!detalle){
      if(i!==7&&i!==8)paño(m,0,1.712,.029,w-.16,3.635,oscuro,M.window)
      paño(m,0,5.742,.028,w-.072,2.944,0x4c6069,M.window)
      return
    }
    if(i===7 || i===8){
      paño(m,0,1.77,.018,w-.114,3.825,0x97918a,M.ashlar,[0,0,w/4.83,1])
    }else if(!b.facades?.has(i)){
      paño(m,0,1.712,.029,w-.16,3.635,oscuro,M.window)
      const n=Math.max(2,Math.round(w/1.49))
      for(let j=0;j<=n;j++)paño(m,w*(j/n-.5),1.713,.059,.119,3.677,hueso,M.metal)
    }
    const n=Math.max(2,Math.round(w/1.114))
    paño(m,0,5.742,.028,w-.072,2.944,0x4c6069,M.window)
    paño(m,0,6.293,.043,w,.086,hueso,M.metal)
    for(let j=0;j<=n;j++){
      const u=(w-.117)*(j/n-.5)
      paño(m,u,5.744,.056,j%4?.098:.202,3.052,hueso,M.metal)
    }
    const vuelo=i<6?.811:.231
    m.box(0,3.91,vuelo*.464,w,.465,vuelo,hueso,M.marble)
    m.box(0,7.549,.081,w,.461,.221,caliza,M.marble)
    if(i===0 || i===5){
      paño(m,0,3.87,vuelo+.031,w*.861,.615,caliza,M.marble)
      letrero(m,'Gran Hotel Almería',0,3.876,vuelo+.05,w*.789,.576,oscuro)
    }
    if(i>5)return
    for(const h of [7.942,8.581])m.box(0,h,.043,w,.056,.067,gris,M.metal,false)
    const piezas=Math.ceil(w/1.375)
    for(let j=0;j<=piezas;j++)m.box((j/piezas-.5)*w,8.166,.035,.038,.861,.063,gris,M.metal,false)
  })
  m.polygon(p,y+7.771,0x84a85f,M.turf,7)
  if(b.facades)for(const filas of b.facades.values())drawFronts(m,filas,city,y+7.701,y+3.696,detalle)
}

function balcones(m,w,detalle,n,h){
  const fondo=1.56,ancho=w/n,altura=(h-9.778)/7
  paño(m,0,8.738,.037,w,1.929,0xdfdace,M.shutter,[0,0,w,.823])
  if(!detalle){
    for(let i=0;i<7;i++){
      const y=9.778+i*altura
      paño(m,0,y+altura*.498,.091,w,altura*.847,0x415767,M.window)
      paño(m,0,y+.524,fondo,w,.974,0xaaa99f,M.rail,[0,0,w/2,1])
    }
    for(let i=0;i<=n;i++)paño(m,(i/n-.5)*(w-.134),(9.764+h)*.5,fondo+.039,.19,h-9.66,caliza)
    return
  }
  for(let j=0;j<7;j++){
    const y=9.778+j*altura
    m.box(0,y,fondo*.482,w,.224,fondo*1.091,hueso,M.marble)
    for(let i=0;i<n;i++){
      const x=ancho*(i+.5)-w*.5
      paño(m,x,y+altura*.462,.051,ancho-.297,altura*.787,(i+j)%3?0x405463:0x516671,M.window)
      paño(m,x-.157,y+altura*.463,.079,.077,altura*.785,hueso,M.metal)
      paño(m,x+ancho*.288,y+altura*.459,.088,ancho*.224,altura*.783,0xbfb8aa,M.linen)
      if((2*i+j)%5===0){
        m.box(x-.631,y+.533,.839,.498,.097,.482,hueso,M.metal,false)
        m.box(x-.631,y+.73,.643,.49,.465,.064,hueso,M.metal,false)
      }
      paño(m,x,y+.55,fondo-.078,ancho-.114,.923,0xb6b8ad,M.rail,[0,0,ancho/2,1])
      for(const t of [-.297,.297])
        paño(m,x+ancho*t,y+.593,fondo-.048,.033,.913,gris,M.metal)
    }
    m.box(0,y+1.031,fondo-.024,w,.073,.081,hueso,M.metal,false)
  }
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.134)
    m.box(x,(9.764+h)*.5,fondo*.507,.164,h-9.66,fondo*1.079,caliza,M.marble,false)
  }
  m.box(0,h-.101,fondo*.442,w,.302,fondo*1.151,hueso,M.marble)
}

function torre(m,y,h,detalle){
  caras(m,planos,y,(i,w)=>{
    paño(m,0,(7.722+h)*.5,0,w,h-7.686,caliza,M.porcelain,[0,0,w/4,(h-7.686)/4])
    if(i<2)return balcones(m,w,detalle,i===0?5:6,h)
    const testero=i===2 || i===5
    const n=testero?1:Math.round(w/3.175)
    for(let j=0;j<7;j++){
      const t=9.778+(j+.488)*(h-9.778)/7
      if(!detalle && !testero){
        paño(m,0,t,.038,w*.889,1.283,oscuro,M.window)
        continue
      }
      for(let k=0;k<n;k++){
        const x=testero?w*.126:(k+.5)*w/n-w*.5
        paño(m,x,t,.038,testero?.986:1.817,testero?.373:1.283,oscuro,M.window)
        if(detalle && !testero)paño(m,x,t,.062,.058,1.273,gris,M.metal)
      }
    }
  })
  m.polygon(planos,y+h+.036,0xcb8d79,M.rooftop,3)
}

// La torre de Cassinello quiebra sus dos alas hacia el puerto. El
// vestíbulo conserva la huella y el portal de la avenida Reina Regente.
export function granHotel(m,b,city,detalle){
  const p=contorno(b)
  if(p.length!==10 || Math.hypot(b.cx-20.86,b.cz-605.75)>.031)return false
  const y=city.land.base(b.cx,b.cz),h=32.019
  vestibulo(m,b,city,p,y,detalle)
  torre(m,y,h,detalle)
  let base=h
  for(const [factor,alto] of [[.171,2.037],[.349,1.942],[.57,2.353]]){
    const cubierta=planos.map(q=>along(q,[18.49,599.714],factor))
    caras(m,cubierta,y,(i,w)=>{
      paño(m,0,base+alto*.5,0,w,alto+.052,caliza,M.marble,[0,0,w/2.5,1])
      if(i<2 && factor===.171)letrero(m,'Gran Hotel',0,base+alto*.51,.063,w*.837,1.451,oscuro)
      if(i===1 && factor===.349)letrero(m,'Ohtels',0,base+alto*.51,.063,w*.738,1.279,0x144174)
      if(detalle && i>2 && w>7.268)paño(m,0,base+alto*.493,.047,w*.639,.741,0x5b5751,M.shutter,[0,0,w,.5])
    })
    base+=alto
    m.polygon(cubierta,y+base+.032,0xd3c2b9,M.rooftop,3)
  }
  if(detalle)for(const [x,z,h] of [[20,599,1.783],[17.335,600,1.116],[21.184,601,1.469]]){
    m.post(x,y+base,z,h,.048,gris,M.metal,5)
    m.box(x,y+base+h-.428,z,.203,.768,.166,hueso,M.metal,false)
  }
  return true
}
