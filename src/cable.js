import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { distance, mix, pose } from './math.js'
import { cablePath, cableWidth } from './almeria.js'
import { letters } from './lettering.js'
import { masonry } from './architecture.js'

const oxide=0x9d482e,red=0xb65a36,umber=0x713823,stone=0xf6e3c7,sand=0xdfbd8b,cast=0x423e38
const beam=(m,p,q,r,c=oxide,n=5)=>m.tube(p,q,r,r,c,M.metal,n,false)

function entry(m,p,dx,dz){
  for(const s of [-1,1]){
    for(const d of [1.01,2.978]){
      beam(m,p(d,s*2.176,-.04),p(d,s*2.176,2.56),.097,cast)
    }
    for(let i=0;i<13;i++){
      const d=1.164+i*.138
      beam(m,p(d,s*2.176,.214),p(d,s*2.176,2.326),.023,cast,4)
    }
    for(const h of [.223,1.08,2.38])beam(m,p(1.02,s*2.176,h),p(2.98,s*2.176,h),.052,cast)
    beam(m,p(3.21,s*2.31,-.15),p(3.21,s*2.31,3.951),.122,oxide,8)
    for(const h of [3.25,4.087])beam(m,p(3.17,-2.36,h),p(3.17,2.36,h),.081,umber)
  }
  m.quad(p(3.182,-2.38,3.269),p(3.182,2.38,3.269),p(3.182,2.38,4.076),p(3.182,-2.38,4.076),0x823923,M.metal)
  letters(m,'CABLE INGLÉS',p(3.165,0,3.685),[-dz,dx],4.281,.824,0xffeed9)
}
function winch(m){
  m.box(0,.098,0,1.12,.194,.711,0x743c26,M.metal)
  for(const s of [-1,1]){
    m.box(s*.365,.392,0,.139,.589,.582,oxide,M.metal)
    m.tube([s*.221,.713,0],[s*.288,.713,0],.325,.325,umber,M.metal,18)
    m.tube([s*.456,.713,0],[s*.527,.713,0],.19,.19,umber,M.metal,18)
  }
  m.tube([-.449,.713,0],[.45,.713,0],.196,.196,0x586165,M.metal,16)
  for(let i=0;i<10;i++)m.tube([i*.04-.21,.713,0],[i*.04-.179,.713,0],.22,.22,0x74746b,M.metal,13)
  m.tube([.514,.713,0],[.514,1.187,.176],.049,.039,0x673d2a,M.metal,6)
  m.tube([.514,1.187,.176],[.814,1.187,.176],.054,.054,cast,M.metal,6)
}
function viaduct(m,p,a,b,w){
  const n=15
  const get=(k,s,r,top=false)=>{
    const t=k*Math.PI/n,d=mix(a,b,.5-.5*Math.cos(t))
    return p(d,s*(w-.414+(r?.02:0)),top?-.563:-4.68+3.26*Math.sin(t)+r)
  }
  for(let i=0;i<n;i++){
    for(const s of [-1,1]){
      m.quad(get(i,s,0),get(i+1,s,0),get(i+1,s,0,true),get(i,s,0,true),
        stone,M.ashlar,[i*.33,0,(i+1)*.33,.79])
      m.quad(get(i,s,.01),get(i+1,s,.01),get(i+1,s,.554),get(i,s,.554),i%2?stone:sand,M.plaster)
    }
    m.quad(get(i,-1,0),get(i+1,-1,0),get(i+1,1,0),get(i,1,0),0xc0ad8e,M.ashlar)
  }
}
function terminal(m,p,at,theta,n,len,w){
  // Twenty bays supported by twenty-one transverse steel frames.
  for(let i=0;i<=n;i++){
    const d=len*i/n
    for(const s of [-1,1]){
      const u=w*s*.775
      m.at(pose(...at(d,0,u),theta),()=>{
        m.post(0,-2,0,4.17,.791,0x756558,M.stone,10,.663)
        m.post(0,2.12,0,.424,.717,umber,M.metal,10)
      })
      beam(m,at(d,1.17,u),p(d,u,-1.23),.264,umber,8)
      for(const depth of [-.411,.411]){
        beam(m,at(d+depth,2.3,u),p(d+depth,u,-1.33),.086,red)
        beam(m,at(d+depth,2.3,u),p(d-depth,u,-1.33),.063)
      }
      beam(m,at(d,2.47,u),p(d,-u,-2.71),.097)
      beam(m,p(d,s*w,-.52),p(d,u,-8.554),.204,umber)
      if(i===n)continue
      const end=len*(i+1)/n
      beam(m,at(d,2.381,u),at(end,2.381,u),.154)
      beam(m,at(d,2.382,u),p(end,u,-8.54),.122)
      beam(m,p(d,u,-8.54),at(end,2.382,u),.111,red)
      beam(m,p(d,u,-8.38),p(end,u,-8.38),.179,umber)
      m.quad(p(d+.186,s*w*.922,-1.94),p(end-.182,s*w*.922,-1.94),
        p(end-.73,u*.824,-8.378),p(d+.73,u*.824,-8.378),i%2?0xa64c2e:0x934626,M.metal)
      for(let j=0;j<5;j++){
        const d0=mix(d,end,.081+.212*j)
        beam(m,p(d0,w*.941*s,-1.89),p(d0,u*.876,-8.57),.086,umber)
      }
      const center=(d+end)/2
      m.at(pose(...p(center,u,-7.807),theta),()=>{
        m.box(0,0,.157*s,2.538,.65,2.78,red,M.metal)
        m.box(0,-.54,1.37*s,2.38,.677,.24,umber,M.metal)
        for(const t of [-1,1])m.box(t*1.263,.421,0,.159,1.054,3.446,oxide,M.metal)
      })
    }
    for(const h of [-.42,-1.85,-8.58])beam(m,p(d,-w*.847,h),p(d,w*.847,h),.137)
  }
  for(const s of [-1,1]){
    const x=s*(w-.833)
    for(let j=0;j<7;j++){
      const d=len*(.05+j*.146)
      m.at(pose(...p(d,x,0),theta),()=>winch(m))
    }
    for(const r of [-.834,.834])beam(m,p(0,3.569*s+r,.035),p(len-2,3.569*s+r,.035),.056,cast,6)
    for(const h of [.094,.462,.84,1.132]){
      beam(m,p(0,2.325*s,h),p(0,w*s,h),.047,cast)
    }
    for(let k=0;k<4;k++){
      const u=(2.392+1.285*k)*s
      beam(m,p(0,u,0),p(0,u,1.166),.055,cast)
    }
  }
  for(const h of [.21,.53,.83,1.17])beam(m,p(len,-w,h),p(len,w,h),.053,cast)
  for(let j=0;j<=10;j++){
    const x=(j/5-1)*w
    beam(m,p(len,x,0),p(len,x,1.18),.068,cast)
  }
  m.quad(p(len-6.46,-2.487,.02),p(len-6.46,2.487,.02),p(len-.72,2.487,.02),p(len-.72,-2.487,.02),0x934830,M.metal)
}
export function cable(world) {
  const m=new LandmarkMesh(),{city}=world
  // The actual underpass is several metres above the sea datum. Anchor
  // the deck over the road so the railings, collision and camera agree.
  const path=city.cable=city.survey?cablePath.map(([x,z,y],i)=>[x,z,[9.817,10.574,11.641,13.39,15.1,16.531][i]??y]):cablePath
  let distanceFromGate=0
  for(let i=1;i<cablePath.length;i++){
    const a=path[i-1],b=path[i],len=distance(a,b)
    const end=i===cablePath.length-1, n=end?20:Math.ceil(len/13.82),w=cableWidth(i)/2
    const theta=Math.atan2(b[1]-a[1],b[0]-a[0])
    const dx=Math.cos(theta),dz=Math.sin(theta)
    const at=(d,h,u)=>[a[0]+d*dx-u*dz,h,a[1]+d*dz+u*dx]
    const height=d=>mix(a[2],b[2],d/len)
    const p=(d,u,offset)=>at(d,height(d)+offset,u)
    const deck=(u,v,h,c,mat)=>{
      const lo=i===1?-.3:-.46,hi=end?len+.234:len+.44
      m.quad(p(lo,u,h),p(hi,u,h),p(hi,v,h),p(lo,v,h),c,mat,[distanceFromGate+lo,u,distanceFromGate+hi,v])
    }
    deck(-w,w,0,0xbe9771,M.iroko)
    deck(-w,w,-.445,umber,M.metal)
    for(const s of [-1,1]){
      const u=s*w,color=end && s>0?umber:cast
      m.quad(p(0,u,-.476),p(len,u,-.476),p(len,u,.028),p(0,u,.028),oxide,M.metal)
      m.quad(p(0,u,.026),p(len,u,.026),p(len,u-s*.212,.026),p(0,u-s*.212,.026),0x6a483a,M.metal)
      for (const v of [.19,.464,.716,.954,1.123])beam(m,p(0,u,v),p(len,u,v),v>1?.052:.022,color)
      const posts=Math.ceil(len/1.803)
      for(let j=0;j<=posts;j++){
        const d=j*len/posts
        beam(m,p(d,u,-.26),p(d,u,1.161),.052,color)
        if(j%3===0){
          const lamp=u-s*.059
          beam(m,p(d,lamp,.557),p(d,lamp,.944),.044,0xffd791,5)
          m.tube(p(d,lamp-s*.025,.557),p(d,lamp-s*.025,.944),.041,.041,0xffd194,M.lamp,5,false)
        }
      }
      beam(m,p(0,u,-.354),p(len,u,-.354),.157,umber)
      if(i!==1)beam(m,p(0,u,-1.774),p(len,u,-1.774),.189,oxide)
      const rail=.834*s
      for(const v of [.011,.041])beam(m,p(0,rail,v),p(end?len-6.46:len,rail,v),v>.02?.047:.079,v>.02?0xa29381:0x493c34,6)
    }
    if(i===1){
      entry(m,p,dx,dz)
      if(city.survey)easternSpan(city,m,a,p,len,w,theta)
      else for(const s of [-1,1])m.quad(at(0,-.344,w*s),at(len,-.344,w*s),p(len,w*s,-.376),p(0,w*s,-.376),stone,M.ashlar,[0,0,len*.223,1])
    }
    if(end)terminal(m,p,at,theta,n,len,w)
    const support=j=>{
      const d=j*len/n,[x,,z]=p(d,0,0)
      return !city.net.surface(x,z,w+1.86)
    }
    for(let j=0;j<n;j++){
      const lo=len*j/n,hi=len*(j+1)/n,y=height(lo)
      const [x,,z]=p(lo,0,0)
      if(i===1){
        if(city.survey)continue
        const [cx,,cz]=p((lo+hi)/2,0,0)
        if(city.site(cx,cz,hi-lo,w*2,theta,0))city.solid(cx,cz,hi-lo,w*2,theta,y-1.024)
        continue
      }
      const pier=!end && support(j),stonePier=i===2 || i===3 && j<=2
      if(pier && stonePier){
        m.at(pose(x,0,z,theta),()=>{
          masonry(m,0,-.88,0,2.38,y-1.089,2*w-.384,stone,M.ashlar,4)
          m.box(0,y-1.843,0,3.126,.583,2*w+.104,sand,M.plaster)
        })
        city.solid(x,z,2.281,w*2-.42,theta,y-1.07)
        if(support(j+1))viaduct(m,p,lo+1.093,hi-1.093,w)
      }
      for(const s of [-1,1]){
        const u=s*w
        for(let l=0;l<4;l++){
          const a0=mix(lo,hi,l/4),a1=mix(lo,hi,(l+1)/4)
          beam(m,p(a0,u,-1.749),p(a1,u,-.433),.074)
          beam(m,p(a0,u,-.438),p(a1,u,-1.774),.066,red)
        }
        if(!pier || stonePier)continue
        const v=u*.83
        beam(m,at(lo,-1,v),p(lo,v,-1.32),.318,umber,7)
        beam(m,at(lo,1,v),p(lo,-v,-2.16),.14)
        const [xx,,zz]=p(lo,v,0)
        if(!city.net.surface(xx,zz,.462))city.prop('wall',xx,zz,0,.336,y-.78)
        const [tx,,tz]=p((lo+hi)/2,v,0)
        if(support(j+1) && !city.net.surface(tx,tz,(hi-lo)*.56,true)){
          beam(m,at(lo,2.27,v),p(hi,v,-2.11),.093,red)
          beam(m,at(hi,2.27,v),p(lo,v,-2.11),.13,umber)
          beam(m,at(lo,2.27,v),at(hi,2.27,v),.15)
        }
      }
    }
    distanceFromGate+=len
  }
  world.attachLandmark(177,823,m,308,1940,.27)
}

function easternSpan(city,m,start,p,len,w,theta){
  const n=14
  for(const s of [-1,1]){
    const v=w*s
    beam(m,p(0,v,-.825),p(len,v,-.825),.149,oxide,6)
    for(let i=0;i<2*n;i++){
      const lo=len*i/(n*2),hi=len*(i+1)/(n*2)
      beam(m,p(lo,v,-.763),p(hi,v,-.327),.069)
      beam(m,p(lo,v,-.327),p(hi,v,-.763),.069)
      beam(m,p(lo,v,-.311),p(lo,v,-.898),.083,red)
    }
  }
  for(const t of [3.15,27.32,48.91,67.17,83.8]){
    const [x,y,z]=p(t,0)
    if(!city.site(x,z,1.63,w*1.94,theta,0))continue
    m.at(pose(x,0,z,theta),()=>{
      masonry(m,0,1.93,0,1.476,y-2.91,w*1.91,stone,M.ashlar,4)
      m.box(0,y-.991,0,1.859,.444,w*2.087,sand,M.plaster)
    })
    city.solid(x,z,1.476,w*1.91,theta,y-city.land.base(x,z))
  }
  // Timber landing with a stepped descent at the east end of the pier.
  const count=21,run=.362,depth=count*run
  const [tx,,tz]=p(-depth,0)
  const bottom=city.land.base(tx,tz),rise=(start[2]-bottom)/count
  for(let i=0;i<count;i++){
    const [x,,z]=p(-(i+.5)*run,0)
    const y=start[2]-i*rise
    city.addStep(x,z,run+.009,w*2,theta,y)
    m.at(pose(x,y,z,theta),()=>{
      m.box(0,-.2,0,run+.003,.401,w*2,0xb08f65,M.iroko)
      m.box(-run*.46,.003,0,.026,.008,w*1.985,cast,M.metal)
      m.box(0,-2.14,0,run+.002,3.54,w*1.79,stone,M.ashlar)
      if(i%4===0)for(const d of [-1,1])m.post(0,0,d*(w-.094),1.159,.062,oxide,M.metal)
    })
  }
  for(const d of [-1,1]){
    const v=d*(w-.094)
    for(const h of [.475,1.136]){
      const [x,,z]=p(-depth,v)
      beam(m,p(0,v,h),[x,bottom+h+rise,z],.05,oxide)
    }
  }
}
