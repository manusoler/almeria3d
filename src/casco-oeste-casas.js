import { M } from './mesh.js'
import { mix, offset, pose, smooth, TAU } from './math.js'
import { arcadeTop } from './architecture.js'
import { forecourt } from './forecourt.js'
import { paving, surface } from './suelo.js'
import { letters } from './lettering.js'
import { maceta } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { pasoVela } from './fortress-plan.js'

const cal=0xfff3da,almagra=0xb44a2b,madera=0x5d3522,tierra=0xca7844,ocre=0xc99758

// Vasijas hechas por secciones de torno. La boca queda abierta entre
// el borde más claro y el fondo oscuro de la vasija.
function jarro(m,x,y,z,h,col){
  const perfil=[[0,.135],[.073,.161],[.393,.339],[.584,.342],[.772,.259],[.819,.122],[.943,.088],[.975,.149],[1,.148]]
  for(let i=1;i<perfil.length;i++){
    const [v,r]=perfil[i-1],[u,q]=perfil[i]
    m.post(x,y+h*v,z,(u-v)*h,r*h,i===4?0x834c39:col,M.porcelain,11,q*h)
  }
  m.post(x,y+h,z,.003,.112*h,0x431d11,M.plaster,11)
  for(const s of [-1,1]){
    const p=t=>[x+h*s*(.128+.147*(1-t)+.137*Math.sin(t*Math.PI)),y+h*(.881-.261*t),z]
    for(let i=0;i<5;i++)m.tube(p(i/5),p((i+1)/5),h*.033,h*.034,col,M.porcelain,5,false)
  }
}

function alfareria(m){
  for(const i of [-1,0,1]){
    const x=i*.771,h=1.145-Math.abs(i)*.461
    m.box(x,h*.5,-2.324,.68,h,.689,0x935642,M.plaster)
    m.box(x,h,-2.324,.728,.068,.714,0xe7d2ab,M.marble)
    jarro(m,x,h+.037,-2.324,.527+.178*Math.abs(i),i===-1?0x3e9190:i===0?tierra:0xf5c684)
    m.box(x,h-.087,-1.967,.246,.086,.031,0xe0cfa5,M.plaster)
  }
  for(const i of [-1,1]){
    m.box(i*1.632,1.261,-3.768,.544,2.503,.523,0x8e4632,M.plaster)
    jarro(m,i*1.632,2.512,-3.768,.432,0x739980)
  }
}

function alcoba(m){
  m.box(0,.179,-3.409,3.98,.351,1.241,0x9f4b39,M.plaster)
  m.box(0,.451,-3.409,3.996,.199,1.244,0xc3a369,M.cloth)
  m.floor(0,.024,-2.366,2.374,1.289,0x9c463e,M.cloth)
  for(const s of [-1,1]){
    m.box(s*1.112,.036,-2.366,.05,.016,1.287,0xe4b578,M.cloth)
    m.box(0,.046,-2.366+s*.566,2.267,.012,.048,0xe4b578,M.cloth)
    m.ellipsoid(s*1.38,.667,-3.391,.455,.175,.391,0x7f3436,M.cloth,9,4)
    m.ellipsoid(s*.861,.672,-3.544,.342,.166,.437,0xe6a558,M.cloth,8,4)
    for(const k of [-1,1])m.box(.548*s,.197,-2.356+k*.29,.065,.388,.062,madera,M.iroko)
  }
  m.box(0,.391,-2.356,1.239,.082,.711,madera,M.iroko)
  m.post(.112,.432,-2.32,.093,.149,0x337760,M.porcelain,12,.215)
  m.post(.112,.522,-2.32,.007,.181,0xe1a157,M.plaster,12)
  jarro(m,-.371,.439,-2.411,.392,0xffdfa8)
}

function tapiz(m){
  m.box(0,1.871,-4.062,2.683,1.419,.061,0xc77a43,M.cloth)
  for(const s of [-1,1])m.box(0,1.871+s*.677,-4.014,2.686,.079,.053,0x87372c,M.cloth)
  for(let i=-1;i<2;i++){
    const x=i*.827,y=1.863
    const p=(j,r)=>[x+r*Math.cos(TAU*j/16),y+r*Math.sin(TAU*j/16),-3.991]
    for(let j=0;j<16;j++){
      const a=p(j,j%2?.198:.342),b=p(j+1,j%2?.342:.198)
      m.tri(a,b,[x,y,-3.986],j%4<2?0xf6d598:0xe9a954,M.cloth,[0,0,1])
      m.quad(a,p(j,.381),p(j+1,.381),b,i?0x8b3a23:0x276766,M.cloth,undefined,[0,0,1])
    }
  }
}

function vivienda(s,c,sign,w){
  const {m,rect,soffit,p,city,y}=s
  const x=c+sign*1.284,frente=4.451,h=3.48
  const muro=(x,z,w,d)=>{
    rect(x,z,w,d,h)
    m.box(x,1.309,z,w,4.342,d,cal,M.plaster)
    m.box(x,.314,z,w+.023,.672,d+.021,almagra,M.plaster)
    m.box(x,.696,z,w+.029,.034,d+.027,almagra,M.plaster)
  }
  for(const i of [-1,1]){
    const borde=c+i*(w*.5-.164),jamba=x+i*.758
    muro((borde+jamba)/2,frente,Math.abs(borde-jamba),.336)
    m.box(jamba,1.148,frente+.188,.132,2.442,.148,madera,M.iroko)
    const rincon=c+i*(w*.5-.43)
    maceta(m,rincon,.018,1.907,.261,i<0?0xc65634:0xefe9d2)
    const panel=c+i*(w*.25+.62)
    muro(panel,-1.368,w*.5-1.24,.317)
    m.box(c+i*1.296,.735,-1.194,.118,1.485,.158,ocre,M.plaster)
    m.box(c+i*1.304,1.469,-1.169,.223,.106,.236,cal,M.ashlar)
  }
  // El muro corto del zaguán corta la visual entre la calle y el patio.
  // Se accede a cada vivienda por el lado opuesto de la medianera.
  muro(c+sign*(w*.25-.033),2.581,w*.5+.066,.284)
  muro(c,-4.324,w-.318,.377)
  m.box(x,2.887,frente,1.536,1.183,.338,cal,M.plaster)
  m.box(x,2.344,frente+.103,1.943,.185,.516,madera,M.iroko)
  m.box(x,2.513,frente+.583,2.182,.135,.99,madera,M.iroko)
  for(let i=-2;i<=2;i++)m.box(x+i*.425,2.396,frente+.647,.094,.119,1.009,0x8c4c28,M.iroko)
  const cartel=x-1.583*sign
  m.box(cartel,1.61,frente+.221,.979,.319,.117,0x553229,M.iroko)
  letters(m,sign>0?'VIVIENDA':'CERÁMICA',[cartel,1.61,frente+.287],[1,0],.78,.131,cal)
  for(const sgn of [-1,1]){
    const u=x+sgn*.802
    m.box(u,1.116,frente-.624,.125,2.165,.78,0xa26637,M.iroko)
    for(let i=0;i<3;i++)m.box(u-sgn*.072,.286+.819*i,frente-.624,.034,.058,.744,0x482b1d,M.metal)
    m.box(u,2.124,frente+.397,.087,.344,.441,madera,M.iroko)
  }
  soffit(x,frente,1.51,.542,2.194)
  arcadeTop(m,c,1.489,-1.207,1.241,h,.318,.104,cal,ocre)
  rect(c,-2.917,w-.249,3.167,h)
  for(const [z,d] of [[-2.829,3.482],[3.484,2.572]]){
    m.box(c,h,z,w+.041,.251,d,0xd99866,M.brick)
    m.floor(c,h+.139,z,w+.031,d,0xbe8054,M.tile,[0,0,w/3,d/3])
    m.box(c,h-.224,z-Math.sign(z)*d*.5,w,.173,.212,madera,M.iroko)
    for(let j=-4;j<=4;j++)m.box(c+j*w/9,h-.19,z,.153,.177,d+.481,madera,M.iroko)
    soffit(c,z,w,d,h-.362)
  }
  m.at(pose(c,0,0),()=>{
    m.floor(0,.016,.543,w-.353,3.469,0xc39265,M.paving,[0,0,w*.71,2.549])
    m.floor(0,.027,.539,w-.927,2.995,0xd8c59d,M.tile,[0,0,w/3.62,.828])
    tapiz(m)
    if(sign>0)alcoba(m)
    else alfareria(m)
  })
  city.fixture(p(c,-1.868),y+2.916,.743)
}

// Dos casas de una planta, reconstruidas y musealizadas. Aquí se visita
// el patio hasta el umbral de las salas y se dejan las piezas protegidas.
export function casasArabes(world){
  const {city}=world,real=city.survey
  const [x,z,a]=real?[-685.47,-112.38,.358]:[-641,-76,.35]
  const eje=real?-38.42:-42.29,fondo=real?-14.403:-10.511
  const w=real?7.762:5.809,nivel=real?.398:.667
  const origin=[...offset([x,z],eje,fondo,a),a-Math.PI/2]
  const {p}=forecourt(world,origin,s=>{
    const {m}=s
    const h=(u,v)=>{
      const h=s.h(u,v)+.026
      return mix(h,Math.max(h,nivel),smooth(0,1.948,w+2.099-Math.abs(u))*smooth(0,2.638,7.166-Math.abs(v)))
    }
    const perfil={...s,h,on:(u,v,t)=>[u,h(u,v)+t,v]}
    const base=[[-w-.341,-4.489],[w+.341,-4.489],[w+2.115,7.172],[-w-2.115,7.172]]
    paving(perfil,base,0xe6ccb0,M.tile,0,2.869,[],.894)
    surface(perfil,base,0)
    m.at(pose(0,nivel,0),()=>{
      const interior={...s,y:s.y+nivel,soffit:(u,v,w,d,h)=>s.soffit(u,v,w,d,h+nivel)}
      for(const i of [-1,0,1]){
        s.rect(i*w,0,.331,9.23,3.62)
        m.box(i*w,1.274,.036,.331,4.792,9.23,cal,M.plaster)
        m.box(i*w,.314,.036,.358,.672,9.238,almagra,M.plaster)
        m.box(i*w,3.671,.036,.372,.059,9.359,0xc5804c,M.brick)
      }
      for(const sign of [-1,1])vivienda(interior,w*.5*sign,sign,w)
    })
  },19,211)
  const c=w*.5,patio=c-.811,puerta=c+1.284,v=real?7.865:6.948
  const vista={key:'CasasArabes',description:'Alcazaba · Casas árabes',access:p(patio,1.451),face:p(c,-2.772),pitch:-.033,hour:14.42}
  const camino=[p(fondo,v),p(puerta,v),p(puerta,3.524),p(patio,3.524)]
  if(real)camino.unshift(...pasoVela)
  connectStreet(city,vista,...camino)
  vistaBarrio(city,'Casco histórico',vista)
}
