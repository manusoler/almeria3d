import { M, UP, tint } from './mesh.js'
import { TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { nozzle } from './familias.js'
import { entrance } from './plots.js'
import { paving, surface } from './suelo.js'

const ivory=0xefe9dc,chrome=0x969da0,blue=0x498caa
const torch=[2264.347,358.424,-.381],local=[2204,273,-.381]
const pool=[2520.605,184.146,0]
const ring=(r,n=84)=>Array.from({length:n},(_,i)=>[r*Math.cos(i*TAU/n),r*Math.sin(i*TAU/n)])
function island(site,r,red=false){
  const {m,on}=site
  const p=(angle,r,h)=>on(r*Math.cos(angle),r*Math.sin(angle),h)
  const n=96
  // The decorative kerb follows the cambers at each road entrance.
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n,paint=red && (i%2)?0xb54438:ivory
    m.quad(p(a,r,-.184),p(b,r,-.184),p(b,r,.136),p(a,r,.136),paint,M.plaster)
    m.quad(p(a,r,.136),p(b,r,.136),p(b,r-.421,.124),p(a,r-.421,.124),paint,M.marble,undefined,UP)
    m.quad(p(a,r-.421,.124),p(b,r-.421,.124),p(b,r-.421,-.169),p(a,r-.421,-.169),ivory,M.plaster)
  }
  paving(site,ring(r-.384,n),red?0x92a753:0x72933b,M.grass,.008,2.56,[],1.618)
  surface(site,ring(r-.384,n),.008)
}

function leaf(m,shape,color,material=M.marble,d=.639){
  // Sections are [height,left edge,right edge,centre of the cut steel].
  // A single strip is never allowed to bridge the openings in the sculpture.
  const pt=([h,x,u,z=0],side,face)=>[side?u:x,h+.053,z+d*.5*face]
  for(let j=1;j<shape.length;j++){
    const a=shape[j-1],b=shape[j]
    m.quad(pt(a,0,1),pt(a,1,1),pt(b,1,1),pt(b,0,1),color,material)
    m.quad(pt(a,1,-1),pt(a,0,-1),pt(b,0,-1),pt(b,1,-1),color,material)
    for(const side of [0,1]){
      const f=side?1:-1
      m.quad(pt(a,side,f),pt(a,side,-f),pt(b,side,-f),pt(b,side,f),tint(color,.713),material)
    }
  }
  for(const s of [shape[0],shape.at(-1)])m.quad(pt(s,0,1),pt(s,1,1),pt(s,1,-1),pt(s,0,-1),color,material)
}
function sculpture(site){
  const {m,prop,at,rng}=site,real=site.city.survey
  const r=real?22.862:15.735
  island(site,r,true)
  const block=real?10.53:7.08
  paving(site,ring(block),0xe5d6be,M.dirt,.043,2.16)
  surface(site,ring(block),.043)
  const rim=ring(block+.065,72)
  for(let i=0;i<rim.length;i++){
    const [u,v]=rim[i],[x,z]=rim[(i+1)%rim.length]
    m.tube(site.on(u,v,.076),site.on(x,z,.076),.059,.059,ivory,M.marble,5,false)
  }
  m.box(0,.026,0,3.55,.18,1.572,0xd7cec0,M.marble)
  prop(0,0,1.85,8.48)
  // Two pale folded plates. The upper branches turn up to the east
  // and alternate brushed and polished metal edges.
  leaf(m,[[0,-.644,.535],[.64,-.931,.211],[1.37,-1.082,.041],[1.88,-1.024,-.016],[2.43,-.831,.052],[3.154,-.481,.52],[3.862,.188,.973],[4.344,.553,.729]],0xf3ebd5)
  leaf(m,[[0,.44,1.176],[.698,.911,1.626],[1.256,1.179,1.968],[2.102,1.494,2.186],[2.676,1.533,2.081],[3.14,1.409,1.802],[3.771,1.088,1.455],[4.29,.681,.987],[4.557,.496,.517]],0xe9dfca)
  leaf(m,[[0,-1.056,-.423,-.159],[1.045,-1.492,-.834,-.164],[2.097,-1.981,-1.271,-.203],[2.887,-2.116,-1.388,-.164],[3.616,-2.049,-1.271,-.123],[4.144,-1.903,-1.13,-.062],[4.61,-1.653,-1.113,-.022],[5.245,-1.413,-1.056,.054],[6.041,-1.098,-.738,.163],[7.271,-1.051,-1.019,.282]],0xb5b7ad,M.metal,.511)
  for(let j=0;j<4;j++){
    const left=-1.396+j*.591,h=3.427+j*.622,w=j===3?.492:.418
    leaf(m,[[h,left,left+.187],[h+.51,left+.14,left+.604],[h+1.23,left+.353,left+.327+w,.022],
      [h+2.13,left+.361,left+.282+w,.133],[h+2.871,left+.596,left+.276+w,.245],[h+3.455,left+.721,left+.742,.322]],
       j%2?0xa9aea9:0xe5e4d7,M.metal,.387)
  }
  for(let j=0;j<10;j++){
    const a=j*TAU/10+.195,u=(r-5.01)*Math.sin(a),v=(r-5.01)*Math.cos(a)
    at(u,v,a,()=>{
      crown(m,0,.351,0,1.828,.941,1.384,j*1247,j%2?0xd4e58f:0xf0fbba)
      for(let k=0;k<8;k++){
        const x=2.06*rng()-1,z=1.6*rng()-.8,y=1.302-.113*x*x-.163*z*z
        m.ellipsoid(x,y,z,.139,.161,.143,j%2?0xcb595d:0xf8dfb2,M.plaster,5,3)
      }
    })
  }
  for(const s of [-1,1]){
    m.post(s*2.761,.046,2.857,.118,.414,0x646358,M.metal,10)
    m.post(s*2.761,.16,2.857,.017,.336,0xffdb9c,M.lamp,10)
  }
}

function basin(site){
  const {m,prop,at,p}=site
  island(site,22.58)
  m.post(0,-.211,0,.484,6.682,0xbfb8ab,M.plaster,82)
  m.post(0,.279,0,.168,6.736,ivory,M.marble,88)
  m.post(0,.445,0,.061,6.433,0x91afb3,M.marble,88)
  m.post(0,.501,0,.037,6.081,blue,M.water,88)
  m.post(0,.533,0,.327,1.324,0xb6b8b2,M.marble,32,1.011)
  for(let i=0;i<28;i++){
    const angle=i*TAU/28,c=Math.cos(angle),s=Math.sin(angle)
    const jet=t=>[c*(5.361-3.731*t),.542+6.721*t*(1-t),s*(5.361-3.731*t)]
    for(let j=0;j<9;j++)m.tube(jet(j/9),jet((j+1)/9),.022+j*.0015,.024+j*.0015,0xc0e8fa,M.jet,5,false)
    if(i%2===0)m.post(c*5.012,.539,s*5.012,.088,.125,0xaff1ef,M.lamp,7)
    if(i%4===0)nozzle(m,.706*c,.86,.706*s,3.071,i,site.y)
  }
  nozzle(m,0,.86,0,4.832,37,site.y)
  prop(0,0,6.728,.64)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const v=-3.52+1.182*i
      at(18.14*s,v,-.159,()=>{
        m.box(0,.069,0,3.432,.141,.93,0xd3cabe,M.plaster)
        m.box(0,.139,0,3.103,.031,.725,0x636463,M.metal)
        for(let j=-5;j<=5;j++)m.box(j*.283,.172,0,.084,.026,.713,chrome,M.metal)
      })
    }
    for(const i of [1,3,5,7]){
      const angle=Math.PI*i/8
      const u=18.028*s*Math.sin(angle),v=-18.028*Math.cos(angle)
      at(u,v,0,()=>crown(m,0,.239,0,.846,.558,.687,i*581,0xc0e499))
    }
  }
  entrance(site.city,38,[2521,184,0],[...p(0,0),1,0])
  Object.assign(site.city.entrances.get(38),{access:p(2.356,15.137),face:p(-2.282,0),pitch:-.042})
}

export function approachGardens(world){
  const {city}=world,real=city.survey
  if(real){
    city.land.platform(pool[0],pool[1],7.044,7.044,0,6.47)
    forecourt(world,pool,basin,24,645)
  }
  if(!real && city.map.source!=='local')return
  const q=real?torch:local
  city.land.platform(q[0],q[1],4,4,q[2],6.38)
  forecourt(world,q,sculpture,24,628)
  if(real)entrance(city,78,local,[torch[0],torch[1],1,torch[2]])
}
