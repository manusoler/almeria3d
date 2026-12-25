import { M, UP } from './mesh.js'
import { offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { arcadeTop } from './architecture.js'
import { ribbon, surface, walkway } from './suelo.js'
import { libre } from './levante-arquitectura.js'
import { arcilla, cal, crema, mata, naranjo, olmo, panel, verde } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x187687,agua=0xa7dfed,teja=0xad482b,miel=0xd89044

// El chorro parte de la boquilla y termina dentro del vaso. Cada trozo
// conserva el material de agua animada en los cambios de cámara.
export function surtidor(m,x,y,z,angle,d,h,r=.045){
  const pt=t=>[x+Math.cos(angle)*t*d,y+h*4*t*(1-t)+.11-t*.22,z+Math.sin(angle)*t*d]
  for(let i=0;i<8;i++)m.tube(pt(i/8),pt((i+1)/8),r,r,agua,M.jet,5,false)
}

function azulejos(m,x,y,z,w,h,n){
  m.box(x,y,z,w,h,.054,cal,M.porcelain)
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),r=w*.478/n
    m.quad([u,y-h*.479,z+.031],[u+r,y,z+.031],[u,y+h*.479,z+.031],[u-r,y,z+.031],
      j%2?azul:verde,M.porcelain)
    m.quad([u,y-h*.224,z+.039],[u+r*.51,y,z+.039],[u,y+h*.224,z+.039],[u-r*.51,y,z+.039],
      j%2?crema:miel,M.marble)
  }
}

function columna(m,x,z){
  m.box(x,.13,z,.687,.555,.666,crema,M.ashlar)
  m.box(x,.476,z,.591,.176,.559,cal,M.marble)
  m.post(x,.55,z,2.141,.213,cal,M.marble,12,.181)
  m.post(x,2.615,z,.156,.232,miel,M.marble,10,.281)
  m.box(x,2.798,z,.692,.216,.665,cal,M.marble)
}

// Frontón de la cascada. El alicatado de la hornacina continúa detrás
// de la lámina de agua y las tejas del remate proyectan sombra en el muro.
function cascada(m){
  m.box(0,2.358,-.529,8.483,5.044,.361,0xffe6bc,M.plaster)
  m.box(0,2.177,-.349,3.717,4.422,.11,azul,M.porcelain)
  for(let i=0;i<7;i++)azulejos(m,0,.485+.543*i,-.277,3.572,.53,10)
  for(const s of [-1,1]){
    m.box(s*3.114,2.418,-.137,2.313,5.061,.451,arcilla,M.plaster)
    m.box(s*3.154,2.407,.114,1.724,3.782,.149,crema,M.marble)
    m.box(s*3.154,2.415,.214,1.417,3.414,.078,verde,M.porcelain)
    for(let i=0;i<6;i++)azulejos(m,s*3.154,1.023+.55*i,.279,1.373,.52,4)
    for(const k of [1.961,4.14])columna(m,s*k,.436)
    m.box(s*4.116,3.886,.436,.587,2.062,.598,crema,M.plaster)
    m.box(s*1.964,3.886,.436,.578,2.062,.598,crema,M.plaster)
    arcadeTop(m,s*3.046,2.891,.705,.806,4.891,.499,.114,crema,cal)
  }
  arcadeTop(m,0,2.896,.741,1.698,4.916,.621,.129,arcilla,cal,24)
  m.box(0,4.953,.076,9.163,.246,1.686,olmo,M.iroko)
  for(const s of [-1,1]){
    m.quad([-4.67,4.998,.066+s*1.021],[4.67,4.998,.066+s*1.021],
      [4.67,5.551,.066],[-4.67,5.551,.066],teja,M.brick,[0,0,4.149,.677],UP)
  }
  for(let i=-16;i<=16;i++){
    const x=i*.282
    m.tube([x,4.989,1.112],[x,5.538,.07],.082,.071,i%3?arcilla:teja,M.plaster,6)
    if(i%2===0)m.box(x,4.786,.341,.169,.217,1.487,olmo,M.iroko)
  }
  m.tube([-4.712,5.611,.069],[4.712,5.611,.069],.156,.156,arcilla,M.plaster,8)
  m.box(0,2.498,.231,1.953,.211,1.311,crema,M.marble)
  for(let i=0;i<6;i++){
    const z=.396+i*.353,y=2.178-i*.297,w=1.712+i*.321
    m.box(0,y*.5,z,w,y,.42,azul,M.porcelain)
    m.box(0,y,z,w+.14,.077,.494,cal,M.marble)
    m.floor(0,y+.045,z,w-.193,.458,azul,M.water)
    for(const s of [-1,1])m.box(s*(w-.027)/2,y+.103,z,.175,.203,.487,crema,M.marble)
    const p=(s,t)=>[s*(w*.5-.147),y+.073-.419*t*t,z+.113+.361*t]
    for(let j=0;j<4;j++){
      m.quad(p(-1,j/4),p(1,j/4),p(1,(j+1)/4),p(-1,(j+1)/4),azul,M.pool)
      for(const s of [-.69,0,.69])m.tube(p(s,j/4),p(s,(j+1)/4),.026,.018,agua,M.jet,5,false)
    }
  }
  for(const s of [-1,1])m.box(s*.873,2.631,.254,.166,.154,1.317,cal,M.marble)
  m.floor(0,2.633,.282,1.643,1.201,azul,M.water)
  m.quad([-.813,2.669,.793],[.813,2.669,.793],[.813,2.137,1.042],[-.813,2.137,1.042],azul,M.pool)
}

function estanque(site,este){
  const {m,rect}=site
  const length=este?24.872:29.118,n=este?10:12
  m.box(0,.046,0,3.864,.581,length,arcilla,M.brick)
  m.box(0,.351,0,4.039,.176,length+.209,crema,M.marble)
  m.floor(0,.451,0,3.592,length-.217,azul,M.water)
  for(const s of [-1,1]){
    m.box(s*1.938,.488,0,.251,.137,length+.341,cal,M.marble)
    m.box(0,.492,s*(length*.5+.047),3.782,.143,.248,crema,M.marble)
    for(let i=0;i<n;i++){
      const z=length*((i+.5)/n-.5)
      const h=este?.984+.363*Math.cos(i*.743):.539+.416*Math.sin(i*Math.PI/(n-1))
      m.post(s*1.669,.446,z,.102,.069,olmo,M.metal,7)
      surtidor(m,s*1.671,.466,z,s<0?0:Math.PI,1.592,h,.028)
    }
  }
  rect(0,0,4.061,length+.38,.568)
}

function alameda(site,este){
  const {p,a,h,city,m,on,tree,rect,rng}=site
  const pad=[[-6.694,-17.168],[6.694,-17.168],[6.694,17.168],[-6.694,17.168]]
  site.patch(0,0,13.374,34.328,0xedc698,M.paving,.029,3.634)
  surface(site,pad,.029)
  for(const u of [-5.721,-2.83,2.83,5.721])ribbon(site,[[u,-16.856],[u,16.856]],.223,crema,M.marble,.051)
  estanque(site,este)
  if(este){
    m.at(pose(0,.147,-15.091),()=>cascada(m))
    rect(0,-14.78,8.711,1.79,5.788)
    rect(0,-13.423,3.512,1.463,2.493)
    for(const s of [-1,1])city.fixture(p(s*3.125,-13.82),site.y+2.864,.476)
  }
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const v=(i-4)*3.496,u=s*5.944
      if(!libre(city,...p(u,v),.761,2.985,a))continue
      const y=h(u,v)
      m.box(u,y-.072,v,.673,.688,2.821,arcilla,M.brick)
      m.box(u,y+.307,v,.743,.102,2.891,crema,M.marble)
      for(let j=0;j<5;j++)mata(m,u,y+.344,v+(j-2)*.531,.396,j%3?0xc33762:0xf2ab4b,rng)
      rect(u,v,.692,2.834,.356)
    }
    for(const v of [-14.038,-7.298,-.681,6.311,13.486]){
      tree(s*7.741,v,v<-6?'cypress':'palm',v<-6?8.451:8.127)
      naranjo(site,s*9.472,v+2.911)
    }
    tree(s*6.342,12.827,'bench',.839,s*Math.PI*.5)
    for(const v of [-11.842,11.947])tree(s*5.962,v,'lamp',4.051)
  }
  for(const v of [15.157,16.644])ribbon(site,[[-5.653,v],[5.653,v]],.214,arcilla,M.marble,.064)
  for(let i=-4;i<=4;i++){
    const x=i*1.269,v=15.887
    m.quad(on(x-.526,v,.066),on(x,v+.531,.066),on(x+.526,v,.066),on(x,v-.531,.066),i%2?verde:arcilla,M.porcelain,undefined,UP)
  }
  for(const s of [-1,1])walkway(site,[[0,s*17.163],[0,s*19.441]],3.149,crema,M.paving,.027)
  if(este)panel(site,4.862,16.258,-Math.PI*.87,'EL BOTICARIO','JARDÍN ÁRABE')
}

// Las alineaciones de los dos estanques y el graderío parten del mismo
// eje. Se deja el sendero transversal cartografiado entre las dos láminas.
const eje=-.158
export const arabeOrigen=(u,v)=>[...offset([6615,-2412.7],u,v,eje),Math.PI/2+eje]

export function* arabe(world){
  const {city}=world
  for(const este of [true,false]){
    const origin=arabeOrigen(este?20.451:-21.732,-5.875)
    if(!libre(city,origin[0],origin[1],7.731,32.176,origin[2]))continue
    const {p}=forecourt(world,origin,s=>alameda(s,este),26,317)
    if(este)vistaBarrio(city,'La Cañada',{key:'Boticario',description:'Jardín árabe de El Boticario',
      access:p(3.55,-.149),face:p(-.326,-12.734),pitch:-.026,hour:15.527})
    yield
  }
}
