import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { bounds, offset, pose, TAU } from './math.js'
import { masonry, arcadeTop } from './architecture.js'
import { entrance as register } from './plots.js'
import { letters } from './lettering.js'

const ivory=0xefd6ad,stone=0xd4a875,stucco=0xffeed4,brick=0xb56743,wood=0x874936,iron=0x2d3536
const half=TAU/40,R=44.75,delta=2*half,w=2*R*Math.tan(half)
const sandRadius=24.34,sandLevel=.02,passage=1.91
function windowArch(m,x,y,z,width,height,curve=0){
  const r=width*.5,mid=y+height-r
  m.box(x,y+(height-r)*.5,z,width,height-r,.093,0x26373e,M.glass)
  const p=(a,d,v)=>[x+Math.cos(a)*d,mid+Math.sin(a)*d,z+v]
  const n=14
  for(let i=0;i<n;i++){
    const a=-curve+(Math.PI+2*curve)*i/n,b=-curve+(Math.PI+2*curve)*(i+1)/n
    m.tri(p(a,r,0),p(b,r,0),[x,mid,z],0x38494d,M.glass)
    m.quad(p(a,r,.132),p(b,r,.132),p(b,r+.202,.132),p(a,r+.202,.132),i%2?ivory:stucco,M.plaster)
    m.quad(p(a,r+.202,.132),p(b,r+.202,.132),p(b,r+.211,-.156),p(a,r+.211,-.156),stone,M.plaster)
  }
  for(const s of [-1,1]){
    const u=x+s*(r+.062)
    m.post(u,y-.213,z+.126,height-r+.159,.094,ivory,M.plaster,6)
    m.box(u,mid-.123,z+.139,.302,.178,.331,stucco,M.plaster)
    m.box(x+.33*r*s,mid-.5*(height-r),z+.089,.053,height-r,.043,iron,M.metal)
  }
  m.box(x,y-.082,z+.06,width+.63,.166,.429,stone,M.plaster)
}
function bull(m) {
  m.ellipsoid(0,0,.172,.71,.829,.17,stone,M.plaster,12,7)
  m.ellipsoid(0,-.061,.332,.383,.489,.257,iron,M.metal,9)
  m.ellipsoid(0,-.439,.472,.281,.177,.167,0x4e4338,M.metal)
  for(const s of [-1,1]){
    m.tube([.281*s,.237,.34],[.669*s,.321,.444],.12,.071,ivory,M.plaster,6)
    m.tube([.669*s,.321,.444],[.764*s,.689,.44],.072,.002,ivory,M.plaster,6)
    m.ellipsoid(.19*s,.041,.556,.071,.047,.067,0xaea388,M.metal)
  }
}

function entrance(m,label){
  const depth=3.12
  const big=label==='PUERTA GRANDE'
  for(const s of [-1,1]){
    const u=4.45*s
    masonry(m,u,-2,depth*.5,4.51,13.89,depth,stucco,M.ashlar)
    for(const level of [.21,1.3,1.56,3.54,5.67,6.196,8.52,10.36,11.67]){
      m.box(u,level,depth+.022,4.58,.116,.193,level<6?brick:stone,M.plaster)
    }
    for(const j of [2.67,6.34]){
      m.box(j*s,5.45,depth+.136,.704,11.76,.48,brick,M.brick)
      for(const h of [.88,1.228,5.876,6.4,10.918,11.321,11.735])m.box(j*s,h,depth+.243,.914,.219,.58,ivory,M.plaster)
      for(let k=0;k<4;k++)m.box(j*s,11.887+k*.188,depth+.115,1.08-k*.203,.217,.85,stucco,M.plaster)
    }
    windowArch(m,u,1.44,depth+.149,2.1,3.48)
    m.box(u,8.676,depth+.117,2.921,3.749,.171,brick,M.brick)
    const p=(a,r,v)=>[u+Math.cos(a)*r,8.66+Math.sin(a)*r,depth+v]
    for(let i=0;i<18;i++){
      const a=i*TAU/18,b=(i+1)*TAU/18
      m.tri([u,8.66,depth+.223],p(a,1,.223),p(b,1,.223),0x293a41,M.glass)
      m.quad(p(a,.86,.381),p(b,.86,.381),p(b,1.119,.381),p(a,1.119,.381),i%2?ivory:stone,M.plaster)
      if(i%2===0)m.tube([u,8.66,depth+.293],p(a,.859,.293),.039,.039,iron,M.metal,4,false)
    }
    m.box(u,9.757,depth+.397,.46,.39,.273,stucco,M.plaster)
    m.box(6.11*s,3.53,depth+.492,.227,.491,.21,0xffd790,M.lamp)
  }
  arcadeTop(m,0,3.37,depth+.013,2.19,7.01,depth+.1,.398,stucco,ivory,21)
  m.box(0,9.09,depth*.5,4.45,4.55,depth,brick,M.brick)
  const n=big?3:2
  for(let i=0;i<n;i++)windowArch(m,((i+.5)/n-.5)*4.48,7.847,depth+.227,4.28/n-.34,2.43,.34)
  for(const s of [-1,1]){
    m.box(s*2.235,1.43,depth-.03,.29,4.18,.524,ivory,M.plaster)
    m.box(s*2.232,3.32,depth+.014,.511,.24,.723,stucco,M.plaster)
    for(let j=0;j<9;j++)m.box(s*2.081,1.477,depth-.31-j*.216,.111,4.02,.198,j%2?wood:0x814537,M.plaster)
  }
  m.box(0,6.289,depth+.182,4.953,.264,.378,stone,M.plaster)
  m.box(0,7.08,depth+.191,5.11,.985,.243,0x763528,M.metal)
  letters(m,label,[0,7.093,depth+.339],[1,0],4.81,.722,stucco)
  m.box(0,10.98,depth+.209,5.27,.254,.51,ivory,M.plaster)
  m.box(0,11.47,depth+.134,7.84,.319,.721,stone,M.plaster)
  m.box(0,11.716,depth+.19,7.74,.19,.516,stucco,M.plaster)
  m.box(0,10.99,1.19,6.71,1.242,3.51,ivory,M.ashlar)
  for(let i=-9;i<9;i++){
    const p=(j,h,z)=>[.378*j,11.624+(1-(j/9)**2)*1.639+h,z]
    m.quad(p(i,0,depth+.196),p(i+1,0,depth+.196),p(i+1,0,-.48),p(i,0,-.48),brick,M.brick)
    m.quad([.378*i,11.6,depth+.196],[.378*(i+1),11.6,depth+.196],p(i+1,0,depth+.196),p(i,0,depth+.196),stucco,M.ashlar)
    m.tube(p(i,0,depth+.219),p(i+1,0,depth+.219),.149,.149,stone,M.plaster,6,false)
  }
  if(big)m.at(pose(0,12.433,depth+.214),()=>bull(m))
}
function wall(m){
  masonry(m,0,-1.62,0,w+.12,8.48,1.12,0xffeee0,M.ashlar)
  masonry(m,0,6.86,0,w+.16,3.8,1.28,0xca805a,M.brick,5)
  for(const h of [.48,.846,1.22,3.84,4.24,6.71,7.01,10.38])m.box(0,h,.634,w+.21,.131,.21,brick,M.plaster)
  m.box(0,.325,.167,w+.36,.821,1.37,stone,M.plaster)
  m.box(0,6.91,.121,w+.47,.31,1.69,ivory,M.plaster)
  for(let i=-1;i<=1;i++) {
    windowArch(m,i*4.44,1.24,.671,1.31,2.34)
    windowArch(m,i*4.44,4.33,.68,1.246,2)
    for(const s of [-1,1])windowArch(m,i*4.44+s*.83,7.66,.711,1.136,1.991)
  }
  m.box(w*.5,5,.34,.81,11.21,1.57,ivory,M.ashlar)
  m.box(0,10.673,0,w+.43,.39,1.91,stone,M.plaster)
  for(let i=0;i<5;i++){
    for(let n=0;n<3;n++)m.box((i-2)*w*.2,10.936+n*.18,.567,.88-n*.206,.204,.691,ivory,M.plaster)
  }
}
// Las paredes se estrechan hacia la fachada en la plaza del mapa incluido.
// Seguir el mismo perfil que las colisiones hasta el portón exterior.
function tunnel(m,label,d){
  const end=d(R),scale=end/R,start=d(26.34),roof=d(30.705)
  const width=z=>passage*(1+(scale-1)*(z-24)/(end+3.11-24))+.05
  for(const s of [-1,1]){
    const p=(z,h,inset=0)=>[s*(width(z)-inset),h,z]
    const strip=(lo,hi,c,mat,inset=0)=>{
      m.quad(p(start,lo,inset),p(end,lo,inset),p(end,hi,inset),p(start,hi,inset),
        c,mat,[0,0,(end-start)/3,(hi-lo)/2],[-s,0,0])
    }
    strip(-.5,4.14,stucco,M.ashlar)
    strip(-.5,1.08,0x972d26,M.plaster,.012)
    strip(1.08,1.16,stone,M.plaster,.025)
    strip(1.16,1.29,wood,M.plaster,.022)
    for(const z of [start,roof,end-.23]){
      m.box(s*(width(z)+.097),1.81,z,.283,4.55,.29,brick,M.brick)
      for(const h of [1.12,3.8])m.box(s*(width(z)+.091),h,z,.351,.173,.43,ivory,M.plaster)
    }
  }
  m.box(0,4.18,(roof+end)/2,4.39,.24,end-roof+.06,0xdac6a0,M.plaster)
  m.box(0,3.949,roof,4.23,.608,.32,wood,M.plaster)
  letters(m,label,[0,3.94,roof-.18],[-1,0],3.47,.473,stucco)
  letters(m,'RUEDO',[0,3.94,roof+.18],[1,0],2.42,.51,stucco)
  for(const h of [3.696,4.195])m.box(0,h,roof,4.27,.039,.356,stone,M.plaster)
  for(const t of [.22,.72]){
    const z=roof+(end-roof)*t
    m.box(0,4.021,z,.445,.11,1.48,iron,M.metal)
    m.box(0,3.94,z,.326,.095,1.35,0xffe3ba,M.lamp)
  }
}
function terrace(m,gap,d,index){
  const at=(d,h,s)=>[s*d*Math.tan(half),h,d]
  const segment=(a,y,b,h,c,mat=M.plaster)=>{
    a=d(a);b=d(b)
    for(const s of [-1,1]){
      const l=gap && y<3.86?1.98*s:0
      m.quad([l,y,a],at(a,y,s),at(b,h,s),[l,h,b],c,mat,[0,0,9,1])
    }
  }
  const ochre=0xc09542,claret=0x9b2327
  segment(24,0,24,1.54,claret)
  for(let i=1;i<6;i++)segment(23.987,i*.25,23.987,i*.25+.018,0x732127)
  segment(23.988,1.49,23.988,1.56,0xbd9664)
  segment(26.8,0,26.8,2.38,claret)
  segment(26.765,1.72,26.765,2.043,0xf2bc2d)
  const rw=d(26.765)*Math.tan(half)
  for(let j=-2;j<=2;j++){
    const u=j*rw*.395
    if(gap && Math.abs(u)<2.05)continue
    for(let i=0;i<12;i++){
      const dot=t=>[u+.279*Math.cos(t*TAU/12),1.88+.279*Math.sin(t*TAU/12),d(26.73)]
      m.tri(dot(i),dot(i+1),[u,1.88,d(26.73)],0xfffdee)
    }
    letters(m,String(index),[u,1.883,d(26.688)],[-1,0],.469,.477,0x181711)
  }
  for(let j=-3;j<3;j++){
    const u=(j+.5)*rw/3
    if(gap && Math.abs(u)<2.05)continue
    m.box(u,2.433,d(26.723),.039,1.134,.043,iron,M.metal)
    const end=gap && u<0?Math.min(-1.98,u+rw/3):u+rw/3
    for(const h of [2.67,2.979])m.box((u+end)/2,h,d(26.723),end-u,.022,.023,iron,M.metal)
  }
  // Pale stone terraces under two stacked galleries, with a red and
  // ochre barrier separating the sand from the perimeter passage.
  for(let i=0;i<15;i++){
    const r=26.8+.696*i,h=2.418+.238*i
    segment(r,h,r+.696,h,tint(0xe4cfad,.91+(i%2)*.07),M.ashlar)
    segment(r+.696,h,r+.696,h+.239,0xbfaa90,M.ashlar)
  }
  segment(36.8,5.742,36.8,6.214,0xfffcf1)
  segment(44.147,5.88,44.147,10.68,0x5c4236)
  segment(45.03,10.97,36.69,11.334,0x96583a,M.brick)
  segment(36.69,11.334,36.69,10.891,claret)
  const wide=d(36.935)*Math.tan(half)
  for(const h of [6.18,8.656]){
    segment(36.86,h,44.83,h,0x977965)
    segment(36.86,h-.19,36.86,h,0x7d2923)
    for(let i=0;i<4;i++){
      const r=37.91+i*1.39,y=h+.38+i*.299
      segment(r,y,r+1.39,y,0x985e3a)
      segment(r,y-.387,r,y,0x75462c)
    }
    for(const y of [.055,.174,.724,.857])m.box(0,h+y,d(36.8),wide*2,.044,.059,ochre,M.metal)
    for(let i=-21;i<=21;i++)m.box(i*wide/21,h+.444,d(36.8),.025,.817,.025,ochre,M.metal)
  }
  for(const s of [-1,1]){
    const x=s*wide*.603
    m.post(x,5.79,d(36.93),5.449,.081,ochre,M.metal,7)
    for(const h of [6.144,8.61,11.032]){
      m.box(x,h,d(36.931),.277,.212,.274,ochre,M.metal)
      for(const sign of [-1,1])m.tube([x+sign*.655,h-.121,d(36.936)],[x,h-.658,d(36.936)],.031,.055,ochre,M.metal,6)
    }
    m.tube([x,9.44,d(37.23)],[x,10.81,d(43.32)],.136,.136,iron,M.metal,6)
  }
  if(gap)tunnel(m,gap,d)
}
export function bullring(world){
  const city=world.city,m=new LandmarkMesh(),inside=new LandmarkMesh(),y=city.land.arenaHeight
  const {x:cx,z:cz,r:radius,a}=city.land.arena
  const local=city.map.source==='local' || city.survey
  const sx=radius/R
  // Keep the 48 m ring. Only the depth of the terraces and the width
  // of the twenty wall sections change to fit the mapped perimeter.
  const radial=d=>d<=24?d:24+(d-24)*(radius-24)/(R-24)
  if(city.survey){
    register(city,11,[95,-716,0],[cx,cz,sx,a])
    const entry=city.entrances.get(11)
    entry.access=offset([cx,cz],0,53.42,a)
    entry.carAccess=offset([cx,cz],0,47.79,a)
    entry.pitch=-.155
  }
  const openings=new Map([[0,'PUERTA GRANDE'],[5,'PUERTA DE SOL'],[15,'SOMBRA']])
  const walls=[]
  for(let i=0;i<20;i++){
    const yaw=i*delta+a
    const p=(u,v)=>offset([cx,cz],u,v,yaw)
    const gate=openings.get(i)
    const shape=side=>{
      const a=side?passage*side:-23.92*Math.tan(half)
      return [p(a,24),p((side||1)*23.92*Math.tan(half),24),
        p((side||1)*w*.5*sx,radius+(gate?3.11:.68)),p(side?passage*sx*side:-w*.5*sx,radius+(gate?3.11:.68))]
    }
    const parts=gate?[shape(-1),shape(1)]:[shape(0)]
    const blocked=!local && parts.some(poly=>!city.available(poly,bounds(poly)))
    if(!blocked){
      walls.push(...parts)
      const [x,z]=p(0,radius)
      const frame=pose(x,y,z,yaw)
      frame[0]*=sx;frame[2]*=sx
      m.at(frame,()=>gate?entrance(m,gate):wall(m))
      inside.at(pose(cx,y,cz,yaw),()=>terrace(inside,gate,radial,1+Math.floor(i/2)))
      if(gate){
        const roof=radial(30.705)
        city.addCeiling(...p(0,(roof+radius)/2),4.4,radius-roof,yaw,y+3.64)
        // Salvar el pequeño desnivel entre la arena y las baldosas.
        const from=sandRadius-.06,to=radial(27.5),level=sandLevel+.006
        const drop=y+level-city.land.height(...p(0,to))+.075
        inside.at(pose(cx,y,cz,yaw),()=>{
          inside.quad([-2,level,from],[-2,level-drop,to],[2,level-drop,to],[2,level,from],
            ivory,M.tile,[0,0,2,2])
        })
        if(local)city.addStep(...p(0,(from+to)/2),4,to-from,yaw,y+level,(_,v)=>-drop*(.5+v/(to-from)))
      }
    }
  }
  // Adjacent bays share an edge. Test every bay against the imported streets
  // before making the first bay solid.
  for(const poly of walls)city.solidShape(poly,11)
  // Twenty flat façades surround a circular sand ring of radius 24 m.
  inside.post(cx,y-.161,cz,.161+sandLevel,sandRadius,0xe6bb78,M.sand,96)
  if(local)city.addStep(cx,cz,2*sandRadius,2*sandRadius,0,y+sandLevel,
    (u,v)=>u*u+v*v<=sandRadius*sandRadius?0:null)
  for(const r of [17.36,20.72])for(let i=0;i<144;i++){
    const p=(j,u)=>[cx+Math.sin(j*TAU/144)*(r+u),y+.029,cz+Math.cos(j*TAU/144)*(r+u)]
    inside.quad(p(i,0),p(i,.085),p(i+1,.085),p(i+1,0),0xffecd4,M.stripe)
  }
  world.attachLandmark(cx,cz,m,58,1080,.72)
  world.attachLandmark(cx,cz,inside,54,166,.62,false).overhead=866
}
