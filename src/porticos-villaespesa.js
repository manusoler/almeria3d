import { cobre, jardineraArtes, macetero } from './arcada-artes.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { bars } from './precinct.js'
import { ventana } from './ventanas.js'

const granito=0xe1d6c9,cal=0xf9ede0,gris=0xa2978e,hierro=0x383939
const pilar=.478
export const retiro=2.677

// Las cuatro crujías tienen el mismo fondo. El último pilar de cada
// frente es el primero del siguiente, también al girar bajo el arco.
function tramo(w){
  const n=w>32?15:5,largo=w+2*retiro,paso=(largo-pilar)/n
  const eje=i=>(i-n/2)*paso
  return {n,largo,paso,eje}
}

export function porticos(city,b,artes=-1){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)+b.height
  const fila=i=>{
    const f=frente(p,i),q=(x,z)=>offset([f.x,f.z],x,z,f.yaw)
    const {n,largo,eje}=tramo(f.w)
    if(i===artes){
      const tiestos=[]
      for(let j=0;j<=n;j++){
        const pos=q(eje(j),retiro+macetero/2)
        city.solid(...pos,.635,macetero,f.yaw,1.066)
        tiestos.push(city.land.base(...pos)+.144)
      }
      b.frentesCentro[i]=datos=>soportal({...datos,tiestos})
    }
    city.addCeiling(...q(0,retiro/2),largo,retiro,f.yaw,y-.136,true)
    for(let j=0;j<n;j++){
      city.solid(...q(eje(j),retiro-pilar/2),pilar,pilar,f.yaw,b.height+.537)
      if(j%2===1)city.fixture(q(eje(j+.5),1.205),y-.581,.113)
    }
  }
  for(let i=0;i<4;i++)fila(i)
}

function medioPunto(m,x,y,r,detalle,tiestos){
  const n=detalle?14:7,alto=y-.195,arranque=alto-r
  const punto=(j,v)=>[x+r*Math.cos(Math.PI*j/n),arranque+r*Math.sin(Math.PI*j/n),v]
  const z=retiro-pilar
  for(let i=0;i<n;i++){
    const a=punto(i,retiro),b=punto(i+1,retiro),c=punto(i+1,z),d=punto(i,z)
    m.quad(b,a,[a[0],y,retiro],[b[0],y,retiro],granito,M.plaster)
    m.quad(d,c,[c[0],y,z],[d[0],y,z],cal,M.plaster)
    m.quad(a,b,c,d,tiestos?cobre:0xcabeb2,tiestos?M.metal:M.plaster)
  }
}

function farol(m,x,y){
  m.post(x,y-.391,1.205,.327,.019,hierro,M.metal,6)
  m.post(x,y-.464,1.205,.149,.146,hierro,M.metal,6,.037)
  m.post(x,y-.689,1.205,.231,.086,0xffedbb,M.lamp,6,.137)
  m.post(x,y-.781,1.205,.114,.036,hierro,M.metal,6,.105)
}

function zocalo(m,w,cota,top,filas,detalle){
  const n=Math.max(1,Math.round(w/3.575)),d=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d,base=cota(x)
    if(filas?.some(t=>t.l<(j+1)*d && t.r>j*d))continue
    if(j%3===0){
      const h=top-base-.727
      paño(m,x,base+h/2,.033,d-.544,h,0x6a6561,M.shutter,[0,0,1,h*.521])
      for(const s of [-1,1])m.box(x+s*(d/2-.23),base+h/2,.073,.106,h,.166,gris,M.metal)
    }else{
      const y=base+1.744
      ventana(m,x,y,.042,d*.556,1.577,0xcac1b2,0x454954,detalle)
      if(detalle)m.at(pose(x,0,0),()=>bars(m,d*.583,.206,y-.838,1.701,hierro,.148))
    }
  }
}

export function soportal({m,w,y,cota,top,filas,detalle,tiestos}){
  const {n,largo,paso,eje}=tramo(w)
  paño(m,0,(y+top)/2,0,w,top-y,0xb49b87,M.ashlar,[0,0,w/3,(top-y)/3])
  zocalo(m,w,cota,top,filas,detalle)
  m.box(-retiro/2,top-.051,retiro/2,w+retiro,.124,retiro,cal,M.plaster)
  for(let j=0;j<n;j++){
    const x=eje(j),pie=Math.min(y,cota(x)-.974)
    m.box(x,(pie+top)/2,retiro-pilar/2,pilar,top-pie,pilar,granito,M.plaster)
    medioPunto(m,eje(j+.5),top,(paso-pilar)/2,detalle,tiestos)
    if(detalle && j%2===1)farol(m,eje(j+.5),top)
  }
  if(tiestos){
    const arranque=top-.195-(paso-pilar)/2
    for(let i=0;i<=n;i++)jardineraArtes(m,eje(i),tiestos[i],retiro,pilar,arranque,i,detalle)
  }
  if(detalle){
    m.box(0,top-.097,retiro+.016,largo,.042,.044,hierro,M.metal)
    m.box(0,top-.174,retiro+.023,largo,.024,.044,gris,M.metal)
  }
}
