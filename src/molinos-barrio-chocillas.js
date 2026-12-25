import { M, UP } from './mesh.js'
import { offset, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { canasta } from './barrios-norte-quemadero.js'
import { contorno, frente, libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { cristalera, ventana } from './ventanas.js'
import { surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfff7e3,arena=0xefd5a8,gris=0xbcaf98,rojo=0xa94337,azul=0x1e4478
const acero=0x326875,vidrio=0x506671

function lamas(m,x,y,w,detalle){
  ventana(m,x,y,.075,w,1.416,gris,vidrio,detalle,4,true)
  if(!detalle)return
  for(let i=0;i<5;i++)m.box(x,y-.496+i*.239,.163,w+.048,.085,.134,rojo,M.metal)
  for(const s of [-1,0,1])m.box(x+s*w*.463,y,.224,.036,1.369,.064,gris,M.metal)
}

function puerta(m,x,y,w,detalle){
  cristalera(m,x,y-.108,w,2.411,gris,vidrio,detalle)
  m.box(x,y+2.479,.427,w+.475,.157,1.052,azul,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+s*(w/2+.102)
    m.box(u,y+1.103,.091,.224,2.706,.253,cal,M.plaster)
    m.tube([u,y+2.571,.867],[u,y+3.121,.056],.031,.031,azul,M.metal,5)
  }
}

// El frente de la Carrera de Alhadra se dobla al fondo del patio. Las
// alas de una sola planta quedan bajo los cuerpos altos de la esquina.
function aulario(portada,patio,gimnasio=false){
  return (m,b,city,detalle)=>volumen(m,b,city,gimnasio?cal:arena,({i,w,low,base,wall})=>{
    wall()
    if(w<2.97)return
    const h=b.height,alto=b.minHeight||0,sala=gimnasio && !alto
    if(!alto)paño(m,0,(low+base+.653)/2,.023,w,base+.653-low,gris,M.ashlar)
    m.box(0,h-.097,.048,w+.053,.144,.211,cal,M.plaster)
    if(w<5.731)return
    const n=Math.max(1,Math.floor(w/4.089)),paso=w/n,principal=i===portada
    for(let j=0;j<n;j++){
      const x=paso*((j+.5)-n*.5),ventanaW=Math.min(paso-.866,3.604)
      const entrada=principal && j===Math.floor(n/2) || i===patio && (j===1 || j===n-2)
      if(!alto){
        if(entrada)puerta(m,x,Math.min(base,h-2.758),Math.min(ventanaW,2.587),detalle)
        else if(sala)ventana(m,x,h-1.024,.073,ventanaW,1.012,gris,vidrio,detalle,3)
        else lamas(m,x,Math.min(base+1.814,h-1.114),ventanaW,detalle)
      }
      if(sala)continue
      for(let y=h-1.415;y>Math.max(base+3.144,alto+.772);y-=3.194){
        if(principal && Math.abs(x)<4.246+ventanaW/2 && y>h-3)continue
        ventana(m,x,y,.084,ventanaW,1.634,cal,vidrio,detalle,4,true)
        m.box(x,y+.9,.201,ventanaW+.274,.117,.528,cal,M.plaster)
        if(detalle)for(const s of [-1,1])m.box(x+s*(ventanaW*.5+.053),y,.106,.112,1.832,.347,cal,M.plaster)
      }
    }
    if(principal){
      m.box(0,h-1.267,.183,8.209,1.527,.234,azul,M.metal)
      letters(m,'LA SALLE',[0,h-.983,.308],[1,0],4.615,.73,cal)
      letters(m,'CHOCILLAS',[0,h-1.653,.308],[1,0],4.086,.558,0xf7cb58)
      if(detalle)for(const s of [-1,1])for(let i=0;i<3;i++){
        m.box(s*(2.861+i*.366),h-1.268,.309,.118,.938,.023,[0x74b0cf,cal,0xf7cb58][i],M.metal)
      }
    }
  })
}

function porteria({m,h,on,prop},s,x){
  const u=x*s
  for(const t of [-1,1]){
    const v=t*1.501,y=h(u,v)
    for(let i=0;i<10;i++)m.box(u,y+.1+.2*i,v,.09,.204,.09,i%2?cal:rojo,M.metal)
    const fondo=on(u+1.025*s,v,.031)
    m.tube([u,y+1.934,v],fondo,.032,.032,cal,M.metal,6)
    prop(u,v,.087,2.073)
    prop(u+1.025*s,v,.052,.575)
  }
  for(let i=0;i<15;i++){
    const v=-1.5+i*.2
    m.tube(on(u,v,2.042),on(u,v+.203,2.042),.061,.061,i%2?rojo:cal,M.metal,4)
  }
}

// Los dos campos azules del colegio miden unos 26 × 14 y 40 × 20 m.
// Cada franja y cada poste siguen la cota del patio en su propia posición.
export function cancha(site,largo,ancho,basket,fondo=0x6d976b,suelo=basket?0x356ca0:0x366eb2){
  const {m,patch,on}=site,w=largo/2,d=ancho/2,x=w-1.333,z=d-.512
  // El borde y la zona de juego comparten arista incluso donde cambia
  // la rasante. Dos rectángulos superpuestos dejarían asomar el fondo.
  for(const s of [-1,1]){
    const bordeX=w-x+.27,bordeZ=d-z+.257
    patch(s*(x+bordeX/2),0,bordeX,ancho+.514,fondo,M.plaster,-.006)
    patch(0,s*(z+bordeZ/2),2*x,bordeZ,fondo,M.plaster,-.006)
  }
  patch(0,0,2*x,2*z,suelo,M.plaster,-.006)
  surface(site,[[-w,-d],[w,-d],[w,d],[-w,d]],-.006)
  const linea=(u,v,b,h,color=cal)=>patch(u,v,b,h,color,M.stripe,.017)
  const arco=(u,r,inicio,longitud,color=cal)=>{
    const n=Math.ceil(longitud*6)
    const p=(j,radio)=>on(u+radio*Math.cos(inicio+j*longitud/n),radio*Math.sin(inicio+j*longitud/n),.025)
    for(let i=0;i<n;i++)m.quad(p(i,r),p(i+1,r),p(i+1,r+.079),p(i,r+.079),color,M.stripe,undefined,UP)
  }
  linea(0,0,.066,z*2)
  arco(0,basket?1.426:2.616,0,TAU)
  for(const s of [-1,1]){
    linea(0,s*z,2*x,.073)
    linea(s*x,0,.073,z*2)
    const desde=s<0?-Math.PI*.5:Math.PI*.5
    if(basket){
      canasta(site,s*(x+.305),0,s*Math.PI/2)
      for(const t of [-1,1])linea(s*(x-2.411),t*1.927,4.822,.064)
      linea(s*(x-4.822),0,.068,3.914)
      arco(s*(x-4.822),1.497,0,TAU)
      arco(s*(x-.833),Math.min(5.864,z-.182),desde,Math.PI)
    }else{
      porteria(site,s,x)
      arco(s*x,5.777,desde,Math.PI)
      linea(s*(x-6.339),0,.094,.556)
      for(let i=0;i<18;i++)arco(s*x,7.419,desde+i*Math.PI/18,.077,0xf1ba4f)
    }
  }
}

export function chocillas(world){
  const {city}=world,real=city.survey
  const bloques=real?[[2188.06,-1269.43,2,5],[2145.6,-1309,2,0],[2174.98,-1315.73,-1,0,true],[2198.24,-1308.74,-1,7,true]]:
    [[2168.15,-1311.1,0,2]]
  const celdas=bloques.map(([x,z])=>parcela(city,x,z,''))
  if(celdas.some(b=>!b))return
  for(let i=0;i<bloques.length;i++)celdas[i].modelo=aulario(...bloques[i].slice(2))
  if(real){
    const ala=city.blocks.cell(2199.29,-1298.82).find(b=>b.minHeight===3.1 &&
      Math.hypot(b.cx-2199.29,b.cz+1298.82)<.056 && !b.modelo && !b.modelled && !b.facades)
    if(ala)ala.modelo=aulario(-1,-1)
    for(const [x,z,a,w,d,basket] of [[2155.195,-1291.29,-.868,26.06,13.8,true],[2171.14,-1281.64,-.852,40.31,19.86,false]]){
      if(libre(city,x,z,w,d,a))forecourt(world,[x,z,a],s=>cancha(s,w,d,basket),Math.hypot(w,d)*.51,275)
    }
  }
  const {x,z,yaw}=frente(contorno(celdas[real?1:0]),real?2:0)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  vistaBarrio(city,'Los Molinos',{key:'Chocillas',description:'La Salle Chocillas · '+(real?'Pistas azules':'Aulario'),
    carAccess:real?[2147.202,-1263.561]:[2164.099,-1281.709],
    access:real?p(-15.114,21.175):p(5.863,10.692),face:p(-.77,1.643),pitch:real?-.015:-.21,hour:11.561})
}
