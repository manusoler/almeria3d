import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { masonry, arcadeTop } from './architecture.js'
import { along, distance, heading, offset, pose, random, TAU } from './math.js'
import { climb } from './fortress-plan.js'
import { places } from './almeria.js'
import { letters } from './lettering.js'

const block=0xf5ebd6,stone=0xe6ca96,brick=0xb36a43,ochre=0xc99f62,iron=0x514330
function gate(m,w,d,h,second){
  const half=w*.5, depth=d*.5, r=second?2.16:2.52, crown=4.84, start=-.358
  const side=Math.cos(start)*r
  const pos=(a,rad,z)=>[Math.cos(a)*rad,crown+Math.sin(a)*rad,z]
  const flat=(x,y,z)=>[x,y,z]
  // Horseshoe ring with individual radial bricks. Each intrados is open all
  // the way through to the courtyard, including the two lower return curves.
  for(let i=0;i<36;i++){
    const a=start+i*(Math.PI-2*start)/36,b=start+(i+1)*(Math.PI-2*start)/36
    const l=pos(a,r,depth),q=pos(b,r,depth)
    m.quad(q,l,pos(a,r,-depth),pos(b,r,-depth),0xd6ac7d,M.brick,[0,0,.074,d*.41])
    for(const s of [-1,1]){
      const z=depth*s,f=z+s*.198
      const u=pos(a,r,z),v=pos(b,r,z)
      let v0,v1
      if(a<=0 || b>=Math.PI){
        const edge=a<=0?half:-half
        v0=flat(edge,u[1],z);v1=flat(edge,v[1],z)
      }else{
        v0=flat(u[0],h,z);v1=flat(v[0],h,z)
      }
      const paint=i%2===0?brick:0xcd8050
      m.quad(u,v,v1,v0,block,M.stone,[.5+u[0]/10,-h/10,.5+v[0]/10,-u[1]/10])
      m.quad(u,v,pos(b,r,f),pos(a,r,f),0x8c4a31,M.plaster)
      m.quad(pos(a,r,f),pos(b,r,f),pos(b-.005,r+.43,f),pos(a+.005,r+.43,f),paint,M.plaster)
      m.quad(pos(a,r+.43,f),pos(b,r+.43,f),pos(b,r+.54,f),pos(a,r+.54,f),0xeecf9e,M.plaster)
    }
  }
  for(const s of [-1,1]){
    const f=s*depth,width=half-side
    masonry(m,s*(half+r)*.5,crown,0,half-r,h-crown,d,block,M.stone,10)
    masonry(m,s*(half+side)*.5,-5,0,width,crown+Math.sin(start)*r+5,d,block,M.stone,10)
    m.box(s*(half-.04),h*.5-2,0,.083,h+4,d,stone,M.plaster)
    m.box(s*(side+.248),1.1,0,.498,5.86,d+.236,brick,M.brick)
    m.box(s*(side+.186),3.88,0,.65,.26,d+.42,stone,M.plaster)
    // Planked double doors folded against both sides of the passage.
    for(let i=0;i<10;i++){
      const t=depth-.357-i*.227
      m.box(s*(side-.107),1.274,t,.148,5.12,.223,i%2?0x573321:0x694736,M.bark)
    }
    for(const t of [1.32,2.4,3.54]){
      m.box(s*(side-.187),t,depth-1.37,.056,.117,2.32,iron,M.metal)
      for(let j=0;j<7;j++)m.ellipsoid(s*(side-.221),t,depth-.41-.315*j,.037,.047,.047,ochre,M.metal,5,3)
    }
    for(const direction of [-1,1]){
      m.box(direction*(r+.622),5.96,f+s*.192,.18,4.27,.17,ochre,M.plaster)
      m.box(direction*(r+.726),6.02,f+s*.171,.048,4.39,.133,brick,M.plaster)
      m.box(direction*(half-.8),h-2.5,f+s*.072,.196,1.34,.079,0x44332a,M.plaster)
    }
    m.box(0,8.06,f+s*.188,2*r+1.6,.182,.172,brick,M.plaster)
    for(let j=0;j<6;j++){
      const dh=.14+j*1.35
      for(const direction of [-1,1])m.box(direction*(half+r+1.02)/2,dh,f+s*.072,half-r-1,.084,.093,brick,M.plaster)
    }
  }
  m.box(0,h-.136,0,w+.33,.378,d+.33,0xdfb57b,M.plaster)
  const n=Math.floor(w/1.49)
  for(const dir of [-1,1]){
    for(let i=0;i<n;i++)m.box(((i+.5)/n-.5)*w,h+.65,dir*(depth-.469),.82,1.32,.964,stone,M.plaster)
    for(let i=-1;i<=1;i++)m.box(dir*(half-.44),h+.65,i*1.37,.84,1.32,.78,stone,M.plaster)
  }
  if(!second){
    m.box(half-1.37,1.41,depth+.167,2.11,1.24,.19,0xedece3,M.plaster)
    letters(m,'ALCAZABA',[half-1.37,1.57,depth+.292],[1,0],1.88,.5,0x35423f)
    letters(m,'ALMERÍA',[half-1.37,1.17,depth+.292],[1,0],1.57,.28,0x35423f)
  }
}

function gates(city,m){
  const first=[-566,28],bend=[-618,-19],court=[-575,-46]
  const route=city.map.source==='local'
  for(const second of [false,true]){
    const a=second?bend:first,b=second?court:bend
    let [x,z]=along(a,b,second?.278:.42), yaw=heading(a,b)
    if(!route){
      const road=city.net.nearest(x,z,{walk:true,radius:14,filter:e=>e.road.foot && e.road.width<3.96})
      if(!road)continue
      x=road.x;z=road.z
      yaw=road.e.yaw+(Math.cos(road.e.yaw-yaw)<0?Math.PI:0)
    }
    const w=second?12.58:15.72,d=second?5.45:6.42,h=second?10.16:11.52
    const span=second?2.021:2.36
    const sides=[-1,1].map(s=>offset([x,z],s*(w*.25+span*.5),0,yaw))
    if(!route && !sides.every(q=>city.site(...q,w*.5-span,d,yaw,0)))continue
    for(const q of sides)city.solid(...q,w*.5-span,d,yaw,h)
    m.at(pose(x,city.land.base(x,z),z,yaw),()=>gate(m,w,d,h,second))
  }
}

function belfry(m,city) {
  const [x,z]=city.survey?[-685.47,-112.38]:[-641,-76],y=city.land.base(x,z)+9.82
  m.at(pose(x,y,z,Math.PI*.5+(city.survey?.358:0)),()=>{
    for(const d of [-1,1]) {
      masonry(m,d*1.57,-1,0,.924,4.57,1.51,block)
      m.box(d*1.57,3.21,0,1.18,.261,1.82,stone,M.plaster)
      m.post(2.15*d,3.65,0,1.48,.21,ochre,M.plaster,8,.115)
      m.ellipsoid(2.15*d,5.16,0,.241,.281,.245,stone,M.plaster)
    }
    arcadeTop(m,0,3.49,.738,1.14,5.34,1.48,.283,block,stone)
    m.box(0,5.25,0,4.85,.391,2.05,stone,M.plaster)
    for(const d of [-1,1]){
      m.tri([-2.29,5.41,d*.86],[2.29,5.41,d*.86],[0,6.52,d*.86],block,M.plaster)
      m.tube([d*2.39,5.41,.84],[0,6.52,.84],.157,.157,stone,M.plaster)
    }
    m.box(0,3.69,0,2.47,.31,.38,iron,M.metal)
    for(const [a,b,r,t] of [[0,.216,.88,.86],[.216,.82,.86,.54],[.82,1.43,.54,.49],[1.43,1.57,.49,.21]]){
      m.post(0,1.842+a,0,b-a,r,0x785633,M.metal,16,t)
    }
    m.ellipsoid(0,1.68,0,.184,.284,.184,iron,M.metal)
    m.post(0,6.33,0,1.94,.077,iron,M.metal,6)
    m.box(0,7.79,0,1.28,.116,.147,iron,M.metal)
  })
}
export function fortress(world) {
  const {city}=world, m=new LandmarkMesh()
  if(city.survey)hillGates(city,m)
  else gates(city,m)
  belfry(m,city)
  lowerGarden(city,m)
  world.attachLandmark(-622,-70,m,158,965,.72)
}

function parapet(m,city,a,b,skip=[]){
  const len=distance(a,b),yaw=heading(a,b)
  for(const s of [-1,1]){
    for(let d=3;d<len-5;d+=2.52) {
      if(skip.some(([from,to])=>d>from && d<to))continue
      const w=2.52
      const pos=offset(a,s*2.39,-d,yaw)
      if(!city.site(...pos,.48,w-.05,yaw,0))continue
      const at=(u,v,h=0)=>{
        const [x,z]=offset(pos,u,v,yaw)
        return [x,city.land.base(x,z)+h,z]
      }
      city.solid(...pos,.41,w,yaw,.854)
      const left=-w*.5-.014,right=-left
      for(const u of [-.224,.224]){
        m.quad(at(u,left,-.9),at(u,right,-.9),at(u,right,.71),at(u,left,.71),0xe2dabf,M.stone,[0,0,.49,.33])
        m.quad(at(u,left,.64),at(u,right,.64),at(u,right,.773),at(u,left,.773),0xb8865a,M.plaster)
      }
      m.quad(at(-.251,left,.773),at(.251,left,.773),at(.251,right,.773),at(-.251,right,.773),0xf1d3ac,M.plaster)
      for(const v of [left,right])m.quad(at(-.225,v,-.72),at(.225,v,-.72),at(.225,v,.761),at(-.225,v,.761),0xd6ac6f,M.plaster)
    }
  }
}

function planter(city,m,rng,x,z,yaw,w,d,flowers){
  if(!city.site(x,z,w,d,yaw,0))return
  const y=city.land.base(x,z)
  city.solid(x,z,w,d,yaw,.89)
  m.at(pose(x,y,z,yaw),()=>{
    masonry(m,0,-1.84,0,w,2.18,d,block,M.stone,6)
    m.box(0,.395,0,w+.079,.112,d+.077,0xcf9d67,M.plaster)
    m.box(0,.633,0,w-.101,.48,d-.121,0x446235,M.cloth)
    for(const dir of [-1,1])for(let i=0;i<5;i++){
      const mid=d*(i/5-.4),u=dir*(w*.5-.071),l=mid-d*.16,r=mid+d*.16
      m.quad([u,.41,l],[u,.41,r],[u,1.08,r],[u,1.08,l],0xcfe8a6,M.tree,[0,0,1,.7],[0,1,0],[.5,.5,.88,.88])
    }
    const n=Math.ceil(d*w*.82)
    for(let i=0;i<n;i++){
      const u=(rng()-.5)*(w-.47),v=(rng()-.5)*(d-.4)
      m.ellipsoid(u,.814,v,.54,.27,.54,tint(0x56722f,.62+rng()*.49),M.cloth,5,3)
      if(!flowers || rng()>.52)continue
      const col=[0xf1c6cc,0xdb365e,0xb83567,0xbd3379][Math.floor(rng()*4)]
      m.ellipsoid(u,.982,v,.23,.197,.228,col,M.cloth,5,3)
    }
  })
}
function basin(city,m,x,z,yaw,w,d,spout){
  if(!city.site(x,z,w,d,yaw,0))return
  const y=city.land.base(x,z)
  city.solid(x,z,w,d,yaw,.644)
  m.at(pose(x,y,z,yaw),()=>{
    masonry(m,0,-2.16,0,w,2.7,d,block,M.stone,5)
    m.floor(0,.566,0,w-.318,d-.311,0x348e85,M.water)
    for(const s of [-1,1]){
      m.box(s*(w-.214)*.5,.57,0,.221,.162,d+.035,stone,M.marble)
      m.box(0,.57,s*(d-.201)*.5,w,.161,.221,stone,M.marble)
    }
    const n=Math.max(1,Math.floor(d/2.5))
    for(let i=0;i<n;i++){
      const v=d*((i+.5)/n-.5)
      m.post(0,.577,v,spout,.053,0x95d3d8,M.jet,7,.014)
      m.post(0,.56,v,.02,.22,0xc0e1df,M.jet,12)
    }
  })
}
function lowerGarden(city,m){
  const rng=random(1158)
  const a=city.survey?[-571,-47]:[-575,-46],b=city.survey?[-669,-104]:[-647,-79],yaw=heading(a,b)
  // Narrow irrigation channels dropping down through the outer terraces.
  for(let i=0;i<11;i++){
    const t=i*4.48+12.1
    const [u,v]=offset(a,2.84,-t,yaw)
    basin(city,m,u,v,yaw,1.32,4.4,i%2===0?.81:.47)
    for(const s of [-1,1]){
      const [x,z]=offset(a,s*6.589,-t,yaw)
      if(i!==5)planter(city,m,rng,x,z,yaw,3.98,4.21,true)
      const [p,q]=offset(a,s*10.66,-t,yaw)
      if(!city.net.surface(p,q,1.7) && !city.objectAt(p,q,1.9) && !city.buildingAt(p,q,.82)){
        if(i%4===0)city.prop('palm',p,q,0,.28,9.33+rng()*2.6)
        else if(i%3===0)city.prop('tree',p,q,0,.205,5.25+rng()*1.14)
        else city.prop('cypress',p,q,0,.266,7.44+rng()*3.22)
      }
    }
  }
  for(let i=0;i<4;i++){
    const [u,v]=offset(a,18.3,-17-i*10.01,yaw)
    const [r,t]=offset(a,26.95,-18-i*10.01,yaw)
    basin(city,m,u,v,yaw,5.21,7.7,.49)
    planter(city,m,rng,r,t,yaw,4.9,8.75,false)
  }
  if(!city.survey)for(let i=0;i<5;i++){
    const d=9.1+i*6.01
    const [x,z]=offset([-566,28],7.66,-d,heading([-566,28],[-618,-19]))
    if(!city.net.surface(x,z,.55) && !city.objectAt(x,z,1.8))city.prop('cypress',x,z,0,.25,6.53+rng()*2.74)
  }
  if(city.map.source==='local'){
    parapet(m,city,[-566,28],[-618,-19],[[23,36]])
    parapet(m,city,[-618,-19],a,[[10,18]])
    const h=city.land.base(-641,-76)
    // The opening beneath the bell wall is visible from both courts.
    m.at(pose(-641.4,h,-76.31,-Math.PI/2),()=>{
      arcadeTop(m,0,3.57,1.272,3.74,8.42,2.57,.51,block,stone,24)
      for(const s of [-1,1]) {
        masonry(m,s*4.12,-1,0,.786,4.57,2.49,block)
        m.box(s*4.12,3.49,0,1.01,.22,2.89,stone,M.plaster)
      }
    })
  }
}

function hillGates(city,m){
  const first=[-590.92,-14.797],second=[-599.13,-35.738]
  const angle=heading(climb[4],climb[6])
  const p=[-572.43,-6.42]
  city.entrances.set(0,{...places[0],p:first,access:p,face:[-596.881,-17.41],pitch:-.362,
    carAccess:[-581.82,6.53],roadside:[...first,-.368]})
  for(const [j,q,yaw] of [[0,first,angle],[1,second,heading(climb[14],climb[16])]]){
    const w=j?11.33:12.98,d=j?4.813:5.27,h=j?10.16:11.59
    const span=j?2.021:2.36
    for(const s of [-1,1]){
      const pos=offset(q,s*(w*.25+span*.5),0,yaw)
      city.solid(...pos,w*.5-span,d,yaw,h)
    }
    const y=city.land.ascent?(j?47.667:35.682):city.land.base(...q)
    m.at(pose(q[0],y,q[1],yaw),()=>gate(m,w,d,h,!!j))
  }
  if(city.land.ascent)staircase(city,m)
  const bell=[-685.47,-112.38]
  const yaw=.358
  const p2=(u,v)=>offset(bell,u,v,yaw)
  const base=city.land.base(...bell)
  city.entrances.set(31,{...places[31],p:bell,access:p2(12.38,4.87),face:p2(71.37,16.9),pitch:.207,
    carAccess:[-654.5,-4.31],roadside:[...bell,-.263]})
  // Bell wall. A horseshoe opening leads to the second enclosure.
  m.at(pose(bell[0],base,bell[1],yaw-Math.PI*.5),()=>{
    for(const s of [-1,1]){
      for(let j=0;j<13;j++){
        const u=(4.724+j*3.071)*s
        const world=p2(0,-u),y=city.land.base(...world)-base
        const high=9.866+y*.617
        masonry(m,u,y-3.52,0,3.148,high-y+3.52,2.528,block)
        m.box(u,high,0,3.139,.203,2.938,stone,M.plaster)
        for(const v of [-.78,.78])m.box(u+v,high+.644,0,.764,1.18,1.795,stone,M.stone)
        if(city.site(...world,2.4,2.987,yaw,0))city.solid(...world,2.469,2.984,yaw,11.3)
      }
    }
    arcadeTop(m,0,3.79,1.331,3.527,8.084,2.514,.52,block,stone,22)
    masonry(m,0,7.292,0,8.097,2.619,2.472,block)
  })
  // Limestone spine between the gate and the garden. The centre line stays
  // free so visitors can walk past the pools.
  const a=[-583.51,-54.39],b=[-665.6,-101.47]
  walkPath(city,m,a,b,3.811)
  walkPath(city,m,[-594.71,-49.16],a,3.912)
}

function walkPath(city,m,a,b,w){
  const n=Math.ceil(distance(a,b)/1.52),yaw=heading(a,b)
  const sample=(i,u,h)=>{
    const [x,z]=offset(along(a,b,i/n),u,0,yaw)
    return [x,city.land.base(x,z)+h,z]
  }
  for(let i=0;i<n;i++){
    const strip=(u,v,c,h)=>m.quad(sample(i,u,h),sample(i,v,h),sample(i+1,v,h),sample(i+1,u,h),c,M.tile,[0,0,(v-u)/2,.716],[0,1,0])
    strip(-w*.5,w*.5,0xe4cda9,.001)
    for(const s of [-1,1])strip(s*w*.5,s*(w*.5+.171),0xb36a43,.013)
  }
}

function staircase(city,m){
  for(let i=1;i<climb.length;i++){
    const a=climb[i-1],b=climb[i]
    const len=distance(a,b),yaw=heading(a,b),dy=b[2]-a[2]
    const n=Math.max(Math.floor(len/.677),Math.ceil(dy/.151))
    const depth=len/n,width=i<7?3.868:i>16?3.486:2.766
    for(let j=0;j<n;j++){
      const p=along(a,b,(j+.5)/n),h=a[2]+dy*(j+1)/n
      city.addStep(...p,width,depth+.019,yaw,h)
      m.at(pose(p[0],h,p[1],yaw),()=>{
        m.box(0,-.741,0,width,1.482,depth+.018,j%2?0xc6a572:0xccaa7b,M.plaster)
        m.floor(0,.002,0,width,depth+.018,0xf6e1bb,M.tile,[0,0,width/2,.27])
        m.box(0,-.01,depth*.5,width,.047,.061,0xf5ebd7,M.marble)
        if(i>2 && i<17)for(const s of [-1,1]){
          const u=s*(width*.5+.106),point=offset(p,u,0,yaw)
          if(city.buildingAt(...point,.12))continue
          m.box(u,-.162,0,.372,1.945,depth+.079,0xe3bc86,M.stone)
          m.box(u,.805,0,.453,.135,depth+.097,0xf6dfb4,M.plaster)
          if(j%6===0){
            m.box(u,.384,.194,.204,.172,.042,0x645747,M.metal)
            m.box(u,.384,.227,.157,.081,.028,0xffdb94,M.lamp)
          }
          if(!city.net.surface(...point,.133))city.solid(...point,.29,depth+.026,yaw,.785)
        }
      })
    }
    // A circular limestone landing connects the treads at the hairpins.
    if(i>5 && i<18){
      m.post(b[0],b[2]-.93,b[1],.92,width*.514,0xeed3ad,M.tile,18)
      city.addStep(b[0],b[1],width*.947,width*.8,yaw,b[2])
    }
  }
  for(let i=0;i<5;i++){
    const q=offset(climb[3],-4.769,-6.27*i+2.581,heading(climb[3],climb[5]))
    if(!city.net.surface(...q,.979)&&!city.collision(...q,.71))city.prop('cypress',...q,0,.197,7.27+i*.412)
  }
}
