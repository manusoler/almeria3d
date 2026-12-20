import { LandmarkMesh } from './landmark-mesh.js'
import { along, angle, clamp, distance, heading, mix, offset } from './math.js'
import { M, UP } from './mesh.js'
import { walkLevel } from './suelo.js'

const iron=0x465854,wood=0xb88153,limestone=0xeed8b2,clay=0xc38e65
const half=1.137

// Cada cambio de dirección se corta por su bisectriz. El descansillo entra
// exactamente en el siguiente sin superponer las huellas junto al pasamanos.
function flight(city,m,points,levels,i,bridge){
  const a=points[i],b=points[i+1],d=distance(a,b),yaw=heading(a,b)
  const before=i?Math.tan(angle(yaw-heading(points[i-1],a))*.5):0
  const after=i+2<points.length?Math.tan(angle(heading(b,points[i+2])-yaw)*.5):0
  const start=u=>u*before,end=u=>d-u*after
  const lo=.136+half*Math.abs(before),hi=d-.136-half*Math.abs(after)
  const base=levels[i],top=levels[i+1],dh=top-base
  const n=Math.max(1,Math.ceil(Math.abs(dh)/.177))
  const tread=(hi-lo)/n,step=dh/n
  const count=t=>clamp(Math.round((t-lo)/tread),0,n)
  const height=t=>base+step*count(t)
  const point=(u,t,y)=>{
    const [x,z]=offset(a,u,-t,yaw)
    return [x,y,z]
  }
  city.addStep(...along(a,b,.5),2*half,d+2*Math.max(lo,d-hi),yaw,base,(u,v)=>{
    const t=d*.5-v
    return t<start(u)-.001 || t>end(u)+.001?null:step*count(t)
  })
  // Las contrahuellas y los muros se prolongan por debajo de la ladera.
  const thickness=bridge?.417:4.29
  for(let j=0;j<=n;j++){
    const y=base+j*step
    const front=u=>j?lo+(j-.5)*tread:start(u)
    const back=u=>j<n?lo+(j+.5)*tread:end(u)
    const l=point(-half,front(-half),y),r=point(half,front(half),y)
    const v=point(-half,back(-half),y),w=point(half,back(half),y)
    const low=([x,h,z])=>[x,h-thickness,z]
    m.quad(l,r,w,v,limestone,M.paving,[0,0,1.34,.53],UP)
    m.quad(l,v,low(v),low(l),clay,M.ashlar)
    m.quad(w,r,low(r),low(w),clay,M.ashlar)
    if(bridge)m.quad(low(l),low(v),low(w),low(r),clay,M.plaster)
    if(j){
      const f=front(0)
      m.quad(point(-half,f,y-step),point(half,f,y-step),r,l,clay,M.plaster)
      if(!bridge){
        m.quad(point(-half,f,y+.003),point(half,f,y+.003),point(half,f+.034,y+.003),
          point(-half,f+.034,y+.003),0xbb6a3d,M.plaster,undefined,UP)
      }
    }
  }
  if(bridge){
    const piers=Math.ceil(d/4.29)
    for(let k=1;k<=piers;k++){
      const t=d*(k-.5)/piers,[x,z]=along(a,b,t/d),y=height(t)
      for(const s of [-1,1]){
        const [u,v]=offset([x,z],.809*s,0,yaw)
        const foot=city.land.triangleHeight(u,v)-.783
        if(foot<y-.389)m.post(u,foot,v,y-.197-foot,.292,clay,M.ashlar,8,.239)
      }
    }
  }
  for(const s of [-1,1]){
    const u=s*(half-.062),left=start(u)+(!i && !bridge?.568:0),right=end(u)
    const span=right-left,k=Math.ceil(span/1.697)
    const from=point(u,left,0),to=point(u,right,0)
    city.solid((from[0]+to[0])/2,(from[2]+to[2])/2,.081,span,yaw,1.03)
    let prev
    for(let j=0;j<=k;j++){
      const t=mix(left,right,j/k)
      const h=base+dh*clamp((t-lo)/(hi-lo),0,1)
      const cap=point(u,t,h+.968)
      if(j || !i)m.tube(point(u,t,height(t)-.132),cap,.036,.03,iron,M.metal,7)
      if(prev){
        m.tube(prev,cap,.052,.052,wood,M.iroko,7)
        for(const drop of [.354,.623]){
          const lower=p=>[p[0],p[1]-drop,p[2]]
          m.tube(lower(prev),lower(cap),.017,.017,iron,M.metal,5,false)
        }
      }
      prev=cap
    }
  }
}

export function* ascent(world){
  const {city}=world,road=city.net.grid.cell(-2579.05,1220.6).find(e=>e.road.climb)?.road
  if(!road)return
  const path=road.points
  // El borde exterior de los escalones debe quedar sobre el corte del monte,
  // incluso en las curvas donde el terreno sube de lado.
  const stairs=path.slice(1,10)
  const levels=[.153,2.52,1.188,.879,.785,.723,.591,.456,.113]
    .map((rise,i)=>walkLevel(city,...stairs[i])+rise)
  const m=new LandmarkMesh()
  for(let i=0;i<stairs.length-1;i++){
    flight(city,m,stairs,levels,i,false)
    if(i%3===2)yield
  }
  world.attachLandmark(...stairs[3],m,65,688,.29)
  // Una pasarela salva el tajo lateral entre las dos curvas de la meseta.
  const bridge=path.slice(15,21),deck=new LandmarkMesh()
  const a=walkLevel(city,...bridge[0]),b=walkLevel(city,...bridge.at(-1))
  const grade=[a+.129,a+.344,a+.642,a+.836,b-.036,b+.112]
  for(let i=0;i<bridge.length-1;i++)flight(city,deck,bridge,grade,i,true)
  world.attachLandmark(...bridge[2],deck,47,802,.3)
  const view=city.districtViews?.get('Barranco Caballar')
  const access=along(path[0],path[1],.945)
  if(view && !city.collision(...access,.36))view.angles.push(
    {key:'Subida',description:'Escalinata de San Telmo',access,face:stairs[1],pitch:-.365,carAccess:[-2464,1171]})
  yield
}
