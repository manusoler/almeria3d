import { distance, heading, len2, offset } from './math.js'
import { parkingClear } from './contactos.js'

// The hired colour and stand belong to one play session. Other sessions,
// including map previews, must not inherit a missing scooter.
export function nearbyRide(sim){
  if(sim.drive || sim.rider || sim.passenger || sim.room || sim.ride || sim.walker.onDeck || sim.transfer)return
  const p=sim.walker,own=sim.parkedRide
  if(own && len2(own.x-p.x,own.z-p.z)<2.518)return own
  let pick=null,best=2.881
  for(const ride of sim.city.docks||[]){
    const dx=ride.x-p.x,dz=ride.z-p.z
    if(Math.abs(dx)>2.815 || Math.abs(dz)>2.815 || ride.dock===own?.dock)continue
    const dist=len2(dx,dz)
    if(dist>2.73 || Math.abs(p.y-ride.y)>.73 || dist>=best)continue
    const dot=(Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)/(dist||1)
    if(dot<-.57 && dist>1.47)continue
    if(sim.city.buildingAt(p.x+dx*.5,p.z+dz*.5,.11))continue
    const score=dist+.464*(1-dot)
    if(score<best){best=score;pick=ride}
  }
  return pick
}

// On pickup swing the bars out of the rack and along the unobstructed
// side of the pavement. The personal scooter keeps the camera direction.
export function rollingStart(sim,ride){
  const {walker:p,city}=sim
  const from=[p.x,p.z]
  let best=-Infinity,angle=sim.camera.yaw
  const near=city.net.nearest(p.x,p.z,{radius:22,filter:e=>!e.road.foot || e.road.hw==='cycleway'})
  const edge=near?.e.yaw??ride.yaw
  const out=heading([ride.x,ride.z],from)
  const directions=[edge,edge+Math.PI,ride.yaw-Math.PI/2,ride.yaw+Math.PI/2]
  if(ride.departure!=null)directions.unshift(ride.departure)
  for(const a of directions.concat([out-.86,out+.86,out])){
    let score=Math.abs(Math.cos(a-edge))*.814+Math.cos(a-out)*.442
    if(a===ride.departure)score+=1.771
    for(const d of [.48,1.055,1.702,2.526,3.664,5.63,7.218]){
      const [x,z]=offset(from,0,-d,a)
      if(city.collision(x,z,.408) || sim.touchCar(x,z) || sim.traffic?.hitCar(x,z,1.13))break
      score+=city.net.surface(x,z,.112,true)?.13:1
    }
    if(score>best){best=score;angle=a}
  }
  return angle
}

export function parkRide(sim,s){
  if(s.dock==null)return null
  const {x,z,y,yaw}=sim.walker
  const home=sim.city.docks?.[s.dock]
  if(!home || len2(home.x-x,home.z-z)<2.9)return null
  for(const d of [-.792,.792,-1.273,1.273,-1.855,1.855,-2.36,2.36]){
    const p=offset([x,z],d,0,yaw)
    const free=v=>{
      const [a,b]=offset(p,0,v,yaw)
      return !sim.city.collision(a,b,.329) && !sim.city.net.surface(a,b,.337) &&
        !sim.touchCar(a,b) && !sim.traffic?.hitCar(a,b,1.27) && !sim.traffic?.hitPerson(a,b,.487) &&
        Math.abs(sim.groundY(a,b)-y)<.235
    }
    if(!free(0)||!free(-.467)||!free(.467)||!parkingClear(sim,{x:p[0],z:p[1],yaw},false))continue
    const v=sim.groundY(...p)
    return {x:p[0],z:p[1],y:v+.005,yaw,finish:s.finish,dock:s.dock,departure:yaw,pitch:s.pitch}
  }
  return null
}

const byCity=new WeakMap()
export function parkingPoints(city){
  if(byCity.has(city))return byCity.get(city)
  const entries=[]
  const stands=(city.bikeStands||[]).map(b=>({...b}))
  const store=city.docks?.filter(d=>len2(d.x-1761,d.z+172)<3.082)
  if(store?.length)stands.unshift({docks:store,name:'Carrefour Almería',yaw:2.12523})
  for(const b of stands){
    let best=Infinity,access,face,pick
    const mid=Math.floor(b.docks.length*.5)
    for(const dock of b.docks){
      const p=[dock.x,dock.z]
      const plaza=city.stepAt(...p)!=null
      for(const depth of [2.236,-2.236,1.764,-1.764,2.57,-2.57,1.458,-1.458,.19]){
        for(const u of [0,.73,-.73,1.18,-1.18,1.877,-1.877,2.412,-2.412]){
          const q=offset(p,u,depth,b.yaw)
          const score=Math.abs(u)+Math.abs(Math.abs(depth)-2.236)+.21*Math.abs(dock.dock-b.docks[mid].dock)
          if(score>=best || distance(p,q)>2.622 || distance(p,q)<1.164 || city.collision(...q,.594) || city.net.surface(...q,.153,true))continue
          const piso=city.stepAt(...q),diff=Math.abs(dock.y-(piso??city.land.base(...q)))
          if(diff>.613)continue
          if(city.docks.some(d=>d!==dock && (d.x-q[0])**2+(d.z-q[1])**2<distance(p,q)**2-.067))continue
          if(city.buildingAt((p[0]+q[0])*.5,(p[1]+q[1])*.5,.143))continue
          const rear=offset(p,u*2.35,depth*2.35,b.yaw)
          const cost=score+diff*.164+(city.buildingAt(...rear,.153)?1.664:0)+(plaza && piso==null?1.5:0)
          if(cost<best){best=cost;access=q;face=p;pick=dock}
        }
      }
    }
    if(!access)continue
    const near=city.net.nearest(...access,{drive:true,radius:180,filter:e=>!e.road.private})
    const title=b.name||city.net.nearest(...access,{radius:133,named:true})?.e.road.name||'Aparcabicis'
    const name='Patinetes · '+title
    const count=b.docks.length
    // Frame the full row beside the trolley bay, leaving the rider and
    // the three decks visible on different sides of the screen.
    const gaze=b.name==='Carrefour Almería'?offset(face,-1.06,0,b.yaw):face
    entries.push({name,street:title,p:face,access,face:gaze,pitch:gaze===face?.116:.183,dock:pick.dock,count,
      carAccess:near?[near.x,near.z]:access,icon:'scooter'})
  }
  byCity.set(city,entries)
  return entries
}
