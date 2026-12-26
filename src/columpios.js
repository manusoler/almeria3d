import { forecourt } from './forecourt.js'
import { hangSwings, nestSwing, smallSwing, strapSwing } from './balanceo.js'
import { M, UP, tint } from './mesh.js'
import { along, distance, offset, pose, smooth, TAU } from './math.js'

const red=0xd4503c,blue=0x218395,gold=0xf5bd36,green=0x6da44d
const cream=0xfff3d9,steel=0xc8d1d2
const beam=2.476

export function swings({m,world,p,h,a,y,at,prop},u,v){
  at(u,v,0,()=>{
    for(const s of [-1,1]){
      const x=1.87*s
      for(const z of [-1,1]){
        m.tube([x,-.32,z*1.024],[x,beam,0],.091,.074,blue,M.metal,9)
        m.tube([x,-.246,z*1.002],[x,.29,z*.804],.104,.094,gold,M.metal,9)
        prop(u+x,v+.924*z,.111,1.52)
      }
      m.box(x,1.266,0,.112,.117,1.098,red,M.metal)
      m.ellipsoid(x,beam,0,.194,.157,.157,gold,M.metal,9,6)
    }
    m.tube([-2.026,beam,0],[2.026,beam,0],.089,.089,red,M.metal,9)
  })
  const [x,z]=p(u,v)
  hangSwings(world,smallSwing,x,y+h(u,v)+beam,z,a,[-.825,.825])
}

export function mixedSwings(site,u,v,bar=steel,legs=steel,floor=0){
  const {m,at,prop}=site
  at(u,v,0,()=>{
    m.tube([-4.12,2.42+floor,0],[4.12,2.42+floor,0],.083,.083,bar,M.metal,9)
    for(const x of [-3.965,0,3.966])for(const s of [-1,1]){
      m.tube([x,-.379,s*1.517],[x,2.46+floor,0],.077,.077,legs,M.metal,8)
      prop(u+x,v+s*1.517,.097,2.472)
    }
  })
  const [x,z]=site.p(u,v),y=site.y+site.h(u,v)+2.381+floor
  const first=hangSwings(site.world,strapSwing,x,y,z,site.a,[-3.011,-1.428])
  hangSwings(site.world,nestSwing,x,y,z,site.a,[1.956])
  return first
}

export function picketFence(site,play,turf,gate){
  const {m,rect,at}=site,iron=0x254942,colors=[0x2878ae,0xe6b425,0xc74836,0x419264]
  for(let i=0;i<play.length;i++){
    const p=play[i],q=play[(i+1)%play.length]
    const len=distance(p,q),a=Math.atan2(q[1]-p[1],q[0]-p[0])
    const gap=gate(i,len)
    const span=gap?(len-gap)/2:len
    const parts=gap?[span/2,len-span/2]:[len/2]
    for(const mid of parts){
      const [x,z]=along(p,q,mid/len)
      at(x,z,a,()=>{
        for(const y of [.178,.714])m.box(0,turf+y,0,span,.058,.061,iron,M.metal)
        const n=Math.ceil(span/.244)
        for(let j=0;j<n;j++)
          m.box(span*((j+.5)/n-.5),turf+.44,0,.137,.539,.04,colors[(i+j)%4],M.plaster)
        for(const s of [-1,1])m.post(s*span*.5,turf-.036,0,.851,.051,iron,M.metal,7)
      })
      rect(x,z,span,.091,.942,a)
    }
  }
}

export function slide({m,at,rect},u,v,{turn=0,floor=0,slats=false,puente=false}={}){
  const wood=0x824c2e
  at(u,v,turn,()=>m.at(pose(0,floor,0),()=>{
    for(const s of [-1,1]){
      const x=s*.731
      for(const z of [-.71,.71]){
        if(slats)m.box(x,1.43,z,.143,3.38,.151,wood,M.iroko)
        else{
          m.post(x,-.3,z,3.396,.079,gold,M.metal,8)
          m.ellipsoid(x,3.083,z,.119,.133,.119,red,M.plaster,7,5)
        }
      }
      if(!puente || s>0){
        m.box(x,1.842,0,.073,.783,1.451,slats?s>0?green:gold:blue,M.plaster)
        for(let i=0;i<4;i++)m.tube([x,2.13,-.494+i*.313],[x,2.688,-.494+i*.313],.028,.028,green,M.metal,6)
        m.box(x,2.691,0,.103,.08,1.411,red,M.metal)
      }
      m.tube([.43*s,-.183,-1.876],[.43*s,1.442,-.71],.056,.056,slats?wood:gold,M.metal,7)
      m.tube([.436*s,.301,-1.889],[.436*s,2.281,-.607],.042,.042,blue,M.metal,7)
    }
    for(let i=0;i<7;i++)m.box(0,.154+i*.201,-1.63+i*.149,.922,.067,.219,slats?wood:i%2?red:blue,slats?M.iroko:M.metal)
    m.box(0,1.314,0,1.636,.21,1.622,green,M.plaster)
    if(slats){
      for(const s of [-1,1])m.box(.731*s,3.113,0,.153,.104,2.093,blue,M.metal)
      for(let j=-4;j<=4;j++)m.box(0,3.2,j*.226,2.128,.076,.172,blue,M.metal)
    }else{
      m.post(0,2.971,0,.098,1.389,red,M.metal,8)
      m.post(0,3.047,0,.777,1.386,red,M.plaster,8,.112)
      m.ellipsoid(0,3.809,0,.127,.146,.127,gold,M.metal)
    }
    const point=(t,s,h=0)=>[s*.429,1.42-1.228*smooth(0,.883,t)+h,.746+t*3.48]
    for(let j=0;j<20;j++){
      const a=j/20,b=(j+1)/20
      m.quad(point(a,-1),point(b,-1),point(b,1),point(a,1),steel,M.chrome)
      for(const s of [-1,1]){
        m.quad(point(a,s,-.048),point(b,s,-.048),point(b,s,.19),point(a,s,.19),slats?red:gold,M.plaster)
        m.tube(point(a,s,.19),point(b,s,.19),.044,.044,red,M.metal,7,false)
      }
    }
    m.box(0,-.045,3.902,.358,.527,.24,blue,M.plaster)
  }))
  rect(...offset([u,v],0,-.46,turn),1.583,2.671,(slats?3.238:3.63)+floor,turn)
  rect(...offset([u,v],0,2.55,turn),.882,3.47,1.453+floor,turn)
}

function island({m,city,p,h,y,a},u,v,r,color){
  const pt=(i,d,k)=>{
    const x=u+Math.cos(i*TAU/36)*d,z=v+Math.sin(i*TAU/36)*d
    return [x,h(x,z)+k,z]
  }
  for(let i=0;i<36;i++){
    const c=tint(color,.936+.022*(i%4))
    m.tri(pt(0,0,-.031),pt(i+1,r,-.031),pt(i,r,-.031),c,M.rubber,UP)
    m.quad(pt(i,r,-.031),pt(i+1,r,-.031),pt(i+1,r+.167,-.037),pt(i,r+.167,-.037),cream,M.rubber)
  }
  city.addStep(...p(u,v),2*r,2*r,a,y,(x,z)=>x*x+z*z<r*r?h(u+x,v+z)-.031:null)
}

export function playground(world){
  const origin=[1103.1,-2054.45,-.525]
  if(!world.city.site(origin[0],origin[1],22,13,origin[2],0))return
  const {p}=forecourt(world,origin,site=>{
    const {m,tree,patch,at,prop}=site
    patch(0,0,21.52,12.771,0xcc9468,M.paving)
    island(site,-4.75,.118,4.027,0x378e91)
    island(site,4.51,0,3.588,0xdd8c43)
    slide(site,-4.75,-.981)
    swings(site,4.51,0)
    for(const s of [-1,1]){
      tree(s*7.32,-7.72,'tree',6.725)
      tree(s*5.79,7.831,'bench',.84,0)
      tree(s*9.462,8.205,'lamp',4.15)
      tree(s*1.84,-7.542,'bench',.84,Math.PI)
      for(let i=-12;i<=12;i++){
        if(Math.abs(i)<3)continue
        const x=i*.82,z=s*6.267
        if(!site.city.collision(...site.p(x,z),.38)){
          at(x,z,0,()=>{
            for(const h of [.172,.574])m.box(0,h,0,.822,.067,.051,cream,M.metal)
            for(const j of [-1,1]){
              const c=[blue,green,gold,red][(i+j+16)%4]
              m.box(j*.206,.284,0,.153,.888,.093,c,M.plaster)
              m.ellipsoid(j*.206,.729,0,.076,.086,.049,c,M.plaster,7,4)
            }
          })
          prop(x,z,.312,.79)
        }
      }
    }
  },31,354)
  return {key:'Parque',description:'Parque infantil',access:p(-1.45,12.31),face:p(.3,.236),pitch:.045}
}
