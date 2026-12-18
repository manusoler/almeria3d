import { southernFountains } from './fuentes-sur.js'
import { registerRoom } from './rooms.js'
import { padillaHall } from './butacas.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh,masonry } from './architecture.js'
import { pose, TAU, random, offset } from './math.js'
import { letters } from './lettering.js'

const brick=0xfff9eb, limestone=0xe6d6c1, steel=0x30414d,glass=0x3f6273,cream=0xfff6df
const block=(m,u,y,v,w,h,d,c=brick)=>masonry(m,u,y,v,w,h,d,c,M.brick,2.4)
function doors(m,width,n,z,h){
  const step=width/n
  m.box(0,h*.53-.25,z,width,h*1.14,.24,steel,M.metal)
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*step
    m.box(u,h*.5,z+.152,step-.146,h-.14,.052,glass,M.glass)
    m.box(u,1.42,z+.208,step-.158,.093,.05,limestone,M.metal)
    m.box(u,2.73,z+.186,step,.117,.13,steel,M.metal)
    for(const s of [-1,1]){
      m.box(u+s*step*.5,h*.47,z+.199,.111,h*1.15,.22,steel,M.metal)
      m.box(u+s*step*.338,1.31,z+.251,.052,.654,.12,cream,M.chrome)
    }
  }
}
// Facing the Plaza de Alfredo Kraus. The higher rear volume is the fly tower.
function facade(m) {
  block(m,0,-1.7,-2.5,46,12.7,57)
  block(m,0,9,-3,31.8,8.34,46)
  block(m,0,-1.7,-24.39,30.1,26.8,17.92,0xfffaeb)
  block(m,0,8.28,18.05,29.9,6.41,12.51)
  for(const s of [-1,1]){
    // The high brick returns frame the recessed central foyer.
    block(m,s*19.06,-1.4,24.3,9.21,17.08,13.63)
    block(m,s*19.06,15.51,24.3,9.48,.46,13.95,0xe9d5bd)
    m.box(s*19.06,16.04,24.3,9.52,.146,14.18,limestone,M.marble)
    m.box(s*19.06,.294,31.19,9.24,.71,.24,limestone,M.marble)
    for(const u of [16.4,17.78,19.16,20.54,21.92]){
      m.box(s*u,11.67,31.146,.421,4.29,.116,0x423431,M.plaster)
      m.box(s*u,11.67,31.207,.193,4.06,.053,glass,M.glass)
    }
    const a=19.06*s
    m.box(a,5.56,31.257,4.13,7.46,.21,steel,M.metal)
    m.box(a,5.56,31.371,3.98,7.29,.015,s<0?0x263e58:0x9a3e30,M.cloth)
    // Original programme banners, with no external logos or artwork.
    letters(m,s<0?'MÚSICA':'TEATRO',[a,8.12,31.44],[1,0],3.54,.88,cream)
    letters(m,'ALMERÍA',[a,2.8,31.44],[1,0],2.96,.41,cream)
    for(let i=-5;i<=5;i++){
      const l=.5+Math.sin((i+6)*1.12)*.4
      m.box(a+i*.283,5.47,31.432,.107,.73+2.35*l,.031,s<0?0xf9cd7e:0xf8dfb7,M.cloth)
    }
    for(const v of [-32.91,31.12]){
      const zz=v<0?v-.32:v-.24
      m.box(s*15.42,8.41,zz,.143,17.32,.16,0x7d7a70,M.metal)
    }
    for(let i=0;i<9;i++){
      const v=-24.87+i*4.98
      block(m,s*22.94,-1,v,1.79,12.34,.742)
      m.box(s*22.88,11.36,v,1.96,.147,.862,limestone,M.marble)
      const side=s*23.055
      m.box(side,3.7,v+2.49,.18,4.91,3.61,glass,M.glass)
      m.box(side+s*.12,3.71,v+2.49,.17,.143,3.62,steel,M.metal)
      m.box(side+s*.12,3.71,v+2.49,.17,4.86,.11,steel,M.metal)
      // Tapered brick partitions separating the roof terraces.
      const p=(u,y,d)=>[s*u,y,v+d]
      for(const d of [-.23,.23])
        m.quad(p(15.85,10.68,d),p(23.62,10.68,d),p(23.62,11.33,d),p(15.85,16.56,d),
          brick,M.brick,[0,0,3.23,2.47])
      m.quad(p(15.82,16.61,-.3),p(23.7,11.4,-.3),p(23.7,11.4,.3),p(15.82,16.61,.3),limestone,M.marble)
      m.box(s*15.95,14,v+2.49,.19,2.93,2.73,glass,M.glass)
    }
  }
  m.box(0,17.4,-2,32.28,.177,46.21,limestone,M.marble)
  m.box(0,25.17,-24.39,30.55,.18,18.21,limestone,M.marble)
  m.box(0,14.76,18,30.31,.15,12.94,limestone,M.marble)
  // Wide strip glazing, brick piers and the projecting entrance canopy.
  for(let j=-4;j<=4;j++){
    const x=3.123*j
    m.box(x,9.17,26.08,2.78,4.97,.25,glass,M.glass)
    m.box(x,9.05,26.26,2.98,.17,.14,steel,M.metal)
    for(const s of [-1,1])m.box(x+s*.491,9.17,26.24,.069,4.97,.11,steel,M.metal)
    block(m,x+1.54,5.11,26.21,.38,6.58,.81)
  }
  block(m,0,11.61,25.78,29.5,1.72,1.45)
  m.box(0,13.38,25.7,29.6,.15,1.94,limestone,M.marble)
  doors(m,28.94,16,26.17,4.72)
  m.box(0,5.27,29.92,30.16,.83,8.2,limestone,M.marble)
  m.box(0,5.99,34.02,30.09,1.18,.32,0xd1c4ad,M.marble)
  m.box(0,4.83,33.78,30.19,.124,.731,metalEdge,M.metal)
  letters(m,'AUDITORIO MUNICIPAL MAESTRO PADILLA',[0,5.99,34.23],[1,0],26.9,1.08,0x322d29)
  for(let i=-3;i<=3;i++)m.box(i*4.16,4.815,31.76,1.9,.05,.32,0xffe6b5,M.lamp)
  for(const s of [-1,1])for(const u of [6.97,13.72]){
    m.post(s*u,-1.21,32.7,6.21,.237,limestone,M.marble,12,.181)
    m.post(s*u,4.39,32.7,.42,.201,steel,M.metal,10,.36)
  }
  // Rear opening of the stage, seen from the north side.
  m.box(0,7.01,-33.39,18.7,15.42,.23,0x413f3b,M.metal)
  for(let i=-8;i<=8;i++)m.box(i*1.061,7.29,-33.51,.977,14.41,.2,0x886553,M.metal)
  block(m,0,14.55,-33.43,20.71,1,.97)
  for(let i=-5;i<=5;i++)m.box(i*2.39,21.23,-33.44,.37,4.6,.31,0x684d40,M.plaster)
}
const metalEdge=0x6a6561
function fountains(world){
  const city=world.city,x=1699,z=1853
  if(city.survey)return southernFountains(world)
  const site=city.site(x,z,24,24,0,3)
  if(!site)return
  const [a,b]=site
  const y=city.land.base(a,b),m=new LandmarkMesh()
  m.post(a,y-.36,b,.96,10.6,limestone,M.marble,48)
  m.post(a,y+.61,b,.029,10.04,0x358db1,M.water,48)
  city.prop('wall',a,b,0,10.52,.68)
  for(let i=0;i<32;i++){
    const t=i*TAU/32,c=Math.cos(t),s=Math.sin(t)
    const p=q=>[a+c*(9.77-5.77*q),y+.54+q*(1-q)*6.31,b+s*(9.77-5.77*q)]
    for(let j=0;j<12;j++)m.tube(p(j/12),p((j+1)/12),.046,.05,0xb7eaff,M.jet,5,false)
    if(i%2==0){
      const x=a+c*3.94,z=b+s*3.94
      m.post(x,y+.67,z,3.8+1.12*(i%4),.132,0x8bcfea,M.jet,8,.029)
      m.post(x,y+.63,z,.06,.231,0xc0e9fa,M.lamp,8)
    }
  }
  world.attachLandmark(a,b,m,18,520,.31)
}
export function auditorium(world){
  const city=world.city
  const site=fitPlot(city,1769,1778,48,68,.204,/padilla|auditorio/i)
  fountains(world)
  if(!site)return
  const [x,z,scale,yaw]=site,y=city.land.base(x,z),m=new LandmarkMesh()
  registerRoom(city,15,site,y,padillaHall)
  entrance(city,15,[1769,1778,.204],site)
  const point=(u,v)=>offset([x,z],u*scale,v*scale,yaw)
  const solid=(u,v,w,d,h)=>city.solid(...point(u,v),w*scale,d*scale,yaw,h*scale)
  solid(0,-2.5,46.6,57.84,16.9)
  solid(0,-24.39,30.23,17.92,25.24)
  for(const s of [-1,1]){
    solid(s*19.06,24.3,9.24,13.63,16)
    for(const u of [6.97,13.72])city.prop('wall',...point(s*u,32.7),0,.237*scale,5)
  }
  m.at(pose(x,y,z,yaw),()=>facade(m))
  fitMesh(m,x,y,z,scale)
  const rng=random(82642)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=(12.61+i*4.09)*s,v=38.66+i*2.7
    const [a,b]=point(u,v)
    if(!city.site(a,b,1.56,1.56,0,0) || city.objectAt(a,b,1.6))continue
    city.prop(i%2?'lamp':'palm',a,b,yaw,i%2?.14:.24,i%2?5.67:10.4+rng()*2)
  }
  world.attachLandmark(x,z,m,76,1270,.54)
}
