import { villaOrigin } from './villa-plan.js'
import { forecourt } from './forecourt.js'
import { M, UP } from './mesh.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { framed } from './facade.js'
import { panel,windowFrame } from './viviendas.js'
import { paving,ribbon } from './suelo.js'
import { elenaPezzi } from './elena-pezzi.js'

const ivory=0xf3eddd,cream=0xe7d9bb,slate=0x46525b,steel=0x919c9e,charcoal=0x2d353d
const storey=3.1,first=3.319

function balcony(m,x,y,w,key){
  const dark=[0x3e4b54,0x3b4149,0x4b6065,0x4b514c][key%4]
  m.box(x,y+.059,.637,w,.185,1.34,ivory,M.plaster)
  panel(m,x,y+.105,.038,w-.098,2.833,dark,M.plaster)
  windowFrame(m,x,y+.161,.057,w*.748,2.311,key,key%4===0,slate)
  for(const s of [-1,1])m.box(x+s*w*.5,y+1.547,.621,.156,3.073,1.352,cream,M.plaster)
  const n=Math.max(2,Math.round(w/1.26))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(m,u,y+.174,1.254,w/n-.021,1.04,0xa9d2dd,M.balustrade)
    m.box(u-w/(2*n),y+.697,1.27,.031,1.04,.04,steel,M.chrome)
  }
  m.box(x,y+1.205,1.265,w,.041,.046,steel,M.chrome)
  m.box(x,y+.173,1.26,w,.064,.071,slate,M.metal)
  if(key%5===1){
    const l=x-w*.278
    m.box(l,y+.325,.887,.568,.363,.377,0x76513f,M.iroko)
    for(let i=0;i<5;i++)m.ellipsoid(l+(i-2)*.099,y+.555+.07*(i%2),.887,.113,.123,.119,0x467742,M.plain,6,4)
  }
}

// Recessed entries, tiled plinth and projecting terrace fronts. Long
// facades are split at the actual changes in height of the west block.
function front(site,x,z,a,w,levels,bays,terraces,entrance=false,sign=''){
  const {m,h}=site
  const d=w/bays
  const co=Math.cos(a),si=Math.sin(a)
  m.at(pose(x,0,z,a),()=>{
    panel(m,0,-1.722,.024,w,first+1.73,slate,M.plaster)
    for(let i=0;i<bays;i++){
      const u=(i+.5)*d-w*.5
      const threshold=h(x+u*co,z+u*si)-.105
      const door=entrance && i===Math.floor(bays/2)
      const height=first-threshold-.336
      if(door){
        framed(m,u,threshold+height*.501,.112,d-.261,height,slate,0x364753,false)
        for(const s of [-1,1]){
          m.box(u+s*.089,threshold+1.114,.266,.024,.649,.048,steel,M.chrome)
          m.box(u+s*(d*.5-.132),threshold+.972,.211,.218,.36,.078,steel,M.metal)
        }
        m.box(u,first-.211,.465,d+.384,.169,1.013,slate,M.metal)
      }else if(i%4!==1){
        panel(m,u,threshold,.042,d-.16,height,0xbec5c4,M.shutter,[0,0,d,height])
        m.box(u,threshold+.097,.076,d-.169,.114,.081,slate,M.metal)
      }else{
        panel(m,u,threshold,.076,d-.174,height,0xc0caca,M.showcase,[.014,.016,.987,.229])
      }
      m.box(u-.5*d+.056,(first-1.653)/2,.088,.173,first+1.663,.262,charcoal,M.plaster)
      for(let j=0;j<levels;j++){
        const key=17*i+j*29+levels
        const base=first+j*storey
        if(terraces.includes(i))balcony(m,u,base,d-.04,key)
        else{
          const two=d>4.44
          const count=two?2:1,span=two?1.279:d*(i%3===0?.493:.733)
          for(let k=0;k<count;k++){
            const mid=u+(k+.5-count*.5)*d/count
            const sill=.677+(i%3===2?.254:0)
            windowFrame(m,mid,base+sill,.065,span,2.415-sill,key+k,key%4===1,slate)
          }
        }
      }
    }
    const cornice=first+levels*storey
    m.box(0,first-.021,.554,w+.11,.207,1.259,ivory,M.plaster)
    m.box(0,cornice,.564,w+.141,.201,1.564,ivory,M.plaster)
    if(sign){
      m.box(0,first-.366,.196,Math.min(w,4.307),.466,.2,charcoal,M.metal)
      letters(m,sign,[0,first-.372,.307],[1,0],4.03,.319,ivory)
    }
  })
}
function mass(site,x1,x2,z1,z2,dwellings,color){
  const {m,rect}=site
  const top=first+dwellings*storey,x=(x1+x2)*.5,z=(z1+z2)*.5,w=x2-x1,d=z2-z1
  m.box(x,(top-1.988)*.5,z,w,top+1.988,d,color,M.plaster)
  m.box(x,top+.036,z,w+.041,.151,d+.059,0xb7b6ac,M.plaster)
  rect(x,z,w,d,top)
  for(const s of [-1,1]){
    m.box(x+s*(w*.5-.104),top+.315,z,.152,.616,d,ivory,M.plaster)
    m.box(x,top+.315,z+s*(d*.5-.105),w,.616,.176,ivory,M.plaster)
  }
  return top
}

function blocks(site){
  const {m}=site
  // East elevation with the lateral wing towards Calle García Cañas.
  const e=mass(site,16,30.05,-20.56,29.873,8,cream)
  front(site,16,4.657,Math.PI*.5,50.43,8,13,[1,5,7,10,12],true)
  front(site,23.028,29.88,0,14.05,8,4,[0,1,3],true,'VILLA PEPITA I')
  front(site,23,-20.563,Math.PI,14,8,4,[3],false)
  front(site,30.053,10.21,-Math.PI*.5,39.27,8,10,[2,8])
  mass(site,30.001,49.925,-20.96,-9.438,4,0xe5d6b7)
  front(site,39.96,-20.964,Math.PI,19.92,4,5,[1,4])
  front(site,49.928,-15.205,-Math.PI*.5,11.52,4,3,[1])
  for(const v of [-10.19,7.53,23]){
    m.box(26.073,e+1.592,v,5.25,3.162,4.023,ivory,M.plaster)
    m.box(26.073,e+3.263,v,5.45,.17,4.178,0xb7b6ac,M.plaster)
    for(let i=0;i<3;i++)m.box(20.64,e+.384,v+i*1.092,4.811,.382,1.014,0x374458,M.photovoltaic)
  }
  // Opposite tower with two setbacks at the plaza and the sea front.
  const pool=mass(site,-25.5,-12.47,-19.79,-7.03,6,ivory)
  mass(site,-25.46,-12.371,-7.035,1.18,7,cream)
  const w=mass(site,-25.428,-15.206,1.171,23.281,11,ivory)
  mass(site,-15.21,-12.321,1.18,23.31,9,ivory)
  mass(site,-25.408,-12.287,23.273,26.047,9,cream)
  front(site,-12.465,-13.404,-Math.PI*.5,12.76,6,3,[2])
  front(site,-12.367,-2.93,-Math.PI*.5,8.209,7,2,[0],true)
  front(site,-12.314,13.633,-Math.PI*.5,24.859,9,6,[0,1,3,5],true)
  front(site,-18.844,26.052,0,13.11,9,3,[0,1,2],true,'VILLA PEPITA II')
  front(site,-18.975,-19.798,Math.PI,12.959,6,3,[0,1])
  m.box(-15.009,w+1.496,9.276,5.427,3.02,3.326,ivory,M.plaster)
  m.box(-15.009,first+10.918*storey,9.276,5.32,5.186,2.51,0xded1b8,M.plaster)
  for(let i=0;i<6;i++)m.box(-20.45,w+.393,15.46+i,5.71,.412,.944,0x3a4652,M.photovoltaic)
  m.box(-18.9,pool+.401,-16.2,8.07,.712,3.54,ivory,M.plaster)
  m.floor(-18.9,pool+.768,-16.2,7.51,3.12,0x6bb4bf,M.pool)
}

function plaza(site){
  const {m,rect,tree,patch,on,at}=site
  const outline=[[-12.6,-21.52],[16.19,-21.64],[16.35,27.825],[32.14,30.14],[32.46,35.6],
    [-25.59,30.565],[-25.51,25.89],[-12.303,25.972]]
  paving(site,outline,0xc5c0b8,M.tile,-.093,4)
  // Scattered pale insets in the paving and the low bench by the sea.
  const used=new Set()
  for(let i=0;i<132;i++){
    const k=Math.floor(24*43*site.rng())
    if(used.has(k))continue
    used.add(k)
    const u=-9.742+k%24,v=-19+Math.floor(k/24)
    if(u>-5.2 && u<9.5 && v>16.5 || i%6===1)continue
    const l=.234+.249*site.rng()
    const q=(x,z)=>on(u+x,v+z,-.082)
    m.quad(q(-l,l),q(l,l),q(l,-l),q(-l,-l),i%4?0xece9df:0x858380,M.plaster,undefined,UP)
  }
  for(const u of [-8.87,12.22])patch(u,3.4,.327,47.51,0x918e85,M.tile,-.077)
  const island=[[-5.271,16.714],[8.892,16.693],[9.002,23.41],[-4.3,22.991]]
  paving(site,island,0x7d9d4b,M.grass,-.068,3)
  ribbon(site,island,.196,0xb1aba1,M.tile,-.048,true,.052)
  at(2.161,23.449,.028,()=>{
    m.box(0,.142,0,12.976,.44,.541,0xd6d0c0,M.plaster)
    m.box(0,.354,0,13.06,.062,.609,0xe6e1d4,M.marble)
  })
  rect(2.16,23.45,12.996,.601,.475,.028)
  for(const u of [-9.396,12.599]){
    for(const v of [-16.59,-4.14,9.44,24.93]){
      if(v<0 && u<0 && v>-5)continue
      tree(u,v,'lamp',4.942)
    }
  }
  for(const v of [-9.492,4.79]){
    tree(-7.52,v,'bench',.791,-Math.PI*.5)
    tree(10.91,v+.942,'bench',.791,Math.PI*.5)
  }
}

export function villaPepita(world){
  forecourt(world,villaOrigin,site=>{
    blocks(site)
    plaza(site)
    elenaPezzi(site)
  },86,678)
}
