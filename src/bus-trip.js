import { clearance } from './bus-clearance.js'
import { angle, clamp, distance, heading, mix, nearest } from './math.js'
import { checkLane,lanePoint } from './lane-space.js'
import { makeRoute } from './network.js'
import { design, isArticulated } from './bus-types.js'
export { design }

// A stop is aligned with the front door. The centre of the bus can be
// several short OSM edges behind it, including on the approach to a bend.
export function platformPose(link,stop,artic){
  const front=design({line:link.line,articulated:artic}).doors[0]
  let d=(link.reverse?link.e.len-stop.d:stop.d)+front
  while(d<0 && link.previous){
    link=link.previous
    d+=link.e.len
  }
  return {link,d}
}

function curve(points){
  const arcs=[0]
  for(let i=1;i<points.length;i++)arcs.push(arcs[i-1]+distance(points[i-1],points[i]))
  const total=arcs.at(-1)
  function segment(s){
    let i=0,k=points.length-1
    while(k>i+1){
      const j=(i+k)>>1
      if(arcs[j]>s)k=j
      else i=j
    }
    return i
  }
  function sample(s){
    if(s<=0)return points[0]
    if(s>=total)return points.at(-1)
    const i=segment(s),k=i+1
    const t=(s-arcs[i])/(arcs[k]-arcs[i])
    return [mix(points[i][0],points[k][0],t),mix(points[i][1],points[k][1],t)]
  }
  function frame(s){
    const p=sample(s),a=sample(s-2.67),b=sample(s+2.67)
    return {x:p[0],z:p[1],yaw:heading(a,b)}
  }
  function close(x,z){
    let best=Infinity,d=0
    for(let i=1;i<points.length;i++){
      const n=nearest(x,z,points[i-1],points[i])
      if(n.d<best){best=n.d;d=mix(arcs[i-1],arcs[i],n.t)}
    }
    return {gap:best,d}
  }
  function corner(s){
    const here=sample(s),ahead=sample(s+6.85)
    if(distance(here,ahead)<.4)return 0
    return angle(heading(here,ahead)-heading(sample(s-3.54),sample(s+1.48)))
  }
  return {segment,sample,points,arcs,total,close,frame,corner}
}

// Cut back overlapping carriageways before rounding a corner. Turning
// onto a wide road can move the outer lane 5 m back along the street
// that the driver is leaving. Never trace that stretch in reverse.
function trimJoin(lane,p,q){
  const n=lane.length
  if(n<2)return
  const a=lane[n-1],prev=lane[n-2]
  const u=(a[0]-prev[0])/distance(a,prev),v=(a[1]-prev[1])/distance(a,prev)
  const r=q[0]-p[0],s=q[1]-p[1],den=u*s-v*r
  if(Math.abs(den)<.05)return
  const x=p[0]-a[0],z=p[1]-a[1]
  const t=(x*s-z*r)/den,h=(x*v-z*u)/den
  if(t>-.06 || t< -8 || h<-.11 || h>1.003)return
  const point=[a[0]+u*t,a[1]+v*t]
  while(lane.length>1){
    const b=lane.at(-1)
    if((b[0]-point[0])*u+(b[1]-point[1])*v<-.113)break
    lane.pop()
  }
  lane.push(point)
  return distance(p,point)
}

export function busPath(city,departure,artic=isArticulated(departure.line)){
  const {start,next,link}=departure
  let last=link
  while(last && !last.calls?.includes(next))last=last.next
  if(!last)return null
  const from=platformPose(link,start,artic),to=platformPose(last,next,artic)
  const pts=[],way=[],lane=[],posts=[],bends=[]
  const body=design({line:departure.line,articulated:artic})
  let d=from.d
  for(let a=from.link;a;a=a.next){
    const e=a.e,end=a===to.link?to.d:e.len
    checkLane(city,e,a.reverse,true)
    const n=Math.max(1,Math.ceil((end-d)/1.92))
    const at=i=>lanePoint({e,dist:mix(d,end,i/n),reverse:a.reverse,side:1},false)
    for(const light of e.lightPosts||[]){
      if(light.reverse!==a.reverse)continue
      const t=a.reverse?e.len-light.d:light.d
      if(t>=d && t<=end)posts.push({p:lanePoint({e,dist:t,reverse:a.reverse,side:1},false),phase:light.phase})
    }
    if(a!==to.link && a.next){
      const o=a.next
      const diff=angle(o.e.yaw+(o.reverse?Math.PI:0)-e.yaw-(a.reverse?Math.PI:0))
      if(e.road.roundabout && !o.e.road.roundabout || Math.abs(diff)>.533 && !e.road.roundabout && !o.e.road.roundabout){
        bends.push({p:at(n),side:e.road.roundabout?1:Math.sign(diff)})
      }
    }
    const cut=trimJoin(lane,at(0),at(n))||0
    for(let i=0;i<=n;i++){
      if(cut && i<n && (end-d)*i/n<cut+.056)continue
      const p=at(i)
      if(!lane.length || distance(p,lane.at(-1))>.069)lane.push(p)
      if(i===n || !pts.length){
        if(pts.length)way.push(e)
        pts.push(p)
      }
    }
    if(a===to.link)break
    d=0
  }
  const raw=curve(lane)
  if(raw.total<1.6)return null
  // Smooth the offsets of successive carriageways on a uniform metre
  // interval, so short fragments do not make the steering oscillate.
  const steps=Math.ceil(raw.total/.965)
  let positions=Array.from({length:steps+1},(_,i)=>raw.sample(i*raw.total/steps))
  for(let pass=0;pass<4;pass++){
    positions=positions.map((p,i)=>{
      const span=Math.min(i,steps-i,3)
      if(!span)return p
      const u=[p[0],p[1]]
      for(let j=1;j<=span;j++){
        u[0]+=positions[i-j][0]+positions[i+j][0]
        u[1]+=positions[i-j][1]+positions[i+j][1]
      }
      return u.map(v=>v/(2*span+1))
    })
  }
  const track=clearance(city,curve(positions),body,curve)
  const lights=posts.map(({p,phase})=>({d:track.close(...p).d+body.start-2.292,phase}))
    .filter(l=>l.d>1.3 && l.d<track.total-2.4)
  const turns=bends.map(({p,side})=>({d:track.close(...p).d,side}))
  return {...track,departure,lights,turns,route:makeRoute(pts,true,way)}
}

export function nextDeparture(departure){
  const {next,line,outbound}=departure
  for(let link=departure.link;link;link=link.next){
    if(!link.calls?.includes(next))continue
    return next.departures?.find(d=>d.line===line && d.outbound===outbound && d.link===link)
  }
}
// Parking at a platform is checked at the centre of the vehicle.
export function stopDistance(c){
  const path=c.work.path
  if(!path)return Infinity
  return distance([c.x,c.z],path.points.at(-1))
}
