import { M, UP, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { arcadeTop } from './architecture.js'
import { libre, maceta } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { paving, surface, settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { balancin } from './barrios-norte-amatisteros.js'

const travertino=0xe6d6b9,bronce=0x5c806b,crema=0xfff4db,rojo=0xc3492e,azul=0x25708a

function humilladero(m){
  const gris=0xccc6b8
  m.box(0,.333,0,.974,.317,.827,gris,M.marble)
  m.box(0,.569,0,.7,.151,.647,crema,M.marble)
  m.box(0,1.617,0,.265,2.184,.242,gris,M.marble)
  for(const s of [-1,1]){
    panel(m,0,.656,s*.128,.123,2.042,crema,M.marble)
    for(const [h,w] of [[1.89,1.528],[2.412,1.025]]){
      m.box(0,h,0,w,.226,.237,gris,M.marble)
      m.box(s*w/2,h,0,.128,.339,.244,gris,M.marble)
      panel(m,0,h-.049,s*.127,w,.097,crema,M.marble)
      m.ellipsoid(0,h,s*.13,.21,.21,.046,gris,M.marble,14,5)
      m.ellipsoid(0,h,s*.173,.174,.174,.019,crema,M.marble,14,5)
    }
  }
  m.box(0,2.736,0,.376,.151,.26,gris,M.marble)
}

function templete({m,rect,tree,patch,at,prop}){
  patch(0,0,8.773,13.2,0xd9cbb1,M.paving)
  m.box(0,-.203,0,4.637,.853,4.637,travertino,M.ashlar)
  m.box(0,.176,0,4.694,.113,4.694,0x966d49,M.marble)
  m.floor(0,.239,0,4.293,4.293,0xc09775,M.paving)
  humilladero(m)
  const r=1.285
  for(const i of [0,1,2,3])m.at(pose(0,0,0,i*Math.PI/2),()=>{
    m.box(1.634,1.194,1.634,.697,2.057,.697,travertino,M.ashlar)
    for(const y of [.413,2.106]){
      m.box(1.634,y,1.634,.826,.098,.826,bronce,M.marble)
      m.box(1.634,y+.078,1.634,.772,.092,.772,0x8e9f83,M.marble)
    }
    m.box(1.634,2.979,1.634,.697,1.634,.697,travertino,M.ashlar)
    arcadeTop(m,0,2.196,1.982,r,3.795,.694,.047,travertino,0xe7d5b9)
    m.post(1.868,4.039,1.868,.178,.134,travertino,M.marble,8)
    m.ellipsoid(1.868,4.251,1.868,.14,.164,.14,crema,M.marble,9,5)
    for(let k=-13;k<=13;k++){
      const x=k*.164
      m.post(x,.19,2.216,.981,.017,0x333832,M.metal,5)
      if(k%2===0)m.post(x,.582,2.216,.127,.044,0x4f564a,M.metal,5)
    }
    for(const h of [.358,1.171])m.box(0,h,2.216,4.438,.045,.049,0x333832,M.metal)
  })
  for(const [h,w,c] of [[3.806,4.167,0xae8f67],[3.906,4.302,0x877254],[4.006,4.417,travertino]]){
    m.box(0,h,0,w,.116,w,c,M.marble)
  }
  rect(0,0,4.601,4.601,4.346)
  for(const s of [-1,1]){
    const o=tree(3.233*s,-4.126,'tree',6.311)
    if(o)o.copa='redonda'
    at(1.814*s,2.849,0,()=>maceta(m,0,-.129,0,.269,0xb52430))
    prop(1.814*s,2.849,.241,.694)
    tree(4.491*s,.296,'bench',.856,s*Math.PI*.5)
  }
}

export function cruzCaravaca(world){
  const {city}=world,first=city.streetProps.length
  const origin=[847.49,-1171.12,-.687]
  if(!libre(city,origin[0],origin[1],5.221,5.221,origin[2]))return
  const {p}=forecourt(world,origin,templete,14,260)
  settleGarden(city,first)
  vistaBarrio(city,'Los Ángeles',{key:'Caravaca',description:'El Humilladero · Cruz de Caravaca',
    access:p(2.849,8.237),face:p(0,0),pitch:-.096,hour:11.378})
}

function barco({m,at,rect},u,v){
  at(u,v,-.312,()=>{
    const perfil=[[-2.645,1.09],[-1.929,.999],[-.714,.874],[1.264,.954],[2.478,1.473]]
    for(const s of [-1,1]){
      const p=(j,alto)=>{
        const [x,y]=perfil[j],w=j===4?.158:j===0?.718:1
        return [x*(alto?1:.91),alto?y:.217,s*w*(alto?1:.746)]
      }
      for(let j=0;j<4;j++){
        m.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),j%2?azul:0x2d819b,M.plaster)
        m.tube(p(j,1),p(j+1,1),.061,.061,rojo,M.metal,6)
        const a=p(j,0),b=p(j+1,0)
        m.tube(a,b,.137,.137,0x2a6478,M.plaster,6)
      }
      for(let j=-1;j<2;j++){
        const d=(i,r)=>[j*1.225-.31+r*Math.cos(i*TAU/14),.623+r*Math.sin(i*TAU/14),.918*s]
        for(let i=0;i<14;i++){
          m.tri(d(i,.179),d(i+1,.179),d(0,0),0x255065,M.plaster)
          m.quad(d(i,.192),d(i+1,.192),d(i+1,.229),d(i,.229),crema,M.plaster)
        }
      }
      m.box(-2.328,.177,.691*s,.134,.839,.164,0xc68744,M.iroko)
      m.box(1.684,.074,.532*s,.124,.863,.12,0xc68744,M.iroko)
    }
    m.box(-.114,.308,0,4.499,.313,1.55,0xd6ac6c,M.iroko)
    m.post(-.312,.272,0,3.831,.087,0xa46e38,M.iroko,10)
    m.tube([-2.136,1.477,0],[1.796,1.477,0],.059,.059,0xce9762,M.iroko,7)
    for(const s of [-1,1]){
      const x=-.312+s*.145
      for(let j=0;j<8;j++){
        const p=(k,t)=>{
          const u=k/8
          return [x+s*u*(s<0?1.612:1.961)*(1-t),1.547+t*(s<0?1.781:2.141),.246*Math.sin(u*Math.PI)*(1-t)]
        }
        m.tri(p(j,0),p(j+1,0),p(j,1),s>0?crema:j%2?rojo:0xe37d3b,M.cloth)
      }
    }
    m.tri([-.322,3.506,0],[-.322,4.106,0],[.568,3.793,.126],rojo,M.cloth)
    m.ellipsoid(-.313,4.168,0,.086,.093,.086,0xfaac28,M.metal,7,4)
  })
  rect(u,v,4.937,1.682,2.149,-.312)
}

function sombra({m,at,rect,tree,soffit,h},x,z){
  const verde=0x365a51
  at(x,z,0,()=>{
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        m.post(s*3.784,-.923,k*1.202,3.91,.094,verde,M.metal,8)
        m.post(s*3.784,-.923,k*1.202,1.589,.185,0x987861,M.brick,8)
        m.tube([s*3.784,2.396,k*1.202],[s*3.11,2.979,k*1.202],.041,.041,verde,M.metal,7)
        rect(x+s*3.784,z+k*1.202,.257,.257,3)
      }
      m.box(0,3.012,s*1.201,8.701,.172,.143,verde,M.metal)
    }
    m.box(0,2.772,1.25,5.516,.465,.081,verde,M.metal)
    letters(m,'PLAZA DE LOS DERECHOS HUMANOS',[0,2.78,1.313],[1,0],5.222,.371,crema)
    for(let k=-12;k<=12;k++)m.box(k*.347,3.176,0,.211,.119,3.337,0xd5a572,M.iroko)
    for(let j=0;j<9;j++){
      const u=(j-4)*.859
      m.ellipsoid(u,3.264,-1.021,.76,.283,.53,0x497638,M.grass,7,4)
      for(let k=0;k<4;k++)m.ellipsoid(u+Math.cos(k)*.391,3.354-k*.106,-1.479,.296,.203,.217,
        tint(0xb13761,.783+k*.144),M.plaster,6,3)
    }
  })
  soffit(x,z,8.534,3.284,h(x,z)+2.594)
  for(const s of [-1,1])tree(x+s*1.58,z,'bench',.857,Math.PI)
}

function plaza(site){
  const {m,on,tree,patch}=site
  patch(0,0,19.466,19.278,0xe9d2b4,M.paving)
  const borde=[[-8.976,-2.729],[-7.162,-4.118],[2.225,-4.118],[3.976,-2.468],[3.976,6.237],
    [2.171,7.851],[-7.334,7.851],[-8.976,6.147]]
  paving(site,borde,0xb95b48,M.rubber,-.023,2.473,[],1.385)
  surface(site,borde,-.023)
  for(const [x,z,r,c] of [[-3.221,.184,3.617,0x38938c],[-5.864,5.387,1.521,0xe8a02e],[.947,4.911,1.671,0x3886ac]]){
    const p=(i,t)=>on(x+Math.cos(i*TAU/36)*t,z+Math.sin(i*TAU/36)*t,.004)
    for(let j=0;j<36;j++){
      m.tri(p(0,0),p(j,r),p(j+1,r),c,M.rubber,UP)
      m.quad(p(j,r),p(j+1,r),p(j+1,r+.167),p(j,r+.167),crema,M.rubber,undefined,UP)
    }
  }
  barco(site,-3.221,.164)
  balancin(site,-5.864,5.387,.425,rojo)
  balancin(site,.947,4.911,-.712,0x238879)
  sombra(site,1.623,-7)
  for(const [x,z] of [[7.148,7.931],[7.948,-2.685],[-8.246,-7.854],[-4.341,-7.521]]){
    const o=tree(x,z,'tree',6.336)
    if(o)o.copa=x>0?'jacaranda':'redonda'
  }
  for(const v of [.52,4.537])tree(6.691,v,'bench',.83,Math.PI*.5)
}

export function derechosHumanos(world){
  const {city}=world,first=city.streetProps.length
  const origin=city.survey?[-77.88,-627.73,-.133]:[-135.75,-631.68,-.133]
  if(!libre(city,origin[0],origin[1],19.5,19.5,origin[2]))return
  const {p}=forecourt(world,origin,plaza,19,244)
  settleGarden(city,first)
  vistaBarrio(city,'Plaza de Toros',{key:'DerechosHumanos',description:'Plaza de los Derechos Humanos',origen:origin,
    access:p(1.063,8.749),face:p(-3.572,-1.412),pitch:-.036,hour:14.576})
}
