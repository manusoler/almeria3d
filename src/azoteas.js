import { area, bounds, distance, inside, nearest, pick, pose, random } from './math.js'
import { M, UP, tint } from './mesh.js'

// Cap each ring separately so open courtyards stay open. The outer wall is
// wound clockwise and the courts counter-clockwise, like the façades.
// The outer face sits just behind the wall plane. A façade or an upper
// block rising past the roof would otherwise flicker against it.
function parapet(m,ring,h,width,paint){
  const n=ring.length
  const normals=ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%n],len=Math.hypot(u-x,v-z)||1
    return [(v-z)/len,(x-u)/len]
  })
  const inset=width=>ring.map(([x,z],i)=>{
    const a=normals[(i+n-1)%n],b=normals[i]
    const w=width/Math.max(.63,1+a[0]*b[0]+a[1]*b[1])
    return [x+w*(a[0]+b[0]),z+w*(a[1]+b[1])]
  })
  const edge=inset(width),face=inset(.018)
  const shadow=tint(paint,.89)
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    const [x,z]=face[i],[u,v]=face[j],w=distance(ring[i],ring[j])
    if(w<.025)continue
    const [a,b]=edge[i],[c,d]=edge[j],[nx,nz]=normals[i]
    m.quad([x,-.049,z],[u,-.049,v],[u,h,v],[x,h,z],paint,M.plaster,[0,0,w/3,h/3],[-nx,0,-nz],[.8,.8,1,1])
    m.quad([a,h,b],[c,h,d],[u,h,v],[x,h,z],paint,M.plain,undefined,UP)
    m.quad([c,.011,d],[a,.011,b],[a,h,b],[c,h,d],shadow,M.plaster,[0,0,w/3,h/3],[nx,0,nz],[.49,.49,.95,.95])
  }
}

function antenna(m,x,z,y){
  const pole=0x8e8d86
  m.post(x,y,z,3.389,.033,pole,M.metal,4,.019)
  m.box(x,y+3.173,z,1.34,.036,.034,pole,M.metal)
  for(let i=0;i<5;i++){
    const w=i===0?.73:.522-i*.039
    m.box(x-.583+i*.296,y+3.189,z,.023,.021,w,pole,M.metal,false)
  }
  m.box(x,y+2.152,z,.16,.28,.186,0x555757,M.metal,false)
}
function access(m,u,v,w,d,h,wall,cap,detail,aerial){
  const col=tint(wall,.89)
  m.box(u,h/2,v,w,h,d,col,M.plaster,false)
  if(!detail)return
  m.box(u,h+.063,v,w+.233,.131,d+.253,cap,M.rooftop,false)
  m.quad([u-.484,.034,v+d/2+.011],[u+.484,.034,v+d/2+.011],
    [u+.484,2.104,v+d/2+.011],[u-.484,2.104,v+d/2+.011],0x758080,M.shutter,[0,0,1.38,1.85])
  m.box(u+.69,1.454,v+d/2,.132,.209,.198,0xe7d2a4,M.plaster,false)
  if(aerial)antenna(m,u-w*.31,v-d*.283,h+.117)
}
function panels(m,x,z,cols,rows,detail){
  const span=1.062*cols,depth=1.792*rows,u=x-span*.5,v=z-depth*.5
  for(let j=0;j<rows;j++){
    const a=v+j*1.792,b=a+1.671
    if(detail){
      m.box(x,.359,a+.11,span*.925,.652,.084,0x75797e,M.metal,false)
      m.box(x,.117,b-.038,span*.925,.193,.094,0x76777a,M.metal,false)
    }
    m.quad([u,.198,b],[u+span,.198,b],[u+span,.704,a],[u,.704,a],0x243b51,M.photovoltaic,[0,0,cols,1])
  }
}
function vent(m,x,z,box,paint,r){
  const h=.724+r()*.862
  if(box){
    const wide=.91+r()*.613
    m.box(x,h*.37,z,wide,h*.74,.814,0xc0beba,M.metal,false)
    m.floor(x,h*.74+.017,z,wide-.106,.716,0x474d4d,M.shutter,[0,0,wide,.73])
    return
  }
  m.box(x,h*.5,z,.57,h,.592,paint,M.plaster,false)
  m.box(x,h+.063,z,.483,.127,.517,0x615951,M.metal,false)
  m.box(x,h+.17,z,.724,.105,.749,0xd7cfbe,M.plaster,false)
}

// Place equipment on fully supported circles. Testing only the bounding
// box of a building would leave casetas suspended over streets or patios.
function furniture(m,b,city,shape,axis,tone,trim,industrial,areaM,detail,r){
  const [ring,...courts]=shape
  const {x0,x1,z0,z1}=bounds(ring)
  const w=x1-x0,d=z1-z0
  if(Math.min(w,d)<3 || b.plinth || b.height<2.71 || b.height-b.minHeight<2.2)return
  const taken=[]
  const co=Math.cos(axis),si=Math.sin(axis)
  function reserve(radius,tries,central=false){
    if(w<2*radius || d<2*radius)return
    for(let i=0;i<tries;i++){
      const k=central && i===0?.236:.988
      const x=(x0+x1)*.5+(r()-.5)*(w-2*radius)*k
      const z=(z0+z1)*.5+(r()-.5)*(d-2*radius)*k
      if(taken.some(([u,v,f])=>Math.hypot(x-u,z-v)<f+radius) ||
        !inside(x,z,ring) || courts.some(p=>inside(x,z,p)))continue
      if(shape.some(p=>p.some((a,i)=>nearest(x,z,a,p[(i+1)%p.length]).d<radius)))continue
      if(city.buildingAt?.(b.cx+co*x-si*z,b.cz+si*x+co*z,radius,b.height+.254))continue
      taken.push([x,z,radius])
      return [x,z]
    }
  }
  if(!industrial && areaM>61 && (b.height>8 || r()<.247)){
    const count=Math.max(1,Math.min(5,Math.round(areaM/588)))
    for(let i=0;i<count;i++){
      const a=2.801+r()*1.511,c=2.323+r()*1.059
      const p=reserve(Math.hypot(a,c)*.5+.369,7,i===0)
      if(p)access(m,...p,a,c,2.32+r()*.674,trim,tone,detail,r()<.482)
    }
  }
  if(areaM>123 && r()<(industrial?.479:b.era===6?.424:.153)){
    const rows=industrial?3:2,cols=Math.min(industrial?12:7,Math.max(3,Math.floor(w*.4)))
    const p=reserve(Math.hypot(cols*1.063,rows*1.792)*.5+.279,6)
    if(p)panels(m,...p,cols,rows,detail)
  }
  if(!detail)return
  const count=Math.min(11,Math.floor(r()*2+areaM/107))
  const paint=pick(r,[trim,0xd8c8b1,0xeddcc4,tone])
  for(let i=0;i<count;i++){
    const box=r()<.348
    const p=reserve(box?1.061:.786,4)
    if(p)vent(m,...p,box,paint,r)
  }
}

export function flatRoof(m,b,city,rings,top,tone,trim,industrial,detail){
  const outer=rings[0],surface=Math.abs(area(outer))
  if(surface<16 || b.height<2.62 || b.height-(b.minHeight||0)<1.9){
    m.polygon(outer,top+.035,tone,M.rooftop,3.21,b.holes)
    return
  }
  let axis=0,max=0
  for(let i=0;i<outer.length;i++){
    const a=outer[i],c=outer[(i+1)%outer.length],d=distance(a,c)
    if(d>max){
      axis=Math.atan2(c[1]-a[1],c[0]-a[0])
      max=d
    }
  }
  if(Math.cos(axis)<0)axis+=Math.PI
  const co=Math.cos(axis),si=Math.sin(axis)
  const shape=rings.map(p=>p.map(([x,z])=>{
    const dx=x-b.cx,dz=z-b.cz
    return [dx*co+dz*si,dz*co-dx*si]
  }))
  const r=random(b.seed^0x871333)
  m.at(pose(b.cx,top,b.cz,axis),()=>{
    m.polygon(shape[0],.035,tone,M.rooftop,3.21,shape.slice(1))
    const h=(industrial?.156:.411)+r()*(b.height>8?.526:.368)
    if(detail && surface>21){
      for(const ring of shape)parapet(m,ring,h,.164,trim)
    }
    furniture(m,b,city,shape,axis,tone,trim,industrial,surface,detail,r)
  })
}
