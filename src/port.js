import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pick, pose, random } from './math.js'
import { letters } from './lettering.js'

const white=0xefe9dc,navy=0x28455d,steel=0x747f85
const palette=[0x336777,0x275383,0xb1533c,0xa44736,0xafa79a,0x388576,0x467c8f,0xcd7947]
function boxcar(outer,m,x,y,z,yaw,paint){
  const transform=pose(x,y,z,yaw)
  outer.at(transform,()=>outer.box(0,1.29,0,12.11,2.52,2.4,paint,M.metal))
  m.at(transform,()=>{
    const dark=tint(paint,.62),light=tint(paint,1.3)
    for(const s of [-1,1]){
      for(let j=0;j<20;j++){
        const x=-5.71+.596*j
        m.quad([x-.096,.12,s*1.219],[x+.096,.12,s*1.219],[x+.096,2.46,s*1.219],[x-.096,2.46,s*1.219],dark,M.metal)
      }
      for(const h of [.094,2.489])m.box(0,h,s*1.224,12.17,.113,.091,light,M.metal,false)
      for(const t of [-1,1]) {
        m.box(6.018*t,1.301,s*1.225,.113,2.58,.084,light,M.metal,false)
        m.box(6.09*t,1.296,.48*s,.075,2.58,.055,0xa1a3a1,M.metal,false)
      }
    }
  })
}
function terminal(m,w,d,modern){
  const h=modern?10.3:7.6
  m.box(0,h/2-.24,0,w,h+.7,d,modern?white:0xd9d3c5,M.plaster)
  m.box(0,.82,0,w+.12,1.69,d+.135,navy,M.plaster)
  const n=Math.floor(w/7)
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      m.box(x,2.06,s*(d/2+.088),4.6,4.1,.12,modern?0x344c56:0xb8bcbb,modern?M.glass:M.metal,false)
      m.box(x,5.72,s*(d/2+.079),5.41,1.46,.091,0x395265,M.glass,false)
      m.box(x+3.1,h*.5,s*(d*.5+.17),.36,h,.29,white,M.plaster,false)
      if(!modern){
        for(let l=0;l<9;l++)m.box(x,.4+l*.42,s*(d*.5+.167),4.55,.047,.03,steel,M.metal,false)
      }
    }
    const a=s*w*.5
    m.box(a,h*.64,0,.138,1.71,d*.72,0x49657b,M.glass,false)
    const v=s*(d*.5+1.36),u=w*.5+1
    m.quad([-u,h,v],[u,h,v],[u,h+2.42,0],[-u,h+2.42,0],modern?0xcbd6d6:steel,M.metal)
    m.box(0,h,v,w+2.1,.48,.34,navy,M.metal,false)
    for(const end of [-1,1]){
      m.tri([u*end,h,v],[u*end,h,0],[u*end,h+2.42,0],0xb0bec2,M.metal)
    }
    if(modern){
      m.box(0,8.35,s*(d*.5+.23),w+.2,2.22,.26,navy,M.metal,false)
      letters(m,'PUERTO DE ALMERÍA',[0,8.35,s*(d*.5+.388)],[s,0],w*.68,2.23)
      m.box(0,4.6,s*(d*.5+1.67),w+1.7,.28,4.28,white,M.plaster,false)
    }
  }
}

export function port(world){
  const city=world.city,map=city.map,land=city.land
  const m=new LandmarkMesh(),r=random(315)
  // Port service buildings. Retain the footprints of imported warehouses.
  if(map.source==='local'){
    for(const [x,z,w,d,yaw,modern] of [
      [-1596,537,104,28,-.143,false],[-1471,580,97,32,-.143,false],
      [-1397,449,82,28,-.158,false],[-1088,435,129,24,-.078,false],
      [-658,522,108,38,.44,true],[-524,604,80,31,.45,false],[-199,701,83,29,.57,true],
      [-383,869,75,27,-1.12,false],[-134,817,68,23,.56,false],[-1119,807,79,20,-.057,false]
    ]){
      if(!city.site(x,z,w+2,d+2,yaw,0))continue
      city.solid(x,z,w,d,yaw,modern?11:8)
      const building=new LandmarkMesh()
      building.at(pose(x,land.base(x,z),z,yaw),()=>terminal(building,w,d,modern))
      world.attachLandmark(x,z,building,w*.57,1420,.19)
    }
    for (const [x0,z0,yaw,count,rows] of [[-881,566,.082,6,6],[-711,642,.459,7,10],
      [-1131,546,.006,12,5],[-1332,824,-.062,16,5],[-1719,593,-.199,5,4],
      [-319,713,.57,9,4],[-301,909,.527,4,7],[-573,509,.421,7,4]]) {
      // Only the coloured boxes contribute to the distant silhouette. Resolve
      // corrugations and door bars for the stacks nearest to the player.
      const detail=new LandmarkMesh(),outer=new LandmarkMesh()
      for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
        if(r()>.84)continue
        const [x,z]=offset([x0,z0],(i-(count-1)*.5)*13.41,(j-(rows-1)*.5)*3.48,yaw)
        if(!city.site(x,z,12.3,2.6,yaw,0))continue
        const n=r()>.6?2:1,base=land.base(x,z)-.1
        city.solid(x,z,12.16,2.41,yaw,n*2.6)
        for(let k=0;k<n;k++)boxcar(outer,detail,x,base+k*2.59,z,yaw,pick(r,palette))
      }
      if(outer.count){
        const radius=Math.hypot(count*6.71,rows*1.75)
        world.attachLandmark(x0,z0,outer,radius,1580,.08)
        world.attachLandmark(x0,z0,detail,radius,radius+112,.08,false)
      }
    }
  }
  for(const [x,z] of [[-927,680],[-1032,818],[-574,540],[-445,895],[-158,790],[-208,1000],[-1510,623],[-457,620]]){
    if(land.water(x,z) || city.net.surface(x,z,1.8) || city.buildingAt(x,z,1))continue
    const base=land.base(x,z)
    m.post(x,base-.5,z,22,.24,steel,M.metal,6,.127)
    m.box(x,base+21,z,3.8,1.05,.44,steel,M.metal)
    for(const s of [-1,1])for(let i=-1;i<=1;i++)m.box(x+i*1.2,base+21,z+s*.24,1.06,.87,.07,0xffedc9,M.lamp)
    city.prop('wall',x,z,0,.24,22)
  }
  if(m.count)world.attachLandmark(-803,598,m,1080,2250,.08)
}

// Extra canopy and boarding platforms for the local interpretation of the station.
export function platforms(world){
  const {city}=world,land=city.land
  if(city.map.source!=='local')return
  const m=new LandmarkMesh(),angle=-.366
  for(const side of [-1,1]){
    const [x,z]=offset([881,539],0,side*7.7,angle)
    m.at(pose(x,land.base(x,z),z,angle),()=>{
      const point=(u,v)=>offset([x,z],u,v,angle)
      for(let j=0;j<14;j++){
        const d=(j-6.5)*14
        const [xx,zz]=point(d,0)
        if(city.net.surface(xx,zz,8) || city.buildingAt(xx,zz,6))continue
        const y=land.base(xx,zz)-land.base(x,z)
        m.box(d,y,0,14.01,.44,8.61,0xe1d5bc,M.tile)
        m.box(d,y+.233,-side*3.67,14.01,.016,.29,0xffc326,M.stripe)
        for(const t of [-1,1]){
          m.post(d,y+.2,t*2.12,4,.125,0x596875,M.metal,6)
          const [u,v]=point(d,t*2.12)
          if(!city.net.surface(u,v,1.41))city.prop('wall',u,v,0,.14,4)
        }
        m.box(d,y+4.29,0,14.09,.24,9.1,white,M.metal)
        m.box(d,y+4.25,-side*4.53,14.1,.37,.11,navy,M.metal)
        if(j%3===0) {
          m.box(d,y+3.53,-side*1.96,3.5,.85,.16,navy,M.metal)
          letters(m,'ALMERÍA',[d,y+3.51,-side*2.06],[-side,0],3.24,.754)
        }
      }
    })
  }
  world.attachLandmark(881,539,m,160,1190,.24)
}
