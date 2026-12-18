import { personal } from './body-spec.js'
import { design,mini } from './bus-types.js'
import { trailerPose } from './surbus.js'
import { diff, offset, unit, dot, TAU, pose } from './math.js'
import { M, Mesh } from './mesh.js'

// Top half of the rear-view texture contains the two wing mirrors. The whole
// atlas is flipped in the shader. Place the driver's view at screen left.
export function mirrorViews(car,camera,aspect){
  const x=-Math.sin(car.yaw),z=Math.cos(car.yaw)
  if(car.bus){
    const t=car.articulated?trailerPose(car):car
    const b=design(car),front=b.start
    const [u,v]=offset([t.x,t.z],0,car.articulated?3.42:b.end+.16,t.yaw)
    const views=[{side:0,eye:[u,(car.articulated?car.trailerY:car.y)+2.269,v],
      dir:unit([-Math.sin(t.yaw),-.17-(car.pitch||0),Math.cos(t.yaw)]),fov:.614}]
    for(const side of [-1,1]){
      const [a,back]=offset([car.x,car.z],side*(b===mini?1.234:side<0?1.727:1.556),b===mini?-3.31:front-.226,car.yaw)
      const eye=[a,car.y+(car.line===1?1.634:2.269)-(car.pitch||0)*front,back]
      const dir=unit([x+side*.157*z,-.269-(car.pitch||0),z-side*.157*x])
      views.push({side,eye,dir,fov:1.031})
    }
    return views
  }
  const model=personal(car),lift=model?.lift||0
  const rear=[car.x+1.72*x,car.y+1.24+lift,car.z+1.72*z]
  const pitch=car.pitch||0
  const views=[{side:0,eye:rear,dir:unit([x,-.092-pitch,z]),fov:.38}]
  const look=unit(diff(camera.target,camera.eye))
  const limit=Math.cos(Math.atan(Math.tan(.5*camera.fov)*Math.hypot(aspect,1))+.196)
  for(const s of [-1,1]){
    const [u,v]=offset([car.x,car.z],s*1.048,-.59,car.yaw)
    const eye=[u,car.y+lift+.994+.59*pitch+1.048*s*(car.roll||0),v]
    if(dot(look,unit(diff(eye,camera.eye)))<limit)continue
    // Convex wing glass shows the adjacent lane and a little of the rear one.
    const dir=unit([x+s*.431*z,-.129-pitch,z-s*.431*x])
    views.push({side:s,eye,dir,fov:.537})
  }
  return views
}

// Detect a vehicle alongside, including the rear of a passing bus, as well
// as vehicles closing quickly from behind. Stop indicating once it clears.
export function blindSpots(car,traffic){
  car.blindLeft=car.blindRight=false
  if(!traffic?.enabled)return
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
  const detect=o=>{
    const x=o.x-car.x,z=o.z-car.z
    if(x*x+z*z>650 || Math.abs(o.y-car.y)>2.35)return
    const u=x*c+z*s,v=z*c-x*s
    const align=Math.cos(o.yaw-car.yaw)
    if(align<.38 || Math.abs(u)<1.07 || Math.abs(u)>(o.bus?5.33:4.96))return
    const extent=o.bus?6.24:o.style!==undefined?2.23:.68
    const closing=Math.max(0,align*o.speed-car.speed)
    if(v < -extent-.66 || v>extent+3.45+Math.min(11,closing*.9))return
    if(u<0)car.blindLeft=true
    else car.blindRight=true
  }
  for(const o of traffic.cars)detect(o)
  for(const o of traffic.riders?.list||[])detect(o)
}

export function wingTransform(s){
  return pose(1.047*s,.995,-.587,s*(s<0?.272:.415),-.093)
}
const contour=(u,v)=>[u*.1062*(1-.09*v*v),v*.0575*(1-.153*u*u)]
const arc=u=>Math.sign(u)*Math.abs(u)**.531
function bezel(m,p,q,c,material){
  const edge=(i,[w,d])=>{
    const a=TAU*i/32
    const [x,y]=contour(arc(Math.cos(a)),arc(Math.sin(a)))
    return [x*w,y*w,d]
  }
  for(let i=0;i<32;i++)m.quad(edge(i,p),edge(i+1,p),edge(i+1,q),edge(i,q),c,material)
}
export function wingMirror(m,s,live=true){
  m.tube([s*.87,.869,-.615],[s*.987,.958,-.647],.035,.025,0x15191e,M.rubber,12)
  m.at(wingTransform(s),()=>{
    bezel(m,[0,-.093],[.74,-.072],0xdddddd,M.paint)
    bezel(m,[.74,-.072],[1.133,-.039],0xe8e8e8,M.paint)
    bezel(m,[1.133,-.039],[1.117,-.027],0x939697,M.chrome)
    bezel(m,[1.117,-.027],[1.127,-.003],0x1b2029,M.rubber)
    bezel(m,[1.127,-.003],[1.086,.008],0x272c34,M.rubber)
    bezel(m,[1.086,.008],[1,.009],0x171b21,M.rubber)
    bezel(m,[1,.009],[.977,-.001],0x555962,M.metal)
    const vertex=(x,y)=>{
      const u=(s<0?.25:.75)+.24*x/.1062
      const v=.75+.231*y/.0575
      const z=1-x*x*66-y*y*164
      return m.vertex([x,y,.003*z],[x*.87,y*.64,1],0x9caab5,live?M.mirror:M.chrome,u,v)
    }
    const mid=vertex(0,0)
    for(let i=0;i<32;i++){
      const a=i*TAU/32
      vertex(...contour(arc(Math.cos(a)),arc(Math.sin(a))))
      m.index(mid,mid+i+1,mid+(i+1)%32+1)
    }
  })
}
export function warningIcon(){
  const m=new Mesh(),amber=0xffaa15
  const a=[0,.011,0],b=[.011,-.008,0],c=[-.011,-.008,0]
  for(const [u,v] of [[a,b],[b,c],[c,a]])m.tube(u,v,.0014,.0014,amber,M.light,4,false)
  m.box(0,.0004,0,.0027,.006,.001,amber,M.light)
  m.box(0,-.0046,0,.002,.0016,.001,amber,M.light)
  return m
}
