import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU, random } from './math.js'
import { masonry, arcadeTop } from './architecture.js'
import { letters } from './lettering.js'

const lime=0xfff5dd,warm=0xe6cfab,stone=0xaf9680,iron=0x323132
function church(m){
  masonry(m,-.25,-1.7,-1.35,18.3,12.4,22.72,lime,M.plaster)
  const middle=-.25,h=14.55
  for(const z of [-12.71,10.02]){
    m.tri([-9.4,10.62,z],[8.9,10.62,z],[middle,h,z],lime,M.plaster)
  }
  for(const side of [-1,1]){
    const x=middle+side*9.67
    m.quad([middle,h,10.49],[x,10.548,10.49],[x,10.548,-13.1],[middle,h,-13.1],0xb77b5e,M.tile,[0,0,4.7,11])
    m.tube([middle,h,10.508],[x,10.55,10.508],.159,.158,warm,M.plaster,6)
    for(let i=0;i<5;i++){
      const d=-10+i*4.2
      m.box(middle+side*9.2,4.62,d,.61,11.46,.54,warm,M.plaster)
      m.box(middle+side*9.185,6.27,d+1.9,.13,5.49,1.27,0x59748b,M.window)
    }
  }
  m.box(middle,2.2,10.12,17.1,5.6,.19,0xe8c5a1,M.plaster)
  m.box(middle,1.968,10.35,4.52,4.299,.29,0x513833,M.bark)
  for(let i=-5;i<=5;i++)m.box(middle+i*.382,2,10.51,.343,4.014,.06,0x865642,M.bark)
  for(const s of [-1,1]){
    m.box(middle+s*5.82,1.87,10.31,2.46,3.98,.31,0x593726,M.bark)
    m.post(middle+s*.18,1.15,10.615,.71,.043,0xc79958,M.metal,6)
  }
  const front=13.17
  for(let i=0;i<=4;i++){
    const u=middle+(i-2)*4.27
    m.box(u,1.323,front-.273,.572,4.32,.594,warm,M.plaster)
    m.box(u,.208,front-.273,.719,1.01,.724,stone,M.ashlar)
    m.box(u,3.25,front-.273,.75,.32,.858,lime,M.plaster)
    if(i<4)arcadeTop(m,u+2.135,3.32,front,1.88,5.5,.51,.197,lime,warm)
  }
  m.box(middle,5.582,11.584,18.36,.259,3.831,lime,M.plaster)
  m.box(middle,5.777,13.246,18.701,.196,.734,0xdfc3a3,M.plaster)
  const glass=[0x944135,0x2488ac,0xe49839,0x385f8a,0x465990,0xb35434]
  const rng=random(827)
  for(let i=-4;i<=4;i++){
    const x=middle+i*1.52,h=5.2-Math.abs(i)*.461
    m.box(x,6.74+h*.5,10.128,1.193,h+.25,.241,0xdec5a1,M.ashlar)
    for(let a=0;a<3;a++)for(let j=0;j<10;j++)
      m.box(x+(a-1)*.321,6.74+h*(j+.5)/10,10.272,.291,h*.091,.052,glass[Math.floor(rng()*6)],M.window)
  }
  m.box(middle,9.43,10.52,.194,5.35,.245,0xf5eddc,M.marble)
  m.box(middle,10.43,10.523,2.831,.188,.243,0xf5eddc,M.marble)
  letters(m,'SAN URBANO',[middle,6.208,10.238],[1,0],7,.825,iron)
  // Open belfry above a narrow staircase, with the bell hung on the yoke.
  m.at(pose(9.14,0,8.231),()=>{
    masonry(m,0,-1.6,0,4.41,15.92,4.598,warm,M.plaster)
    for(let i=0;i<5;i++)m.box(0,2.57+i*2.39,2.33,.293,1.227,.113,0x564f4b,M.window)
    for(const x of [-1.907,1.907])for(const z of [-1.957,1.957])m.box(x,16.53,z,.625,4.789,.65,lime,M.plaster)
    for(const y of [14.256,18.932,19.351])m.box(0,y,0,4.948,.268,5.118,stone,M.ashlar)
    m.box(0,17.383,0,3.9,.312,.437,iron,M.metal)
    m.post(0,15.831,0,1.43,.689,0x675336,M.metal,14,.432)
    m.post(0,15.623,0,.328,.913,0x9a7848,M.metal,18,.663)
    m.ellipsoid(0,15.592,0,.156,.238,.149,iron,M.metal,8,6)
    m.post(0,19.423,0,3.249,.097,iron,M.metal,6)
    m.box(0,21.69,0,1.977,.163,.161,iron,M.metal)
  })
}
function basin(m){
  m.post(0,-.331,0,.646,3.29,warm,M.ashlar,32)
  m.post(0,.302,0,.14,3.431,lime,M.marble,32)
  m.post(0,.436,0,.062,3.106,0x47a7b3,M.water,32)
  m.post(0,.48,0,1.1,.318,stone,M.marble,12,.162)
  m.post(0,1.389,0,.313,.295,lime,M.marble,18,1.271)
  m.post(0,1.698,0,.063,1.276,lime,M.marble,18)
  m.post(0,1.77,0,.93,.091,0xd4f3f1,M.jet,8,.021)
  for(let i=0;i<8;i++){
    const p=t=>[Math.cos(i*TAU/8)*(1.18+1.42*t),1.741+.68*t-1.91*t*t,Math.sin(i*TAU/8)*(1.18+1.42*t)]
    for(let k=0;k<8;k++)m.tube(p(k/8),p((k+1)/8),.035,.035,0xcceef4,M.jet,5,false)
  }
}
export function urbano(world){
  const {city}=world,x=4982,z=-99
  // The documented elements of the square are modelled on the schematic
  // layout. Preserve the actual footprint and centre lines on OSM imports.
  if(city.map.source!=='local')return
  const m=new LandmarkMesh()
  m.at(pose(x,city.land.base(x,z),z),()=>church(m))
  city.solid(x-.25,z-1.23,18.33,22.74,0,14.4)
  city.solid(x+9.14,z+8.23,4.41,4.6,0,19.37)
  for(let i=-2;i<=2;i++)city.prop('wall',x-.25+i*4.27,z+12.91,0,.312,3.361)
  const f=z+30
  m.at(pose(x,city.land.base(x,f),f),()=>basin(m))
  city.prop('wall',x,f,0,3.321,.5)
  for(const s of [-1,1]){
    for(const d of [-8,7]){
      city.prop('palm',x+s*7.26,f+d,0,.279,d>0?12.931:14.762)
      city.prop('bench',x+s*13.19,f+d,s*Math.PI/2,.529,.87)
      city.prop('lamp',x+s*15.3,f+d,0,.1,5.69)
    }
  }
  world.attachLandmark(x,z+7,m,47,976,.76)
}
