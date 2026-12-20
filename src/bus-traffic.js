import { articulated, design, pivot, tow, trailer } from './bus-types.js'
import { turn } from './math.js'
import { busHit, trailerPose, towRear } from './surbus.js'
import { bodySpec } from './body-spec.js'
import { delantera, rueda, trasera } from './pedaleo.js'

const saloon={start:-2.216,end:2.167,width:1.824}

// The accordion fills the space between the two painted bodies. Include
// the joint in both headings so another bumper cannot slip between the
// two boxes and bring both vehicles to a halt at a crossing.
const tractor={...articulated,end:pivot+.065}
const rearBody={...trailer,start:-tow-.065}
const housing=v=>v.articulated?tractor:design(v)

// Signed clearance on the four separating axes of two oriented boxes.
// The joint splits a long coach into two boxes with independent headings.
function gap(a,body,b,other){
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  const r=Math.cos(b.yaw),s=Math.sin(b.yaw)
  const m=(body.start+body.end)*.5,n=(other.start+other.end)*.5
  const x=b.x-a.x+v*m-s*n,z=b.z-a.z-u*m+r*n
  const w=body.width*.5-.043,d=(body.end-body.start)*.5-.061
  const h=other.width*.5-.043,k=(other.end-other.start)*.5-.061
  const c=Math.abs(u*r+v*s),t=Math.abs(u*s-v*r)
  return Math.max(Math.abs(x*u+z*v)-w-h*c-k*t,Math.abs(z*u-x*v)-d-k*c-h*t,
    Math.abs(x*r+z*s)-h-w*c-d*t,Math.abs(z*r-x*s)-k-d*c-w*t)
}
export function vehicleGap(bus,v){
  const spec=housing(bus),b=v.bus?housing(v):saloon
  let d=gap(bus,spec,v,b)
  if(!bus.articulated && !v.articulated)return d
  const tail=bus.articulated?trailerPose(bus):null
  if(tail)d=Math.min(d,gap(tail,rearBody,v,b))
  if(v.articulated){
    const rear=trailerPose(v)
    d=Math.min(d,gap(bus,spec,rear,rearBody))
    if(tail)d=Math.min(d,gap(tail,rearBody,rear,rearBody))
  }
  return d
}
const bicycle={width:.726,start:delantera-rueda,end:trasera+rueda}
const scooter={width:.671,start:-.583,end:.583}
const trafficBodies=[]
export function riderGap(v,p){
  const id=v.modelId??v.style
  if(!v.bus && !trafficBodies[id]){
    const {w,n}=bodySpec(id)
    trafficBodies[id]={width:w*2,start:-n,end:n}
  }
  const other=p.cycle?bicycle:scooter
  const d=gap(v,v.bus?housing(v):trafficBodies[id],p,other)
  return v.articulated?Math.min(d,gap(trailerPose(v),rearBody,p,other)):d
}
export function crowded(traffic,candidate,previous){
  if(!traffic?.enabled)return false
  for(const a of traffic.cars){
    const r=(candidate.articulated?13:7)+(a.bus?a.articulated?13:7:3)
    if((a.x-candidate.x)**2+(a.z-candidate.z)**2>r*r)continue
    const d=vehicleGap(candidate,a)
    // Permit a vehicle to pull away if a second driver has already
    // stopped right beside it. Reversing must always be possible.
    if(d<.018 && (!previous || d<vehicleGap(previous,a)-1e-8))return true
  }
  return false
}

// Scan the bus's actual swept path, including a turning trailer. A bus
// approaching a junction must leave space for cross traffic to finish.
export function coachLimit(c,traffic,dt){
  const w=c.work
  if(!w.assist || !w.path || !traffic?.enabled || w.waiting || w.opened || w.exchange){
    w.yielding=0
    return Infinity
  }
  const speed=Math.max(0,c.speed),horizon=Math.max(6.6,4.421+speed*speed/8.05)
  const near=traffic.cars.filter(v=>(v.x-c.x)**2+(v.z-c.z)**2<(horizon+23)**2)
  let limit=Infinity
  if(near.length){
    const step={articulated:c.articulated,line:c.line,rearAxle:c.rearAxle}
    const current=near.map(v=>vehicleGap(c,v))
    for(let i=0;i<horizon;i+=i<5?.581:1.168){
      const d=i+.424
      Object.assign(step,w.path.frame(Math.min(w.path.total,w.s+d)))
      if(c.articulated)towRear(step)
      for(let j=0;j<near.length;j++){
        const a=near[j]
        const gap=vehicleGap(step,a)
        if(gap>.32 || current[j]<gap+.051)continue
        const follow=Math.max(0,Math.cos(a.yaw-step.yaw))
        const lead=a.speed*follow
        const space=Math.max(0,d-(a.bus?2.45:1.95))
        limit=Math.min(limit,Math.sqrt(7.823*space)+lead*.673)
      }
      if(limit<1.38)break
    }
  }
  if(limit<.4 && speed<.4)w.yielding=(w.yielding||0)+dt
  else if(limit>1.13)w.yielding=0
  // At a standstill the comfort margin can be larger than the space
  // left by a car alongside. Creep up to the exact body clearance.
  return w.yielding>1.196?Math.max(limit,1.091):limit
}

// Look ahead along the other driver's heading as well. Unlike a point
// follower this lets a vehicle cross just beyond the nose of a stopped bus.
export function yieldToCoach(a,c){
  const gap=vehicleGap(c,a)
  if(gap>17.49)return Infinity
  const forward=Math.sin(a.yaw),up=-Math.cos(a.yaw)
  const next={bus:a.bus,line:a.line,articulated:a.articulated,yaw:a.yaw,busAngle:a.busAngle}
  const angle=Math.cos(a.yaw-c.yaw)
  for(let d=.512;d<18.77;d+=1.054){
    next.x=a.x+forward*d
    next.z=a.z+up*d
    const here=vehicleGap(c,next)
    if(here>.48 || here>gap-.041)continue
    return Math.max(0,(d-2.03)*1.12+Math.max(0,c.speed*angle)*.42)
  }
  return Infinity
}

// A scooter or a pedestrian next to the tail also needs to clear the
// swept area. Step towards the nearest free pavement, not towards the
// middle of the junction or the other half of the same vehicle.
export function clearCoach(traffic,c,p,dt,bike=false){
  if(!c.bus || (p.x-c.x)**2+(p.z-c.z)**2>256 || !busHit(c,p.x,p.z,.764))return false
  const body=design(c)
  let a=c,b=body
  if(c.articulated){
    const t=trailerPose(c)
    if((p.x-t.x)**2+(p.z-t.z)**2<(p.x-c.x)**2+(p.z-c.z)**2){a=t;b=trailer}
  }
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw),x=p.x-a.x,z=p.z-a.z
  const side=x*u+z*v,long=z*u-x*v
  const end=long<b.start+.14?-1:long>b.end-.14?1:0
  const across=Math.sign(side)||Math.sign(Math.sin(p.yaw-a.yaw))||1
  const available=bike?.339:.285
  for(const [h,k] of [[across,end],[across,0],[across,1],[across,-1],[0,1],[0,-1]]){
    const step=(bike?1.98:1.817)*dt/Math.hypot(h,k)
    const dx=(u*h-v*k)*step,dz=(v*h+u*k)*step
    const px=p.x+dx,pz=p.z+dz
    if(traffic.city.collision(px,pz,available) || traffic.hitCar(px,pz,.5))continue
    if(busHit(c,px,pz,.372) && !busHit(c,p.x,p.z,.38))continue
    p.x=px;p.z=pz
    p.yaw=turn(p.yaw,Math.atan2(dx,-dz),8.16,dt)
    p.speed=Math.hypot(dx,dz)/dt
    p.gait=1;p.stuck=0
    p.y=traffic.city.land.base(px,pz)+.086
    if(bike)p.lean*=.82
    else p.phase+=p.speed*dt*4.12
    return true
  }
  return false
}

// In a tight turn an adjacent car can get trapped between the bus's
// overhang and its own lane centre. Let that driver complete the turn
// or back up at walking speed, checking both the kerb and the queue.
export function makeRoom(traffic,c,a,dt){
  if(!c.bus || !c.work?.assist || Math.max(c.work.blocked||0,c.work.yielding||0)<.822 || a.door>.01)return false
  const gap=vehicleGap(c,a)
  if(gap>1.18 || a.speed>1.514)return false
  // Never push a leading driver ahead in the queue. They need a chance
  // to accelerate normally when their light turns green.
  const forward=(a.x-c.x)*Math.sin(c.yaw)-(a.z-c.z)*Math.cos(c.yaw)
  if(forward>3.64 && Math.cos(a.yaw-c.yaw)>.81 && (gap>.081 || a.bus && forward>(a.articulated?13.7:8.61)))return false
  const w=c.work
  const future=d=>{
    const v=w.path.frame(w.s+d)
    v.articulated=c.articulated;v.line=c.line;v.rearAxle=c.rearAxle
    if(v.articulated)towRear(v)
    return v
  }
  const f=future(1.33),g=future(2.89)
  const before=vehicleGap(f,a),then=vehicleGap(g,a)
  if(gap>.092 && Math.min(before,then,vehicleGap(future(.45),a))>.228)return false
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  const target=a.e.yaw+(a.reverse?Math.PI:0)
  // Once a car is turning it should keep its tangent. Snapping it back
  // towards the approach lane swings its rear into the waiting coach.
  const yaw=Math.cos(target-a.yaw)<(a.corner?.858:.956)?a.yaw:turn(a.yaw,target,1.048,dt)
  const move=yaw=>{
    const q={yaw,line:a.line,bus:a.bus,articulated:a.articulated,busAngle:a.busAngle}
    let best,score=gap<.084?-.865:-.12
    for(const sign of [1,-1]){
      const sharp=a.articulated && Math.abs(a.busAngle)>.312 && w.blocked>1.19
      for(const angle of sharp?[0,.16,-.16,.33,-.33,.68,-.68]:[0,.16,-.16,.33,-.33]){
        const x=v*sign+u*angle,z=-u*sign+v*angle
        const d=(sign>0?1.751:1.291)*dt
        q.x=a.x+x*d;q.z=a.z+z*d
        if(a.articulated){
          // A sideways shift at the front moves the rear in the opposite
          // direction. Check the real joint angle for this candidate.
          q.rearAxle=a.rearAxle
          towRear(q)
        }
        const test=vehicleGap(c,q)
        if(test<Math.min(.362,gap-.0002))continue
        const proj=vehicleGap(f,q),later=vehicleGap(g,q)
        const reward=((proj-before)*.53+(later-then)*.31+(test-gap)*.16)/d
          -Math.abs(angle)*.49+(sign>0?.19:0)
        if(reward<=score)continue
        if(traffic.city.collision(q.x,q.z,a.bus?1.118:.842))continue
        const extent=sign*(a.bus?4:1.332)
        const nx=q.x+Math.sin(yaw)*extent,nz=q.z-Math.cos(yaw)*extent
        const hit=traffic.city.collision(nx,nz,a.bus?1.09:.881)
        if(hit){
          // A nose already alongside a bollard on a small roundabout can
          // only pull out if clearance *increases* throughout the turn.
          const obj=hit==='prop' && traffic.city.objectAt(nx,nz,a.bus?1.09:.881)
          if(!obj || (nx-obj.x)**2+(nz-obj.z)**2<=
            (a.x+v*extent-obj.x)**2+(a.z-u*extent-obj.z)**2)continue
        }
        if(traffic.hitPerson(nx,nz,1.08))continue
        const queue=clearanceBehind(traffic,c,a,q.x-a.x,q.z-a.z,sign)
        if(!queue)continue
        score=reward
        best={x:q.x,z:q.z,yaw,dir:sign*d,angle,queue}
      }
    }
    return best
  }
  // With two long vehicles on different tangents of a roundabout, just
  // easing the front towards the lane may already sweep the rear across
  // the waiting bus. Clear the corner along the old heading first.
  const best=move(yaw) || (a.bus && yaw!==a.yaw && move(a.yaw))
  if(!best)return false
  // Back a queue up together if a tight turn needs to be vacated.
  for(const [p,dx,dz] of best.queue){
    p.x+=dx;p.z+=dz
    const ds=dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)
    p.dist+=ds
    p.odometer=(p.odometer||0)+ds
    p.speed=0;p.braking=true;p.slowPass=.812
    p.y=traffic.city.land.base(p.x,p.z)+.018
    if(p.articulated)towRear(p)
  }
  a.x=best.x;a.z=best.z;a.yaw=best.yaw
  a.dist+=best.dir
  a.edgeSpace=(a.edgeSpace||0)+best.angle*Math.abs(best.dir)
  a.steer=best.angle
  a.y=traffic.city.land.base(a.x,a.z)+.026
  a.odometer=(a.odometer||0)+best.dir
  a.speed=0
  a.braking=true
  a.stuck+=dt
  a.slowPass=best.dir>0?.317:1.961
  if(a.articulated)towRear(a)
  return true
}

function clearanceBehind(traffic,c,first,dx,dz,sign){
  const chain=new Set([first])
  const result=[]
  const visit=(a,x,z)=>{
    const nx=Math.sin(a.yaw)*sign,nz=-Math.cos(a.yaw)*sign
    const len=a.bus?(sign>0?-design(a).start:a.articulated?12.5:design(a).end):2.21
    for(const p of traffic.cars){
      if(chain.has(p))continue
      const u=p.x-a.x,v=p.z-a.z
      const along=u*nx+v*nz,side=Math.abs(u*nz-v*nx)
      if(along<-.31 || along>len+(p.bus?6.2:2.392) || side>(a.bus||p.bus?2.206:1.886))continue
      const parallel=Math.cos(p.yaw-a.yaw)
      if(sign>0 || parallel<.72 || p.speed>1 || p.door>.01 || chain.size>=8)return false
      const d=Math.hypot(x,z),mx=-d*Math.sin(p.yaw),mz=d*Math.cos(p.yaw)
      const bx=p.x+mx,bz=p.z+mz
      if(traffic.city.collision(bx,bz,p.bus?1.179:.874) || traffic.hitPerson(bx,bz,1.426))return false
      if(vehicleGap(c,p)<.5 && vehicleGap(c,{...p,x:bx,z:bz})<vehicleGap(c,p))return false
      chain.add(p)
      if(!visit(p,mx,mz))return false
      result.push([p,mx,mz])
    }
    return true
  }
  return visit(first,dx,dz)?result:null
}
