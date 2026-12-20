import { angle, clamp, mix, offset, pose, smooth, TAU } from './math.js'
import { M } from './mesh.js'

// Los oculares y el punto de observación comparten el eje de giro.
const eye=1.617,finish=0x456064,graphite=0x2d3539,rim=0xd0c2a8,brass=0xb9854b
const ratio=[2,4,8]

function viewer(m){
  m.post(0,0,0,.063,.364,graphite,M.metal,16,.339)
  for(let i=0;i<6;i++)m.at(pose(0,0,0,i*TAU/6),()=>{
    m.post(.289,.058,0,.033,.026,rim,M.metal,6)
  })
  m.post(0,.063,0,.239,.23,finish,M.metal,13,.131)
  m.post(0,.296,0,1.023,.113,finish,M.metal,14,.082)
  for(const y of [.3,1.09,1.242,1.289])m.post(0,y,0,.044,.127,brass,M.metal,14)
  m.box(0,1.189,.108,.122,.129,.054,rim,M.metal)
  m.box(0,1.204,.137,.072,.016,.009,graphite)
  m.box(0,1.369,0,.366,.132,.206,finish,M.metal)
  for(const s of [-1,1]){
    const x=s*.18
    m.box(x,1.511,0,.064,.292,.11,finish,M.metal)
    m.tube([x*.71,eye,0],[x*1.257,eye,0],.064,.066,brass,M.metal,9)
    m.tube([x,eye,.055],[x*1.592,eye-.051,.21],.022,.022,rim,M.metal,6)
    m.tube([x*1.592,eye-.051,.21],[x*1.592,eye-.218,.212],.032,.029,graphite,M.rubber,8)
    const barrel=(a,b,r,r2,c,mat=M.metal)=>m.tube([x*.44,eye,a],[x*.44,eye,b],r,r2,c,mat,14)
    barrel(.246,-.28,.052,.079,finish)
    barrel(-.243,-.344,.083,.086,rim)
    barrel(-.343,-.358,.065,.065,0x356b89,M.glass)
    barrel(.206,.269,.059,.046,brass)
    barrel(.264,.291,.045,.045,graphite,M.rubber)
    barrel(.291,.295,.031,.032,0x36688b,M.glass)
  }
  m.box(0,eye-.036,0,.265,.092,.225,finish,M.metal)
  m.post(0,eye+.013,0,.066,.036,brass,M.metal,10)
}

export function telescope(city,m,x,y,z,yaw,pitch=.025){
  if(city.collision(x,z,.41))return
  const lens={x,z,y,yaw,pitch}
  const access=offset([x,z],-.628,1.74,yaw)
  if(city.collision(...access,.369))return
  ;(city.scopes??=[]).push(lens)
  city.prop('wall',x,z,0,.31,1.73)
  m.at(pose(x,y,z,yaw),()=>viewer(m))
  return {key:'Prismaticos',description:'Prismáticos',access,face:offset([x,z],0,-107,yaw),pitch:.053}
}

export function nearbyScope(sim){
  const p=sim.walker
  if(!sim.city.scopes || sim.camera.scope || sim.drive || sim.scooter || sim.ride || sim.room || sim.passenger ||
    sim.training || sim.transfer || p.bench || p.onDeck || p.airY!=null || sim.neighbours.contact)return
  return sim.city.scopes.find(({x,z,yaw,y})=>{
    if((p.x-x)**2+(p.z-z)**2>2.42**2 || Math.abs(p.y-y)>.39)return false
    return (p.z-z)*Math.cos(yaw)-(p.x-x)*Math.sin(yaw)>.035
  })
}

export function observe(sim,lens){
  if(!lens)return false
  const c=sim.camera
  c.scope={lens,prior:[c.yaw,c.pitch,c.manual],from:1,index:0,start:sim.time}
  c.yaw=lens.yaw;c.pitch=lens.pitch;c.manual=0
  Object.assign(sim.walker,{speed:0,gait:0,vx:0,vz:0,motion:null,stance:null})
  return true
}

export function putAway(sim){
  const c=sim.camera
  if(!c.scope)return false
  const [yaw,pitch,manual]=c.scope.prior
  Object.assign(c,{yaw,pitch,manual,scope:null})
  return true
}

export function aim(sim,dx,dy){
  const c=sim.camera,{lens,index}=c.scope
  const k=.681/ratio[index]
  c.yaw=lens.yaw+clamp(angle(c.yaw-lens.yaw)+dx*k,-1.271,1.271)
  c.pitch=clamp(c.pitch+dy*k,-.295,.458)
}

function magnification(sim){
  const {start,from,index}=sim.camera.scope
  return mix(from,ratio[index],sim.calm?1:smooth(0,.314,sim.time-start))
}

export function changeZoom(sim){
  const scope=sim.camera.scope
  scope.from=magnification(sim)
  scope.index=(scope.index+1)%ratio.length
  scope.start=sim.time
  sim.event('click',1)
}

export function scopeReading({yaw,scope}){
  const deg=(Math.round(yaw*360/TAU)%360+360)%360
  const point=['N','NE','E','SE','S','SO','O','NO'][Math.round(deg/45)%8]
  return ratio[scope.index]+'× · '+point+' '+String(deg).padStart(3,'0')+'°'
}

export function scopeView(sim){
  const {yaw,pitch,scope:{lens}}=sim.camera
  const zoom=magnification(sim)
  const [x,z]=offset([lens.x,lens.z],0,-.674,yaw),y=lens.y+eye
  return {eye:[x,y,z],target:[x+Math.sin(yaw),y-Math.tan(pitch),z-Math.cos(yaw)],
    yaw,hour:sim.hour,fov:2*Math.atan(Math.tan(.5)/zoom),zoom,inside:true}
}
