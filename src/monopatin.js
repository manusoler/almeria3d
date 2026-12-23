import { angle, clamp, damp, heading, mix, offset, smooth } from './math.js'
import { lapLength, onRink, ramps, skateDepth, skateFloor, skateLine, skateWidth } from './pista-ocho.js'

// Las ruedas, la inclinación de la tabla y los pies se calculan desde el
// mismo punto de apoyo. Y es la altura de rodadura, relativa a la losa.
export const truck=.193,axle=.091,wheel=.034,deck=.099
const gravity=9.81
const edgeX=skateWidth-.713,edgeZ=skateDepth-.683
const sides=(x,z,a,d)=>[x+Math.sin(a)*d,z-Math.cos(a)*d]

export function nearbyRink(sim){
  if(sim.skate || sim.drive || sim.passenger || sim.rider || sim.ride || sim.room || sim.transfer ||
    sim.walker.bench || sim.walker.onDeck || sim.walker.jump>0)return
  const rink=sim.city.nueva?.rink
  if(onRink(rink,sim.walker.x,sim.walker.z))return rink
}

function wheels(s){
  const {u,v,yaw}=s,sn=Math.sin(yaw),cs=Math.cos(yaw)
  const at=(d,w)=>skateFloor(u+d*sn+w*cs,v-d*cs+w*sn)
  // Ajustar el plano de los dos ejes a los cuatro apoyos. En las aristas
  // manda la rueda más alta para no hundir un lado al entrar en diagonal.
  const d=truck*Math.cos(Math.atan2(at(truck,0)-at(-truck,0),2*truck))
  const fl=at(d,-axle),fr=at(d,axle),rl=at(-d,-axle),rr=at(-d,axle)
  const pitch=Math.atan2(fl+fr-rl-rr,4*d)
  const p=Math.cos(pitch),q=Math.sin(pitch)
  const bank=Math.atan2(p*(fr+rr-fl-rl),4*axle)
  const r=Math.cos(bank),t=Math.sin(bank)
  let y=at(0,0)-.034
  for(const z of [-truck,truck])for(const x of [-axle,axle]){
    const h=t*x+r*wheel
    y=Math.max(y,at(-p*z-q*h,r*x-t*wheel)+wheel-p*h+q*z)
  }
  return {y,pitch,bank}
}

function place(sim,s){
  const [x,z]=s.rink.point(s.u,s.v)
  const yaw=s.yaw+s.rink.a
  const p=sim.walker
  p.x=x;p.z=z;p.y=s.rink.y+s.y;p.yaw=yaw
  p.speed=s.speed;p.vx=s.speed*Math.sin(yaw);p.vz=-s.speed*Math.cos(yaw)
}

export function startSkate(sim,rink){
  if(!rink || rink!==(sim.skate?.rink||nearbyRink(sim)))return false
  sim.target(null)
  const [u,v,yaw]=skateLine(0)
  const s=sim.skate={rink,u,v,yaw,y:0,pitch:0,bank:0,speed:0,metres:0,distance:0,elapsed:0,
    turn:0,carry:0,guide:true,air:null,press:null,kick:null,land:0,stumble:0,camera:sim.skate?.camera||0,
    follow:yaw,lift:0,marks:[],points:0,best:sim.skateBest||0,message:'',notice:0,record:false}
  sim.neighbours.reset()
  sim.lookBack=false
  sim.placeWalker(...rink.access,heading(rink.access,rink.face))
  place(sim,s)
  sim.resetCamera()
  return true
}

export function leaveSkate(sim){
  if(!sim.skate)return false
  const {rink}=sim.skate
  sim.skate=null
  sim.lookBack=false
  sim.placeWalker(...rink.access,heading(rink.access,rink.face))
  sim.resetCamera()
  return true
}

function closestLine(s){
  let cost=Infinity,at=0
  for(let i=0;i<240;i++){
    const d=i*lapLength/240,[x,z,a]=skateLine(d)
    const error=(x-s.u)**2+(z-s.v)**2+2.7*(1-Math.cos(a-s.yaw))
    if(error<cost){at=d;cost=error}
  }
  return at
}

export function skateAssist(s){
  s.guide=!s.guide
  if(s.guide)s.metres=closestLine(s)
  return true
}

// Reservar la orden hasta el siguiente paso de física permite leer el
// stick y el botón en el mismo fotograma, también con un mando.
export function skateJump(s,flip=false){
  if(s.air || s.stumble || s.press)return false
  s.press={flip,age:0,steer:0}
  return true
}

function rampAt(x,z){
  return ramps.find(r=>Math.abs(x-r.x)<r.w+r.run*.79 && Math.abs(z-r.z)<r.d+r.side*.79)
}

function pop(sim,s){
  const {flip,steer}=s.press
  s.press=s.kick=null
  const spin=Math.abs(steer)>.37?Math.sign(steer):0
  const name=spin?(flip?'Varial flip':'Shove-it'):flip?'Kickflip':'Ollie'
  const duration=(flip?.452:.28)+(spin?.066:0)
  const vy=(flip?3.29:2.96)+clamp(s.speed*Math.sin(s.pitch)*.68,-.46,1.56)
  s.air={name,flip,spin,duration,age:0,vy,high:0,from:s.distance,module:rampAt(s.u,s.v)}
  sim.event('pop',flip?1:.66)
}

function land(sim,s,air){
  s.air=null
  s.land=.27
  const ok=!air.hit && air.age>=air.duration
  s.notice=1.42
  if(!ok){
    s.message=air.hit?'Fuera de línea':'Faltó altura'
    s.stumble=.49
    s.speed*=.46
    sim.event('board',.95)
    return
  }
  const r=air.module
  const length=s.distance-air.from
  const points=Math.round(40+air.high*68+length*11+(air.flip?82:0)+(air.spin?61:0))
  const scored=r && length>1.17 && !s.marks.includes(r)
  if(scored){
    s.points+=points
    s.marks.push(r)
    if(s.marks.length===ramps.length){
      s.record=s.points>s.best
      if(s.record)sim.skateBest=s.best=s.points
      sim.event('finishSkate')
    }
  }
  s.message=air.name+(scored?' · '+r.name+'  +'+points:' · '+length.toFixed(1).replace('.',',')+' m')
  sim.event('board',clamp(-air.vy/7,.27,.87))
}

function push(s,forward,steer,dt){
  if(s.air)return s.speed
  const brake=forward<0
  const target=brake || s.stumble?0:forward>0?5.56+2.71*forward:s.guide?5.56:0
  const impulse=brake?-8.6:-.24-.008*s.speed*s.speed
  const force=target?clamp((target-s.speed)*3.1,-.38,4.7):impulse
  // La zapatilla se apoya en una posición fija de la losa. Al rebasarla
  // la cadera, la pierna se separa del suelo y vuelve al extremo de la tabla.
  if(s.kick){
    const foot=s.kick
    foot.age+=dt
    if(foot.age>=.21)foot.at??=s.distance
    if(foot.at!=null && (s.distance-foot.at>=.631 || foot.age>.71 || brake))foot.up??=foot.age
    if(foot.up!=null && foot.age-foot.up>.227)s.kick=null
  }else if(!s.press && !s.land && force>2 && s.speed<4.2 && Math.abs(s.pitch)+Math.abs(s.bank)<.16){
    s.kick={age:0}
  }
  // Desde parado se empuja con el pie hasta remontar la cara inclinada.
  // Sin este apoyo, volver a la guía a mitad de rampa podía dejarla clavada.
  const hill=-gravity*Math.sin(s.pitch)
  const help=target && hill<0?-hill*smooth(2.74,.61,s.speed):0
  s.speed=clamp(s.speed+(force+hill+help)*dt,0,9.21)
  if(!s.guide){
    // Pivotar sobre las ruedas traseras también permite salir desde parado.
    s.turn=damp(s.turn,steer,11,dt)
    s.yaw=angle(s.yaw+s.turn*(2.68-.108*s.speed)*dt)
  }
  return s.speed*Math.cos(s.pitch)
}

function roll(s,velocity,dt){
  const d=velocity*dt
  const [x,z]=sides(s.u,s.v,s.yaw,d)
  const prev=s.yaw
  s.metres+=d
  if(s.guide && !s.air){
    const [u,v,yaw]=skateLine(s.metres)
    // Después de patinar libremente se recupera la trazada sin saltar
    // de posición ni tomar la otra diagonal en el cruce del ocho.
    const lag=Math.hypot(u-x,v-z)
    const k=lag<.072?1:Math.min(d*1.6/lag,1-Math.exp(-4.3*dt))
    s.u=clamp(mix(x,u,k),-edgeX,edgeX);s.v=clamp(mix(z,v,k),-edgeZ,edgeZ)
    s.yaw=angle(prev+angle(yaw-prev)*(lag<.072?1:1-Math.exp(-6*dt)))
    s.turn=damp(s.turn,clamp(angle(s.yaw-prev)/dt*.675,-1,1),8.6,dt)
  }else{
    s.u=clamp(x,-edgeX,edgeX);s.v=clamp(z,-edgeZ,edgeZ)
    if(s.u!==x || s.v!==z){
      if(s.u!==x)s.yaw=-s.yaw
      if(s.v!==z)s.yaw=angle(Math.PI-s.yaw)
      s.speed*=.68
      if(s.air)s.air.hit=true
      if(s.guide)s.metres=closestLine(s)
    }
  }
  s.distance+=s.speed*dt
}

function skateTick(sim,dt,input){
  const s=sim.skate,steer=clamp((input.right||0)+(input.turn||0),-1,1)
  s.elapsed+=dt
  s.notice=Math.max(0,s.notice-dt)
  s.land=Math.max(0,s.land-dt)
  s.stumble=Math.max(0,s.stumble-dt)
  if(s.press){
    if(Math.abs(steer)>Math.abs(s.press.steer))s.press.steer=steer
    s.press.age+=dt
    if(s.press.age>=.092)pop(sim,s)
  }
  const speed=push(s,input.forward,steer,dt)
  roll(s,speed,dt)
  const floor=wheels(s)
  if(s.air){
    const a=s.air
    a.age+=dt
    s.y+=(a.vy-gravity*dt*.5)*dt
    a.vy-=gravity*dt
    a.high=Math.max(a.high,s.y-floor.y)
    a.module??=rampAt(s.u,s.v)
    const receive=smooth(.195,0,s.y-floor.y)*smooth(.035,.22,a.age)
    s.pitch=mix(damp(s.pitch,.069*a.vy,7.36,dt),floor.pitch,receive)
    s.bank=mix(damp(s.bank,0,7.24,dt),floor.bank,receive)
    if(s.y<=floor.y)land(sim,s,a)
  }
  if(!s.air){
    s.y=floor.y;s.pitch=floor.pitch;s.bank=floor.bank
  }
  s.follow=angle(s.follow+angle(s.yaw-s.follow)*(1-Math.exp(-5.4*dt)))
  s.lift=damp(s.lift,floor.y+(s.y-floor.y)*.47,6.85,dt)
  place(sim,s)
}

// Mantener el instante de despegue, la colisión y la puntuación incluso
// en pantallas cuya frecuencia no divide exactamente los 120 pasos/s.
export function skateStep(sim,dt,input){
  const s=sim.skate
  s.carry+=dt*120
  while(s.carry>=1-1e-8){
    skateTick(sim,1/120,input)
    s.carry--
  }
}

export function skateView(sim,aspect){
  const s=sim.skate,{rink:r,camera,u,v}=s
  const high=camera===2,side=camera===1
  const scale=1+smooth(1.38,.49,aspect)*.31
  const a=high?.12:s.follow+(side?-1.99:-.156)+(sim.lookBack?Math.PI:0)
  const d=(high?6.11:side?3.14:4.22)*scale
  const [i,j]=offset([u,v],0,d,a)
  const [x,z]=r.point(i,j)
  const [l,h]=sides(u,v,s.follow,side||high||sim.lookBack?0:1.04)
  const [tx,tz]=r.point(l,h)
  const lift=sim.calm?s.lift:mix(s.lift,s.y,side?.63:.36)
  const edge=Math.min(skateWidth-Math.abs(i),skateDepth-Math.abs(j))
  const over=smooth(2.15,-.11,edge)
  const sight=skateFloor(clamp(i,-skateWidth,skateWidth),clamp(j,-skateDepth,skateDepth))
  const y=high?8.26*scale:Math.max((side?1.28:2.09)+lift,sight+.843+1.86*over,3.54*over)
  const aim=high?.43:lift+(side?.875:.765)
  return {eye:[x,r.y+y,z],target:[tx,r.y+aim,tz],yaw:heading([x,z],[tx,tz]),hour:sim.hour,fov:high?1.04:1.021}
}
