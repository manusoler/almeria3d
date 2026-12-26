import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const blanco=0xfff9ec,negro=0x202126,gris=0x9ca5a7,vidrio=0x384950,rojo=0xb33931
const lados=[-1,1]

function hoja(m,x,w,h,cerco,detalle){
  paño(m,x,h/2,.081,w,h,cerco,M.metal)
  paño(m,x,h*.5,.098,w-.132,h-.152,vidrio,M.glass)
  m.box(x,h*.761,.12,w,.046,.039,cerco,M.metal)
  if(detalle)m.box(x+w*.33,1.165,.183,.043,.517,.089,blanco,M.chrome)
}

function perfil(m,x,s){
  // Franjas horizontales del cartel, del cuello a la frente. Invertir
  // el orden de los extremos en el perfil que mira hacia la izquierda.
  const recorte=(z,c,puntos)=>{
    let a,b
    for(const [y,l,r] of puntos){
      const u=[x+(s>0?l:-r),y,z],v=[x+(s>0?r:-l),y,z]
      if(a)m.quad(a,b,v,u,c,M.plaster)
      a=u
      b=v
    }
  }
  recorte(.147,0x3e3937,[[.556,-.512,.403],[.76,-.458,.329],[.951,-.146,.092],[1.265,-.142,.092]])
  recorte(.162,0xede4d9,[[.725,-.138,.244],[.97,-.103,.068],[1.211,-.127,.059],[1.26,-.134,.197],
    [1.306,-.179,.227],[1.375,-.194,.209],[1.411,-.216,.256],[1.439,-.254,.223],[1.464,-.277,.237],
    [1.501,-.28,.21],[1.529,-.285,.301],[1.681,-.289,.179],[1.831,-.25,.148],[1.976,-.148,.06]])
  if(s>0){
    recorte(.177,0x373432,[[.736,-.438,-.431],[1.067,-.381,-.135],[1.259,-.337,-.056],
      [1.531,-.392,-.132],[1.735,-.333,.063],[1.857,-.29,.226],[1.994,-.161,.107],[2.034,-.024,.012]])
    recorte(.185,0x635b57,[[1.132,-.311,-.304],[1.593,-.331,-.29],[1.847,-.202,-.173],[1.952,-.054,-.049]])
  }else{
    recorte(.177,0x413b39,[[1.29,-.179,-.137],[1.531,-.326,-.057],[1.721,-.357,-.088],
      [1.83,-.316,.214],[1.988,-.167,.285],[2.058,.126,.159]])
    recorte(.182,0x564f49,[[1.106,.102,.127],[1.197,-.138,.203],[1.311,-.127,.226],[1.492,-.081,-.06]])
  }
  recorte(.196,0x383430,[[1.631,.044,.063],[1.672,-.023,.128],[1.691,.038,.045]])
}

// Cartel de dos perfiles a la izquierda y baldas en el escaparate derecho.
export function tristan(m,t,w,h,detalle){
  h=Math.min(3.018,h-.172)
  const d=w/2-1.024,a=h-.638,x=(w-d)/2-.142
  paño(m,0,h/2-.133,.038,w,h+.311,negro,M.metal)
  m.box(0,h-.302,.139,w,.596,.266,negro,M.metal)
  letters(m,'TRISTÁN',[-w*.241,h-.301,.295],[1,0],w*.438,.527,blanco,null,M.backlit)
  letters(m,'PELUQUEROS',[w*.122,h-.267,.295],[1,0],w*.464,.326,blanco)
  letters(m,'UNISEX',[w*.122,h-.468,.295],[1,0],1.103,.132,blanco)
  for(const s of lados){
    hoja(m,s*.394,.788,a,gris,detalle)
    m.box(s*x,.188,.098,d,.344,.192,blanco,M.marble)
    paño(m,s*x,(a+.35)/2,.123,d,a-.35,s<0?0xc1bbb6:vidrio,s<0?M.plaster:M.window)
  }
  if(!detalle)return true
  for(const s of lados)perfil(m,-x+s*d*.202,-s)
  const colores=[0xe8cba7,0xe6e1d6,0xbfb8ab,0x773029]
  for(let i=0;i<3;i++){
    const y=.583+.406*i
    m.box(x,y,.191,d-.097,.05,.106,gris,M.metal)
    for(let j=0;j<10;j++){
      const u=x+d*(j-4.5)*.084,b=.169+((i*3+j)%4)*.044
      m.box(u,y+.02+b*.5,.183,.127,b,.066,colores[(i+(j>>1))%4],M.metal)
      m.box(u,y+.047+b,.183,.068,.054,.047,negro,M.metal)
    }
  }
  letters(m,'PELUQUERÍA & MAKE-UP',[x,1.924,.189],[1,0],d-.182,.186,blanco)
  for(const s of lados)m.box(s*x,.427,.314,d,.135,.071,negro,M.metal)
  return true
}

export function inmobiliaria(m,t,w,h,detalle){
  h-=.114
  const d=w-1.62,x=.612,alto=h-.739
  paño(m,0,h*.5-.202,.043,w,h+.419,blanco,M.plaster)
  m.box(0,h-.346,.142,w-.044,.649,.262,0x293d54,M.metal)
  letters(m,'CENTRO',[-w*.242,h-.334,.292],[1,0],w*.398,.48,blanco,null,M.backlit)
  letters(m,'INMOBILIARIA',[w*.175,h-.334,.292],[1,0],w*.528,.303,blanco)
  hoja(m,-w/2+.752,1.213,alto,gris,detalle)
  paño(m,x,alto/2,.076,d,alto,vidrio,M.window)
  const n=Math.max(2,Math.round(d/.792))
  for(let j=0;j<n;j++){
    const u=x+d*((j+.5)/n-.5)
    m.box(u,alto/2,.109,.019,alto,.028,gris,M.metal)
    for(let i=0;i<3;i++){
      const y=alto*(.238+i*.268)
      paño(m,u,y,.141,d/n-.097,.503,blanco)
      if(!detalle)continue
      const k=(i+j)%4
      paño(m,u,y+.058,.156,d/n-.186,.262,blanco,M.showcase,[.191,.25*k+.02,.773,.25*k+.231])
      paño(m,u,y-.158,.162,d/n-.249,.047,rojo)
    }
  }
  return true
}

export function flame(m,t,w,h,detalle){
  h-=.23
  const a=h-.716
  paño(m,0,h*.5-.139,.044,w,h+.347,negro,M.metal)
  m.box(0,h-.36,.14,w-.086,.654,.267,negro,M.metal)
  letters(m,'FLAME',[0,h-.356,.293],[1,0],2.517,.529,0xff8945)
  hoja(m,w*.5-.782,1.289,a,gris,detalle)
  paño(m,-.641,(a+.41)/2,.092,w-1.814,a-.41,vidrio,M.window)
  for(const i of [1,2,3]){
    const y=.48+i*.34
    m.box(-.641,y,.114,w-1.876,.057,.133,gris,M.metal)
    if(detalle)for(let j=0;j<12;j++){
      paño(m,-.641+(j-5.5)*.222,y+.137,.173,.196,.183,[gris,rojo,0xcd8949,blanco][(j+i)%4])
    }
  }
  return true
}

export function portalRambla(m,t,w,h,detalle){
  h-=.155
  const a=Math.min(h-.127,2.964),d=w*.315,x=-w*.117
  paño(m,0,h/2-.21,.036,w,h+.429,0xd6c6b3,M.marble)
  m.box(0,h-.024,.217,w+.164,.158,.437,blanco,M.marble)
  for(const s of lados)hoja(m,x+s*d*.5,d,a,0x544439,detalle)
  paño(m,w*.314,1.851,.117,.591,.439,0x494037,M.metal)
  letters(m,t.number,[w*.314,1.864,.129],[1,0],.444,.356,blanco)
  if(detalle){
    m.box(w*.314,1.271,.092,.316,.569,.107,gris,M.metal)
    for(let i=0;i<6;i++)paño(m,w*.314,1.137+i*.052,.153,.213,.033,negro,M.metal)
    m.box(0,.098,.159,w,.098,.347,0x948b82,M.marble)
  }
  return true
}
