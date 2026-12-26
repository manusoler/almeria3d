import { M, UP, tint } from './mesh.js'
import { mix, pose, smooth, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { paving, ribbon, surface } from './suelo.js'
import { masonry } from './architecture.js'
import { reja } from './levante-arquitectura.js'
import { esparto } from './levante-cite.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { pasoVela } from './fortress-plan.js'

const marmol=0xfffaeb,piedra=0xf5dfbd,rocaClara=0xf3dec0,ladrillo=0xf4c7a6,nogal=0x493227,metal=0x352d23
const patio=city=>city.survey?[-688.205,-133.684,.358]:[-657.476,-100.856,.35]
const largo=13.17,ancho=3.884

function taza(m,sign){
  const fondo=largo*.5,centro=fondo+.844
  m.box(0,.075,centro*sign,1.576,.163,1.634,marmol,M.marble)
  m.post(0,.156,centro*sign,.048,.702,0x68a1ac,M.water,20)
  m.post(0,.168,centro*sign,.162,.083,piedra,M.marble,8)
  m.post(0,.304,centro*sign,.446,.025,0xd2fcff,M.fountain,6,.019)
  m.ellipsoid(0,.748,centro*sign,.051,.056,.046,0xe3f7ff,M.jet,7,3)
  for(let i=0;i<24;i++){
    const p=(j,r,y)=>[Math.sin(TAU*j/24)*r,y,(centro-Math.cos(TAU*j/24)*r)*sign]
    if(i>0 && i<23){
      m.quad(p(i,.693,.266),p(i,.778,.266),p(i+1,.778,.266),p(i+1,.693,.266),marmol,M.marble,undefined,UP)
      for(const r of [.693,.778])m.quad(p(i,r,.144),p(i+1,r,.144),p(i+1,r,.266),p(i,r,.266),marmol,M.marble)
    }
    if(i%4===0){
      const at=t=>p(i,.394*t,.726+.046*t-.567*t*t)
      for(let j=0;j<4;j++)m.tube(at(j/4),at((j+1)/4),.011,.013,0xd1f8ff,M.jet,4,false)
    }
  }
  for(const s of [-1,1])m.box(s*.132,.195,sign*(fondo-.243),.093,.138,1.192,marmol,M.marble)
  m.floor(0,.223,sign*(fondo-.243),.188,1.195,0x94c7c9,M.water)
}

function estanque(s){
  const {m,rect,rng}=s
  rect(0,0,ancho+.169,largo+.203,.236)
  m.box(0,-.254,0,ancho+.411,.718,largo+.411,piedra,M.marble)
  m.floor(0,.124,0,ancho,largo,0x50938a,M.water,[0,0,1.318,4.522])
  for(const sign of [-1,1]){
    m.box(sign*(ancho+.188)/2,.086,0,.194,.154,largo+.388,marmol,M.marble)
    m.box(0,.087,sign*(largo+.187)/2,ancho,.157,.194,marmol,M.marble)
    taza(m,sign)
    rect(0,sign*(largo/2+.781),1.526,1.626,.271)
    for(const t of [-1,1]){
      const x=sign*1.751,z=t*6.367
      for(let j=0;j<6;j++)esparto(m,x+rng()*.371-.185,.167,z+rng()*.772-.386,.442+rng()*.571,rng)
    }
  }
  // Las hojas presentan una abertura radial y salen apenas del agua.
  for(let i=0;i<28;i++){
    const t=i*2.39,x=(i%2?.681:-.882)+.69*rng()*Math.cos(t)
    const z=[-4.121,-1.842,1.947,3.722][i%4]+.918*rng()*Math.sin(t)
    const r=.095+rng()*.11,y=.159+.002*(i%9)
    const c=tint(0x779343,.782+rng()*.423)
    const p=(j,k=1,h=0)=>[x+r*k*Math.cos(t+j*TAU/9),y+h,z+r*k*Math.sin(t+j*TAU/9)]
    for(let j=0;j<8;j++)m.tri([x,y,z],p(j),p(j+1),c,M.plaster,UP)
    if(i%4===1)for(let j=0;j<6;j++){
      const a=j*1.5
      m.tri(p(a-.5,.316,.016),p(a,.717,.103),p(a+.5,.351,.019),i%3?0xffe6ec:0xffddd8,M.plaster,UP)
    }
  }
}

function macetero(m,x,y,z,rng){
  m.post(x,y,z,.431,.184,piedra,M.plaster,8,.308)
  m.post(x,y+.394,z,.083,.324,marmol,M.marble,8)
  m.post(x,y+.467,z,.032,.272,0x6a4830,M.dirt,8)
  esparto(m,x,y+.489,z,.619,rng)
}

function copaPodada(m,x,y,z,h,rng){
  m.tube([x,y-.241,z],[x+.104,y+h*.463,z],.188,.141,0x85664f,M.bark,8)
  for(let i=0;i<5;i++){
    const t=2.4*i,u=Math.cos(t),v=Math.sin(t)
    const q=[x+u*.823,y+h*.647,z+v*.753]
    m.tube([x+.081,y+h*.394,z],q,.111,.063,0x806048,M.bark,7)
    m.tube(q,[x+u*1.287,y+h*.936,z+v*1.097],.068,.026,0x755039,M.bark,6)
    crown(m,x+.932*u,y+h-.195,z+.835*v,1.172,.846,1.159,Math.floor(rng()*65536),0xabca91)
  }
  crown(m,x,y+h-.124,z,1.661,.839,1.564,Math.floor(rng()*65536),0xb9d68b)
}

function setos(s){
  const {m,rng,rect}=s
  for(const sign of [-1,1]){
    const x=sign*5.594
    for(const lado of [-1,1]){
      const z=4.531*lado
      rect(x,z,2.411,7.322,.638)
      m.box(x,.042,z,2.557,.248,7.443,0xc08660,M.brick)
      m.floor(x,.175,z,2.321,7.241,0x6b5537,M.dirt)
      m.box(sign*4.68,.37,z,.494,.534,7.171,0x34582c,M.plaster)
      for(let i=0;i<12;i++){
        const w=z+(i-5.5)*.599
        crown(m,sign*4.673,.497,w,.383,.349,.542,Math.floor(rng()*65536),0xabca84)
        if(i%2)esparto(m,sign*(5.32+rng()*.974),.173,w,.581+rng()*.593,rng)
      }
      copaPodada(m,sign*5.738,.147,z+lado*1.61,3.312+rng()*.496,rng)
    }
    copaPodada(m,sign*4.75,.012,-10.841,4.629,rng)
    rect(sign*4.75,-10.841,.369,.365,4.819)
    for(let j=0;j<3;j++){
      const u=sign*(3.448+j*.939)
      macetero(m,u,0,-10.221,rng)
      rect(u,-10.221,.393,.392,.447)
    }
    for(let i=0;i<18;i++){
      const z=(i-8.5)*.824,u=sign*3.377
      m.floor(u,.04,z,1.829,.697,0xd7b798,M.tile)
      m.floor(u,.047,z,1.647,.597,i%2?0x8e8371:0x9c9081,M.paving)
      m.floor(u,.056,z,.329,.328,0xdac6a7,M.marble)
    }
  }
}

// La Casa del Alcaide cierra el patio por el norte. El eje visual sigue
// bajo el dintel hasta la reja del hueco trasero, entre dos crujías.
function alcaide(s){
  const {m,city,p,y,a,rect,rng}=s
  const w=14.623,h=5.457,frente=-17.452,d=5.131,base=1.536,alero=-15.617
  const eje=frente-d*.5
  for(const sign of [-1,1]){
    const u=sign*(w*.25+.493)
    masonry(m,u,-3.217,eje,w*.5-.986,h+base+3.217,d,ladrillo,M.buffBrick,3.163)
    rect(u,eje,w*.5-.986,d,h+base)
    m.box(u,base+.198,frente+.074,w*.5-.963,.479,.173,nogal,M.iroko)
    for(const x of [3.119,5.763]){
      const v=x*sign
      m.box(v,base+1.923,frente+.068,1.204,1.616,.183,0x231e1a,M.rubber)
      m.box(v,base+1.121,frente+.166,1.346,.107,.194,rocaClara,M.marble)
      reja(m,v,base+1.918,frente+.196,1.151,1.551,nogal)
      for(let i=0;i<5;i++)m.box(v,base+1.364+i*.286,frente+.192,1.161,.036,.049,nogal,M.iroko)
    }
    for(const u of [1.71,5.116]){
      const x=u*sign
      rect(x,alero,.321,.371,3.461)
      m.box(x,base+.165,alero,.483,.354,.476,rocaClara,M.ashlar)
      m.box(x,base+1.612,alero,.316,2.788,.337,marmol,M.ashlar)
      m.box(x,base+2.993,alero,.468,.282,.476,rocaClara,M.ashlar)
      m.box(x,base+3.151,alero,.581,.114,.559,marmol,M.marble)
    }
    m.box(sign*1.028,base+1.29,frente+.071,.156,2.727,.152,nogal,M.iroko)
  }
  m.box(0,base+4.032,eje,2.017,2.859,d,ladrillo,M.buffBrick)
  m.box(0,base+2.623,frente+.087,2.237,.343,.215,nogal,M.iroko)
  reja(m,0,base+.644,frente-d+.392,2,.991,nogal)
  rect(0,frente-d+.395,1.987,.117,2.433)
  m.box(0,base+h-.114,eje,w+.231,.177,d+.389,rocaClara,M.marble)
  for(let i=0;i<53;i++)m.box((i-26)*.271,base+h-.361,frente+.073,.123,.336,.178,ladrillo,M.buffBrick)
  m.box(0,base+3.327,alero,w+.273,.243,.319,nogal,M.iroko)
  for(let j=0;j<17;j++)m.box((j-8)*.841,base+3.554,frente+.924,.137,.188,2.692,0x4a2f1e,M.iroko)
  const f=-14.639
  m.box(0,base-2.424,(frente-d+f)/2,w,4.816,d+f-frente,0xe4c3a2,M.ashlar)
  m.floor(0,base,(frente-d+f)/2,w,d+f-frente,0xe4c99d,M.tile,[0,0,w/3,(d+f-frente)/3])
  city.addStep(...p(0,(frente-d+f)/2),w,d+f-frente+.019,a,y+base)
  city.addCeiling(...p(0,eje),1.994,d,a,y+base+2.573)
  const n=10,paso=.381
  for(let j=0;j<n;j++){
    const v=f+(j+.5)*paso,b=base*(n-j)/n
    m.box(0,b-.919,v,6.395,1.838,paso+.009,piedra,M.ashlar)
    m.box(0,b-.024,v+paso*.5,6.444,.074,.095,marmol,M.marble)
    city.addStep(...p(0,v),6.395,paso+.019,a,y+b)
  }
  for(const sign of [-1,1]){
    m.box(sign*5.251,base-.968,f+1.842,4.076,1.963,3.676,rocaClara,M.stone)
    rect(sign*5.251,f+1.842,4.018,3.664,base)
    m.floor(sign*5.251,base+.048,f+1.842,3.74,3.342,0x608446,M.grass)
    for(let j=0;j<5;j++)macetero(m,sign*(2.451+j*.947),base,f-.483,rng)
    city.fixture(p(sign*2.29,-15.99),y+base+2.966,.712)
  }
}

function arcoApuntado(m){
  m.box(0,1.103,.021,2.104,2.747,.106,0x211c18,M.iroko)
  for(const s of [-1,1]){
    const p=(j,r)=>[s*(r*Math.cos(j*.116)-.314),2.444+r*.98*Math.sin(j*.116),.088]
    for(let i=0;i<11;i++){
      const a=p(i,1.369),b=p(i+1,1.369)
      m.tri(a,b,[0,2.386,.088],0x211c18,M.iroko,[0,0,1])
      m.quad(a,b,p(i+1,1.694),p(i,1.694),i%2?0xb67855:ladrillo,M.brick,undefined,[0,0,1])
    }
    m.box(s*1.217,1.123,.067,.331,2.653,.129,ladrillo,M.brick)
    for(let i=0;i<5;i++){
      const y=2.288+.015+i*.174
      m.box(s*(.126+.209*i),1.396,.103,.188,y+.762,.044,0x36271c,M.iroko)
      m.box(s*.534,.419+i*.456,.153,1.039,.061,.071,metal,M.metal)
      m.ellipsoid(s*.243,i*.441+.356,.184,.037,.031,.037,0x755331,M.metal,6,3)
    }
    m.box(s*1.492,2.113,.086,.092,4.489,.218,0xb5794c,M.brick)
  }
  m.box(0,4.363,.143,3.349,.274,.357,ladrillo,M.brick)
  m.box(0,4.547,.143,3.467,.121,.419,rocaClara,M.ashlar)
  m.box(0,5.156,.088,.196,.661,.174,0x472d18,M.iroko)
  m.post(0,5.462,.1,.132,.19,rocaClara,M.ashlar,4,.038)
}

// Nave exenta de la ermita en el extremo opuesto a la casa. El aljibe
// adosado sobresale muy poco del terreno y deja vistos los respiraderos.
function ermita(s){
  const {m,h,rect,city,p,y}=s
  const w=9.643,d=7.971,front=21.321,top=7.721
  const base=h(0,front)
  rect(0,front+d*.5,w,d,top)
  m.at(pose(0,base,front,Math.PI),()=>{
    masonry(m,0,-2.16,-d*.5,w,top+2.16,d,0xf5c49e,M.ashlar,3.824)
    m.box(0,.229,-d*.5,w+.128,1.341,d+.115,0xeecca5,M.stone)
    for(const sign of [-1,1]){
      const x=sign*(w*.5-.721)
      for(let j=0;j<7;j++){
        m.box(x+sign*(j%2)*.126,1.211+j*.942,.049,1.473-j%2*.218,.946,.183,ladrillo,M.buffBrick)
        m.box(0,1.078+j*.953,-d*.5,w+.081,.143,d+.179,ladrillo,M.buffBrick)
      }
      m.box(sign*(w/2-.117),4.09,-d*.5,.321,6.682,d+.153,ladrillo,M.buffBrick)
    }
    m.box(0,top-.187,-d*.5,w+.32,.334,d+.362,0xa65d36,M.brick)
    m.box(0,top+.011,-d*.5,w+.416,.101,d+.444,0xe29b6d,M.ashlar)
    m.at(pose(0,0,.137),()=>arcoApuntado(m))
  })
  const v=front+d+3.99
  // Las cinco naves del depósito se leen en la cubierta, al otro lado
  // del acceso. No se atraviesa el cerramiento subterráneo.
  m.box(0,base-.473,v,10.119,3.312,8.118,ladrillo,M.ashlar)
  m.floor(0,base+1.195,v,10.166,8.168,0xe3aa8e,M.tile,[0,0,4,3.3])
  rect(0,v,10.123,8.119,1.74)
  for(const side of [-1,1]){
    for(let j=-2;j<=2;j++){
      m.box(j*1.842,base+1.244,v+side*2.114,.476,.152,.532,0xe2cbae,M.marble)
      m.box(j*1.842,base+1.333,v+side*2.114,.264,.063,.355,metal,M.metal)
    }
    m.box(5.017*side,base+1.257,v,.152,.223,8.237,piedra,M.ashlar)
    city.fixture(p(side*2.671,front-.817),y+base+1.887,.447)
  }
}

function entorno(s){
  const real=s.city.survey,nivel=real?.683:.869
  const base=(u,v)=>{
    const y=s.h(u,v)+.048
    const f=smooth(0,3.589,16.5-v)*smooth(0,2.753,v+17.584)*smooth(0,2.358,8.206-Math.abs(u))
    return mix(y,Math.max(y,nivel),f)
  }
  const perfil={...s,h:base,on:(u,v,t)=>[u,base(u,v)+t,v]}
  const perimetro=[[-8.212,-17.612],[8.212,-17.612],[8.212,20.876],[5.83,21.882],[-7.319,21.882],[-8.212,18.558]]
  paving(perfil,perimetro,0xe4d8c0,M.tile,0,3.257,[],1.048)
  surface(perfil,perimetro,0)
  for(const sign of [-1,1])ribbon(perfil,[[sign*2.309,-9.821],[sign*2.309,9.209],[sign*2.942,10.148],[sign*2.942,20.671]],.119,marmol,M.marble,.025)
  s.m.at(pose(0,nivel,0),()=>{
    const sitio={...s,y:s.y+nivel}
    estanque(sitio)
    setos(sitio)
    alcaide(sitio)
  })
  ermita(s)
}

export function patioAlberca(world){
  const {city}=world,{p}=forecourt(world,patio(city),entorno,57,539)
  for(const [key,nombre,u,v,mirar,pitch,hour] of [
    ['Alberca','Patio de la Alberca',-.405,10.744,-17.413,.083,15.83],
    ['Ermita','Ermita de San Juan Evangelista',-3.193,-1.857,21.301,-.043,15.36]
  ]){
    const vista={key,description:'Alcazaba · '+nombre,access:p(u,v),face:p(0,mirar),pitch,hour}
    if(city.survey)connectStreet(city,vista,...pasoVela,p(u,18.959))
    else connectStreet(city,vista,p(u,17.701))
    vistaBarrio(city,'Casco histórico',vista)
  }
}
