import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU, offset, distance, heading } from './math.js'
import { fit, fitMesh, masonry, arcadeTop } from './architecture.js'
import { letters } from './lettering.js'

const white=0xf5f4ed, charcoal=0x202323, iron=0x595852, rusty=0xab392b, sand=0xe6c6a1

function lantern(m,h,r,c,light) {
  m.post(0,h,0,.33,r*1.72,c,M.metal,24,r*1.78)
  m.post(0,h+.282,0,.29,r*1.22,c,M.metal,20,r*1.14)
  m.post(0,h+.558,0,1.37,r,light===M.beacon?0xffffe8:0xe75a49,light,20)
  m.post(0,h+1.91,0,.18,r*1.238,c,M.metal,20)
  m.post(0,h+2.063,0,.363,r*1.224,c,M.metal,20,r*.74)
  m.post(0,h+2.42,0,.228,r*.74,c,M.metal,20,r*.27)
  m.post(0,h+2.6,0,.872,.044,iron,M.metal,7,.029)
  const p=(a,y,s)=>[r*s*Math.cos(a),y+h,r*s*Math.sin(a)]
  for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    if(i%2===0)m.tube(p(a,.55,1.03),p(a,1.93,1.03),.045,.044,c,M.metal,5)
    m.tube(p(a,.34,1.68),p(a,1.39,1.68),.031,.03,c,M.metal,5)
    for(const y of [.72,1.36])m.tube(p(a,y,1.68),p(b,y,1.68),.036,.036,c,M.metal,6,false)
  }
}
function indalo(m,x,y,z,s,c){
  const pt=(u,v)=>[x+u*s,y+v*s,z]
  const link=(a,b)=>m.tube(a,b,.055*s,.055*s,c,M.metal,7)
  const at=t=>pt(Math.cos(t)*.804,.3+Math.sin(t)*.622)
  for(let i=0;i<12;i++)link(at(i*Math.PI/12),at((i+1)*Math.PI/12))
  link(pt(-.804,.3),pt(.804,.3))
  link(pt(0,.29),pt(0,-.353))
  for(const d of [-1,1])link(pt(0,-.353),pt(d*.38,-.948))
  m.ellipsoid(...pt(0,.478),.119*s,.158*s,.066,c,M.metal)
}
function castle(m) {
  const block=(x,z,w,d,h)=>masonry(m,x,-4,z,w,h+4,d,0xf2daae,M.stone,5)
  block(0,0,14.61,14.65,3.98)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=6.121*s,z=6.16*t
      m.post(x,-3.6,z,7.77,1.42,0xce9661,M.ashlar,14,1.247)
      m.post(x,4.087,z,.421,1.303,sand,M.ashlar,14)
    }
    for(const axis of [0,Math.PI/2])m.at(pose(0,0,0,axis),()=>{
      m.box(0,4.21,7.16*s,14.42,.84,.493,sand,M.ashlar)
      m.box(0,4.611,7.16*s,14.52,.153,.65,0xeecc9a,M.plaster)
      for(let j=0;j<=4;j++)m.box((j-2)*2.677,4.236,7.432*s,.322,.24,.062,0x44342d,M.plaster)
      for(const u of [-4.33,4.33]){
        m.box(u,2.638,7.366*s,.351,.886,.15,0x32281f,M.metal)
        m.box(u,3.127,7.422*s,.71,.18,.19,sand,M.plaster)
      }
    })
  }
  m.at(pose(0,0,-7.415,Math.PI),()=>{
    m.box(0,1.29,.033,2.52,3.45,.26,0x433325,M.plaster)
    for(let i=-4;i<=4;i++)m.box(i*.236,1.213,.199,.221,3.19,.079,i%2?0x6a4833:0x5b412d,M.bark)
    for(const h of [.474,1.96])m.box(0,h,.249,2.16,.088,.12,charcoal,M.metal)
    for(const s of [-1,1])m.box(s*1.284,.701,.11,.442,2.38,.67,sand,M.ashlar)
    arcadeTop(m,0,1.882,.441,1.063,3.129,.66,.383,sand,sand)
    m.box(0,3.64,.13,3.592,.54,.277,0x363f3c,M.metal)
    letters(m,'SAN TELMO',[0,3.66,.286],[1,0],3.24,.488,white)
  })
  // Square light tower with a crenellated parapet and vertical black stripe.
  m.box(0,7.211,0,4.614,6.51,4.614,white,M.plaster)
  for(const h of [4.215,9.76,10.36])m.box(0,h,0,4.88,.21,4.88,0xe5e2d9,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    if(i===2 || i===0)m.box(1.088,7.17,2.32,.834,6.42,.048,charcoal,M.plaster)
    if(i===1 || i===3) {
      m.box(0,6.936,2.344,.73,1.21,.102,iron,M.metal)
      for(let j=-3;j<=3;j++)m.box(j*.091,6.936,2.421,.028,1.18,.041,charcoal,M.metal)
    }
    if(i===2)indalo(m,-.781,7.65,2.389,1.11,0x31393f)
    if(i===3)indalo(m,0,8.678,2.388,.982,0x293d48)
    for(let j=0;j<4;j++)m.box(-2.082+j*1.388,10.689,2.082,.704,.67,.67,white,M.plaster)
  })
  lantern(m,10.96,.955,charcoal,M.beacon)
}
function access(city,m) {
  const path=city.map.roads.find(a=>a.name==='Acceso al faro de San Telmo')?.points
  if(!path)return
  const p=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  for(let i=1;i<=4 && i<path.length;i++){
    const a=path[i-1],b=path[i],l=distance(a,b),yaw=heading(a,b)
    const n=Math.ceil(l/1.82)
    for(const s of [-1,1]){
      let last
      for(let k=0;k<=n;k++){
        const [u,v]=offset(p(a,b,k/n),s*1.667,0,yaw)
        if(city.net.surface(u,v,.253)||city.land.water(u,v)||city.collision(u,v,.35)){last=null;continue}
        const h=city.land.triangleHeight(u,v)
        m.post(u,h-.53,v,1.547,.067,0x956545,M.bark,7)
        if(last)for(const d of [.48,.947])m.tube([last[0],last[1]+d,last[2]],[u,h+d,v],.055,.055,0x855536,M.bark,6,false)
        last=[u,h,v]
      }
    }
  }
}
export function lighthouse(world) {
  const {city}=world,site=fit(city,-2515,1282,15.1,15.15)
  city.beacons=[]
  if(site){
    const [x,z,s]=site,y=city.land.base(x,z),m=new LandmarkMesh()
    city.solid(x,z,15.1*s,15*s,0,14*s)
    m.at(pose(x,y,z),()=>castle(m))
    fitMesh(m,x,y,z,s)
    city.beacons.push([x,y+s*12.193,z])
    if(city.map.source==='local')access(city,m)
    world.attachLandmark(x,z,m,135,4720,.32)
  }
  // The separate, cylindrical red-topped port light is on the outer breakwater.
  const quay=fit(city,-12,1562,7.5,7.5)
  if(!quay)return
  const [x,z,s]=quay,m=new LandmarkMesh(),y=city.land.base(x,z)
  m.at(pose(x,y,z),()=>{
    m.post(0,-2,0,3.41,3.74,0xc3bdb3,M.plaster,18,3.52)
    m.post(0,1.27,0,12,2.66,white,M.plaster,26,1.9)
    for(const t of [2.41,8.38,12.188,13.07])m.post(0,t,0,.27,2.948-t*.06,white,M.plaster,26)
    for(let i=0;i<3;i++)m.at(pose(0,0,0,i*TAU/3+.61),()=>{
      for(const t of [3.87,6.75,9.91])m.box(0,t,2.788-t*.066,.65,1.45,.117,0x32424a,M.glass)
    })
    m.post(0,13.3,0,.55,2.45,rusty,M.metal,26)
    lantern(m,13.72,1.23,rusty,M.lamp)
  })
  fitMesh(m,x,y,z,s)
  city.solid(x,z,6.4*s,6.4*s,0,15*s)
  world.attachLandmark(x,z,m,32,3980,.39)
}
