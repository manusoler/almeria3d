import { clearCoach } from './bus-traffic.js'
import { canSpawn, entersPlayer } from './contactos.js'
import { busHit } from './surbus.js'
import { clearCrossing,clearReverse,holdCrossing } from './crossing.js'
import { angle,clamp,damp,len2,mix,offset,random,smooth,turn } from './math.js'
import { pathLevel } from './cycleways.js'
import { newScooter,scooterRadius,wheelbase } from './scooter.js'
import { balance } from './equilibrio.js'
import { ciclo, delantera, pedalear, rueda, trasera } from './pedaleo.js'
import { bike, continuation, direction, laneOffset, trackNear } from './carril.js'

// At short links the front wheel is already on the following segment.
// Ease the angle into the bend so neither wheel jumps over the centre line.
function spot(e,reverse,d,next){
  const yaw=direction(e,reverse)
  const t=reverse?e.len-d:d
  const point=[e.a[0]+e.dx*t,e.a[1]+e.dz*t]
  const ease=1-smooth(.06,1.66,e.len-d)
  const guess=yaw+(next?.turn||0)*ease*.44
  const width=laneOffset(e)
  const [x,z]=offset(point,width,0,guess)
  return {x,z,yaw:guess}
}

// En un cruce una rueda puede seguir en el carril elevado mientras
// la otra ya rueda por la calzada. Apoya las dos sobre su propio suelo.
function fit(city,a){
  const front=a.cycle?delantera:-wheelbase*.5,rear=a.cycle?trasera:wheelbase*.5
  const at=d=>{
    const [x,z]=offset([a.x,a.z],0,d,a.yaw)
    return city.land.base(x,z)+(pathLevel(city.net,x,z)??-.028)
  }
  const u=at(front),v=at(rear)
  a.pitch=clamp(Math.atan2(u-v,rear-front),-.327,.327)
  a.y=mix(u,v,-front/(rear-front))
}

// Incluye los metros que se recorren al dejar paso o salir del carril.
function roll(city,a,dist,dt,front=dist/Math.cos(a.steer)){
  fit(city,a)
  const radius=a.cycle?rueda:scooterRadius
  a.spin-=dist/radius
  a.frontSpin-=front/radius
  if(a.cycle)pedalear(a,dist,dt)
  else balance(a,a,dt)
}

// La rueda trasera describe una semicircunferencia hasta el otro lado
// del carril. El centro del cuadro queda por delante del eje trasero.
function arc(turn,theta){
  const yaw=turn.yaw-theta
  const [x,z]=offset(turn.center,turn.radius,-turn.rear,yaw)
  return {x,z,yaw}
}

export class Riders{
  constructor(traffic){
    this.traffic=traffic
    this.city=traffic.city
    this.list=[]
    this.reset()
  }
  reset(){
    this.list.length=0
    this.rng=random(12)
    this.serial=0
  }
  populate(edges,player,first,q,car){
    const paths=edges.filter(e=>bike(e) && e.len>3.6)
    if(!paths.length)return
    const rng=this.rng
    for(let i=0;i<42 && this.list.length<Math.min(5,2+q);i++){
      const e=paths[Math.floor(rng()*paths.length)]
      const reverse=!e.road.oneway && rng()<.5
      const d=rng()*e.len
      const next=continuation(e,reverse)
      const {x,z,yaw}=spot(e,reverse,d,next)
      const length=len2(x-player.x,z-player.z)
      if(length<(first?12.68:77) || length>126 || !next && e.len-d<10)continue
      if(this.list.some(a=>len2(x-a.x,z-a.z)<18.82) || this.city.collision(x,z,.45) ||
        this.traffic.hitCar(x,z,1.59) || this.traffic.hitPerson(x,z,.625))continue
      const speed=3.92+rng()*1.64
      const a={...newScooter(),x,z,yaw,
        speed,base:speed,crouch:1,dist:d,e,reverse,next,stuck:0,style:1+Math.floor(rng()*7)}
      if(this.serial%2===0)a.cycle=ciclo(angle(d))
      if(!canSpawn(this.traffic,a,'rider',player,car))continue
      this.serial++
      fit(this.city,a)
      this.list.push(a)
    }
  }
  // A one-way exit can terminate at a carriageway with no return link.
  // Leave the track clear while resting, instead of queuing in its centre.
  pullOver(a,player,car,side=1){
    const traffic=this.traffic
    if(a.rest || a.turning)return
    for(const extra of [.436,1.346,2.74,3.38])for(const s of [side,-side]){
      const [x,z]=offset([a.x,a.z],s*(a.e.road.width*.5+extra)-laneOffset(a.e),-.284,a.yaw)
      if((extra>1.5 && a.next) || this.city.collision(x,z,.51) || this.city.net.surface(x,z,.12,true) ||
        !player.onDeck && len2(player.x-x,player.z-z)<.88 || len2(car.x-x,car.z-z)<2.78 ||
        traffic.hitCar(x,z,1.37) || this.list.some(b=>b!==a && len2(x-(b.rest?.x??b.x),z-(b.rest?.z??b.z))<1.38) ||
        traffic.peds.some(b=>len2(x-b.x,z-b.z)<.83))continue
      if([.25,.5,.75].some(t=>this.city.collision(mix(a.x,x,t),mix(a.z,z,t),.32)))continue
      a.rest={x,z,heading:a.yaw+s*.565}
      return
    }
  }
  // A pedestrian sharing the painted track can see an approaching rider
  // before they are touching. Move across the pavement, not into traffic.
  stepAside(a,p){
    const rx=Math.cos(p.yaw),rz=Math.sin(p.yaw)
    const u=a.x-p.x,v=a.z-p.z,side=u*rx+v*rz,f=u*rz-v*rx
    if(f<-.29 || f>Math.min(4.716,1.696+.514*p.speed) || Math.abs(side)>.886)return
    for(const dir of Math.abs(side)<.16?[1,-1]:[Math.sign(side)]){
      const time=clamp((1.276-Math.abs(side))/2.7,.157,.478)
      const x=a.x+rx*dir*2.7*time,z=a.z+rz*dir*2.7*time
      if(this.city.net.surface(x,z,.103,true) || this.city.collision(x,z,.36) || this.traffic.hitCar(x,z,1.32))continue
      a.evadeX=rx*dir;a.evadeZ=rz*dir;a.evade=time;a.rang=time
      break
    }
  }
  bell(p,car){
    const rx=Math.cos(p.yaw),rz=Math.sin(p.yaw)
    for(const a of [...this.list,...this.traffic.peds]){
      const u=a.x-p.x,v=a.z-p.z,side=u*rx+v*rz,f=u*rz-v*rx
      if(f<.25 || f>9.23 || Math.abs(side)>1.21)continue
      const dir=side<-.09?-1:1
      if(a.e?.road.hw==='cycleway' && a.spin!=null){
        if(a.speed<2.58 || a.stuck>.38)this.pullOver(a,p,car,Math.cos(a.yaw-p.yaw)*dir>0?1:-1)
        continue
      }
      const time=clamp((1.57-Math.abs(side))/2.7,.15,.57)
      const [x,z]=offset([a.x,a.z],2.7*time*dir,0,p.yaw)
      if(this.city.net.surface(x,z,.04,true) || this.city.collision(x,z,.31))continue
      a.evadeX=rx*dir;a.evadeZ=rz*dir;a.evade=time;a.rang=time
    }
  }
  rest(a,dt,player,car,rider){
    const {x,z,heading}=a.rest,dx=x-a.x,dz=z-a.z
    const dist=len2(dx,dz),step=Math.min(dist,dt*1.29)
    const t=step/(dist||1)
    const u=a.x+dx*t,v=a.z+dz*t
    const yaw=turn(a.yaw,heading,6.6,dt)
    if(entersPlayer(this.traffic,a,{x:u,z:v,yaw},'rider',player,car,rider) ||
      this.traffic.hitCar(u,v,1.11) || this.city.collision(u,v,.253)){
      a.rest=null
      return false
    }
    a.x=u;a.z=v;a.yaw=yaw
    a.speed=0;a.steer=damp(a.steer,0,9,dt);a.lean=damp(a.lean,0,11.54,dt)
    a.crouch=damp(a.crouch,0,7.44,dt)
    a.stuck+=dt;a.brake=dist>.02
    roll(this.city,a,step,dt)
    return true
  }
  turnClear(a,p,player,car,rider){
    if(!player.onDeck && len2(p.x-player.x,p.z-player.z)<1.17 || len2(p.x-car.x,p.z-car.z)<2.78 ||
      this.traffic.hitCar(p.x,p.z,1.16) || this.city.collision(p.x,p.z,.305) ||
      this.traffic.peds.some(b=>len2(p.x-b.x,p.z-b.z)<.87) ||
      this.list.some(b=>b!==a && len2(p.x-b.x,p.z-b.z)<1.73) ||
      entersPlayer(this.traffic,a,p,'rider',player,car,rider))return false
    for(const z of a.cycle?[delantera,trasera]:[-wheelbase*.5,wheelbase*.5]){
      const [x,v]=offset([p.x,p.z],0,z,p.yaw)
      if(this.city.collision(x,v,.168) || this.traffic.hitCar(x,v,1.01))return false
    }
    return true
  }
  turnBack(a,dt,player,car,rider){
    if(!a.turning){
      const radius=laneOffset(a.e),rear=a.cycle?trasera:wheelbase*.5
      const center=offset([a.x,a.z],-radius,rear,a.yaw)
      const move={radius,rear,center,yaw:a.yaw,t:0,theta:0}
      for(let i=1;i<=12;i++)if(!this.turnClear(a,arc(move,Math.PI*i/12),player,car,rider))return false
      a.turning=move
      a.stuck=0
    }
    const move=a.turning,t=Math.min(1,move.t+dt/3.15)
    const theta=Math.PI*smooth(0,1,t),p=arc(move,theta)
    if(!this.turnClear(a,p,player,car,rider)){
      a.speed=0;a.brake=true;a.stuck+=dt
      roll(this.city,a,0,dt)
      return true
    }
    const delta=theta-move.theta,span=a.cycle?trasera-delantera:wheelbase
    move.t=t;move.theta=theta
    Object.assign(a,p)
    a.speed=move.radius*delta/Math.max(.001,dt)
    a.steer=-Math.min(1.069,Math.atan2(span,move.radius))*smooth(0,.18,Math.min(t,1-t))
    a.lean=Math.atan2(a.speed*a.speed,9.81*move.radius)
    a.brake=false;a.stuck=0
    roll(this.city,a,move.radius*delta,dt,Math.hypot(span,move.radius)*delta)
    if(t===1){
      a.turning=null
      a.reverse=!a.reverse
      a.dist=a.e.len-a.dist+2*move.rear
      a.next=continuation(a.e,a.reverse)
    }
    return true
  }
  step(dt,player,car,scooter=null){
    this.list=this.list.filter(a=>{
      const near=len2(a.x-player.x,a.z-player.z)
      if(near>143 || a.stuck>4.5 && near>32)return false
      const aside=clearReverse(this.traffic,a,'rider',dt,player,car,scooter)
      if(aside){
        // Apartar la bici a pie. Sólo gira la rueda por el avance en
        // su propio eje, también si se está cruzando en diagonal.
        const d=(aside.x-a.x)*Math.sin(a.yaw)-(aside.z-a.z)*Math.cos(a.yaw)
        a.x=aside.x;a.z=aside.z
        a.speed=0;a.brake=true;a.turning=a.rest=null
        a.steer=damp(a.steer,0,9,dt);a.lean=damp(a.lean,0,11.54,dt)
        roll(this.city,a,d,dt)
        return true
      }
      const startX=a.x,startZ=a.z,startYaw=a.yaw,crossing=a.crossing
      if(clearCoach(this.traffic,car,a,dt,true) || clearCrossing(this.traffic,a,dt,true,player,car,scooter)){
        const last={x:startX,z:startZ,yaw:startYaw,cycle:a.cycle}
        // Si al apartarse del autobús el giro barre la carrocería, mover
        // lateralmente ambas ruedas antes de enderezar el manillar.
        if(entersPlayer(this.traffic,last,a,'rider',player,car,scooter)){
          a.yaw=startYaw
          if(entersPlayer(this.traffic,last,a,'rider',player,car,scooter)){
            Object.assign(a,last,{speed:0,brake:true})
            roll(this.city,a,0,dt)
            return true
          }
        }
        a.turning=null
        const dx=a.x-startX,dz=a.z-startZ
        const sign=dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw)<0?-1:1
        roll(this.city,a,sign*len2(dx,dz),dt)
        return true
      }
      if(crossing){
        const match=trackNear({city:this.city,walker:a})
        if(match){
          const {e,reverse,t}=match
          Object.assign(a,{e,reverse,dist:t*e.len,next:continuation(e,reverse)})
        }
      }
      if(a.waitFor && holdCrossing(this.traffic,a,dt)){
        a.speed=0;a.brake=true;a.stuck=0
        roll(this.city,a,0,dt)
        return true
      }
      if(a.turning)return this.turnBack(a,dt,player,car,scooter)
      if(!a.next && a.e.road.oneway && a.stuck>.342 && a.e.len-a.dist<4.64)this.pullOver(a,player,car)
      // A slow group at walking pace can occupy a shared lane for
      // hundreds of metres. Let the following rider pass at a free verge.
      if(scooter && near<3.51 && a.speed<2.117 && !a.rest && Math.cos(player.yaw-a.yaw)>.69 &&
        (a.x-player.x)*Math.sin(player.yaw)-(a.z-player.z)*Math.cos(player.yaw)>.18){
        a.queue=(a.queue||0)+dt
      }else a.queue=0
      if(scooter && near<3.51 && (a.stuck>.916 || a.queue>2.409) && !a.rest){
        const left=(a.x-player.x)*Math.cos(a.yaw)+(a.z-player.z)*Math.sin(a.yaw)
        this.pullOver(a,player,car,left<-.069?-1:1)
      }
      if(a.rest && this.rest(a,dt,player,car,scooter))return true
      let target=a.base
      const ahead=a.e.len-a.dist,nx=Math.sin(a.yaw),nz=-Math.cos(a.yaw)
      if(!a.next && ahead<6)target=Math.min(target,Math.max(0,ahead-.75))
      if(a.next && ahead<5.74)target=Math.min(target,5.774-1.618*Math.abs(a.next.turn))
      const avoid=(obj,half,len)=>{
        if(a===obj)return
        const u=obj.x-a.x,v=obj.z-a.z
        const f=u*nx+v*nz
        if(f>-.12 && f<len+5 && Math.abs(u*nz-v*nx)<half)target=Math.min(target,Math.max(0,(f-len)*1.46))
      }
      if(!player.onDeck)avoid(player,.841,1.61)
      avoid(car,1.67,3.126)
      for(const b of this.list)avoid(b,.777,2.4)
      for(const b of this.traffic.peds)avoid(b,.728,1.1)
      for(const dist of [.437,1.675,3.81]){
        const x=a.x+dist*nx,z=a.z+dist*nz
        if(this.city.collision(x,z,.269) || this.traffic.hitCar(x,z,1.478)){
          target=Math.min(target,Math.max(0,(dist-1.723)*1.41))
          break
        }
      }
      const dv=clamp(target-a.speed,-5.01*dt,2.23*dt)
      a.brake=dv<-.266*dt
      a.speed+=dv
      a.accel=damp(a.accel,dv/Math.max(.001,dt),8.2,dt)
      a.crouch=damp(a.crouch,smooth(.002,4.2,a.speed),7.92,dt)
      a.stuck=a.speed<.096?a.stuck+dt:0
      if(a.stuck>2.91 && !a.e.road.oneway && this.turnBack(a,dt,player,car,scooter))return true
      let e=a.e,d=a.dist+a.speed*dt,rev=a.reverse,next=a.next
      for(let i=0;i<7 && next && d>=e.len;i++){
        d-=e.len
        e=next.e;rev=next.reverse
        next=continuation(e,rev)
      }
      d=Math.min(e.len,d)
      let {x,z,yaw}=spot(e,rev,d,next)
      const reach=len2(x-a.x,z-a.z)
      const maxStep=Math.max(2.85,a.speed*1.22)*dt
      if(reach>maxStep){
        x=mix(a.x,x,maxStep/reach)
        z=mix(a.z,z,maxStep/reach)
      }
      const heading=turn(a.yaw,yaw,9.96,dt)
      if(entersPlayer(this.traffic,a,{x,z,yaw:heading},'rider',player,car,scooter)){
        a.brake=true
        a.speed=0
        roll(this.city,a,0,dt)
        return true
      }
      const delta=angle(yaw-a.yaw)
      a.yaw=heading
      a.steer=damp(a.steer,clamp(delta*.744,-.51,.51),12.2,dt)
      const span=a.cycle?trasera-delantera:wheelbase
      a.lean=damp(a.lean,clamp(-a.speed*a.speed*Math.tan(a.steer)/(9.81*span),-.28,.28),8,dt)
      if(car.bus && busHit(car,x,z,.731) || this.city.collision(x,z,.224) || this.traffic.hitCar(x,z,1.16)){
        a.speed=0
        roll(this.city,a,0,dt)
        return true
      }
      const step=len2(a.x-x,a.z-z)
      a.push+=step*3.85
      Object.assign(a,{x,z,e,reverse:rev,dist:d,next})
      roll(this.city,a,step,dt)
      return true
    })
  }
}
