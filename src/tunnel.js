import { M, Mesh } from './mesh.js'
import { letters } from './lettering.js'
import { pose, clamp, offset, TAU, angle, smooth } from './math.js'

// The long axis of the building is the one-way drive from east to west.
const x=1897.235,z=-263.645,a=.25519
const white=0xeceee7,blue=0x155194,sky=0x0d94b7,steel=0x78838a
const yellow=0xf6d44a,dark=0x232e36
const station=(u,v)=>offset([x,z],u,v,a)
function brush(){
  const m=new Mesh(5448)
  m.post(0,0,0,2.935,.135,steel,M.metal,10)
  for(let i=0;i<20;i++){
    const base=i*.1+.126,r=.515+.039*Math.cos(i*.641)
    const col=i%8<3?0x286aaf:0x84bfd3
    m.post(0,base,0,.118,r-.165,col,M.cloth,12)
    for(let j=0;j<20;j++){
      const c=(j+.241*i)*TAU/20
      const p=(s,h,da)=>[Math.cos(c+da)*s,base+h,Math.sin(c+da)*s]
      m.quad(p(.31,0,0),p(.31,.142,0),p(r,.132,.376),p(r+.023,-.023,.387),j%3?col:white,M.cloth)
    }
  }
  return m
}
function rinsing(){
  const m=new Mesh(2896)
  for(let i=0;i<11;i++){
    const z=(i-5)*.229
    for(let j=0;j<4;j++){
      const d=(j-1.5)*.048
      m.tube([0,2.475,z],[.142+d,1.311-z*z*.206,z+2*d],.012,.003,0xa7dce9,M.jet,4,false)
    }
  }
  for(const s of [-1,1])for(let i=1;i<12;i++){
    const h=.216+i*.161
    for(const j of [-.134,0,.134])
      m.tube([0,h,1.629*s],[j,.64*h,(.957-.17*h)*s],.014,.003,0xb7e6ea,M.jet,4,false)
  }
  return m
}

export function washTunnel(world){
  const m=new Mesh(8242),{city}=world
  const y=city.land.platform(x,z,10.36,3.396,a,4.683)
  m.at(pose(x,y,z,a),()=>{
    m.box(0,4.214,.437,20.56,.409,6.658,0xbebdb2,M.metal)
    m.box(0,4.478,.437,20.62,.147,6.71,0xf5f2e8,M.metal)
    m.box(0,-.196,0,20.273,.478,5.08,0x5c6366,M.metal)
    for(const s of [-1,1]){
      const v=s===1?2.447:-2.475
      const span=s===1?1.187:.431
      const w=v+s*(span*.5-.093)
      m.box(0,-.069,w,20.337,1.834,span,blue,M.metal)
      m.box(0,1.977,w,20.276,2.36,span*.667,0x769dab,M.window)
      m.box(0,3.608,w,20.377,.909,span,sky,M.metal)
      m.box(0,3.597,w+s*span*.508,20.394,.296,.055,blue,M.metal)
      city.solid(...station(0,w),20.337,span,a,4.61)
      for(let j=-5;j<=5;j++){
        m.box(j*2.016,1.806,w,.192,4.387,span+.066,white,M.metal)
        m.box(j*2.016,3.791,s*1.516,1.536,.113,.163,0xeafeff,M.lamp)
      }
      m.box(0,.082,s*1.587,20.31,.154,.197,yellow,M.metal)
      m.box(0,.071,s*.792,20.31,.109,.137,steel,M.metal)
      for(let j=-50;j<=50;j++)m.box(j*.198,.051,s*.791,.076,.059,.258,0x333a40,M.metal)
      m.at(pose(10.169*s,0,0,-s*Math.PI/2),()=>{
        m.box(0,3.92,.133,5.603,1.138,.274,blue,M.metal)
        m.box(0,3.409,.141,5.664,.122,.346,sky,M.metal)
        letters(m,s===1?'IMO   AUTO LAVADO':'SALIDA',[0,3.954,.28],[1,0],4.984,.429,white,null,M.signLED)
        for(const t of [-1,1]){
          m.box(t*2.158,1.728,.028,.335,3.634,.423,blue,M.metal)
          m.box(t*2.161,1.021,.218,.36,1.785,.112,yellow,M.plaster)
          for(let j=0;j<3;j++)m.box(t*2.163,.474+j*.55,.279,.36,.19,.04,dark,M.rubber)
        }
      })
    }
    for(const u of [-7,-2,1.33,6.11]){
      for(const s of [-1,1]){
        m.box(u,1.618,s*1.854,.243,3.352,.27,steel,M.metal)
        m.box(u,1.632,s*1.675,.198,1.934,.149,blue,M.metal)
        m.post(u,2.782,s*1.648,.37,.31,0x275885,M.metal,10)
        m.box(u,1.145,s*2.049,.436,2.723,.201,dark,M.rubber)
      }
      m.box(u,2.86,0,.503,.479,3.976,white,M.metal)
      m.box(u,2.554,0,.286,.149,3.431,sky,M.metal)
      for(let j=-5;j<=5;j++)m.post(u,2.467,j*.229,.127,.048,steel,M.chrome,5)
    }
    for(let i=0;i<4;i++){
      const u=10.4+i*.84
      for(const s of [-1,1])m.tube([u,.063,0],[u+.323,.063,s*.398],.027,.027,white,M.stripe,4)
    }
  })
  city.addStep(x,z,20.26,4.69,a,y+.041)
  world.attachLandmark(x,z,m,14,417,.24)
  city.tunnel={x,z,a,y,active:false,distance:0}
  world.washer={brush:world.renderer.upload(brush()),spray:world.renderer.upload(rinsing())}
}

// The accelerator remains under player control. As the driver lines up
// with the rails, limit forward speed to a crawl. Brake and reverse work.
export function washZone(sim){
  const b=sim.city.tunnel
  if(!b)return
  const c=sim.car,u=c.x-x,v=c.z-z
  if(Math.abs(u)>34||Math.abs(v)>26||!sim.drive){
    b.active=false
    b.distance=0
    return
  }
  const along=u*Math.cos(a)+v*Math.sin(a),lateral=v*Math.cos(a)-u*Math.sin(a)
  const aligned=Math.abs(angle(c.yaw-a+Math.PI*.5))<.491
  const was=b.active
  b.active=Math.abs(lateral)<1.86 && Math.abs(along)<11.149 && aligned
  b.distance=aligned && Math.abs(lateral)<1.675 && along>-11.15 && along<15.71?along+11.15:0
  b.forward=along
  b.lateral=lateral
  if(b.active && !was){
    sim.announce('Túnel de lavado · Avanza despacio')
    sim.event('washer')
  }
}

export function underRoof(t,ex,ez,ey){
  if(!t || ey<t.y+2.146)return ey
  const dx=ex-x,dz=ez-z
  if(Math.abs(dx)>17 || Math.abs(dz)>11)return ey
  const u=Math.abs(dx*Math.cos(a)+dz*Math.sin(a)),v=Math.abs(dz*Math.cos(a)-dx*Math.sin(a))
  const lower=(1-smooth(10.318,13.47,u))*(1-smooth(2.24,2.77,v))
  return ey+(t.y+2.146-ey)*lower
}

export function beltLimit(t,speed,dt){
  if(!t?.distance || speed<0)return speed
  const top=1.821+smooth(9.27,15.71,t.forward)*3.086
  return speed<=top?speed:Math.max(top,speed-24*dt)
}
export function drawWasher(world,items,camera){
  const {eye,time=0}=camera
  if(Math.abs(x-eye[0])>69 || Math.abs(z-eye[2])>67)return
  const {active,y,forward,lateral}=world.city.tunnel
  const {brush,spray}=world.washer
  for(const u of [-2,1.33]){
    for(const s of [-1,1]){
      const contact=active?clamp((3.11-Math.abs(forward-u))*.63,0,1):0
      const side=s*(1.834-.428*contact)+clamp(lateral||0,-.315,.315)*contact
      const p=station(u,side)
      items.push({mesh:brush,model:pose(p[0],y+.034,p[1],a+(active?s*time*6.79:0)),cast:false})
    }
  }
  if(active)for(const u of [-7,6.11]){
    if(Math.abs(forward-u)>3.77)continue
    const p=station(u,0)
    items.push({mesh:spray,model:pose(p[0],y,p[1],a+Math.sin(time*21)*.032),cast:false})
  }
}
