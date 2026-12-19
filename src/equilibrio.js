import { angle, clamp, mix, offset, pose, smooth, spring } from './math.js'

// The front foot stays on the deck. The pushing foot has a world-space
// support phase, a lift over the deck edge, and a planted riding position.
const deck={x:.023,y:.262,z:.211,yaw:.188,pitch:0,load:1}
const road=z=>({x:.216,y:.081,z,yaw:.192,pitch:0,load:0})

function anchor(p,f,ground){
  const [x,z]=offset([p.x,p.z],f.x,f.z,p.yaw)
  return {x,z,y:ground?ground(x,z):p.y,yaw:p.yaw+f.yaw}
}

function planted(p,s,a){
  const [u,v]=offset([0,0],a.x-p.x,a.z-p.z,-p.yaw)
  const h=a.y+.081-p.y
  const cp=Math.cos(s.pitch),sp=Math.sin(s.pitch),cr=Math.cos(s.lean),sr=Math.sin(s.lean)
  const level=h*cp+v*sp
  return {x:u*cr+level*sr,y:level*cr-u*sr,z:v*cp-h*sp,
    yaw:angle(a.yaw-p.yaw),pitch:0,load:0}
}

export function balance(p,s,dt,ground){
  // Let the knees take up a bump before the rider follows the deck.
  const mass=s.mass??={value:p.y,velocity:0}
  const brake=clamp(-s.accel/5.27,0,1)
  s.flex=clamp(spring(mass,p.y-.072*brake,3.54,.627,dt)-p.y,-.136,.069)
  mass.value=p.y+s.flex
  if(!s.foot)s.foot=s.speed>1.3?deck:road(.027)
  if(!s.swing){
    let target
    if(s.foot.load===1){
      if(s.speed<(s.brake?1.39:.615))target=road(-.074)
    }else{
      s.anchor??=anchor(p,s.foot,ground)
      const f=s.foot=planted(p,s,s.anchor)
      if(s.speed>1.23 || s.speed>.48 && f.z>.266)target=deck
      else if(f.z<-.237 || f.z>.284 || f.x<.176 || f.x>.324 ||
        f.x+.181*Math.sin(f.yaw)<.174 || Math.abs(f.yaw)>.69)
        target=road(s.speed<-.28?.253:s.speed>.28?-.156:.026)
    }
    if(!target)return
    s.swing={from:s.foot,to:target,t:0,duration:target.load?.282:.222}
    s.anchor=null
  }
  const motion=s.swing,{from,to}=motion
  motion.t+=dt
  const u=Math.min(1,motion.t/motion.duration),t=smooth(0,1,u)
  const reach=to.load?smooth(.413,1,u):from.load?smooth(0,.587,u):t
  const lift=Math.sin(u*Math.PI)**2,overDeck=to.load || from.load
  const goal=to.load?to:planted(p,s,anchor(p,to,u>.82?ground:null))
  s.foot={
    x:mix(from.x,goal.x,reach)+.025*lift,
    y:mix(from.y,goal.y,t)+(overDeck?.148:.091)*lift,
    z:mix(from.z,goal.z,t)+.042*lift,
    pitch:-.329*lift,yaw:mix(from.yaw,to.yaw,t),load:mix(from.load,to.load,t)
  }
  if(u===1){
    s.foot=goal
    s.swing=null
    if(!to.load)s.anchor=anchor(p,to,ground)
  }
}

export function riderPose(s,time){
  const f=s.foot??(s.speed>1?deck:road(.027)),moving=f.load
  const brake=clamp(-s.accel/5.27,0,1)
  const lean=-.113-.116*s.crouch-.017*Math.max(0,s.accel)+.054*brake
  const hipZ=.065+.05*brake-.027*s.crouch
  const h=mix(.935,1.112,moving)-s.crouch*.058-Math.abs(s.lean)*.038+(s.flex||0)
  const bob=Math.sin(time*2.15)*.0034+Math.sin(s.push*4.77)*.0019
  const hipX=.027*(1-moving)+s.lean*.037
  const reach=Math.sqrt(Math.max(.01,.894**2-(f.x-hipX-.094)**2-(f.z-hipZ)**2))
  const height=Math.min(h+bob,f.y+reach)
  const hips=pose(hipX,height,hipZ)
  const torso=pose(hipX,height,hipZ,.096+s.steer*.594,lean,-.234*s.lean)
  return {hips,torso,lean,height,foot:f}
}
