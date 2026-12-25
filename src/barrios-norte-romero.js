import { M, tint } from './mesh.js'
import { offset, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, libre, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { agave } from './nature.js'
import { solado } from './plazas.js'
import { paving } from './suelo.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const pared=0xf5ebd6,marfil=0xfff8ea,piedra=0xc9bdab,tinta=0x202935,puerta=0x3c4848
const terracota=0xd69a68,oxido=0x9c5c3c,acero=0x464241

// Portón de dos hojas en espiga bajo un arco rebajado y un frontón
// partido en dos vertientes. La inscripción corta acompaña la curva.
function acceso(m,x,base,techo,ancho,detalle){
  const cota=base-.133,radio=ancho*.265
  const tope=techo-1.026
  const arco=(u,v=0,z=.135)=>[x+u*radio,tope-.342*u*u+v,z]
  m.box(x,(techo+cota)*.5,.081,ancho,techo-cota,.156,marfil,M.plaster)
  for(let i=0;i<18;i++){
    const a=i/9-1,b=(i+1)/9-1
    const p=(u,y)=>[x+radio*u,y,.173]
    m.quad(p(a,cota),p(b,cota),arco(b,0,.173),arco(a,0,.173),puerta,M.iroko)
    m.quad(arco(a,0,.197),arco(b,0,.197),arco(b,.119,.197),arco(a,.119,.197),piedra,M.ashlar)
    if(detalle)m.tube(arco(a,0,.218),arco(b,0,.218),.035,.035,tinta,M.metal,4,false)
  }
  for(const s of [-1,1]){
    const l=x+s*ancho*.5,alto=techo+.619
    m.tri([l,techo,.16],[x,alto,.16],[x,techo,.16],marfil,M.plaster)
    m.box(l,(techo+cota)/2,.116,.277,techo-cota,.221,piedra,M.ashlar)
    m.box(l,techo-.159,.144,.423,.247,.283,marfil,M.ashlar)
    m.box(x+s*(radio+.064),(tope+cota-.342)*.5,.191,.137,tope-.342-cota,.116,piedra,M.ashlar)
    m.tube([l+s*.158,techo-.022,.106],[x,alto,.106],.179,.179,pared,M.marble,6)
    if(!detalle)continue
    m.tube([l+s*.158,techo-.168,.194],[x,alto-.129,.194],.042,.042,piedra,M.marble,5)
    for(let i=0;i<21;i++){
      const y=cota+.04+i*.204
      if(y+.481<tope-.126)m.tube([x+s*.021,y,.197],[x+s*radio,y+.479,.197],.022,.022,tinta,M.iroko,4,false)
    }
    m.box(x+s*.129,cota+1.153,.254,.059,.391,.072,tinta,M.metal)
    for(let i=0;i<3;i++)m.box(x+s*radio*.819,cota+.354+i*1.585,.226,.416,.106,.064,tinta,M.metal)
  }
  m.box(x,(cota+tope)/2,.196,.093,tope-cota,.071,tinta,M.metal)
  letters(m,'REFINERÍAS DE AZUFRE',null,null,ancho*.71,.463,tinta,
    (u,v)=>arco(u/radio,.726+v,.2))
}

function despacho(fachada){
  return (m,b,city,detalle)=>volumen(m,b,city,pared,({i,w,base,wall,low,x,z,yaw})=>{
    wall()
    const alto=b.height
    paño(m,0,(low+base+.42)*.5,.014,w,base+.42-low,piedra,M.ashlar)
    m.box(0,alto-.095,.031,w+.052,.221,.275,marfil,M.ashlar)
    if(w<4.53)return
    const ancho=i===fachada?Math.min(7.46,w*.361):0
    if(ancho){
      acceso(m,(ancho-w)*.5,base,alto+.199,ancho,detalle)
      letters(m,'ROMERO HERMANOS S.A.',[ancho*.5,alto-.987,.134],[1,0],w-ancho-.936,.862,tinta)
      if(detalle)m.box(ancho*.5,alto-.352,.062,w-ancho,.089,.147,piedra,M.marble)
    }
    const n=Math.max(1,Math.round((w-ancho)/3.739))
    for(let k=0;k<n;k++){
      const u=(w-ancho)*((k+.5)/n-.5)+ancho*.5
      const y=base+2.036+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
      paño(m,u,y,.036,1.928,2.533,0xe1d6c6,M.ashlar)
      ventana(m,u,y,.074,1.581,2.227,0x684639,0x596668,detalle,2,true)
      if(detalle){
        reja(m,u,y,.19,1.626,2.244)
        m.box(u,y+1.179,.14,1.944,.119,.221,marfil,M.marble)
      }
    }
  })
}

// El patio industrial conserva la silueta y los retranqueos de las naves.
function nave(m,b,city,detalle){
  return volumen(m,b,city,0xe0d4c0,({w,low,wall})=>{
    const h=b.height,n=Math.max(1,Math.round(w/4.967)),paso=w/n
    wall()
    m.box(0,h-.097,.042,w+.08,.266,.275,piedra,M.ashlar)
    if(paso<2.569)return
    for(let j=0;j<n;j++){
      const x=paso*(j-(n-1)*.5),u=x-paso*.5
      m.box(u,(h+low)*.5,.027,.257,h-low,.287,0xb18a70,M.brick)
      if(j%4===0){
        paño(m,x,1.53,.042,paso*.768,4.746,0x696759,M.metal)
        if(detalle){
          for(let k=-4;k<=4;k++)m.box(x+paso*.077*k,1.53,.073,.043,4.702,.042,acero,M.metal)
          m.box(x,3.988,.197,paso*.849,.131,.677,oxido,M.metal)
        }
      }else ventana(m,x,h-1.691,.043,paso*.683,1.457,acero,0x465659,detalle,4,true)
    }
  },b.height,0x9c9081)
}

// La chimenea tiene sección circular, varios ceñidores negros y una
// corona en ladrillo escalonado. El extremo superior queda hueco.
function fuste({m,prop,city}){
  const eje=y=>[.013*y,y,-.007*y]
  const radio=y=>1.946-.027*y
  const vuelta=(i,y,r)=>[.013*y+r*Math.sin(i*TAU/24),y,-.007*y+r*Math.cos(i*TAU/24)]
  const aro=(y,h,r,d,color,mat=M.brick)=>m.tube(eje(y),eje(y+h),r,d,color,mat,24,false)
  m.post(0,-.469,0,1.126,2.303,0xa18b76,M.ashlar,16)
  aro(.656,.484,2.299,2.133,terracota)
  aro(1.133,.154,2.193,2.193,piedra,M.ashlar)
  aro(1.281,.267,2.173,radio(1.548),oxido)
  for(let j=0;j<12;j++){
    const a=1.548+j*2.761,b=a+2.761
    for(let i=0;i<24;i++){
      const x=i/5,v=j*.959
      m.quad(vuelta(i,a,radio(a)),vuelta(i+1,a,radio(a)),vuelta(i+1,b,radio(b)),vuelta(i,b,radio(b)),
        tint(terracota,1.139-j*.023-.013*((i*7+j)%5)),M.brick,[x,v,x+.2,v+.959])
    }
  }
  for(const y of [5.24,7.383,9.526,11.669,13.812,15.955,18.098,20.241,22.384,32.817,34.091]){
    const r=radio(y)+.047
    aro(y,.091,r,r,acero,M.metal)
    for(let i=0;i<24;i+=6){
      const [x,t,z]=vuelta(i,y,r)
      m.box(x,t+.042,z,.171,.16,.171,acero,M.metal)
    }
  }
  aro(34.679,.211,1.017,1.131,oxido)
  for(let i=0;i<3;i++){
    const r=1.128+.069*i,y=34.89+i*.229
    aro(y,.128,r+.075,r+.075,i===2?terracota:oxido)
    aro(y+.128,.104,r+.075,r+.015,terracota)
  }
  aro(35.575,.447,1.282,1.221,oxido)
  for(let i=0;i<24;i++){
    const a=k=>vuelta(k,36.022,1.221),b=k=>vuelta(k,36.022,.865)
    m.quad(a(i),a(i+1),b(i+1),b(i),terracota,M.brick)
  }
  aro(34.804,1.218,.865,.865,0x462e24)
  m.tube(eje(34.851),eje(34.861),.866,.866,0x251a18,M.plaster,24)
  for(const i of [1,9,17])m.tube(vuelta(i,35.151,1.271),vuelta(i,36.824,1.611),.026,.018,acero,M.metal,5)
  // El registro curvo abraza la caña. Las dovelas siguen su conicidad.
  const frente=city.survey?8.76:-7.9
  const p=(u,v,d)=>vuelta(frente+u*1.95,v,radio(v)+d)
  const arco=(i,r,z)=>p(r*Math.cos(i*Math.PI/12),3.12+r*Math.sin(i*Math.PI/12),z)
  for(let i=0;i<12;i++){
    const x=(i/6-1)*.719,u=x+.719/6
    m.quad(p(x,1.449,.044),p(u,1.449,.044),p(u,3.126,.044),p(x,3.126,.044),0x241d19)
    m.tri(p(0,3.12,.167),arco(i,.723,.049),arco(i+1,.723,.049),0x241d19)
    m.quad(arco(i,.717,.053),arco(i,1.018,.053),arco(i+1,1.018,.053),arco(i+1,.717,.053),
      i%3?0xe5b17b:piedra,M.ashlar)
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const y=1.469+i*.331
    m.quad(p(s*.718,y,.056),p(s*1.01,y,.056),p(s*1.01,y+.321,.056),p(s*.718,y+.321,.056),0xe5b17b,M.ashlar)
  }
  for(let i=-4;i<=4;i++){
    const x=i*.152
    m.tube(p(x,1.443,.129),p(x,3.12+Math.sqrt(.528-x*x),.129),.034,.034,acero,M.metal,5)
  }
  prop(0,0,2.197,36.82)
}

function solar(site){
  const {m,h,city,rng}=site
  const contorno=city.survey?[[-16.981,-8.468],[-11.53,-13.471],[8.156,-11.346],[16.557,-6.018],
    [15.538,4.229],[4.074,5.095],[2.823,15.281],[-11.249,13.119],[-17.294,5.521]]:
    [[-4.248,-3.957],[3.454,-4.367],[4.603,-1.968],[3.665,4.671],[-3.97,4.112],[-4.74,2.198]]
  solado(site,contorno,0xc0a37a,M.dirt,-.022,5.798)
  const grupos=city.survey?[[-11.92,-3.319],[-8.248,6.617],[.629,7.86],[10.187,-6.73],[-6.865,-10.07]]:[]
  for(const [x,z] of [[-2.835,-.786],[2.444,2.1],...grupos]){
    for(let i=0;i<3;i++){
      const u=x+rng()-.469,v=z+rng()-.476
      agave(m,u,h(u,v)-.065,v,.364+rng()*.521,rng,true)
    }
    for(let i=0;i<12;i++){
      const u=x+2.996*(rng()-.5),v=z+2.741*(rng()-.5)
      m.ellipsoid(u,h(u,v)-.026,v,.143+rng()*.217,.083+rng()*.094,.191+rng()*.161,
        i%3?0xb6856b:0xc2b9a2,M.rock,5,3)
    }
  }
}

export function refineriaRomero(world){
  const {city}=world,real=city.survey
  const oficina=real?[1269.5,-1569.9,7]:[1269.46,-1564.78,1]
  const b=parcela(city,oficina[0],oficina[1],'')
  if(!b)return
  const {x,z,yaw,w}=frente(contorno(b),oficina[2])
  if(w<14)return
  if(!real)b.height=5.694
  b.modelo=despacho(oficina[2])
  const talleres=real?[[1318.7,-1583.7],[1270.7,-1523.5],[1320.2,-1551.3],[1348.1,-1577.8]]:[[1284.52,-1569.93]]
  for(const [u,v] of talleres){
    const t=parcela(city,u,v,'')
    if(!t)continue
    if(!real)t.height=5.421
    t.modelo=nave
  }
  const p=(u,v)=>offset([x,z],u,v,yaw)
  forecourt(world,[x,z,yaw],site=>{
    const l=w*.48
    const borde=real?[[-l,-.039],[l,-.038],[l,11.871],[1.152,13.973],[-l,5.866]]:
      [[-l,-.038],[l,-.038],[l,15.644],[-l,15.644]]
    paving(site,borde,0xb5ab9e,M.paving,-.064)
  },19.684,172)
  vistaBarrio(city,'Araceli',{key:'Romero',description:'Antigua refinería de azufre · Portón',
    access:real?p(4.217,14.709):p(3.018,14.406),face:p(-1.833,-.214),pitch:-.112,hour:15.775,
    aliases:'Romero Hermanos fábrica de azufre Camino Cervantes'})
  const tiro=real?[1314.39,-1600.34,.73]:[1278.93,-1591.8,.73]
  if(!libre(city,tiro[0],tiro[1],5.727,5.727,tiro[2]))return
  forecourt(world,tiro,solar,23.494,218)
  forecourt(world,tiro,fuste,38.27,841)
  vistaBarrio(city,'Araceli',{key:'Chimenea',description:'Chimenea de la refinería de azufre',
    access:real?[1348.848,-1603.587]:[1267.796,-1620.82],face:real?[1314.34,-1595.96]:[1276.313,-1590.864],
    pitch:-.394,hour:13.621,aliases:'chimenea La Magnesita Romero Hermanos'})
}
