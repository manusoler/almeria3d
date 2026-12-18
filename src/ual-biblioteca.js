import { M,tint } from './mesh.js'
import { pose,random,TAU } from './math.js'
import { forecourt,broadleaf } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { chalk,blue,grey,institute,glazing,nameplate } from './academic.js'
import { letters } from './lettering.js'
import { crown } from './landscape.js'

export const libraryFrame=campusFrame(79.917,-182.059,-.0067)
const raised=1.156,stucco=0xe6dbbf,bronze=0x5d503e

function portico(site,s){
  const {m,city,p,y,a,soffit,rect,tree}=site
  const turn=s<0?Math.PI:0
  m.at(pose(0,0,s*36.047,turn),()=>{
    for(const sign of [-1,1]){
      const x=sign*5.897
      m.at(pose(x,0,0),()=>glazing(m,7.53,9.757,4,raised-.026,bronze,0x354858))
      for(const h of [3.657,5.117,7.86])m.box(x,h,.087,7.611,.143,.173,bronze,M.metal)
      m.box(sign*2.087,2.273,.069,.131,2.712,.171,bronze,M.metal)
      for(let i=0;i<2;i++){
        const f=sign*(3.52+4.773*i)
        m.box(f,5.238,3.636,.566,9.427,.627,stucco,M.plaster)
      }
      for(let i=0;i<4;i++)m.box(sign*(2.036+i*1.152),2.133,2.227,.058,.978,.063,grey,M.chrome)
      m.box(sign*3.764,2.577,2.228,3.496,.07,.07,0xc0c1b6,M.chrome)
    }
    m.at(pose(0,0,.03),()=>glazing(m,4.157,9.864,2,3.682,bronze))
    m.box(0,3.787,.118,4.303,.215,.222,bronze,M.metal)
    for(const x of [-2.08,2.08])m.at(pose(x,raised,.099,x>0?Math.PI*.48:-Math.PI*.48),
      ()=>m.at(pose(Math.sign(x)*.92,0,0),()=>glazing(m,1.837,2.6,1,0,grey)))
    m.box(0,11.316,2.492,20.54,2.977,6.682,stucco,M.plaster)
    m.box(0,12.915,2.445,20.891,.218,6.914,0xf5ebd6,M.plaster)
    nameplate(m,'BIBLIOTECA',0,11.885,5.872,9.781,1.026,0x463c2e)
    nameplate(m,'NICOLÁS SALMERÓN',0,10.78,5.872,11.874,1.021,0x463c2e)
    for(const x of [-5,0,5])m.box(x,9.786,2.519,1.39,.075,.512,0xffe7be,M.lamp)
    for(let i=0;i<7;i++){
      const top=raised*(7-i)/7,v=4.322+i*.349
      m.box(0,top-.763,v,8.473,1.526,.351,0xd7c3a6,M.plaster)
      m.box(0,top+.011,v+.108,8.363,.022,.035,0x9b8b73,M.metal)
      city.addStep(...p(0,s*(36.047+v)),8.48,.359,a,y+top)
    }
    for(const x of [-4.178,-1.981,1.981,4.178]){
      m.tube([x,raised+.986,4.121],[x,.998,6.713],.041,.041,0xc7cbc8,M.chrome,9)
      for(let i=0;i<3;i++)m.post(x,raised*(1-i*.5),4.15+1.16*i,1.049,.036,0xc7cbc8,M.chrome,8)
    }
    for(const x of [-6.323,6.323]){
      m.box(x,.367,4.948,3.604,1.281,3.464,0xaca288,M.plaster)
      for(let i=0;i<5;i++)crown(m,x+(i-2)*.685,1.25,4.954,.695,.663,1.69,165+i,0xb7d194)
    }
  })
  for(const sign of [-1,1]){
    rect(5.89*sign,s*36.073,7.739,.19,9.65)
    rect(sign*6.323,40.93*s,3.642,3.46,1.287)
    for(const dx of [3.52,8.29])rect(sign*dx,s*39.68,.54,.597,9.62)
    for(const dx of [1.981,4.178])rect(sign*dx,s*41.411,.063,2.589,2.127)
    for(const x of [9.47,12.849])tree(x*sign,s*43.964,'palm',8.298+(x-9)*.883)
  }
  soffit(0,38.306*s,19.5,6.72,9.711)
}

function shelves(m,seed){
  const rand=random(seed),palette=[0x67452e,0x917d56,0x754133,0x8e4733,0x304156,0x8d8376,0xc8be9d]
  m.box(0,1.102,0,3.046,2.204,.4,0x634f38,M.plaster)
  for(let i=0;i<6;i++){
    const y=.126+i*.343
    m.box(0,y,0,3.121,.064,.651,0xb4976b,M.plaster)
    let x=-1.42
    while(x<1.38){
      const w=.074+rand()*.185,h=.201+rand()*.096
      m.box(x+w/2,y+.029+h/2,.196,w-.012,h,.153,tint(palette[Math.floor(rand()*palette.length)],.746+rand()*.488),M.plaster)
      x+=w
    }
  }
}

function foyer(site,s){
  const {m,p,city,y,a,rect,prop,soffit}=site,rot=s===1?0:Math.PI
  const [x,z]=p(0,s*23.32)
  city.halls.push({x,y,z,cos:Math.cos(a),sin:Math.sin(a),w:9.6,d:12.74,h:10.1,name:'Biblioteca Nicolás Salmerón'})
  soffit(0,23.252*s,19.32,25.61,8.991)
  m.at(pose(0,raised,s*10.386,rot),()=>{
    m.box(0,8.213,12.84,19.648,.741,25.718,0xdbd3be,M.plaster)
    for(let i=0;i<9;i++){
      const v=1.261+i*2.813
      m.box(0,7.762,v,19.55,.215,.264,0xc6beb1,M.plaster)
      for(const dx of [-5.6,0,5.6])m.box(dx,7.615,v,2.756,.086,.238,0xfff8d7,M.light)
    }
    for(const k of [-1,1]){
      m.at(pose(k*9.711,0,12.87,k*Math.PI/2),()=>{
        m.at(pose(0,0,.063),()=>glazing(m,25.69,7.66,17,.24,bronze))
        m.box(0,3.742,.135,25.62,.26,.427,stucco,M.plaster)
        for(let i=0;i<5;i++)m.at(pose(-9.01+i*4.5,0,.693),()=>shelves(m,99+i*23))
        for(let i=0;i<6;i++)m.box((i-2.5)*4.5,3.87,.412,.397,7.88,.837,chalk,M.plaster)
      })
      rect(k*9.17,s*23.18,1.299,25.4,8.544)
      for(const v of [3.986,16.56]){
        m.at(pose(k*5.762,0,v),()=>{
          m.box(0,.788,0,3.784,.105,1.648,0xc7a779,M.plaster)
          for(const d of [-1,1])for(const l of [-1,1]){
            m.post(1.657*d,.015,.663*l,.761,.048,grey,M.metal)
            m.box(1.119*d,.416,1.143*l,.593,.693,.516,0x544d42,M.plaster)
            m.box(1.119*d,.769,1.339*l,.569,.452,.092,0x465156,M.plaster)
            m.box(1.158*d,.874,.533*l,.481,.059,.342,l===d?0x945c46:chalk,M.plaster)
          }
          m.box(0,1.224,0,3.165,.078,.164,0xc3bdb3,M.metal)
          m.box(0,1.184,0,3.125,.023,.144,0xfff5cc,M.light)
          for(const d of [-1,1])m.post(d*1.112,.823,0,.437,.029,grey,M.metal,6)
        })
        rect(k*5.762,s*(v+10.386),3.788,2.711,2.063)
      }
      m.at(pose(k*3.964,0,23.611),()=>broadleaf(m,k*42,1.47,0x885a41))
      prop(k*3.964,s*33.997,.491,2.54)
    }
    for(const v of [4,20]){
      m.box(0,4.318,v,5.53,.909,.153,blue,M.plaster)
      for(const r of [-1,1]){
        m.post(r*1.896,4.695,v,3.121,.019,grey,M.metal,5)
        letters(m,r===1?'PATIO CENTRAL':'SALIDA',[0,4.297,v+r*.086],[r,0],4.558,.641,chalk)
      }
    }
  })
}

function readingRooms(site){
  const {m,x,y,z,p,a,city,rect}=site
  for(const s of [-1,1]){
    const u=s*29.737
    institute(site,u,0,40.016,79.735,3,{style:1,mat:M.plaster,wall:stucco,storey:3.97})
    m.box(u,12.66,0,40.318,.737,80.14,stucco,M.plaster)
    for(const v of [-20.148,20.148]){
      m.post(u,12.987,v,.341,7.164,0xa9a294,M.metal,24)
      m.ellipsoid(u,13.245,v,6.952,1.954,6.952,0xeff4f4,M.glass,24,7)
    }
    for(const q of [-1,1])for(let i=0;i<7;i++){
      const v=(i-3)*5.365
      m.box(u+v,6.453,40.534*q,.442,12.511,1.411,stucco,M.plaster)
    }
    portico(site,s)
    foyer(site,s)
    m.at(pose(s*9.683,raised,0,s*Math.PI/2),()=>{
      for(let l=0;l<3;l++)m.at(pose(0,3.674*l,0),()=>glazing(m,20.846,3.486,14,.264,grey))
      m.box(0,11.481,.31,21.248,.598,1.063,chalk,M.plaster)
    })
  }
  m.box(0,.201,0,19.522,1.911,80.433,0xd8cfba,M.plaster)
  m.floor(0,raised+.003,0,19.414,80.424,0xf7edd7,M.tile,[0,0,5,21])
  city.addStep(x,z,19.49,80.467,a,y+raised)
  for(const s of [-1,1]){
    for(const z of [-5.79,1.047,6.914]){
      const u=s*5.753
      m.box(u,raised+.245,z,4.417,.606,3.415,0xab8760,M.plaster)
      m.floor(u,raised+.551,z,4.151,3.091,0x76633d,M.dirt)
      m.at(pose(u,raised+.54,z),()=>broadleaf(m,z*317,2.026,0))
      rect(u,z,4.42,3.46,1.775)
    }
    for(let j=0;j<3;j++){
      const v=-6.66+j*6.67
      m.tri([-8.964*s,9.887,v-3.171],[8.724*s,10.457,v+.27],[-8.964*s,9.986,v+3.166],0xe9e1c4,M.cloth)
      m.tube([-9.59*s,10.175,v-3.317],[8.749*s,10.457,v+.27],.034,.034,grey,M.metal,5)
    }
  }
}

export function library(world){
  forecourt(world,libraryFrame,readingRooms,75,553)
}
