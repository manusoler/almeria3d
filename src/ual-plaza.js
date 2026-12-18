import { M, UP, tint } from './mesh.js'
import { TAU, pose } from './math.js'
import { letters } from './lettering.js'
import { nozzle } from './familias.js'
import { forecourt } from './forecourt.js'
import { campusPoint,campusFrame } from './ual-plan.js'
import { promenade } from './paseantes.js'
import { chalk, blue } from './academic.js'

// Radial lettering and a sun in the stone, laid out on the XZ plane so
// the same stonework can be mounted on the auditorium's vertical wall.
export function seal(m,r,color,full=true){
  const pt=(a,d,y=0)=>[r*d*Math.sin(a),y,-r*d*Math.cos(a)]
  for(const [text,span,s] of [['IN LUMINE SAPIENTIA',2.94,1],['UNIVERSITAS ALMERIENSIS',3.24,-1]]){
    const count=text.length
    for(let i=0;i<count;i++){
      const angle=(i-(count-1)*.5)*span*s/count+(s===-1?Math.PI:0)
      m.at(pose(0,0,0,angle+(s===-1?Math.PI:0)),()=>{
        letters(m,text[i],null,null,r*.119,r*.237,color,(x,y)=>[x,0,-s*r*.885-y])
      })
    }
  }
  for(let i=0;i<80;i++){
    const a=TAU*i/80,b=a+TAU/80
    m.quad(pt(a,.702),pt(a,.659),pt(b,.659),pt(b,.702),color,M.plaster,undefined,UP)
    m.tri(pt(a,.718),pt(b,.693),pt(b+.023,.769),color,M.plaster,UP)
    m.tri(pt(a,.684),pt(b,.674),pt(a+.05,.608),color,M.plaster,UP)
  }
  const rays=full?36:24
  for(let i=0;i<rays;i++){
    const a=i*TAU/rays
    const wave=(j,s)=>{
      const t=j/7
      return pt(a+Math.sin(7.5*t)*.042+s*.079*(1-t),.107+t*(.463-.051*(i%2)))
    }
    for(let j=0;j<7;j++)m.quad(wave(j,1),wave(j,-1),wave(j+1,-1),wave(j+1,1),color,M.plaster,undefined,UP)
    m.quad(pt(a,.16),pt(a,.141),pt(a+TAU/rays,.141),pt(a+TAU/rays,.16),color,M.plaster,undefined,UP)
  }
  for(const s of [-1,1]){
    m.floor(s*r*.059,.0006,-.035*r,.052*r,.016*r,color,M.plaster)
    m.floor(s*r*.077,.0006,-.052*r,.058*r,.011*r,color,M.plaster)
  }
  m.floor(0,.0007,.009*r,.016*r,r*.047,color,M.plaster)
  m.floor(0,.0007,.072*r,.076*r,.012*r,color,M.plaster)
}

// The U, A and L are low, sloping corten-steel forms laid on a gravel
// island. They are read from the seafront road, not from the car park.
function initials(m){
  const rust=0x8c4f38,edge=0x743c2e
  const strip=(x,z,len,w,a)=>m.at(pose(x,.13,z,a),()=>m.box(0,0,0,w,.26,len,rust,M.metal))
  m.at(pose(0,1.036,0,0,.177),()=>{
    for(const s of [-1,1]){
      strip(-5.189+s*1.665,-.829,5.492,.881,0)
      strip(s*1.024,-.081,7.236,.882,-s*.275)
    }
    strip(0,1.143,.813,2.911,0)
    for(let i=0;i<16;i++){
      const pt=(j,r,y)=>[-5.189+r*Math.cos(j*Math.PI/16),y,1.852+r*Math.sin(j*Math.PI/16)]
      m.quad(pt(i,2.113,.26),pt(i+1,2.113,.26),pt(i+1,1.224,.26),pt(i,1.224,.26),rust,M.metal,undefined,UP)
      for(const r of [2.113,1.224])m.quad(pt(i,r,.26),pt(i+1,r,.26),pt(i+1,r,0),pt(i,r,0),edge,M.metal)
    }
    strip(4.21,-.055,7.015,.885,0)
    strip(5.79,3.349,.823,4.056,0)
  })
  for(const x of [-6.91,-3.551,-.493,.49,4.21])m.box(x,.837,-3.097,.754,1.597,.195,edge,M.metal)
}

function south(site){
  const {m,p,city,rng,tree,rect}=site
  m.post(0,-.911,0,1.046,13.146,0xdfd7ca,M.plaster,64)
  m.post(0,.131,0,.029,12.93,0xe3d7c1,M.plaster,64)
  for(let i=0;i<465;i++){
    const t=i*2.3999,r=12.247*Math.sqrt(rng())
    m.ellipsoid(Math.cos(t)*r,.154,Math.sin(t)*r,.07+rng()*.139,.042+rng()*.12,.147,
      tint(i%3?0xcfbda0:0x736359,.71+.35*rng()),M.plaster,5,3)
  }
  initials(m)
  rect(-5.17,-.193,4.46,7.3,1.9)
  rect(0,-.193,4.22,7.3,1.9)
  rect(5.78,-.193,4.25,7.3,1.9)
  for(const [u,v,h] of [[-5,-7.2,6.51],[-2,-8.751,7.973],[.91,-6.78,8.04],[4.7,-8.1,7.154],[5.27,-5.24,6.312]])
    tree(u,v,'palm',h)
  m.at(pose(8.82,0,5.352,-.28),()=>{
    m.box(0,3.215,0,1.488,6.734,.292,0xdedacc,M.metal)
    m.box(0,.722,0,1.502,1.53,.316,0x81613e,M.metal)
    for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.box(0,5.788,.151,1.379,1.319,.043,0x26629c,M.plaster)
      m.at(pose(0,5.78,.185,0,Math.PI/2),()=>seal(m,.59,chalk,false))
      for(const [i,c] of [...'UNIVERSIDAD'].entries())letters(m,c,[0,4.969-.312*i,.171],[1,0],.619,.386,blue)
    })
  })
  rect(8.82,5.352,1.5,.354,6.56,-.28)
}

function waterCircle(site){
  const {m,rng,tree,rect,y}=site
  m.post(0,-.73,0,1.041,9.12,0xe9e3ce,M.plaster,60)
  m.post(0,.308,0,.04,8.813,0x415853,M.water,60)
  m.post(0,.332,0,.31,4.94,0x796944,M.plaster,48)
  m.post(0,.64,0,.06,4.783,0x6a8b3a,M.grass,48)
  for(let i=0;i<18;i++){
    const a=i*TAU/18,x=Math.sin(a),z=Math.cos(a)
    nozzle(m,x*6.124,.35,z*6.124,1.839+(i%3)*.637,i,y)
    m.ellipsoid(3.55*x,.694,3.55*z,1.05,.654+rng()*.32,.98,i%3?0x527039:0x8a8841,M.plaster,6,4)
  }
  tree(0,0,'palm',6.73)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    rect(8.93*Math.sin(a),8.93*Math.cos(a),3.64,.52,.368,-a)
  }
}
function crossing(site){
  const {m,tree}=site
  m.post(0,-.119,0,.128,10.631,0xeee7d7,M.plaster,84)
  m.at(pose(0,.019,0),()=>seal(m,10.297,0x845d4c))
  for(let i=0;i<12;i++){
    const a=(i+.5)*TAU/12
    m.at(pose(11.351*Math.sin(a),.018,11.351*Math.cos(a),-a),()=>{
      m.box(0,-.065,0,.49,.091,.491,0x746e64,M.metal)
      m.floor(0,-.009,0,.267,.287,0xffd697,M.lamp)
    })
  }
  for(const x of [-1,1])for(const z of [-1,1]){
    const a=Math.atan2(x,-z)
    tree(x*11.142,z*11.189,'bench',.892,a)
    tree(x*14.811,z*14.644,'lamp',6.53,a)
    tree(x*18.228,z*16.484,x===z?'tree':'palm',x===z?10.76:8.834)
  }
}

function walkways(world){
  const paths=[
    [4.1,65.665,17,115.5,Math.PI/2-.048],[.786,-114.724,22,224.795,Math.PI/2+.011],
    [115.372,3.221,502.789,12.498,-.001],[-91.41,-128.91,298,8.106,0],
    [216.248,-128.91,335,11.838,0],[-144.373,-91,14.355,288.13,Math.PI/2],
    [-95.517,68.82,84.979,9.52,0],[163.258,-59.143,44,114,.002],
    [74.665,-62.33,199.874,9.743,-.783],[215.227,-76.722,15.557,312.447,Math.PI/2],
  ]
  for(const [u,v,w,d,a] of paths){
    const vertical=a>1,length=vertical?d:w,width=vertical?w:d
    forecourt(world,campusFrame(u,v,a),({patch,tree,city,p,x,z,a:yaw})=>{
      patch(0,0,length,width,0xead8b9,M.tile,-.012,4.91)
      for(const s of [-1,1]){
        patch(0,s*(width*.5-.85),length,.27,0xa99079,M.plaster,-.009)
        for(let l=-length*.5+6,i=0;l<length*.5-5;l+=11.17,i++){
          if(width>24)continue
          const side=s*(width*.5+.899),at=p(l,side)
          const [dx,dz]=campusPoint(...at)
          const toLibrary=Math.abs(dx-80)<12.91 && dz< -108
          const toHalls=Math.abs(dx+56)<9.2 && dz>=-23 && dz<44 || Math.abs(dx-111)<12.342 && Math.abs(dz)<16.7
          const onDiagonal=Math.hypot(dx-53.34,dz+28.12)<12 || Math.hypot(dx-108.36,dz+90.16)<12
          if(toLibrary || toHalls || onDiagonal || dx*dx+dz*dz<18.84**2)continue
          if(i%4===0)tree(l,side,'lamp',6.15)
          else if(i%3!==0)tree(l,side,i%4===1?'palm':'tree',6.795+1.66*(i%3))
          if(i%3===0)tree(l,side-s*1.72,'bench',.846,s>0?Math.PI:0)
        }
      }
      if(width<23 && length>64){
        const people=[]
        for(let i=0;i<Math.floor(length/31)+1;i++)people.push([(39.919*i+14.726)%(length*2),1+i%7,1.044+i%3*.174])
        promenade(city,x,(x,z)=>city.land.base(x,z),z,yaw,length-13.66,Math.min(2.623,width*.193),people)
      }
    },.52*length+10,311)
  }
}
export function universityPlaza(world){
  forecourt(world,campusFrame(-16.43,189.03,.389),south,15,392)
  forecourt(world,campusFrame(7.747,141.493),waterCircle,12,399)
  forecourt(world,campusFrame(1.34,3.43),crossing,24,290)
  walkways(world)
}
