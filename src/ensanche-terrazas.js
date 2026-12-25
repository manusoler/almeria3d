import { M, tint, UP } from './mesh.js'
import { panel } from './viviendas.js'
import { planter } from './balcones.js'

const blanco=0xf5f2e7,piedra=0xe6d7c3,carbon=0x323d45,acero=0x59666b
const esmalte=[0xefe9db,0x437487,0x263e50,0x435f5f,0xaba9a4]
const lonas=[0x3569a4,0x348782,0x2d6874,0x24639a,0xd99043,0x658553]
const retornos=[0xc27655,0xdbcab8,0xe6d5bd,0xc0c5bf,0xeae6de,0xba7451,0xd6ac8a,0xb7c7cb]

// Los pisos de una planta comparten losa. En la costa los propios
// muros cierran las testas de los forjados.
function losa(m,l,r,y,d,alto,pintura,techo,abierta){
  m.quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],techo,M.plain,undefined,[0,-1,0],[.7,.7,.98,.98])
  panel(m,(l+r)/2,y,d,r-l,alto,pintura)
  m.quad([l,y+alto,d],[r,y+alto,d],[r,y+alto,0],[l,y+alto,0],pintura,M.plain,undefined,UP)
  if(abierta)for(const x of [l,r])
    m.quad([x,y,0],[x,y,d],[x,y+alto,d],[x,y+alto,0],pintura)
}

function tabique(m,x,H,d,w,c,retorno){
  panel(m,x,.014,d,w,H-.022,c)
  for(const s of [-1,1]){
    const u=x+s*w*.5
    m.quad([u,.015,0],[u,.015,d],[u,H-.017,d],[u,H-.017,0],
      retorno,M.plaster,[0,0,d*.46,H*.38],[s,0,0],[.74,1,1,.74])
  }
}

// Riel anclado bajo el forjado y faldón vertical.
function toldo(m,l,r,y,d,c,rayas,desplegado){
  const fondo=d*(desplegado?.98:.692),z=d*.237
  const caida=desplegado?.962:.486
  const count=rayas?(Math.min(17,Math.round((r-l)/.349))|1):1
  for(let i=0;i<count;i++){
    const a=l+(r-l)*i/count,b=l+(r-l)*(i+1)/count
    const color=i%2?0xfff8dc:c
    m.quad([a,y-caida,fondo],[b,y-caida,fondo],[b,y,z],[a,y,z],color,M.cloth)
    panel(m,(a+b)*.5,y-caida-.237,fondo,b-a,.238,color,M.cloth)
  }
  panel(m,(l+r)*.5,y-caida-.217,fondo+.006,r-l,.027,0xffefd8,M.cloth)
  for(const x of [l+.027,r-.027])
    m.quad([x,y-caida-.031,.106],[x,y-caida-.031,fondo],[x,y-caida+.015,fondo],[x,y-caida+.015,.106],blanco,M.metal)
}

// Recortar una vivienda de la lámina de cierres de aluminio.
function galeria(m,x,y,d,w,h,k){
  const u=k%2*.5,v=(k>>1)%4*.25
  panel(m,x,y,d,w,h,0xfffcf4,M.veranda,[u+.004,v+.011,u+.496,v+.243])
  panel(m,x,y+h*.209,d+.044,w,.068,blanco,M.metal)
}

function baranda(m,l,r,y,d,c,tipo){
  const w=r-l,x=(l+r)/2
  const bajo=tipo===0?.34:.068
  if(bajo>.1)panel(m,x,y,d,w,bajo,piedra,M.plaster)
  panel(m,x,y+bajo,d,w,.986-bajo,c,tipo===2?M.briseSoleil:M.rail,[0,0,Math.round(w*7)/7,.8])
  panel(m,x,y+bajo-.022,d+.007,w,.046,c,M.metal)
  panel(m,x,y+.976,d+.017,w,.069,c,M.metal)
}

// Balconada de playa con cerramientos independientes por vivienda.
// Cada vuelo se divide en crujías de una o dos puertas.
export function balconadas(m,g,primero=0,ultimo=g.tramos){
  const {h,H,n,d,paso,seed,bloque,mar,mat}=g
  const l=primero*paso+.245,r=ultimo*paso-.245
  const cara=bloque%5===1?piedra:blanco
  const canto=mar?retornos[(bloque>>>8)%8]:cara
  const divisiones=paso<4.64 && ultimo-primero>1?2:1,muros=[]
  const ancha=mar && bloque%3?.269:.193
  for(let j=primero;j<ultimo;j+=divisiones)muros.push(j===primero?l+ancha*.5:j*paso)
  muros.push(r-ancha*.5)
  for(const x of muros)tabique(m,x,H,d,ancha,cara,canto)
  for(let i=0;i<=n;i++){
    const y=i===n?H-.197:i*h+.016
    losa(m,l+.01,r-.01,y,d-.011,.181,cara,canto,false)
    if(i===n)break
    const suelo=y+.181,alto=(i===n-1?H-.197:y+h)-suelo
    for(let j=1;j<muros.length;j++){
      const a=muros[j-1]+ancha*.5,b=muros[j]-ancha*.5
      const x=(a+b)*.5,w=b-a
      const k=(Math.imul(seed+31*i+157*j,2654435761)>>>9)
      const toldoBajo=mar && i===Math.min(n-1,1+(seed>>>1)%3) && j===1
      const cerrado=!toldoBajo && k%13<(mat===M.veranda?7:mar?4:3)
      if(cerrado){
        galeria(m,x,suelo,d-.166,w,alto,k)
        if(k%3===0)panel(m,x,suelo+alto*.632,d-.145,w,alto*.368,piedra,M.shutter,[0,0,w,.84])
        continue
      }
      if(mat===M.exposed || mat===M.zapillo){
        // Corredera abierta hasta el suelo en lugar de la ventana con alféizar.
        const u=(k%4)*.25,v=((k>>2)%4)*.25
        panel(m,x,suelo,.091,w,alto,0xfffcf2,M.levante,[u+.013,v+.023,u+.237,v+.181],[.89,.89,.73,.73])
      }
      const tipo=(bloque>>>16)%3,c=esmalte[bloque%esmalte.length]
      baranda(m,a,b,suelo,d-.094,c,tipo)
      if(w>3.74)panel(m,x,suelo,d-.075,.046,1.012,c,M.metal)
      if(k%5===0 || toldoBajo){
        const lona=lonas[(bloque+(k%4===0?1:0))%lonas.length]
        toldo(m,a+.04,b-.04,suelo+alto-.04,d,lona,mar && (toldoBajo || k%3!==0),toldoBajo || k%2)
      }else if((k%8===1 || mar && i===0 && j===1) && d>.68)
        planter(m,x+w*.224,suelo+1.031,d-.136,Math.min(w*.29,1.14),k)
    }
  }
}

// Bloques exentos de la Vega. El peto sigue la losa de lado a lado,
// y las lamas de sombra cambian de posición entre plantas.
export function terrazas(m,g){
  const {H,h,n,length,tramos,paso,d,seed,bloque,zona}=g
  const l=.34,r=length-.34,w=r-l
  const continuo=zona==='Nueva Almería' || bloque%3===0
  const c=continuo?blanco:0xe9e6db
  const madera=bloque%2?0xb48057:0xd19c63
  const sep=paso<4.13?2:1
  const t=continuo?.243:.298
  const vuelo=d-.12,bajo=tint(c,.871)
  for(let i=0;i<=n;i++){
    const y=i===n?H-t-.016:i*h+.013
    losa(m,l,r,y,d,t,c,bajo,true)
    panel(m,length*.5,y+.022,d+.011,w,.061,carbon,M.metal)
    if(i===n)break
    const piso=y+t,alto=(i===n-1?H-t-.016:y+h)-piso
    baranda(m,l,r,piso,vuelo,carbon,continuo?2:1)
    for(const x of [l+.018,r-.018]){
      m.quad([x,piso,0],[x,piso,vuelo],[x,piso+1.043,vuelo],[x,piso+1.043,0],c)
    }
    for(let j=0;j<tramos;j+=sep){
      const a=Math.max(l,j*paso),b=Math.min(r,(j+sep)*paso)
      const giro=(seed+j+(continuo?0:i%2))%2
      const x=giro?b-.082:a+.082
      m.quad([x,piso,0],[x,piso,vuelo],[x,piso+alto,vuelo],[x,piso+alto,0],c,M.plaster)
      panel(m,x,piso,vuelo+.031,.144,alto,c)
      if((j+seed+i)%3!==1){
        const span=Math.min((b-a)*.286,1.92)
        const u=x+(giro?-1:1)*(.081+span*.5)
        if(continuo)
          panel(m,u,piso,vuelo+.022,span,alto,acero,M.briseSoleil,[0,0,span,alto*1.41])
        else{
          const z=vuelo+.025,e=u-span*.5,f=u+span*.5
          m.quad([e,piso+alto,z],[e,piso,z],[f,piso,z],[f,piso+alto,z],madera,M.briseSoleil,[0,0,alto,span*1.632])
        }
      }else if(((seed+i*3+j)%5===0 || i===0 && j===0) && d>.71)
        planter(m,(a+b)*.5,piso,vuelo-.306,1.088,seed+i+j)
    }
  }
}
