import { M, UP } from './mesh.js'
import { pose } from './math.js'
import { forecourt,broadleaf } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { chalk,institute,glazing,entryFrame } from './academic.js'
import { parasol,table } from './merenderos.js'
import { letters } from './lettering.js'
import { promenade } from './paseantes.js'
import { crown } from './landscape.js'

export const centreFrame=campusFrame(-253.464,32.87,-Math.PI/2-.0066)
const ochre=0xc58b42,steel=0x516273

function terraces(site){
  const {m,p,city,x,z,y,a,soffit}=site
  const n=32,arc=(i,r,h)=>[Math.sin(i*Math.PI/n)*r,h,Math.cos(i*Math.PI/n)*r]
  const band=(l,r,b,h,col,mat)=>{
    for(let i=-16;i<16;i++){
      const pt=(j,d,y)=>arc(j,d,y)
      m.quad(pt(i,r,b),pt(i+1,r,b),pt(i+1,r,h),pt(i,r,h),col,mat)
      m.quad(pt(i,r,h),pt(i+1,r,h),pt(i+1,l,h),pt(i,l,h),chalk,M.plaster,undefined,UP)
      if(b>0)m.quad(pt(i+1,r,b),pt(i,r,b),pt(i,l,b),pt(i+1,l,b),chalk,M.plaster,undefined,[0,-1,0])
    }
  }
  const boundary=Array.from({length:33},(_,i)=>{const [u,,v]=arc(i-16,15.92,0);return p(u,v)})
  city.solidShape(boundary,12.83)
  // Recessed glazing and two continuous ochre balconies.
  for(let i=-16;i<16;i++){
    const [u,,v]=arc(i+.5,15.914,0)
    m.at(pose(u,0,v,-(i+.5)*Math.PI/n),()=>{
      for(let k=0;k<3;k++){
        const h=k*4.181
        m.box(0,h+1.754,0,1.598,4.173,.184,0x985e3a,M.buffBrick)
        m.at(pose(0,h,.128),()=>glazing(m,1.53,3.722,1,k?.704:-.151,steel,i%5?0x374756:0x56606a,!k))
      }
    })
  }
  for(const k of [1,2,3]){
    const h=k*4.181,top=k===3
    band(.01,top?19.39:18.778,h-.387,h,top?chalk:ochre,M.plaster)
    band(18.621,18.891,h-.011,h+.073,chalk,M.metal)
    if(!top)for(const y of [.123,.897,1.024])band(18.335,18.423,h+y,h+y+.047,steel,M.metal)
    for(let i=-16;i<=16;i++){
      const [u,,v]=arc(i,18.306,0)
      m.post(u,h-4.39,v,4.483,i%2?.054:.109,i%2?steel:chalk,M.metal,9)
      if(k===1 && !(i%2))site.prop(u,v,.134,3.834)
      if(k<3){
        const [u,,v]=arc(i,18.402,0)
        m.post(u,h,v,1.038,.041,steel,M.metal,6)
      }
    }
  }
  const txt='CENTRO DE ATENCIÓN AL ESTUDIANTE'
  for(let i=0;i<txt.length;i++){
    const a=(i-(txt.length-1)*.5)*.02172
    m.at(pose(0,0,0,-a),()=>{
      m.box(0,8.118,18.758,.467,.758,.126,ochre,M.plaster)
      letters(m,txt[i],[0,8.123,18.833],[1,0],.561,.716,0x59402a)
    })
  }
  m.at(pose(0,0,15.993),()=>entryFrame(m,5.417,3.021))
  m.box(0,3.414,16.329,6.12,.668,.389,0x24476d,M.metal)
  letters(m,'INFORMACIÓN',[0,3.438,16.553],[1,0],5.61,.574,chalk)
  for(const s of [-1,1])m.at(pose(s*5.323,0,16.667),()=>broadleaf(m,s+67,1.142,0x9d6943))
  soffit(0,15.93,24.859,5.772,3.737)
  city.halls.push({name:'Centro de Atención al Estudiante',x,y,z,cos:Math.cos(a),sin:Math.sin(a),w:15,d:18.319,h:3.721})
}

function studentCenter(site){
  const {m,p,y,a,rect,tree,city}=site
  institute(site,9.183,-10.141,74.62,20.724,3,{wall:0xb9844d,storey:4.181,style:1,band:.026,roof:ochre,frame:steel})
  for(const u of [-16.349,16.293])institute(site,u,-23.153,3.614,6.54,3,{style:0,ratio:.318,wall:ochre,mat:M.plaster,storey:4.195,sides:'n'})
  for(let k=1;k<4;k++){
    const h=k*4.181
    m.box(9.184,h-.219,1.092,75.437,.431,2.833,ochre,M.plaster)
    for(const s of [-1,1]){
      const x=s>0?32.801:-23.249,w=s>0?27.753:10.54
      if(k<3)for(const y of [.184,.86,1.051])m.box(x,h+y,2.47,w,.062,.081,steel,M.metal)
      for(let i=0;i<Math.floor(w/2);i++){
        const u=x-w/2+1.015+i*2.016
        const setback=s>0?2.266:1.381
        m.post(u,h-4.216,setback,4.298,i%2?.112:.051,chalk,M.metal,8)
        if(k===1 && i%2)site.prop(u,setback,.131,3.91)
      }
    }
  }
  terraces(site)
  for(const u of [24.734,29.784,34.232,38.731])for(const v of [4.34,8.126]){
    site.at(u,v,0,()=>{
      table(m,0x894637,(Math.floor(u+v)%5),0)
      if(v<5)parasol(m,0,.027,1.333,1.95,2.795,0xe8c693)
    })
    rect(u,v,.823,2.228,1.312)
  }
  for(const u of [-17,17])for(let i=0;i<3;i++){
    const v=23.85+9.384*i
    tree(u,v,'palm',8.364+i)
    tree(u+.781,v+3.611,'bench',.82,u>0?Math.PI/2:-Math.PI/2)
  }
  const [x,z]=p(0,29.612)
  promenade(city,x,y,z,a,25.486,1.164,[[8,1,.913],[14,2,1.213],[47,5,1.177],[34,6,1.316]])
}

function studentGarden(site){
  const {m,rng,tree}=site
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const u=-14.52+6.1*j
      const v=s*(4.41+.014*u*u)
      tree(u,v,'bench',.805,s>0?Math.PI:0)
      const l=v+1.646*s
      m.at(pose(...site.on(u,l),.028*u*s),()=>{
        m.box(0,.067,0,6.126,.683,1.369,0xdbcdb1,M.plaster)
        for(let i=-3;i<=3;i++){
          crown(m,i*.834,.624,0,.741,.563+rng()*.41,.66,43+j*7+i)
        }
      })
      site.rect(u,l,6.021,1.401,1.023,.028*u*s)
    }
  }
  for(const u of [-18.441,-5.293,6.714,17.093])tree(u,-1.795,'palm',6.74+rng()*.849)
}

export function students(world){
  forecourt(world,centreFrame,studentCenter,57,531)
  forecourt(world,campusFrame(-201.46,27.616,.232),studentGarden,29,152)
}
