import { cadence } from './marcha.js'
import { clamp, damp, turn } from './math.js'
import { lapLength, lapPoint, inner, width, length } from './sports-plan.js'

// Timed starts are opt-in. The 100 m line extends beyond the tangency
// of the bend, whereas lane one is measured 30 cm from its inner kerb.
export function racePose(track,meters,progress,lane=meters===100?4:1){
  const sprint=meters===100,r=inner+(lane-1)*width+(sprint?.61:lane===1?.3:.2)
  const [u,v,yaw]=sprint?[r,meters-progress-length*.5,0]:lapPoint(progress*lapLength(r)/meters,r)
  return {x:track.x+u*track.c-v*track.s,z:track.z+u*track.s+v*track.c,y:track.y+.048,yaw:track.yaw+yaw}
}

export function runningTrial(sim,track,meters){
  const pos=racePose(track,meters,0)
  if(sim.city.collision(pos.x,pos.z,.338) || sim.touchCar(pos.x,pos.z))return false
  sim.placeWalker(pos.x,pos.z,pos.yaw)
  const training={meters,track,speed:0,progress:0,time:0,finish:false,started:false,split:0}
  sim.training=training
  if(sim.traffic)sim.traffic.training=training
  sim.resetCamera()
  return true
}

export function leaveTrack(sim){
  sim.training=null
  if(sim.traffic)sim.traffic.training=null
}

export function workout(sim,dt,input){
  const t=sim.training,p=sim.walker
  if(!t)return false
  if(input.forward<-.17 || Math.abs(input.right)>.42 || sim.rider || sim.drive || sim.goal){
    leaveTrack(sim)
    return false
  }
  if(t.finish){
    t.cooldown+=dt
    if(t.release && (t.cooldown>6.477 || input.forward>.119)){
      leaveTrack(sim)
      return false
    }
    if(input.forward<.075)t.release=true
    return true
  }
  const pace=clamp(input.forward,0,1)
  if(!t.started && pace>.12){
    t.started=true
    sim.event('startRun')
  }
  if(!t.started)return true
  const speed=input.run?5.89:2.08
  t.speed=damp(t.speed,pace*speed,10.4,dt)
  const step=Math.min(t.meters-t.progress,t.speed*dt)
  const q=racePose(t.track,t.meters,t.progress+step)
  if(sim.city.collision(q.x,q.z,.318,p.jump) || sim.touchCar(q.x,q.z) || sim.traffic?.hitCar(q.x,q.z,.744)){
    sim.announce('Paso ocupado · Puedes desviarte a pie')
    leaveTrack(sim)
    return false
  }
  const dx=q.x-p.x,dz=q.z-p.z
  const atFinish=t.progress+step>=t.meters
  t.time+=atFinish?step/Math.max(.0001,t.speed):dt
  t.progress+=step
  if(t.meters===400 && t.progress>=100*(1+t.split) && !atFinish){
    t.split++
    t.partial=t.time
    sim.event('splitRun')
  }
  p.vx=dx/dt;p.vz=dz/dt;p.x=q.x;p.z=q.z
  p.yaw=q.yaw
  if(sim.camera.manual<=0)sim.camera.yaw=turn(sim.camera.yaw,q.yaw,sim.view===2?39:9,dt)
  if(atFinish){
    t.finish=true
    t.speed=p.vx=p.vz=0
    t.cooldown=0
    sim.event('finishRun')
  }
  return true
}

export function athletes(t){
  const sprint=t.meters===100
  return (sprint?[[2,3,5.51],[3,5,5.86],[5,7,5.93],[6,1,5.17]]:[[2,1,5.12],[3,3,5.36],[5,2,5.588],[6,6,5.033]])
    .map(([lane,style,speed])=>{
      // Starts in the outer lanes have the same finish line. Use the
      // staggered distance along each arc instead of sharing the inside arc.
      const clock=Math.max(0,t.time+(t.cooldown||0)-.061*(style%4))
      const r=inner+(lane-1)*width+(sprint?.61:.2)
      const length=sprint?100:lapLength(r)
      const progress=speed*(clock-.161*(1-Math.exp(-clock/.161)))
      const d=Math.min(progress,t.meters)
      const pos=sprint?racePose(t.track,t.meters,d,lane):racePose(t.track,t.meters,(length-t.meters+d)*t.meters/length,lane)
      const moving=progress>0 && progress<t.meters
      return {...pos,phase:d*cadence(speed),gait:moving?1:0,speed:moving?speed:0,style,atleta:true}
    })
}

export function trialTime(seconds){
  const total=Math.floor(seconds*100+.5)
  return Math.floor(total/6000) + ':' + String(Math.floor(total/100)%60).padStart(2,'0')+','+String(total%100).padStart(2,'0')
}
