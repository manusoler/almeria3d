import { numero, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { farolDePub, letrero } from './pubs-eduardo.js'

const crema=0xffecd3,tinta=0x241d24,ocre=0xc07832,azul=0x237984,roble=0x6b3224,laton=0xd3a057
const verde=0x78edc6,uva=0x955ea9,rosa=0xd878ac,rojo=0xbf3128,gris=0xe6d4ba

function zocalo(m,x,w,detalle){
  paño(m,x,.336,.029,w,1.321,crema,M.tile,[0,0,w,.874])
  if(!detalle)return
  const n=Math.floor(w/.318),d=w/n
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const u=x-w/2+(i+.5)*d,v=.167+.319*j
    m.quad([u-d*.467,v,.034],[u,v-.157,.034],[u+d*.467,v,.034],[u,v+.157,.034],
      (i+j)%2?azul:0x3261a5,M.tile)
    paño(m,u,v,.038,.093,.092,0xf5c15b,M.tile)
  }
}

function barril(m,x,y){
  m.box(x,y+.498,.398,.097,.083,.792,tinta,M.metal)
  m.box(x,y+.126,.443,.071,.796,.064,tinta,M.metal)
  m.tube([x,y,.084],[x,y,.566],.414,.45,roble,M.iroko,14)
  for(const z of [.126,.437])m.tube([x,y,z],[x,y,z+.082],.445,.465,tinta,M.metal,14)
  m.tube([x,y,.561],[x,y,.604],.401,.401,laton,M.iroko,14)
  letrero(m,'B',x,y,.616,.331,.422,tinta,M.metal)
}

// Marcos de albero y zócalo de azulejos en los dos lados de la esquina.
export function taberna(m,t,w,h,detalle){
  const y=h-.446
  paño(m,0,h*.5-.146,.022,w,h+.451,crema,M.plaster)
  zocalo(m,0,w,detalle)
  const n=t?4:3,d=w/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*d
    const abierta=t?i%2===0:i===2
    for(const s of [-1,1])m.box(x+s*.977,y/2,.081,.271,y+.173,.138,ocre,M.plaster)
    m.box(x,y+.086,.144,2.35,.143,.316,ocre,M.plaster)
    if(abierta){
      vitrina(m,x,.074,1.711,y-.16,detalle,roble,M.grocers,0,i===2?.467:.754,true)
    }else{
      paño(m,x,y/2,.172,1.669,y-.071,roble,M.iroko)
      for(const s of [-1,1])paño(m,x+s*.399,y/2,.177,.736,y-.245,0x895034,M.iroko)
    }
    if(i===2)continue
    if((i+(t?1:0))%2===0)barril(m,x,y+.027)
  }
  if(t){
    numero(m,-w/2+.319,2.198,'69')
    farolDePub(m,t,detalle)
  }else{
    m.box(0,y+.031,.201,4.421,.613,.363,roble,M.iroko)
    letrero(m,'TABERNA LA BUENA',0,y+.061,.401,4.138,.334,crema)
  }
  return true
}

function vaso(m,x,y,giro,detalle){
  const p=(u,v,z=.111)=>[x+giro*u,y+v,z]
  m.quad(p(-.371,.543),p(-.208,-.489),p(.208,-.489),p(.371,.543),uva,M.lamp)
  m.quad(p(-.263,.421,.122),p(-.148,-.343,.122),p(.087,-.343,.122),p(.231,.421,.122),0x271b3d,M.metal)
  m.tube(p(-.412,.533,.132),p(.412,.533,.132),.026,.026,rosa,M.lamp,5)
  m.tube(p(.071,.231,.146),p(.331,.826,.146),.036,.036,verde,M.lamp,5)
  m.tube(p(.329,.826,.146),p(.507,.899,.146),.036,.036,verde,M.lamp,5)
  if(!detalle)return
  for(const [u,v] of [[-.091,.127],[.055,.019],[-.054,-.171]])
    m.quad(p(u-.085,v+.009,.13),p(u-.008,v-.084,.13),p(u+.085,v,.13),p(u+.022,v+.091,.13),rosa,M.lamp)
  for(let i=0;i<5;i++){
    const [u,v]=p(-.559+.102*Math.cos(i*2),i*.25-.244)
    m.tube([u,v,.113],[u,v,.131],.065,.044,i%2?crema:uva,M.lamp,7)
  }
}

export function kutre(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.604
  paño(m,0,h*.5-.086,.022,w,h+.496,0x29242c,M.tile,[0,0,w/3,h/3])
  for(const x of [-3.455,0,3.455]){
    const central=!x
    if(central)vitrina(m,x,.057,1.693,y-.035,detalle,tinta,M.grocers,0,.316,true)
    else{
      paño(m,x,y/2,.048,1.656,y,0x9b6576,M.shutter)
      paño(m,x,y/2,.095,1.688,y,tinta,M.rail)
    }
    for(const s of [-1,1])m.box(x+s*.887,y/2,.095,.086,y,.15,tinta,M.metal)
  }
  for(const s of [-1,1])vaso(m,s*1.723,1.226,s,detalle)
  m.box(0,y+.294,.123,3.432,.633,.212,0x224c46,M.metal)
  letrero(m,'KUTRE',0,y+.291,.241,2.888,.54,verde)
  letrero(m,'11',-2.496,y+.248,.118,.625,.25,rosa)
  letrero(m,'PUB',2.496,y+.248,.118,1.02,.25,rosa)
  return true
}

export function guitarra(m,x,y,z,s,color,detalle){
  const p=(u,v)=>[x+s*u,y+v,z]
  const caja=(u,v,r)=>{
    const a=p(u,v)
    m.tube(a,[a[0],a[1],z+.025],r,r,color,M.lamp,detalle?14:7)
  }
  caja(-.327,-.37,.273)
  caja(-.128,-.183,.18)
  m.tube(p(-.26,-.279),p(.448,.584),.063,.052,gris,M.lamp,5)
  m.tube(p(.393,.541),p(.573,.695),.087,.044,laton,M.metal,6)
  if(detalle)m.tube(p(-.379,-.421),p(.434,.605),.021,.018,tinta,M.metal,4)
}

export function psychedelic(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.726
  paño(m,0,h*.5-.147,.043,w,h+.42,rojo,M.tile)
  paño(m,0,.255,.057,w,1.268,0x746e6a,M.ashlar)
  vitrina(m,.138,.047,1.823,y-.054,detalle,tinta,M.grocers,0,.677,true)
  m.box(0,y+.354,.156,w+.014,.791,.312,tinta,M.metal)
  letrero(m,'PSYCHEDELIC',0,y+.487,.317,w-.246,.38,crema)
  letrero(m,'ROCK BAR',0,y+.131,.317,2.075,.209,0xff715e)
  if(detalle)for(const s of [-1,1])m.box(.138+s*.903,y*.5,.205,.117,y,.188,tinta,M.metal)
  numero(m,1.547,1.907,'7')
  return true
}
