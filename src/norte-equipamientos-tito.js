import { M, UP } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { floodlight } from './molinos-deporte.js'
import { libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { plaza, visita } from './plazas.js'
import { surface } from './suelo.js'

const blanco=0xfffaeb,verde=0x1e6157,azul=0x225683,metal=0x7d9299,oro=0xf5bd4a
const real=[1432.45,-1221.22,.085],local=[1444.3,-1229.96,-.078]

// Las redes apoyan en el césped siguiendo el pequeño desnivel del fondo.
// Tanto el larguero como los postes se sitúan en la misma línea del mapa.
function porteria({m,on,prop,rect},v,s){
  const p=(u,y,z)=>on(u,v+s*z,y)
  const hilo=(a,b)=>m.tube(a,b,.012,.012,0xe2ead8,M.cloth,3,false)
  for(const t of [-1,1]){
    const u=t*3.66
    m.tube(p(u,-.033,0),p(u,2.52,0),.059,.059,blanco,M.metal,9)
    m.tube(p(u,2.47,0),p(u,2.47,1.482),.044,.039,blanco,M.metal,6)
    m.tube(p(u,2.47,1.482),p(u,.053,2.267),.039,.039,blanco,M.metal,6)
    m.tube(p(u,.047,2.267),p(u,.047,0),.037,.037,blanco,M.metal,6)
    for(let i=1;i<12;i++){
      const y=2.44*i/12
      hilo(p(u,y,0),p(u,y,2.267-.322*y))
    }
    for(let j=1;j<9;j++)hilo(p(u,2.44,1.482*j/9),p(u,.047,2.267*j/9))
    prop(u,v,.085,2.51)
    rect(u,v+s*1.133,.096,2.266,2.47)
  }
  m.tube(p(-3.724,2.495,0),p(3.724,2.495,0),.061,.061,blanco,M.metal,9)
  for(let i=0;i<13;i++){
    const y=2.44*i/12,z=2.267-.322*y
    hilo(p(-3.66,y,z),p(3.66,y,z))
    if(i>0 && i<9)hilo(p(-3.66,2.44,1.482*i/9),p(3.66,2.44,1.482*i/9))
  }
  for(let j=-17;j<=17;j++){
    const u=j*3.66/18
    hilo(p(u,.047,2.267),p(u,2.44,1.482))
    hilo(p(u,2.44,1.482),p(u,2.44,0))
  }
  rect(0,v+s*2.046,7.308,.473,2.42)
}

function cesped(site,w,d){
  const {m,patch,on,city,x,z,y,a}=site,u=w+1.655,v=d+2.56
  for(let j=0;j<18;j++){
    patch(0,(j-8.5)*v/9,2*u,v/9,j%2?0x387955:0x41865e,M.grass,.011,4.14)
  }
  surface(site,[[-u,-v],[u,-v],[u,v],[-u,v]],.011)
  const campo={kind:'football',x,z,y:y+.011,yaw:a,s:1,w,d}
  city.pitches.push(campo)
  city.courts.push(campo)
  const linea=(u,v,b,h)=>patch(u,v,b,h,blanco,M.stripe,.044)
  const arco=(u,v,r,desde,amplitud,n)=>{
    const p=(j,k)=>on(u+(r+k)*Math.sin(desde+j*amplitud/n),v+(r+k)*Math.cos(desde+j*amplitud/n),.046)
    for(let i=0;i<n;i++)m.quad(p(i,-.058),p(i,.058),p(i+1,.058),p(i+1,-.058),blanco,M.stripe,undefined,UP)
  }
  linea(0,0,w*2,.115)
  arco(0,0,9.15,0,TAU,56)
  for(const s of [-1,1]){
    linea(s*w,0,.115,2*d)
    linea(0,s*d,2*w,.115)
    for(const [ancho,largo] of [[40.32,16.5],[18.32,5.5]]){
      for(const t of [-1,1])linea(t*ancho/2,s*(d-largo/2),.114,largo)
      linea(0,s*(d-largo),ancho,.114)
    }
    const b=Math.acos(5.5/9.15)
    arco(0,s*(d-11),9.15,(s>0?Math.PI:0)-b,2*b,18)
    linea(0,s*(d-11),.283,.283)
    for(const t of [-1,1])arco(w*t,d*s,1,Math.atan2(-t,-s)-Math.PI/4,Math.PI/2,8)
    porteria(site,d*s,s)
  }
}

// Banquillos abiertos al campo. Los dos bancos de cada cubierta son
// asientos normales del juego, con espacio entre ellos y la línea de banda.
function banquillo({m,at,tree,rect},x,z,color,local){
  const giro=-Math.PI*.5
  at(x,z,giro,()=>{
    const perfiles=[[-.834,-.18],[-.834,1.36],[-.687,1.82],[-.253,2.201],[.912,2.318]]
    for(let i=1;i<perfiles.length;i++){
      const [v,y]=perfiles[i-1],[u,h]=perfiles[i]
      m.quad([-2.666,y,v],[2.666,y,v],[2.666,h,u],[-2.666,h,u],i===1?color:0x719aa4,i===1?M.metal:M.glass)
      for(const t of [-2.666,0,2.666])m.tube([t,y,v],[t,h,u],.045,.045,metal,M.metal,6)
    }
    for(const s of [-1,1]){
      m.box(s*2.666,.854,-.043,.061,1.88,.059,metal,M.metal)
      m.tube([s*2.666,1.545,-.043],[s*2.666,2.281,.768],.038,.038,metal,M.metal,6)
    }
    m.box(0,2.272,.916,5.474,.416,.106,color,M.metal)
    letters(m,local?'TITO PEDRO  ·  LOCAL':'VISITANTE',[0,2.273,.974],[1,0],4.732,.262,blanco)
  })
  for(const s of [-1,1]){
    tree(x,z+s*1.294,'bench',1,Math.PI*.5)
    rect(x-.061,z+s*2.666,.113,.131,2.234)
  }
  rect(x-.825,z,.098,5.337,2.21)
}

function banda(site,w,d){
  const {m,at,rect}=site
  const parte={part(x,z,b,h,cima,dibujar,giro){
    at(x,z,giro,()=>dibujar(m))
    rect(x,z,b,h,cima,giro)
  }}
  for(const s of [-1,1]){
    banquillo(site,-w-3.177,s*8.637,s===1?azul:verde,s===1)
    for(const t of [-1,1])floodlight(parte,s*(w+2.985),t*d*.648,16.443,Math.atan2(s,-t),3,2)
  }
}

function vestuarios(m,b,city,detalle){
  return volumen(m,b,city,blanco,({i,w,base,low,wall})=>{
    wall()
    const h=b.height
    paño(m,0,(low+base+.653)/2,.035,w,base+.653-low,verde,M.porcelain)
    m.box(0,h-.107,.091,w+.058,.231,.279,verde,M.metal)
    if(w<6.51)return
    const n=Math.floor(w/2.784),frente=i===1||i===11
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      if(frente && j%4===1){
        paño(m,x,base+1.102,.067,1.658,2.616,verde,M.metal)
        m.box(x,base+2.525,.538,2.413,.098,1.146,oro,M.metal)
        if(detalle){
          paño(m,x,base+1.774,.089,1.435,.701,0x263e48,M.glass)
          m.box(x,base+1.144,.111,.048,2.211,.069,metal,M.metal)
          for(let k=0;k<6;k++)paño(m,x,base+1.51+k*.113,.153,1.457,.043,verde,M.metal)
        }
      }else ventana(m,x,Math.min(base+1.854,h-1.566),.064,1.889,.824,metal,0x37536a,detalle,4)
    }
    if(frente){
      m.box(0,h-.623,.176,14.864,1.098,.213,azul,M.metal)
      letters(m,'TITO PEDRO',[0,h-.63,.289],[1,0],10.581,.792,blanco)
    }
  })
}

export function* titoPedro(world){
  const {city}=world,origen=city.survey?real:local
  const [w,d]=city.survey?[31.45,49.68]:[29.36,39.86]
  if(!libre(city,origen[0],origen[1],2*w+6.78,2*d+5.25,origen[2]))return
  if(city.survey){
    const b=parcela(city,1381.9,-1193.5,'')
    if(b)b.modelo=vestuarios
  }
  const site=plaza(world,{real,local},s=>cesped(s,w,d),65,411)
  yield
  plaza(world,{real,local},s=>banda(s,w,d),63,314)
  visita(site,'San Luis','TitoPedro','Complejo deportivo Tito Pedro',
    city.survey?[-5.922,d+2.037]:[-12.913,-d+2.831],city.survey?[-1.447,d-14.114]:[4.376,-d+17.45],
    -.026,10.29,'fútbol San Luis banquillos',city.survey?[1419.519,-1151.196]:[1394.623,-1283.627])
}
