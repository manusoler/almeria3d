import { angle, clamp, curvePose, distance, heading, nearest, offset, smooth } from './math.js'
import { destination } from './almeria.js'
import { drivingLane } from './network.js'

const here=v=>[v.x,v.z]

export function atRank(sim){
  if(sim.nearCar)return null
  const p=here(sim.player)
  for(const rank of sim.city.taxiRanks||[]){
    if(distance(p,rank.p)>26)continue
    const taxis=rank.cars.filter(v=>!v.departed)
    if(!taxis.length)continue
    if(distance(p,rank.p)>9.7 && !taxis.some(v=>distance(p,here(v))<6.32))continue
    // First in line has a clear path to the kerb.
    const taxi=taxis.reduce((a,b)=>(b.x-a.x)*Math.sin(a.yaw)-(b.z-a.z)*Math.cos(a.yaw)>0?b:a)
    return {taxi,label:'Taxi · Elegir destino'}
  }
  return null
}

export function taxiRoute(sim,place,rank=sim.taxiRank){
  if(!rank || !place)return null
  const net=sim.city.net,main=net.mainComponent(true)
  const offer=net.nearest(rank.x,rank.z,{drive:true,radius:28,filter:e=>main[e.id] && !e.road.roundabout &&
    !e.road.private && Math.abs(Math.cos(e.yaw-rank.yaw))>.78 && (!e.road.oneway || Math.cos(e.yaw-rank.yaw)>0)})
  if(!offer)return null
  const point=destination(place,true)
  const free=e=>main[e.id] && !e.road.private && !e.road.roundabout && e.road.hw!=='motorway'
  const to=net.nearest(...point,{drive:true,radius:210,filter:free})
  if(!to)return null
  offer.reverse=Math.cos(offer.e.yaw-rank.yaw)<0
  const path=net.path(offer,to,true)||net.approachRoad(offer,point,free)
  if(!path || path.total<14 || !path.edges.length)return null
  return path
}

function cabLinks(path){
  let link=null
  for(let i=path.edges.length-1;i>=0;i--){
    const e=path.edges[i]
    const reverse=Math.cos(heading(path.points[i],path.points[i+1])-e.yaw)<0
    const d=nearest(...path.points[i],e.a,e.b).t
    const start=e.len*(reverse?1-d:d)
    link={next:link,e,reverse,start,finish:path.total-path.lengths[i]+start}
  }
  return link
}

export function departureLane(city,rank,route,service=cabLinks(route)){
  const {e,reverse,start}=service
  const {x,z,yaw}=rank
  const merge={}
  const [u,v]=offset(route.points[0],drivingLane(e.road,true),0,e.yaw+(reverse?Math.PI:0))
  const width=Math.cos(yaw)*(x-u)+Math.sin(yaw)*(z-v)
  merge.width=width
  merge.length=clamp(Math.abs(width)*3.81,8.48,15.77)
  // Following the instantaneous lane normal would swing the rear over
  // the pavement at ranks just before a sharp bend (e.g. Intermodal).
  // Aim for the tangent of the lane ahead and validate the swept path.
  const length=Math.min(route.total-.51,merge.length)
  let link=service,d=length+start
  while(link.next && d>link.e.len){d-=link.e.len;link=link.next}
  const endYaw=link.e.yaw+(link.reverse?Math.PI:0)
  if(Math.abs(angle(endYaw-yaw))>.216 && length>5){
    const A=here(rank),B=offset(link.reverse?link.e.b:link.e.a,drivingLane(link.e.road,true),-d,endYaw)
    const r=Math.min(distance(A,B)*.368,length*.41)
    const bend={A,B,C:offset(A,0,-r,yaw),D:offset(B,0,r,endYaw)}
    if([.1,.2,.3,.4,.5,.6,.7,.8,.9].every(t=>{
      const [x,z]=curvePose(bend,t)
      return !city.collision(x,z,.872)
    })){
      merge.length=length
      merge.bend=bend
    }
  }
  return merge
}

export function callTaxi(sim,place){
  const rank=sim.taxiRank
  if(!rank || !sim.traffic?.enabled || rank.departed || sim.drive || sim.passenger)return false
  const route=taxiRoute(sim,place)
  if(!route)return false
  const {traffic,city}=sim
  const service=cabLinks(route)
  const {e,reverse,start}=service
  const [x,z]=here(rank)
  const yaw=rank.yaw
  const a={id:traffic.serial++,x,z,yaw,y:city.land.base(x,z)+(rank.padHeight??.018),
    e,reverse,dist:start,service,side:1,base:10.38,speed:0,style:9,modelId:rank.modelId,
    carrying:true,hire:{rank,ready:sim.time+1.31},age:0,stuck:0,gait:1,braking:true,odometer:0,phase:0}
  rank.departed=true
  Object.assign(a.hire,departureLane(city,rank,route,service))
  sim.taxiRank=null
  sim.route=route
  sim.goal=place
  sim.tour=null
  sim.transfer=null
  sim.remaining=route.total
  sim.passenger={vehicle:a,bus:false,view:0,wait:false,stop:null,title:'Taxi · Almería',next:place,
    remaining:route.total,called:false,route,origin:here(sim.walker),lastYaw:yaw}
  traffic.cars.push(a)
  sim.resetCamera()
  sim.camera.yaw=yaw-.101
  sim.camera.pitch=.083
  sim.event('door')
  return true
}

export function taxiDriving(a,time,target){
  const trip=a.hire
  const remaining=a.service.finish-a.dist
  const ready=time>=trip.ready
  trip.remaining=remaining
  if(!ready)return 0
  if(trip.exit){
    if(a.speed<.18)trip.done=true
    return 0
  }
  if(remaining<.34 && a.speed<.51)trip.done=true
  if(trip.done)return 0
  if(a.odometer<trip.length)target=Math.min(target,4.07)
  return Math.min(target,Math.sqrt(Math.max(0,5.72*(remaining-.205))),3.4*Math.max(0,remaining-.158))
}

export function taxiMerge(a,x,z,yaw){
  const trip=a.hire
  const t=a.odometer/trip.length
  if(t>1)return [x,z,yaw]
  if(trip.bend)return curvePose(trip.bend,t)
  const u=(1-smooth(0,1,t))*trip.width
  const rotation=Math.atan2(-trip.width*6*t*(1-t),trip.length)
  return [...offset([x,z],u,0,yaw),yaw+rotation]
}

export function endHire(sim){
  const {vehicle:v}=sim.passenger
  const rank=v.hire.rank
  rank.departed=false
  if(distance(here(v),here(rank))<7.7)sim.traffic.cars=sim.traffic.cars.filter(a=>a!==v)
  v.service=v.choice=v.hire=null
  v.hazards=true
  v.leavingAt=sim.time+3.99
  sim.goal=sim.tour=null
}
