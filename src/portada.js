import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { arcadeTop } from './architecture.js'
import { precinct } from './precinct.js'
import { letters } from './lettering.js'
import { gate } from './goleta-plan.js'

// Temporary entrance for the August fair. The 27 × 3.60 m footprint and
// 22.50 m skyline follow the 2026 brief. Ornament and lights are original.
const frame=0xefe1c0,brass=0xb77935,straw=0xffc15c,ivory=0xffebc3
const lapis=0x135882,sky=0x60e6f4,rose=0xff4550,wood=0x91482d
const piers=[[-12.38,1.98,9.96],[-5.34,2,13.43],[5.34,2,13.43],[12.38,1.98,9.96]]
const arches=[[-8.865,4.35,2.525,8.73],[0,5.86,4.34,11.96],[8.865,4.35,2.525,8.73]]

export function bulbs(m,x,y,z,w,h,color=ivory,pitch=.073){
  const u=w*.5,v=h*.5
  m.quad([x-u,y-v,z],[x+u,y-v,z],[x+u,y+v,z],[x-u,y+v,z],color,M.bulbs,
    [0,0,Math.max(1,Math.round(w/pitch)),Math.max(1,Math.round(h/pitch))])
}

function arc(m,x,y,z,r,w,color,start=0,end=Math.PI,pitch=.071){
  const span=end-start,n=Math.max(9,Math.ceil(span*Math.sqrt(r)*5.82))
  const p=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,z]
  const u=Math.round(r*span/pitch),v=Math.max(1,Math.round(w/pitch))
  for(let i=0;i<n;i++){
    const a=start+span*i/n,b=start+span*(i+1)/n
    m.quad(p(a,r),p(b,r),p(b,r+w),p(a,r+w),color,M.bulbs,[u*i/n,0,u*(i+1)/n,v])
  }
}

function butterfly(m,x,y,z,size){
  // Four wings with asymmetric eyespots and a gilded filigree edge.
  for(const s of [-1,1])for(const upper of [false,true]){
    const outline=upper?[[.04,.05],[.21,.43],[.57,.79],[.96,.89],[.9,.51],[.72,.24],[.45,.08],[.1,0]]:
      [[.08,.04],[.58,.04],[.8,-.25],[.64,-.51],[.24,-.65],[.07,-.38]]
    const p=(u,v)=>[x+u*s*size,y+v*size,z]
    const center=upper?[.5,.4]:[.42,-.26]
    for(let i=0;i<outline.length;i++){
      const a=p(...outline[i]),b=p(...outline[(i+1)%outline.length])
      m.tri(p(...center),a,b,upper?rose:sky,M.lamp)
      m.tube(a,b,.031,.031,ivory,M.lamp,4,false)
    }
    const [u,v]=p(...center)
    arc(m,u,v,z+.013,.062*size,.109*size,straw,0,TAU)
  }
  m.ellipsoid(x,y,z+.016,.068*size,.518*size,.04,ivory,M.lamp,7,5)
}

function face(m) {
  for(const [x,y,r,h] of arches){
    const major=x===0
    arcadeTop(m,x,y,1.35,r,h,1.36,.42,lapis,frame,28)
    arc(m,x,y,1.474,r+.011,.12,ivory)
    arc(m,x,y,1.476,r+.139,.172,straw)
    arc(m,x,y,1.48,r+.32,.1,ivory)
    arc(m,x,y,1.389,r+.442,.22,sky)
    const n=major?23:13
    for(let i=0;i<n;i++){
      const a=(i+.5)*Math.PI/n
      const u=x+(r+.808)*Math.cos(a),v=y+(r+.808)*Math.sin(a)
      m.at(pose(u,v,1.423,0,0,a),()=>bulbs(m,0,0,0,.204,.31,i%2?rose:ivory))
    }
    for(const s of [-1,1]){
      const u=x+s*r*.708
      butterfly(m,u,h-(major?1.558:.951),1.547,major?.94:.596)
    }
    bulbs(m,x,h-.18,1.39,r*2,.23,ivory)
    if(!major){
      m.box(x,h+.62,0,2*r,1.28,2.694,frame,M.plaster)
      for(let j=-2;j<=2;j++){
        bulbs(m,x+j*.94,h+.58,1.365,.738,.73,lapis)
        arc(m,x+j*.94,h+.58,1.404,.197,.119,j%2?sky:rose,0,TAU)
      }
      bulbs(m,x,h+1.14,1.417,r*2,.23,ivory)
    }
  }
  for(const [x,w,h] of piers){
    const center=Math.abs(x)<10
    bulbs(m,x,h*.5,1.55,w-.2,h-.38,straw)
    for(const s of [-1,1])bulbs(m,x+s*(w*.5-.19),h*.5,1.659,.227,h-.41,ivory)
    const end=center?10.16:8.63
    m.box(x,(end+.89)/2,1.59,1.144,end-.89,.193,lapis,M.plaster)
    for(let j=0;j<4;j++){
      const v=1.99+j*(end-1.11)/4
      for(const s of [-1,1]){
        const d=.58/s
        for(const t of [-1,1])m.at(pose(x+s*.272,v+t*.45,1.707,0,0,t*d),()=>bulbs(m,0,0,0,.146,1.069,ivory))
      }
      arc(m,x,v,1.712,.145,.116,sky,0,TAU)
      m.post(x,v-.109,1.709,.217,.08,rose,M.lamp,6)
    }
    for(const v of [.33,.728,end,end+.25,h-.3])bulbs(m,x,v,1.789,w+.053,.19,ivory)
    if(center)butterfly(m,x,11.94,1.747,.896)
  }
  // Banner, the row of French windows and the mirador under the cupola.
  m.box(0,11.625,1.41,8.732,1.391,.225,0x922835,M.plaster)
  bulbs(m,0,11.642,1.546,8.727,1.18,0xc41c36)
  letters(m,'ALMERÍA',[0,11.644,1.61],[1,0],8.31,1.708,0xfffcdd)
  for(const h of [10.96,12.31])bulbs(m,0,h,1.653,8.777,.171,ivory)
  for(let i=-3;i<=3;i++){
    const u=i*1.229
    const base=12.92,height=1.931-.21*Math.abs(i)
    bulbs(m,u,base+height*.5,1.375,.897,height,sky)
    for(const s of [-1,1])bulbs(m,u+s*.507,base+height*.506,1.399,.143,height,ivory)
    arc(m,u,base+height,1.414,.44,.155,ivory)
    bulbs(m,u,base+height*.68,1.427,.976,.061,lapis)
    bulbs(m,u,base+height*.5,1.428,.061,height,lapis)
    bulbs(m,u,base-.182,1.44,.992,.279,rose)
  }
  for(const s of [-1,1]){
    m.at(pose(s*2.08,15.487,1.52,0,0,-s*.229),()=>{
      bulbs(m,0,0,0,4.396,.336,straw)
      bulbs(m,0,.226,0,4.396,.127,ivory)
    })
    arc(m,s*5.36,13.514,1.53,.633,.248,sky,0,TAU)
    arc(m,s*5.36,13.514,1.541,.89,.147,straw,0,TAU)
  }
}

function finial(m,x,y,r){
  m.post(x,y,0,.32,r,ivory,M.lamp,12,r*.814)
  m.ellipsoid(x,y+.55,0,r*.86,r*.894,r*.86,lapis,M.metal,14,7)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    m.tube([x+Math.cos(a)*r*.838,y+.39,Math.sin(a)*r*.838],[x,y+1.442,0],.053,.023,straw,M.lamp,5,false)
  }
  m.post(x,y+1.276,0,.632,.149,brass,M.lamp,7,.034)
  m.ellipsoid(x,y+1.933,0,.137,.142,.137,ivory,M.lamp,6,4)
}

function structure({m,block,tree}){
  for(const [x,w,h] of piers){
    block(x,0,w,3.54,h)
    m.box(x,h*.5-.095,0,w,h+.197,3.029,wood,M.plaster)
    const inner=Math.abs(x)<10
    for(const [v,t] of [[.42,1.12],[inner?10.267:8.745,.438],[h-.214,.398]]){
      m.box(x,v,0,w+.206,t,3.547,brass,M.metal)
    }
    for(const s of [-1,1])for(const sign of [-1,1])
      m.post(x+s*(w/2-.121),.867,sign*1.483,h-1.332,.138,ivory,M.lamp,7)
    if(inner)m.post(x,h-.16,0,1.114,.95,lapis,M.metal,12)
    finial(m,x,h+(inner?.882:.019),.964)
  }
  m.box(0,13.362,0,8.7,2.922,2.7,lapis,M.plaster)
  for(const s of [-1,1]){
    m.tri([-4.35,14.814,s*1.35],[4.35,14.814,s*1.35],[0,15.911,s*1.35],lapis,M.plaster)
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>face(m))
    m.at(pose(s*2.132,15.48,0,0,0,-s*.229),()=>m.box(0,0,0,4.402,.44,2.907,frame,M.plaster))
  }
  // Lantern and tiled cupola, on an octagonal drum.
  m.post(0,15.34,0,.823,1.76,brass,M.metal,16,1.602)
  m.post(0,16.14,0,2.482,1.371,lapis,M.glass,12)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    m.at(pose(0,16.14,0,a),()=>{
      m.post(.339,0,1.35,2.52,.083,ivory,M.lamp,6)
      bulbs(m,0,1.16,1.397,.534,2.025,sky)
    })
  }
  m.post(0,18.52,0,.424,1.663,ivory,M.lamp,24)
  m.loft([[18.944,1.652,1.652],[19.474,1.543,1.543],[20.128,1.214,1.214],[20.577,.537,.537],[20.76,.18,.18]],lapis,M.metal,20)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    m.at(pose(0,18.944,0,a),()=>{
      for(let j=0;j<7;j++){
        const point=k=>[Math.cos(k*Math.PI/14)*1.69,Math.sin(k*Math.PI/14)*1.837,0]
        m.tube(point(j),point(j+1),.072,.066,i%2?straw:ivory,M.lamp,5,false)
      }
    })
  }
  m.post(0,20.72,0,1.532,.142,brass,M.lamp,8,.042)
  m.ellipsoid(0,22.228,0,.258,.272,.258,ivory,M.lamp,8,6)
  for(const s of [-1,1])for(const t of [-1,1]){
    tree(s*14.82,t*4.84,'palm',10.7)
    tree(s*7.977,t*5.43,'lamp',5.38)
  }
}

// On a newly loaded street plan keep the opening centred over a walkway.
// Each support has to fit independently on its own side of the path.
function where(city){
  const [x,z,a]=gate
  if(city.map.source==='local')return [x,z,1,a]
  const snap=city.net.nearest(x,z,{radius:47,filter:e=>e.road.foot && Math.abs(e.dx)>.73})
  const guesses=[]
  if(snap){
    const dir=Math.atan2(snap.e.dz,snap.e.dx)
    const angle=Math.cos(dir)>0?dir+Math.PI*.5:dir-Math.PI*.5
    for(const t of [0,7,-7,14,-14])guesses.push([...offset([snap.x,snap.z],0,t,angle),angle])
  }
  guesses.push(gate,[x+12,z,a],[x-8,z,a])
  for(const [u,v,yaw] of guesses){
    if(piers.every(([p,w])=>city.site(...offset([u,v],p,0,yaw),w,3.54,yaw,0)))return [u,v,1,yaw]
  }
}

export function portada(world){
  const anchor=where(world.city)
  if(anchor)precinct(world,gate,[32,9],[0,0,27,3.6],/feria/i,63,structure,{anchor,distance:915,light:.59})
}
