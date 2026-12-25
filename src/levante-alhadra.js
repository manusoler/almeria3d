import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { ribbon, surface, walkway } from './suelo.js'
import { agave } from './nature.js'
import { libre, paño, parcela, reja } from './levante-arquitectura.js'
import { mata } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaee,marmol=0xeedbc1,acero=0x465b5a,verde=0x326466
const eje=-1.884

function fuente(m,b,city,detail){
  const y=city.land.base(b.cx,b.cz),n=detail?36:18
  m.at(pose(b.cx,y,b.cz,eje),()=>{
    m.post(0,-.941,0,3.737,3.127,cal,M.plaster,n)
    m.post(0,-.866,0,.987,3.163,0xc3b89f,M.marble,n)
    m.post(0,2.526,0,.201,3.173,marmol,M.marble,n)
    m.post(0,2.739,0,.145,3.236,cal,M.marble,n)
    // El casetón circular protege el partidor. Una cúpula rebajada de
    // revolución conserva el perfil incluso en reflejos y a distancia.
    const perfil=Array.from({length:10},(_,i)=>{
      const a=i/9*Math.PI*.5,r=Math.cos(a)*3.154
      return [2.858+1.201*Math.sin(a),r,r]
    })
    m.loft(perfil,0xfffcf4,M.plaster,n)
    m.post(0,4.049,0,.087,.313,acero,M.metal,10)
    m.post(0,4.126,0,.154,.191,verde,M.metal,10)
    m.post(0,4.274,0,.138,.284,marmol,M.marble,10,.065)
    for(let i=0;i<8;i++){
      const a=(i+.5)*TAU/8
      m.at(pose(0,0,0,a),()=>{
        m.box(0,1.729,3.109,.71,.788,.101,marmol,M.marble)
        paño(m,0,1.732,3.174,.59,.63,0x293a43,M.glass)
        if(detail)reja(m,0,1.733,3.215,.562,.616,acero)
      })
    }
    m.box(0,1.015,3.06,1.711,2.653,.28,marmol,M.marble)
    m.box(0,.84,3.131,1.492,2.451,.16,verde,M.metal)
    for(const s of [-1,1]){
      m.box(s*.313,.862,3.22,.587,2.122,.048,0x164248,M.metal)
      m.box(s*.723,.872,3.215,.121,2.485,.182,acero,M.metal)
      if(detail)reja(m,s*.313,1.478,3.283,.578,.803,0x839184)
    }
    m.box(0,2.36,3.131,2.079,.122,.577,cal,M.marble)
    m.box(0,2.155,3.224,1.932,.308,.092,verde,M.metal)
    letters(m,'FUENTE DE ALHADRA',[0,2.155,3.278],[1,0],1.759,.183,cal)
    if(!detail)return
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      const pt=i=>[Math.cos(a)*perfil[i][1],perfil[i][0]+.008,Math.sin(a)*perfil[i][1]]
      for(let i=1;i<10;i++)m.tube(pt(i-1),pt(i),.021,.021,0xd7d1c5,M.marble,4,false)
    }
    for(let i=0;i<16;i++){
      const a=(i+.5)*TAU/16
      m.at(pose(0,0,0,a),()=>m.box(0,2.674,3.177,.319,.306,.036,i%2?verde:0x427b79,M.porcelain))
    }
    m.box(.134,.86,3.299,.052,.418,.115,0xc59865,M.metal)
  })
  return true
}

function onda(site,sign,r,width,end,i){
  const {m,on,rng}=site
  // El desnivel original aquí se comprime siguiendo las cotas del mapa.
  // Los arcos se interrumpen en el acceso y en la medianera de la nave.
  const start=Math.asin(1.947/r)
  const n=Math.ceil((end-start)*r/.781)
  const curve=t=>Array.from({length:n+1},(_,j)=>{
    const a=start+(end-start)*j/n
    return [sign*(r+t)*Math.sin(a),(r+t)*Math.cos(a)]
  })
  const a=curve(0),b=curve(width)
  const rise=.113+.037*i
  for(let j=0;j<n;j++){
    m.quad(on(...a[j],rise),on(...a[j+1],rise),on(...b[j+1],rise),on(...b[j],rise),
      i%2?0x819248:0x607a37,M.grass,[0,0,.539,.967],UP)
  }
  surface(site,[...a,...b.slice().reverse()],rise)
  ribbon(site,a,.148,marmol,M.marble,-.093,false,rise+.148)
  ribbon(site,b,.149,marmol,M.marble,-.093,false,rise+.148)
  for(const [x,z] of curve(width*.5).slice(1,-1)){
    if(rng()<.218)continue
    const q=on(x,z,rise+.092)
    if(rng()<.211)agave(m,...q,.565+rng()*.389,rng,false)
    else mata(m,...q,.433+rng()*.141,i%2?0xf9dc85:0xc64e78,rng)
  }
  for(const k of [0,n])ribbon(site,[a[k],b[k]],.136,marmol,M.marble,-.093,false,rise+.148)
}

function jardin(site){
  const {p,at,tree,city,a,rect,m,h}=site
  // La fuente se alcanza por una franja recta de mármol entre las ondas.
  walkway(site,[[0,3.05],[0,20.16]],3.322,marmol,M.marble,.025)
  for(const s of [-1,1])ribbon(site,[[s*1.39,3.05],[s*1.39,20.16]],.099,acero,M.marble,.042)
  for(const v of [4.1,10.116,16.132]){
    if(!libre(city,...p(1.542,v+1.876),.164,3.773,a))continue
    const pts=[v,v+1.876,v+3.752]
    for(const k of pts)m.post(1.542,h(1.542,k),k,.911,.042,acero,M.metal,6)
    for(const j of [0,1])for(const y of [.5,.938]){
      const q=i=>[1.542,h(1.542,pts[i])+y,pts[i]]
      m.tube(q(j),q(j+1),.033,.033,acero,M.metal,6)
    }
    rect(1.542,v+1.876,.105,3.814,.959)
  }
  onda(site,1,4.91,1.54,1.819,0)
  onda(site,1,7.15,1.592,1.571,1)
  onda(site,1,9.483,1.62,1.421,2)
  onda(site,1,11.741,1.67,.872,3)
  onda(site,-1,4.91,1.524,1.616,0)
  onda(site,-1,7.15,1.592,1.568,1)
  onda(site,-1,9.483,1.62,1.396,2)
  onda(site,-1,11.741,1.67,1.21,3)
  for(const [u,v,t] of [[-5.77,3.051,'palm'],[-8.37,6.553,'tree'],[6.28,5.871,'palm'],[8.095,2.282,'cypress'],
    [-1.483,-4.724,'cypress'],[-3.755,-4.861,'tree'],[4.873,-3.263,'palm'],[7.019,-2.337,'tree'],
    [11.013,2.671,'cypress'],[-7.38,14.279,'palm'],[4.553,14.451,'palm'],[-4.341,17.92,'lamp']]){
    tree(u,v,t,t==='lamp'?4.291:t==='palm'?6.683:5.214)
  }
  if(libre(city,...p(-3.676,14.41),1.898,.451,a)){
    at(-3.676,14.41,0,()=>{
      m.box(0,.492,0,1.836,1.32,.414,acero,M.metal)
      m.box(0,.838,.207,1.677,.43,.037,marmol,M.marble)
      letters(m,'JARDÍN DE ONDAS',[0,.83,.233],[1,0],1.598,.182,acero)
      for(let j=0;j<3;j++)for(let k=0;k<11;k++){
        const pt=i=>[i*.142-.781,.398+Math.cos(i*.841)*.059+.093*j,.219]
        m.tube(pt(k),pt(k+1),.019,.019,0x4ea19b,M.metal,4,false)
      }
    })
    rect(-3.676,14.41,1.836,.414,1.15)
  }
}

export function alhadra(world){
  const {city}=world
  const b=parcela(city,3005.65,-2127.6,'Fuente de Alhadra')
  if(!b)return
  b.modelo=fuente
  const {p}=forecourt(world,[b.cx,b.cz,eje],jardin,26,294)
  vistaBarrio(city,'El Puche',{key:'Alhadra',description:'Fuente de Alhadra · Jardín de Ondas',
    access:p(-.972,11.619),face:p(0,1.332),pitch:-.036,hour:9.537,carAccess:[3040,-2135]})
}
