import { M, UP, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { libre, maceta } from './levante-arquitectura.js'
import { paving, settleGarden, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const hueso=0xf5ebd6,azul=0x1b6386,verde=0x35867a,arcilla=0xad6244
const forja=0x244d4d,oro=0xd6a34d,piedra=0xc6aa8a,pino=0xa57046

function tablero(site,x,z){
  const {m,at,prop,tree}=site
  at(x,z,0,()=>{
    m.post(0,-.17,0,.852,.188,piedra,M.ashlar,10,.108)
    m.post(0,-.078,0,.173,.314,hueso,M.marble,10)
    m.box(0,.691,0,.982,.119,.982,hueso,M.marble)
    m.box(0,.744,0,.813,.032,.813,0x765540,M.iroko)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const u=(i-3.5)*.094,v=(j-3.5)*.094,blanca=(i+j)%2===0
      m.floor(u,.762,v,.094,.094,blanca?hueso:verde,M.marble)
      if(blanca || j>2 && j<5 || i===5 && j===2)continue
      m.post(u,.764,v,.026,.037,j<4?0x3e3731:0xca5c3c,M.marble,8)
    }
    m.post(.047,.764,-.047,.026,.037,0x3e3731,M.marble,8)
  })
  prop(x,z,.561,.757)
  for(const s of [-1,1])tree(x+s*1.928,z,'bench',.944,-s*Math.PI/2)
}

// Los toldos cuelgan entre travesaños. La flecha de cada paño y el
// remate festoneado evitan que la cubierta parezca una plancha rígida.
function toldo(m,x,y,z,w,d,c){
  const n=10
  const p=(s,j)=>[x+s*w/2,y-.252*Math.sin(Math.PI*j/n),z+(j/n-.5)*d]
  for(let j=0;j<n;j++)m.quad(p(-1,j),p(-1,j+1),p(1,j+1),p(1,j),c,M.cloth)
  for(const s of [-1,1]){
    const q=(j,t)=>[x+(j/n-.5)*w,y-t,z+s*d/2]
    for(let j=0;j<n;j++){
      const t=k=>.217+.119*Math.sin(k*Math.PI/n)
      m.quad(q(j,0),q(j,t(j)),q(j+1,t(j+1)),q(j+1,0),c,M.cloth)
    }
  }
}

function sombra(site,x,z,c,rotulo){
  const {m,h,prop}=site
  const y=h(x,z)+3.242
  for(const s of [-1,1]){
    const v=z+s*2.311
    for(const k of [-1,1]){
      const u=x+k*4.538,bajo=h(u,v)
      m.post(u,bajo-.182,v,y-bajo+.151,.094,forja,M.metal,9,.074)
      m.post(u,bajo-.112,v,.637,.173,forja,M.metal,9,.162)
      for(const alto of [bajo+.457,y-.861,y-.303])m.post(u,alto,v,.081,.132,oro,M.metal,9)
      m.tube([u,y-.798,v],[u-k*.853,y-.075,v],.056,.054,forja,M.metal,7)
      m.tube([u,y-.782,v],[u,y-.078,v-s*.711],.046,.044,forja,M.metal,7)
      prop(u,v,.172,3.376)
      maceta(m,u-k*.425,bajo-.089,v,.256,s<0?0xc84354:0xdf796a)
      prop(u-k*.425,v,.237,.487)
    }
    m.box(x,y-.092,v,9.748,.18,.159,forja,M.metal)
    m.box(x+4.528*s,y-.086,z,.128,.179,4.963,forja,M.metal)
  }
  for(let j=0;j<13;j++)toldo(m,x+(j-6)*.723,y+.054,z,.725,5.111,j%2?hueso:c)
  m.box(x,y-.419,z+2.599,5.581,.452,.105,forja,M.metal)
  letters(m,rotulo,[x,y-.411,z+2.657],[1,0],4.985,.287,hueso)
}

function roseta({m,on},x,z){
  const p=(a,r,t=-.022)=>on(x+r*Math.sin(a),z+r*Math.cos(a),t)
  for(let j=0;j<32;j++){
    const a=TAU*j/32,b=TAU*(j+1)/32,w=j%2?verde:azul
    m.quad(p(a,2.489),p(a,2.757),p(b,2.757),p(b,2.489),w,M.marble,undefined,UP)
    m.quad(p(a,2.766),p(a,2.863),p(b,2.863),p(b,2.766),hueso,M.marble,undefined,UP)
    const u=p(a,j%2?.938:2.287),v=p(b,j%2?2.287:.938)
    m.tri(u,p(0,0),v,j%4<2?oro:arcilla,M.marble,UP)
  }
}

function cuevas(site){
  const {tree,patch}=site
  patch(-3.969,-8.747,11.279,7.089,0xd1bb93,M.paving)
  sombra(site,-3.969,-8.747,verde,'PLAZA CUEVAS DE ALMANZORA')
  tablero(site,-3.969,-8.747)
  const borde=[[-7.99,13.728],[-3.568,4.868],[-4.974,-5.251],[-2.374,-5.251],
    [1.737,1.441],[4.844,-1.558],[9.615,-10.751],[13.581,-10.828],[5.551,1.833],
    [10.149,8.126],[14.629,7.427],[14.48,10.294],[8.788,11.51],[3.42,5.519],
    [-1.337,7.373],[-5.493,13.716]]
  paving(site,borde,0xe1bb90,M.paving,-.058,3.745)
  surface(site,borde,-.056)
  patch(.537,4.391,6.374,6.483,hueso,M.tile,-.036)
  roseta(site,.537,4.391)
  for(const u of [-2.681,2.861])tree(u,9.457,'bench',.92)
  tree(-9.417,.539,'bench',.91,Math.PI/2)
  tree(9.542,1.381,'bench',.91,-Math.PI/2)
  for(const [x,z] of [[-11.71,-9.201],[4.024,-9.712],[-11.47,6.916],[5.421,9.857]]){
    const o=tree(x,z,'tree',6.014)
    if(o)o.copa='jacaranda'
  }
}

export function plazaCuevas(world){
  const {city}=world,first=city.streetProps.length
  const {p}=forecourt(world,[1352,-1137,-.268],cuevas,23,177)
  settleGarden(city,first)
  vistaBarrio(city,'San Luis',{key:'Almanzora',description:'Plaza Cuevas de Almanzora · Mesas de juego',
    access:p(2.84,7.867),carAccess:[1354.422,-1119.454],face:p(-3.219,-6.308),pitch:.045,hour:15.527})
}

function libro(m,x,y,z,u,tono,ancho=.124){
  m.at(pose(x,y,z,0,0,u),()=>{
    m.box(0,.197,0,ancho,.395,.298,tono,M.iroko)
    m.box(0,.199,.002,ancho-.024,.379,.297,hueso,M.plaster)
    for(const v of [.069,.312])m.box(0,v,.152,ancho,.026,.015,oro,M.metal)
  })
}

// Pequeña caseta de intercambio de libros junto a la zona de lectura.
function biblioteca({m,at,rect},x,z){
  at(x,z,0,()=>{
    for(const s of [-1,1]){
      m.box(s*.651,.421,0,.15,1.243,.148,pino,M.iroko)
      m.box(s*.915,1.552,0,.099,1.138,.65,azul,M.metal)
      for(const y of [.473,.647])m.box(s*.632,y,0,.245,.08,.226,azul,M.metal)
    }
    for(const y of [.987,1.484,2.016])m.box(0,y,0,1.836,.068,.625,pino,M.iroko)
    m.box(0,1.548,-.317,1.899,1.141,.088,0x5c4336,M.iroko)
    m.tri([-.937,2.044,.292],[.937,2.044,.292],[0,2.434,.292],azul,M.plaster)
    for(const s of [-1,1])m.at(pose(.519*s,2.251,0,0,0,-.382*s),()=>{
      m.box(0,0,0,1.182,.096,.93,arcilla,M.tile)
    })
    for(const y of [1.023,1.518]){
      const tintas=[0xb53f45,azul,0xe2a035,0x418266,0xeaa78e,0x4c4674,0x9a5d46]
      for(let j=0;j<10;j++)libro(m,-.781+j*.138,y,.132,0,tintas[(j+(y>1.3?3:0))%tintas.length])
      libro(m,.571,y,.12,-.264,0x9f4e53)
    }
    m.box(0,2.123,.352,1.55,.254,.067,azul,M.metal)
    letters(m,'LIBROS',[0,2.113,.396],[1,0],1.213,.186,hueso)
  })
  rect(x,z,1.913,.669,2.417)
}

function parterre(site,x,z,r){
  const {m,at,city,p,prop,rng}=site
  if(city.collision(...p(x,z),r+.18))return
  at(x,z,0,()=>{
    m.post(0,-.362,0,.609,r,piedra,M.ashlar,12)
    m.post(0,.227,0,.088,r+.031,hueso,M.marble,12)
    m.post(0,.283,0,.043,r-.103,0x805843,M.dirt,12)
    for(let j=0;j<15;j++){
      const x=Math.sin(2.4*j)*r*.69,z=Math.cos(2.4*j)*r*.69,y=.414+rng()*.199
      m.ellipsoid(x,.39,z,.239,.249,.257,tint(0x68844c,.829+rng()*.411),M.grass,6,3)
      m.ellipsoid(x,y+.137,z,.111,.094,.114,j%3?0xcd5365:0xedb449,M.plaster,6,3)
    }
  })
  prop(x,z,r,.61)
}

function alhadra(site){
  const {city,patch,tree,m,p,h,y,a}=site
  const x=city.survey?-.089:-.455
  const banco=(u,v,s)=>{
    if(!tree(u,v,'bench',.937,-s*Math.PI/2))return
    // El lado oeste está en la ladera. Una base nivelada permite apoyar
    // ambos pies en el suelo al acercarse, sentarse y levantarse.
    if(city.survey && s<0){
      const suelo=h(u+.536,v)-.036
      m.box(u+.181,suelo-.163,v,1.269,.326,2.214,piedra,M.ashlar)
      city.addStep(...p(u+.181,v),1.269,2.214,a,y+suelo)
    }
  }
  const senda=[[-1.52,20.161],[-2.24,10.271],[-2.111,3.618],[-3.315,-8.267],[-2.803,-16.327],
    [-.263,-16.317],[-.757,-8.252],[.672,3.566],[.24,10.266],[1.032,20.164]]
  paving(site,senda,0xe1be96,M.paving,-.061,4.211)
  surface(site,senda,-.059)
  patch(x,2.214,8.686,4.869,0xd5c4a4,M.tile,-.039)
  biblioteca(site,x-.783,1.158)
  for(const s of [-1,1]){
    banco(x+s*3.712,2.181,s)
    parterre(site,x+s*3.409,5.91,.854)
  }
  for(const [u,v] of [[-4.126,12.793],[3.681,16.827],[-3.167,-9.918],[3.77,-13.619]]){
    const o=tree(u,v,'tree',6.922)
    if(o)o.copa='jacaranda'
  }
  for(const [u,v] of [[-3.647,-4.107],[3.643,9.733]])tree(u,v,'lamp',5.631)
  banco(-3.417,15.791,-1)
}

export function parqueAlhadra(world){
  const {city}=world,first=city.streetProps.length
  const origen=city.survey?[1949,-908,.532]:[1970,-906,0]
  if(!libre(city,...origen.slice(0,2),3.256,3.416,origen[2]))return
  const {p}=forecourt(world,origen,alhadra,25,172)
  settleGarden(city,first)
  vistaBarrio(city,'La Loma',{key:'Lectura',description:'Parque de Alhadra · Jardín de lectura',
    access:p(1.134,8.241),face:p(-.332,1.451),pitch:.021,hour:16.192})
}
