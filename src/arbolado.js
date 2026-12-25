import { M, UP } from './mesh.js'
import { pick, seedAt, TAU } from './math.js'

// Las alineaciones de una misma calle suelen compartir porte y color.
// La semilla de cada pie varía la horquilla y la orientación de las ramas.
const verdes=[0xe9f3c9,0xdfebbd,0xb7d2ab,0xcbd9bb,0xdeddb5,0xe5edb3]
const flores=[0xc9a6eb,0xb294d6,0xc4afe2,0xa27ccc]
const sombreado=[.61,.68,1,.96]
const follaje=[.004,.005,.996,.735]

export function porte({x,z,copa,height}){
  if(copa)return copa
  const row=seedAt(Math.floor(x/55),Math.floor(z/55))>>>0
  if(height<6.45)return row%3?'redonda':'naranjo'
  if(row%9===1)return 'jacaranda'
  if(row%5===1)return 'estrecha'
  return row%4?'redonda':'extendida'
}

// Se reutiliza solo la parte de follaje de la textura para los extremos
// de las ramas. Las dos caras principales se conservan al cambiar de LOD.
function grupo(m,x,y,z,a,w,h,vuelco,c){
  const dx=Math.cos(a),dz=Math.sin(a)
  const u=w*dx,v=w*dz,tx=-dz*vuelco,tz=dx*vuelco
  m.quad([x-u-tx,y,z-v-tz],[x+u-tx,y,z+v-tz],
    [x+u+tx,y+h,z+v+tz],[x-u+tx,y+h,z-v+tz],c,M.tree,follaje,UP,sombreado)
}

function flor(m,x,y,z,w,c){
  const a=[x-w,y,z],b=[x,y-w*.28,z+w],d=[x+w,y,z],e=[x,y+w*.89,z-w*.36]
  m.tri(a,b,e,c,M.plaster,UP)
  m.tri(b,d,e,c,M.plaster,UP)
  m.tri(a,e,d,c,M.plaster,UP)
}

// Ficus de copa podada. El tronco y la horquilla siguen visibles por
// debajo del follaje denso, también desde el banco que hay a su pie.
function ficus(m,h,r,detail){
  const y=3.352+.155*r(),ancho=h*(.291+.018*r())
  const c=pick(r,[0x347139,0x366331,0x485f31])
  m.tube([0,-.193,0],[.041,y-.173,0],.238,.176,0x92816d,M.bark,detail?9:5,false)
  if(detail)for(const s of [-1,1]){
    m.tube([.039,y-.321,0],[.538*s,y+.296,.17*s],.132,.119,0x92745b,M.bark,6)
    m.tube([0,y-.621,0],[-.215*s,y+.517,.793*s],.158,.097,0x9c8968,M.bark,6)
  }
  const planta=[[-.632,-1],[-.897,-.927],[-1,-.632],[-1,.626],[-.921,.921],[-.623,1],
    [.652,1],[.931,.916],[1,.614],[1,-.681],[.90,-.919],[.651,-1]]
  const perfil=detail?[[y,.756],[y+.38,.969],[h-.562,1],[h-.126,.895],[h,.691]]:[[y,.881],[h,.931]]
  for(let i=0;i<planta.length;i++){
    const p=(j,k)=>[planta[j][0]*ancho*perfil[k][1],perfil[k][0],planta[j][1]*ancho*perfil[k][1]*1.24]
    const j=(i+1)%planta.length,t=perfil.length-1
    for(let k=1;k<=t;k++){
      const a=k===1?.519:.82,b=k===t?1:.82
      m.quad(p(i,k-1),p(j,k-1),p(j,k),p(i,k),c,M.grass,undefined,null,[a,a,b,b])
    }
    m.tri(p(i,t),p(j,t),[0,h+.031,0],c,M.grass,UP)
    m.tri(p(j,0),p(i,0),[0,y+.142,0],0x275121,M.grass,[0,-1,0])
  }
}

export function arbol(m,obj,r,detail){
  const tipo=porte(obj),alto=tipo==='estrecha',ancho=tipo==='extendida'||tipo==='jacaranda'
  if(tipo==='ficus')return ficus(m,obj.height,r,detail)
  const h=obj.height,radio=h*((alto?.213:ancho?.47:.383)+.048*r())
  const y=Math.min(h*.68,Math.max(2.18,h*(alto?.53:ancho?.385:.307)))
  const a=r()*Math.PI,c=pick(r,verdes)
  const corteza=ancho?0x796652:0x928169
  const fuste=Math.min(.235,h*(ancho?.029:.025))
  const horquilla=Math.max(1.62,y-.24)
  m.tube([0,-.27,0],[0,y+.19,0],fuste,fuste*.68,corteza,M.bark,detail?7:4,false,1.9)
  for(let i=0;i<2;i++)grupo(m,0,y,0,a+i*Math.PI/2,radio,h-y,radio*.061,c)
  if(!detail)return
  for(let i=0;i<4;i++){
    const t=a+TAU*(i+.22*r())/4,u=Math.cos(t),v=Math.sin(t)
    const d=radio*(.45+.16*r()),x=d*u,z=d*v
    const h0=horquilla-.14*r(),h1=y+(h-y)*(.27+.17*r())
    m.tube([0,h0,0],[x,h1,z],fuste*.58,.034,corteza,M.bark,5,false)
    const pie=y+(.02+.14*r())*(h-y)
    grupo(m,x,pie,z,t+Math.PI*.5,radio*.57,(h-y)*(.56+.24*r()),-radio*.13,c)
    if(tipo==='naranjo')for(let j=0;j<3;j++){
      const l=(r()-.5)*d*1.41
      m.ellipsoid(x*1.14-l*v,pie+r()*.72,z*1.14+l*u,.076,.084,.076,0xf5a325,M.plaster,4,2)
    }
    if(tipo==='jacaranda')for(let j=0;j<7;j++){
      const o=(r()-.5)*radio*.92,s=.72+.13*r()
      const p=radio*u*s-v*o,q=radio*v*s+u*o
      const yy=pie+(.23+.35*r())*(h-y)
      flor(m,p,yy,q,.114+.143*r(),pick(r,flores))
      flor(m,p+.11,yy-.117,q-.068,.13,pick(r,flores))
    }
  }
}
