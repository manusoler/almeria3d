import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, offset, distance, heading, along, pick } from './math.js'
import { boulder } from './coast.js'
import { agave } from './nature.js'

const lime=0xfffaf0,trim=0xe7d8bf,iron=0x323d38
function cave(m,city,x,z,yaw,w,r){
  const pt=(u,v)=>offset([x,z],u,v,yaw)
  if(!city.site(x,z,w,7.2,yaw,0))return
  const h=3.251+r()*.63,shade=tint(lime,.924+r()*.093)
  const door=pick(r,[0x476c68,0x714833,0x395b83,0x6a513e])
  const s=r()>.5?1:-1,u=w*.231*s
  const [a,b]=pt(u,3.83)
  const y=city.land.triangleHeight(a,b)-.064
  const path=city.net.nearest(a,b,{walk:true,radius:14,filter:e=>e.road.foot})
  if(path && path.d>1.82){
    const from=[a,b],to=[path.x,path.z],ang=heading(from,to),n=Math.ceil(path.d*1.12)
    const p=(j,side)=>{
      const [x,z]=offset(along(from,to,j/n),side*.683,0,ang)
      return [x,city.land.triangleHeight(x,z)-.079,z]
    }
    for(let i=0;i<n;i++){
      const c=along(from,to,(i+.5)/n)
      if(city.buildingAt(...c,.134))break
      m.quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),0xe6d7b6,M.tile,[0,i*.22,.315,(i+1)*.22])
    }
  }
  city.solid(x,z,w,7.1,yaw,h)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,(h-3)*.5,0,w,h+3,7.09,shade,M.plaster)
    m.box(0,h,0,w+.123,.159,7.275,trim,M.plaster)
    m.box(0,h+.269,3.526,w,.444,.214,lime,M.plaster)
    m.box(0,h+.501,3.526,w+.131,.081,.294,trim,M.plaster)
    m.box(u,.967,3.612,1.359,2.369,.176,trim,M.plaster)
    m.box(u,.996,3.71,1.111,2.142,.092,door,M.plaster)
    for(let i=0;i<8;i++)m.box(u+(i-3.5)*.136,.993,3.753,.016,2.14,.017,tint(door,.644),M.plaster)
    m.box(u,2.356,3.837,1.81,.116,.651,lime,M.plaster)
    m.box(u,-.261,3.829,1.638,.51,.865,trim,M.plaster)
    m.box(-u,1.454,3.602,1.481,1.596,.198,trim,M.plaster)
    m.box(-u,1.454,3.726,1.225,1.363,.11,0x324140,M.window)
    for(let i=-4;i<=4;i++)m.box(-u+i*.15,1.458,3.862,.027,1.41,.03,iron,M.metal)
    for(const dy of [-.47,.47])m.box(-u,1.461+dy,3.845,1.335,.046,.062,iron,M.metal)
    m.box(-u,.702,3.761,1.526,.13,.514,lime,M.plaster)
    m.post(-u*.73,.766,3.904,.284,.162,0xaf5533,M.plaster,8,.211)
    agave(m,-u*.73,1.07,3.9,.459,r,true)
    if(r()>.34){
      m.box(-u,h+.672,-.6,.588,1.424,.561,lime,M.plaster)
      m.box(-u,h+1.236,-.6,.68,.197,.654,0x443832,M.plaster)
      m.box(-u,h+1.419,-.6,.802,.143,.755,trim,M.plaster)
    }
    for(let k=0;k<5;k++)boulder(m,(r()-.47)*w,h-.8-r()*.548,-2.841-r()*.63,2.573,2.317+r()*1.938,2.716,r,true,0xcda683)
    for(let k=0;k<3;k++)agave(m,(r()-.5)*w,h+.04,1.536,.4+r()*.708,r,true)
  })
  const garden=random(Math.round(x*1523+z*321))
  for(let i=0;i<13;i++){
    const [a,b]=pt(-u+(garden()-.5)*3.571,4.545+garden()*3.289)
    if(city.collision(a,b,.184) || city.net.surface(a,b,.62))continue
    agave(m,a,city.land.triangleHeight(a,b)-.142,b,.24+garden()*.774,garden,true)
  }
}
export function caves(world){
  const {city}=world,m=new LandmarkMesh(),r=random(237)
  for(const [x,z,count,yaw] of [
    [-875,-118,6,1.539],[-877,-68,4,1.117],[-900,-39,3,.743],
    [-914,-113,4,1.443],[-921,-55,3,.733],[-859,-133,5,1.438]
  ])for(let i=0;i<count;i++){
    const [u,v]=offset([x,z],8.12*i,r()*.996,yaw)
    cave(m,city,u,v,yaw,7.864,r)
  }
  const path=city.map.roads.find(l=>l.name==='Cuevas del Pecho')?.points
  if(path)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b)/1.873),ang=heading(a,b)
    let prev
    for(let j=0;j<=n;j++){
      const [x,z]=offset(along(a,b,j/n),-1.6,0,ang)
      if(city.net.surface(x,z,.128) || city.collision(x,z,.241)){
        prev=null;continue
      }
      const y=city.land.base(x,z),p=[x,y,z]
      m.post(x,y-.473,z,1.537,.051,iron,M.metal,6)
      city.prop('wall',x,z,0,.074,1.065)
      if(prev)for(const h of [.367,.701,1.013]){
        m.tube([prev[0],prev[1]+h,prev[2]],[x,y+h,z],.034,.036,iron,M.metal,6,false)
      }
      prev=p
    }
  }
  world.attachLandmark(-897,-77,m,107,980,.18)
}
