import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, along, nearest } from './math.js'
import { sidewalk } from './city.js'
import { letters } from './lettering.js'

const cement=0xcebfb0,grey=0x838991,rail=0x316b7c
function label(m,x,y,z,yaw) {
  m.at(pose(x,y,z,yaw),()=>{
    for(const s of [-1,1])m.post(s*1.537,-.19,0,3.825,.047,grey,M.metal,6)
    m.box(0,3.135,0,4.994,1.492,.117,0xc0c7ca,M.metal)
    m.box(0,3.135,.059,4.909,1.409,.049,0x126999,M.plaster)
    letters(m,'RÍO ANDARAX',[0,3.312,.098],[1,0],4.403,.745)
    for(let i=0;i<30;i++){
      const p=k=>[(k-15)*.126,2.733+.071*Math.sin(k*.8),.112]
      m.tube(p(i),p(i+1),.023,.024,0xfcf3e7,M.plaster,4,false)
    }
  })
}
function pistaCerca(net,x,z,margen){
  return net.grid.cell(x,z).some(e=>e.vado && nearest(x,z,e.a,e.b).d<e.road.width*.5+margen)
}

function deck(world,e,start,end,signs){
  const city=world.city,land=city.land,m=new LandmarkMesh(),road=e.road
  const w=road.width*.5+sidewalk(road),half=Math.max(w,1.03)
  const d=end-start,n=Math.max(1,Math.ceil(d/2.54))
  const p=(u,v,h=0)=>{
    const [x,z]=offset(e.a,u,-v,e.yaw)
    return [x,land.base(x,z)+h,z]
  }
  for(const s of [-1,1]){
    const side=half*s
    for(let i=0;i<n;i++){
      const a=start+i*d/n,b=a+d/n
      const x=side*.993
      m.quad(p(side,a,-.82),p(side,b,-.82),p(side,b,-.028),p(side,a,-.028),cement,M.plaster)
      m.quad(p(side,a,-.819),p(side,b,-.819),p(0,b,-.92),p(0,a,-.92),0x726f65,M.plaster)
      const [u,h,v]=p(x,(a+b)*.5)
      const open=city.net.surface(u,v,.63)
      // When another carriageway or a cycle lane shares the slab there
      // must be no barrier down the centre of it.
      if(open && open.e!==e && !open.e.vado)continue
      if(w>1.12 && d>.2){
        const h0=road.foot?.051:.151
        m.quad(p(x-s*.184,a,-.17),p(x-s*.184,b,-.17),p(x-s*.184,b,h0),p(x-s*.184,a,h0),cement,M.plaster)
        m.quad(p(x-s*.184,a,h0),p(x-s*.184,b,h0),p(x+s*.092,b,h0),p(x+s*.092,a,h0),cement,M.plaster)
        for(const y of [.35,.827,1.14])m.tube(p(x,a,y),p(x,b,y),.042,.042,rail,M.metal,6,false)
        m.post(u,h-.05,v,1.239,.066,grey,M.metal,6)
        for(const f of [.167,.834]){
          const [q,y,r]=p(x,a+(b-a)*f)
          m.post(q,y+.113,r,1.015,.026,rail,M.metal,4)
        }
        // Keep the side walkable, including at ramps merging into the bridge.
        if(!open && !pistaCerca(city.net,u,v,3.98) && city.site(u,v,.114,b-a,e.yaw,0))
          city.solid(u,v,.11,b-a,e.yaw,1.18)
      }
    }
  }
  const spans=Math.max(1,Math.ceil(d/24))
  for(let i=0;i<spans;i++){
    const [x,y,z]=p(0,start+(i+.5)*d/spans)
    city.addCeiling(x,z,2*half,d/spans,e.yaw,y-.974)
  }
  for(let i=1;i<spans;i++){
    const paso=start+i*d/spans
    // Las pilas dejan libre el camino inferior incluso en los cruces
    // oblicuos. Alinear las dos patas con un mismo dintel.
    const sitio=[0,3,-3,6,-6,9,-9].find(v=>[-1,1].every(s=>{
      const [x,,z]=p(half*.546*s,paso+v)
      return !pistaCerca(city.net,x,z,2.95)
    }))
    if(sitio==null)continue
    const [x,y,z]=p(0,paso+sitio)
    m.at(pose(x,y,z,e.yaw),()=>{
      m.box(0,-1.276,0,half*1.691,.771,1.677,0xa39a8b,M.plaster)
      for(const s of [-1,1]){
        m.post(half*.546*s,-8.984,0,7.621,.797,cement,M.plaster,12,.964)
        m.post(half*.546*s,-5.385,0,.756,1.529,0xb7ac9a,M.plaster,10,1.27)
      }
    })
  }
  if(!road.foot && d>20 && half>4)for(const s of [-1,1]){
    if(s<0 && road.oneway)continue
    const [x,y,z]=p(s*(half+.414),s>0?start-4.1:end+4.1)
    if(land.channel.edge(x,z)<0 || city.net.surface(x,z,.477) || city.collision(x,z,.44))continue
    if(signs.some(q=>Math.hypot(q[0]-x,q[1]-z)<18))continue
    signs.push([x,z])
    label(m,x,y,z,e.yaw+(s>0?0:Math.PI))
  }
  const [x,z]=along(e.a,e.b,(start+end)/(2*e.len))
  world.attachLandmark(x,z,m,d*.55+half+8,655+d*.5,0)
}
export function* bridges(world){
  const {city}=world,river=city.land.channel,signs=[]
  if(river.top>river.bottom)return
  for(const e of city.net.edges){
    if(e.id%2048===0)yield
    if(river.rampas && !e.puente)continue
    if(Math.max(e.a[0],e.b[0])<2350 || Math.min(e.a[0],e.b[0])>5050)continue
    const steps=Math.max(1,Math.ceil(e.len/2.36))
    let start=null
    for(let i=0;i<=steps;i++){
      const q=along(e.a,e.b,i/steps),active=river.edge(...q)<3.75
      if(active && start===null)start=Math.max(0,i-1)*e.len/steps
      if((!active || i===steps) && start!==null){
        const end=i*e.len/steps
        if(end-start>.18)deck(world,e,start,end,signs)
        start=null
      }
    }
  }
}
