import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { plant } from './landscape.js'
import { promenade } from './paseantes.js'
import { sheet } from './precinct.js'

const white=0xf5f5ee,light=0xe6e1d8,iron=0x464e52,bronze=0x744f46
const glass=0x374e5b,concrete=0xbeb9ad,steel=0x99a3a6
export const hallSite=[1065.2,-653.727,1.011,-.18]

function ribbon(m,x,y,z,width,height,count){
  const step=width/count
  m.box(x,y,z,width,height,.116,glass,M.window)
  for(let i=0;i<=count;i++)m.box(x+(i-count*.5)*step,y,z+.078,.061,height+.087,.124,white,M.metal)
  for(const s of [-1,1])m.box(x,y+s*height*.505,z+.098,width+.153,.089,.111,light,M.metal)
}

export function moisesShell(m,doors){
  const w=30.37,d=25.14,h=15.67
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.box(0,9.878,d-.48,w*2,11.616,.867,white,M.metal)
      m.box(0,h,d-.028,w*2,.193,.198,iron,M.metal)
      for(let j=0;j<7;j++){
        m.box(0,h-1.482*(j+1),d-.033,w*2,.039,.037,0xbab9ad,M.metal)
        for(let i=-6;i<=6;i++)m.box(i*4.85,h-.742-1.482*j,d-.029,.022,1.473,.029,0xd4d3c9,M.metal)
      }
      ribbon(m,4.889,8.483,d,40.377,.913,35)
      ribbon(m,1.784,4.874,d,53.113,1.112,35)
      for(const q of [-1,1])
        m.box(q*16.81,1.91,d-.266,26.892,4.86,.697,light,M.ashlar)
      doors(m,true)
      m.box(0,4.051,d+.984,16.873,.292,3.966,white,M.metal)
      for(const q of [-1,1]){
        m.box(q*5.312,3.88,d+.939,2.411,.111,.193,0xffedc4,M.lamp)
        // The break between the concrete walls is the walkable entrance.
        m.box(q*16.856,2.548,d+1.084,26.732,6.21,.519,light,M.plaster)
        m.box(q*16.856,5.641,d+1.18,26.75,.113,.591,stoneTop,M.marble)
        for(let i=0;i<8;i++)m.box(q*(3.74+i*3.648),2.85,d+1.354,.029,5.641,.043,0xc0bcb2,M.plaster)
      }
      m.box(0,3.66,d+2.982,6.827,.62,.105,0x3c4650,M.metal)
      letters(m,'PABELLÓN MOISÉS RUIZ',[0,3.699,d+3.056],[1,0],5.967,.377,white,null,M.signLED)
      // Dark raised lettering across the upper left-hand corner of the white facade.
      const copy='DIPUTACIÓN DE ALMERÍA · PABELLÓN MOISÉS RUIZ'
      letters(m,copy,[-13.769,14.548,d+.063],[1,0],28.219,1.153,0x503035)
      m.box(-27.282,8.439,d+.018,6.142,1.956,.183,bronze,M.metal)
      m.box(-27.652,7.194,d+.933,7.412,.388,2.201,white,M.marble)
      for(let j=0;j<6;j++)m.post(-31.306+j*1.446,7.341,d+1.976,1.128,.029,iron,M.metal,6)
      m.box(-27.683,8.518,d+1.984,7.296,.087,.074,steel,M.chrome)
      m.box(-27.683,7.929,d+1.977,7.171,.709,.033,0x758289,M.window)
    })
    m.at(pose(0,0,0,-s*Math.PI/2),()=>{
      m.box(0,7.249,w-.263,d*2,16.797,.615,white,M.metal)
      for(let i=0;i<9;i++)m.box(0,15.28-i*1.379,w+.048,d*2,.042,.034,0xc4c6bf,M.metal)
      m.box(0,8.352,w+.081,2*d,2.385,.145,0xa06c59,M.metal)
      ribbon(m,-1.114,8.556,w+.159,43.156,1.71,21)
      ribbon(m,-1.114,5.756,w+.036,43.156,2.484,24)
      m.box(0,7.182,w+1.139,d*2+4.033,.337,2.679,light,M.marble)
      m.box(0,8.53,w+2.419,2*d+4.046,.078,.078,steel,M.metal)
      for(let j=-12;j<=12;j++)m.post(j*2.235,7.316,w+2.419,1.208,.036,iron,M.metal,6)
      m.box(0,7.88,w+2.422,d*2+4,.684,.038,0x788591,M.window)
      m.box(0,2.015,w+.312,2*d,5.013,.751,light,M.plaster)
      m.box(-17.28,1.436,w+.712,7.513,3.418,.207,0x24272b,M.metal)
      for(let i=0;i<12;i++)m.box(-17.28,3.226-.275*i,w+.821,7.404,.06,.044,0x373c3c,M.metal)
    })
  }
  m.box(0,h+.053,0,61.228,.255,50.647,0xdbe0d9,M.metal)
  // Daylight slots over the two tiers of blue seats.
  for(let k=-2;k<=2;k++)for(const s of [-1,1]){
    m.box(k*10.48,h+.351,s*9.163,7.175,.626,3.776,steel,M.metal)
    m.box(k*10.48,h+.721,s*9.163,7.023,.147,3.629,0xc6ddde,M.window)
    m.box(k*10.48,h-.17,s*9.163,7.024,.216,3.613,0xe1e7eb,M.light)
  }
}
const stoneTop=0xdedbcf

export function outsideMoises(world,y){
  const {city}=world,m=new LandmarkMesh()
  const [x,z,,a]=hallSite,p=(u,v)=>offset([x,z],u,v,a)
  const place=city.entrances.get(51)
  Object.assign(place,{access:p(-.51,52.711),face:p(-.125,17.53),pitch:-.178,
    carAccess:p(-14.18,56.46),roadside:[...p(-7.12,26.388),-.172]})
  const base=(u,v)=>city.land.base(...p(u,v))
  for(const u of [-31.66,-24.76,-17.32,-10.51,-6.62,6.517,12.7,18.55,25.39,32.28]){
    const v=41.815+Math.sin(u)*.347,pt=p(u,v)
    const h=8.294+Math.sin(u*1.23)*1.6
    if(plant(city,...pt,'palm',h)){
      m.at(pose(pt[0],base(u,v),pt[1],a),()=>{
        m.box(0,-.076,0,2.19,.224,2.11,stoneTop,M.marble)
        m.floor(0,.044,0,1.847,1.794,0x988663,M.dirt)
      })
    }
  }
  for(const side of [-1,1]){
    for(const u of [10.163,22.578,30.318])plant(city,...p(u*side,46.116),'bench',1.8,a)
    for(const u of [8.44,28.161])plant(city,...p(u*side,49.172),'lamp',7.46)
    const w=26.693,v=37.44
    for(let i=0;i<11;i++){
      const u=side*(4.242+i*w/10),pt=p(u,v)
      m.post(pt[0],base(u,v)-.308,pt[1],2.451,.045,iron,M.metal,5)
    }
    const a0=p(4.242*side,v),an=p(30.935*side,v)
    for(const b of [.153,2.161])
      m.tube([a0[0],y+b,a0[1]],[an[0],y+b,an[1]],.033,.033,metalFence,M.metal,6)
    // Slender perimeter guardrails, leaving the central ramp unobstructed.
    m.at(pose(a0[0],y,a0[1],a),()=>{
      for(let i=0;i<=127;i++)sheet(m,i*.21*side,-.55,0,.048,2.707,metalFence)
    })
    city.solid(...p(17.569*side,v),26.715,.104,a,2.21)
  }
  for(let j=0;j<4;j++){
    const u=32.88+j*1.74,v=36.123
    const pt=p(u,v)
    m.post(pt[0],base(u,v)-.45,pt[1],12.603,.078,light,M.metal,8,.051)
    city.prop('wall',...pt,0,.079,12.21)
  }
  const b=p(1.472,44.089)
  promenade(city,b[0],(x,z)=>city.land.base(x,z)-.089,b[1],a,38,1.025,[[1,4,1.32],[26,1,1.25],[27.58,2,1.25],[58.271,7,1.32]])
  world.attachLandmark(x,z,m,64,507,.104)
}
const metalFence=0x858d90
