import { M, UP } from './mesh.js'
import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { inner, width, length } from './sports-plan.js'

const blue=0x1d51ad,sky=0x438dc8,white=0xf7f6ef,metal=0xa9b8bf,navy=0x184678
const black=0x2a343a,red=0xc34338,ochre=0xc67948
const half=length*.5

// The two semi-circular ends are paved right up to the edge of the
// natural grass. The sprint run-outs reach past both tangencies.
export function athleticsApron(m,gl){
  const cut=56.677
  for(const s of [-1,1]){
    const a=Math.asin((cut-half)/inner)
    const p=(j,r,y)=>{
      const theta=a+(Math.PI-2*a)*j/38
      return [(r===0?0:Math.cos(theta)*r)*s,y,s*(r===0?cut:half+r*Math.sin(theta))]
    }
    for(let i=0;i<38;i++){
      m.tri(p(0,0,.027),p(i,inner,.027),p(i+1,inner,.027),blue,M.rubber,UP)
    }
    // Squared-off ends to the outer straight, including the sprint start.
    for(const dir of [-1,1]){
      const x=dir*(inner+width*4)
      m.floor(x,.012,s*(half+14.391),width*8,28.817,blue,M.lanes,[0,0,8,1])
      if(!gl)for(let i=0;i<=8;i++)m.floor(dir*(inner+i*width),.019,s*(half+14.391),.056,28.822,white,M.stripe)
      m.floor(46.662*dir,.017,s*(half+14.391),.806,28.822,sky,M.rubber)
    }
    for(let i=-1;i<=1;i++)m.floor(3.606*i,.043,s*(cut+.245),3.24,.105,white,M.stripe)
  }
  for(const dir of [-1,1]){
    m.floor(35.515*dir,.018,0,1.842,90.155,sky,M.rubber)
    m.floor(35.518*dir,.021,0,.037,90.155,white,M.stripe)
    for(let i=0;i<=8;i++)m.floor(dir*35.515,.025,11.02*(i-4),1.846,.064,white,M.stripe)
  }
}
function landing(m){
  m.box(0,.333,0,6.677,.604,5.721,0x596573,M.metal)
  m.box(0,.597,0,6.536,.964,5.584,0x1d5794,M.cloth)
  for(const q of [-1,1]){
    m.box(0,.757,q*2.844,6.689,.738,.14,white,M.cloth)
    m.box(q*3.351,.709,0,.087,.871,5.698,white,M.cloth)
    for(let j=0;j<6;j++){
      const y=.468+.112*j
      m.box(3.367*q,y,2.788,.113,.108,.172,j%2?black:0xfdbf16,M.plaster)
      m.box(3.296*q,y,2.889,.148,.108,.085,j%2?black:0xfdbf16,M.plaster)
    }
    m.box(q*3.586,.821,-1.774,.122,1.483,.194,metal,M.metal)
    m.box(q*3.586,.123,-1.778,.462,.218,2.263,navy,M.metal)
    m.post(q*3.586,.319,-1.774,5.247,.05,white,M.metal,9)
    m.post(q*3.586,2.141,-1.774,1.511,.058,navy,M.metal,8)
    for(let j=0;j<7;j++)m.box(q*3.586,2.337+.181*j,-1.835,.093,.017,.03,white,M.plaster)
    m.post(q*3.586,5.481,-1.774,.216,.061,0xf26326,M.metal,8)
    for(const s of [-1,1]){
      const x=q*1.584
      m.box(x,.639,s*2.941,.044,.896,.029,metal,M.metal)
    }
  }
  m.box(0,1.163,0,6.777,.158,5.899,0xdedfdc,M.cloth)
  for(let j=-1;j<=1;j++)m.box(0,1.243,j*1.472,6.689,.021,.036,0xcbcfcf,M.cloth)
  letters(m,'ALMERÍA',[.076,.759,2.935],[1,0],2.425,.541,navy)
}
function sector(m,x,z,r=1.09){
  m.post(x,.032,z,.019,r+.094,0xe4c4a4,M.plaster,40)
  m.post(x,.051,z,.014,r,ochre,M.plaster,40)
  for(const s of [-1,1])m.floor(x+s*(r+.396),.054,z,.671,.038,white,M.stripe)
}
function trolley(m,turn){
  m.at(pose(0,0,0,turn),()=>{
    for(const s of [-1,1]){
      m.box(.69*s,.271,0,.081,.099,2.138,metal,M.metal)
      m.box(0,.275,.944*s,1.414,.111,.075,metal,M.metal)
      for(const d of [-1,1]){
        const v=d*.935
        m.post(.691*s,.27,v,.427,.021,metal,M.metal,6)
        m.tube([.691*s-.066,.16,v],[.691*s+.066,.16,v],.128,.128,black,M.rubber,9)
      }
    }
    for(let j=0;j<8;j++){
      const v=-.811+j*.154
      for(const s of [-1,1]){
        m.box(s*.566,.735,v,.045,.821,.056,white,M.metal)
        m.box(s*.566,.36,v+.341,.054,.072,.756,navy,M.metal)
      }
      m.box(0,1.143,v,1.226,.112,.049,white,M.metal)
      for(const u of [-.46,-.151,.151,.46])m.box(u,1.143,v,.157,.109,.055,navy,M.metal)
    }
  })
}
function throwingCage(m){
  const point=(i,y)=>[Math.cos(i+.1)*3.902,y,Math.sin(i+.1)*3.902]
  const grid=0x34716c
  for(let i=0;i<=5;i++){
    const [u,,v]=point(i,0)
    m.post(u,.069,v,5.922,.057,metal,M.metal,8)
    m.post(u,.018,v,.229,.145,0xbfb5ae,M.plaster,8)
    if(i===5)continue
    for(const h of [.188,5.865])m.tube(point(i,h),point(i+1,h),.023,.024,grid,M.cloth,5,false)
    const [x,,z]=point(i+1,0)
    for(let k=0;k<23;k++){
      const a=k/23,p=u+(x-u)*a,q=v+(z-v)*a
      m.quad([p,.162,q],[p+.02,.162,q+.018],[p+.02,5.861,q+.018],[p,5.861,q],grid,M.cloth)
    }
    for(let j=0;j<32;j++){
      const y=.169+j*.177
      m.quad(point(i,y),point(i+1,y),point(i+1,y+.024),point(i,y+.024),grid,M.cloth)
    }
  }
  m.post(0,.022,0,.019,3.994,0x4d9089,M.rubber,36)
  sector(m,0,0,1.207)
}
export function fieldEvents(m,city,t){
  const pt=(u,v)=>offset([t.x,t.z],u,v,t.yaw)
  const gear=(u,v,turn,w,d,h,draw)=>{
    m.at(pose(u,0,v,turn),()=>draw(m))
    city.solid(...pt(u,v),w,d,t.yaw+turn,h)
  }
  gear(17.92,-67.756,-1.544,6.891,5.942,1.243,landing)
  for(const x of [-3.592,3.592]){
    const p=offset([17.92,-67.756],x,-1.774,-1.544)
    city.prop('wall',...pt(...p),0,.072,5.669)
  }
  const laneZ=-67.706
  m.floor(-1.337,.045,laneZ,34.121,1.231,0x2a66bc,M.rubber)
  for(const s of [-1,1])m.floor(-1.337,.049,laneZ+s*.629,33.933,.053,white,M.stripe)
  m.floor(14.316,.064,laneZ,.183,1.249,white,M.stripe)
  sector(m,24.274,-62.741,.962)
  sector(m,24.378,-60.518,.964)
  sector(m,-23.24,61.166,.986)
  gear(24.77,60.759,.273,7.428,6.887,1.532,throwingCage)
  for(const [u,v,t] of [[-13.442,64.57,.456],[10.23,57.76,-.28],[-7.272,75.218,.227],[-4.976,74.632,.063],[7.756,74.444,-.117]]){
    gear(u,v,t,1.517,2.196,1.238,m=>trolley(m,0))
  }
  for(let i=0;i<9;i++){
    const angle=i*TAU/9
    const u=-18.974+3.31*Math.cos(angle),v=-60.279+2.03*Math.sin(angle)
    m.post(u,.024,v,.271,.118,i%2?red:0xff7c1d,M.plaster,7,.044)
    m.post(u,.151,v,.065,.097,white,M.plaster,7,.069)
    m.box(u,.051,v,.261,.046,.263,red,M.plaster)
  }
}
