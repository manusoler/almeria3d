import { places } from './almeria.js'
import { M,Mesh,tint } from './mesh.js'
import { distance,inside,len2,mix,offset,pose,random,TAU } from './math.js'
import { bank,bridge,island,localBridge,shore } from './lago-plan.js'
import { bandstand } from './templete.js'
import { promenade } from './paseantes.js'

const iron=0x465252,limestone=0xe7dccc,dark=0x4e3b2a,wood=0x835634
const height=x=>.124+.198*(1-(x/bridge.half)**2)
const arch=x=>.76+5.33*(1-(x/bridge.half)**2)

function footbridge(city,m,y){
  const {x,z,a,half}=bridge
  m.at(pose(x,y,z,a),()=>{
    for(let i=0;i<110;i++){
      const u=half*((i+.5)/55-1)
      m.box(u,height(u)-.084,0,.191,.167,3.319,tint(wood,1.04+.069*Math.sin(i*9)),M.iroko)
    }
    for(const dir of [-1,1]){
      const v=1.575*dir
      for(let j=0;j<20;j++){
        const u=(j/10-1)*half,q=u+half/10
        const beam=(h,r,c,vv=v)=>{
          const w=(h(q)-h(u))*10/half
          m.at(pose((u+q)/2,(h(q)+h(u))/2,vv,0,0,Math.atan(w)),()=>{
            m.box(0,0,0,Math.hypot(half/10,h(q)-h(u))+.035,r,r*.75,c,M.iroko)
          })
        }
        beam(arch,.527,dark)
        beam(t=>height(t)-.216,.358,dark)
        for(let i=0;i<4;i++)beam(t=>height(t)+.177+i*.32,.126,wood,v-.078*dir)
        if(j && j%2===0){
          m.box(u,height(u)+.561,v,.134,1.149,.148,dark,M.iroko)
          if(arch(u)>1.78)for(const e of [-1,1]){
            const p=u+e*.124,h=arch(p)-height(p)
            m.box(p,.5*h+height(p),v,.066,h,.095,dark,M.iroko)
            for(const b of [arch(p)-.08,height(p)+.59])m.tube([p,b,v-.141],[p,b,v+.141],.045,.045,0xb7b7ae,M.metal,6)
          }
        }
        if(j%2===0)m.box(u+.6,height(u)-.286,0,.147,.194,3.326,dark,M.iroko)
      }
      for(const end of [-1,1]){
        m.box(half*end,-.171,v,.76,1.692,.487,limestone,M.plaster)
        m.box(half*end,.432,v,.286,1.727,.236,wood,M.iroko)
        m.box(half*end,1.324,v,.297,.126,.316,0xc0ad75,M.metal)
      }
      city.solid(...offset([x,z],0,v,a),2*half+.48,.294,a,1.56)
    }
    for(const end of [-1,1]){
      m.box((half+.224)*end,-.676,0,1.688,1.589,3.396,limestone,M.plaster)
      m.box((half+.614)*end,.092,0,1.194,.058,3.39,wood,M.iroko)
    }
    for(const u of [-5.36,0,5.36]){
      m.box(u,arch(u),0,.227,.268,3.21,dark,M.iroko)
      m.box(u,arch(u)-.148,0,.314,.087,.782,0xeee7c5,M.lamp)
    }
  })
  city.addStep(x,z,2*half+2.42,3.21,a,y,t=>Math.max(.123,height(t)))
}

function apron(m,y,ring,outer){
  const top=bank(ring,outer?-4.38:0)
  const bottom=bank(ring,outer?3.93:-3.24)
  const at=([x,z],v)=>[x,y+v,z]
  const edge=(a,b,h,c,mat)=>{
    for(let i=0;i<a.length;i++){
      const next=(i+1)%a.length
      const w=distance(a[i],a[next])
      m.quad(at(a[i],.023),at(b[i],h),at(b[next],h),at(a[next],.023),c,mat,[0,0,w/3.5,1.4],[0,1,0])
    }
  }
  if(outer)edge(ring,top,.008,0xe3d6c3,M.paving)
  else m.polygon(island,y+.092,0xe2d6c0,M.paving,3.5)
  edge(ring,bottom,-1.34,0xbfb5aa,M.plaster)
  // Place stone piers and iron railings at equal intervals along the
  // curve, leaving an actual gap in both railings for the boardwalk.
  const length=ring.reduce((s,p,i)=>s+distance(p,ring.at(i-1)),0)
  const n=Math.round(length/(outer?2.54:2.26)),step=length/n
  let d=0,index=0
  function atLength(s){
    while(s>d+distance(ring[index],ring[(index+1)%ring.length]) && index<ring.length-1){
      d+=distance(ring[index],ring[index+1]);index++
    }
    const p=ring[index],q=ring[(index+1)%ring.length],t=(s-d)/distance(p,q)
    return [mix(p[0],q[0],t),mix(p[1],q[1],t)]
  }
  const pts=Array.from({length:n},(_,i)=>atLength(i*step))
  for(let i=0;i<n;i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%n]
    const len=len2(x-u,z-v),a=Math.atan2(v-z,u-x)
    const gap=(x,z,r)=>{
      const [t,w]=localBridge(x,z)
      return Math.abs(w)<r && Math.abs(t)<14.09
    }
    if(z>1547 && x>2999.78 && x<3020.12)continue
    if(!gap(x,z,1.927))m.at(pose(x,y,z,a),()=>{
      m.box(0,.554,0,.516,1.264,.512,limestone,M.ashlar)
      m.box(0,1.186,0,.611,.124,.625,0xf3ebdb,M.plaster)
      m.box(0,.195,0,.627,.396,.628,0xd1c4ae,M.plaster)
    })
    if(gap(.5*(x+u),.5*(z+v),2.013))continue
    m.at(pose((x+u)*.5,y,(z+v)*.5,a),()=>{
      m.box(0,.09,0,len,.201,.329,limestone,M.plaster)
      for(const h of [.252,1.064])m.box(0,h,0,len,.059,.059,iron,M.metal)
      for(let j=1;j<=7;j++)m.box((j-4)*len/9,.636,0,.029,.821,.029,iron,M.metal)
    })
  }
}

// Low fan of water with droplets falling in a ring. The shader deforms
// jets around the waterline in both the GPU and CPU versions.
function fountain(m,x,y,z,index){
  const rng=random(index+713)
  m.post(x,y-.05,z,.293,.407,0x4b5148,M.metal,12,.286)
  for(let j=0;j<35;j++){
    const a=TAU*(j+rng()*.52)/35,h=2.76+rng()*1.59,r=3.478+rng()*3.179
    const p=t=>[x+Math.cos(a)*r*t,y+.022*t+4*h*t*(1-t),z+Math.sin(a)*r*t]
    const first=m.n
    for(let i=0;i<6;i++)m.tube(p(i*.075),p((i+1)*.075),.045-i*.004,.041-i*.004,0xc1ebee,M.fountain,4,false)
    for(let i=0;i<9;i++){
      const t=.433+.064*i+rng()*.045
      m.tube(p(t),p(t+.015),.025,.036,0xd5f4f3,M.fountain,4,false)
    }
    for(let i=first;i<m.n;i++){
      const v=i*7
      m.floats[v+5]=index*6+.86*rng()
      m.floats[v+6]=Math.max(0,m.floats[v+1]-y)*.38
    }
    m.ellipsoid(...p(1),.266,.042,.148,0xb5e0e1,M.jet,6,3)
  }
}
function shelter(m,x,y,z,a,waterBird){
  m.at(pose(x,y,z,a),()=>{
    for(let i=-6;i<=6;i++)m.box(0,.114,i*.246,3.36,.213,.233,wood,M.iroko)
    for(const s of [-1,1]){
      m.box(0,1.86,s*1.434,3.512,.147,.129,dark,M.iroko)
      m.box(1.46*s,1.94,0,.134,.116,3.23,dark,M.iroko)
      for(const q of [-1,1])m.box(1.46*s,1,1.434*q,.138,1.956,.131,dark,M.iroko)
      for(let j=-7;j<=7;j++)m.box(s*.914,2.053,j*.224,1.79,.112,.206,wood,M.iroko)
    }
    m.at(pose(0,.226,0),()=>{
      waterBird(m,.588,.689,.72,true)
      waterBird(m,.843,-.568,-1.397,false)
      waterBird(m,-.625,-1.05,2.278,true)
    })
  })
}

function ducks(world,y,waterBird){
  const models=[false,true].map(white=>{
    const mesh=new Mesh()
    waterBird(mesh,0,0,0,white)
    for(const s of [-1,1]){
      mesh.tube([.19*s,.018,0],[.386*s,.019,-.454],.018,.006,0xd0ece4,M.plain,4)
      mesh.tube([.396*s,.019,-.521],[.491*s,.019,-.782],.021,.003,0xa3cece,M.plain,4)
    }
    return world.renderer.upload(mesh)
  })
  world.ducks={y,models}
}
const flocks=[
  [3010.1,1477.817,3.375,4,1],[3007.51,1492.75,4.14,3,-1],
  [3017.93,1496.47,3.43,5,1],[3037,1486.6,5.83,6,-1],
  [3006.83,1530.64,5.48,4,-1],[3030.64,1536,5.9,5,1],
  [2992.74,1447.17,6.617,4,-1],[3023.63,1458.56,6.07,3,1]
]
export function drawDucks({models,y},items,{eye,time=0}){
  let j=0
  for(const [x,z,r,n,dir] of flocks){
    const show=len2(eye[0]-x,eye[2]-z)<106
    for(let i=0;i<n;i++,j++){
      if(!show)continue
      const a=dir*(time*.494/r-i*1.427/r)+j*.086+Math.sin(.21*time+j)*.145
      const radius=r-i*.435+.268*Math.sin(time*.28+j)
      const u=x+radius*Math.cos(a),v=z+radius*Math.sin(a)
      const w=a+(dir<0?Math.PI:0)+Math.cos(time*1.87+j)*.096
      items.push({mesh:models[j%3===0?1:0],cast:true,model:pose(u,y+.026*Math.sin(time*3.1+j),v,w,.069*Math.sin(time*3+j)),far:124})
    }
  }
}
export function andarax(world,waterBird){
  const {city}=world,{level:y}=city.land.lagoon,m=new Mesh(8192),water=y-1.071
  m.polygon(shore,water,0x5d9395,M.lake,11)
  m.at(pose(3010.76,y,1548.23,.1314),()=>{
    m.box(0,-.644,0,21.8,1.44,11.02,limestone,M.plaster)
    m.floor(0,.084,0,21.79,11,0xe2cbae,M.paving,[0,0,6,3])
    for(let i=0;i<8;i++){
      const u=(i-3.5)*2.71
      for(const h of [.333,1.076])m.box(u,h,-5.319,2.73,.062,.053,iron,M.metal)
      for(let j=1;j<=7;j++)m.box(u+(j-4)*.303,.717,-5.319,.035,.747,.03,iron,M.metal)
    }
    for(let i=-4;i<=4;i++)m.box(i*2.71,.591,-5.319,.47,1.19,.464,limestone,M.ashlar)
    for(const s of [-1,1]){
      m.box(s*10.79,.462,0,.24,.805,10.99,limestone,M.plaster)
      m.box(s*7.724,.259,-.8,1.128,.48,6.619,limestone,M.plaster)
    }
  })
  city.addStep(3010.76,1548.23,21.78,11,.1314,y+.084)
  city.solid(...offset([3010.76,1548.23],0,-5.319,.1314),21.84,.462,.1314,1.21)
  for(const s of [-1,1]){
    city.solid(...offset([3010.76,1548.23],s*7.724,-.8,.1314),1.11,6.598,.1314,.496)
    city.solid(...offset([3010.76,1548.23],s*10.79,0,.1314),.25,10.981,.1314,.92)
  }
  apron(m,y,shore,true)
  apron(m,y,island,false)
  city.addStep(3022,1479,18,24,0,y,(u,v)=>inside(u+3022,v+1479,island)?.092:null)
  footbridge(city,m,y)
  fountain(m,3005.75,water,1454.93,1)
  fountain(m,3019.38,water,1522.14,2)
  shelter(m,3038.38,water,1472.296,-.135,waterBird)
  shelter(m,3009.93,water,1520.653,-.416,waterBird)
  ducks(world,water,waterBird)
  bandstand(world)
  const seats=[[3018.9,1563.21],[2997.11,1560.2],[3050.85,1556.85],[2974.25,1537.38],[3066,1521.51],
    [2987.8,1507.89],[3065.7,1489.6],[3023.18,1480.1],[2979.33,1474.12],[3058.11,1461.61],[3042.17,1438.55],[2969.11,1437.44],[2988.41,1421.69]]
  for(const [x,z] of seats)if(!city.collision(x,z,.8)){
    const a=x===3023.18?bridge.a+Math.PI*.5:Math.atan2(3014-x,z-1492)
    city.prop('bench',x,z,a,.441)
  }
  const rng=random(72532)
  const palms=bank(shore,-9.41)
  for(let j=0;j<palms.length;j+=2){
    const [x,z]=palms[j]
    if(!city.net.surface(x,z,.62)&&!city.collision(x,z,1.061)&&len2(x-2987,z-1490)>4.95)
      city.prop(j%10?'palm':'lamp',x,z,0,.22,j%10?6.1+rng()*3.412:4.48)
  }
  promenade(city,3060.691,y+.039,1489.289,1.423,20.36,1.017,[[4.72,1,1.28],[7.95,6,1.31],[32.17,3,1.628]])
  const access=offset([bridge.x,bridge.z],-17.376,0,bridge.a)
  city.entrances.set(21,{...places[21],p:[bridge.x,bridge.z],access,face:[3020.36,1480.46],pitch:-.061,carAccess:[3024.78,1361.7]})
  world.attachLandmark(3017,1488,m,92,782,.083)
}
