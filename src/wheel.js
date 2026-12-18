import { M, Mesh } from './mesh.js'
import { offset, pose, TAU, len2, heading } from './math.js'
import { precinct } from './precinct.js'
import { bulbs } from './portada.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { wheel } from './goleta-plan.js'

const ivory=0xffeed0,white=0xeae6d9,blue=0x20356f,gold=0xffb21c
const tones=[0xd32541,0x337fdb,0x15c772,0xdc2c96,0xfa9715]
const count=20,radius=14.42,hub=17.22,floor=2.052
const spacing=TAU/count,period=45,rate=TAU/period

function frame(m){
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const foot=[s*7,.452,t*4.143],top=[0,hub,t*2.345]
      m.tube(foot,top,.503,.31,blue,M.metal,10)
      m.tube(foot,[s*2.128,.456,t*4.143],.133,.118,white,M.metal,5)
      const u=[foot[0],foot[1],foot[2]+t*.502]
      m.tube(u,[0,hub,t*2.658],.095,.071,gold,M.lamp,5,false)
      m.box(foot[0],.305,foot[2],1.281,.746,1.411,blue,M.metal)
    }
    m.box(0,.23,s*4.121,17.546,.597,.894,0x818891,M.metal)
    m.box(s*7,.29,0,1.19,.74,10.444,blue,M.metal)
  }
  m.tube([0,hub,-2.899],[0,hub,2.899],.853,.853,blue,M.metal,16)
  for(const t of [-1,1])m.tube([0,hub,2.72*t],[0,hub,3.008*t],.574,.448,ivory,M.lamp,14)
  // Boarding deck and twin flights of steps.
  m.box(0,.282,0,11.38,.702,9.382,0x38458a,M.metal)
  m.floor(0,.641,0,11.377,9.298,0xc0c1b6,M.iroko,[0,0,13,9])
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=4.951+i*.3,h=.625-i*.132
      m.box(s*2.857,h/2,z,2.111,h,.455,0x9a9c92,M.metal)
      m.box(s*2.857,h,z+.19,2.111,.028,.049,gold,M.lamp)
    }
    for(const x of [1.73,3.981]){
      m.tube([s*x,1.59,4.52],[s*x,1.03,6.42],.046,.046,white,M.metal,6)
      m.post(s*x,0,6.31,1.032,.05,white,M.metal)
      m.post(s*x,0,4.56,1.596,.05,white,M.metal)
    }
  }
  for(const x of [-4.94,0,4.94]){
    const w=x===0?3.42:1.88
    for(let i=0;i<=6;i++)m.post(x+(i/6-.5)*w,.35,4.673,1.289,.046,white,M.metal,4)
    for(const y of [.764,1.62])m.box(x,y,4.683,w,.08,.08,white,M.metal)
  }
  for(const x of [-8.27,8.27]){
    m.post(x,0,5.231,3.54,.136,blue,M.metal)
    m.box(x,3.471,5.332,2.472,.843,.281,blue,M.metal)
    letters(m,x<0?'SALIDA':'ENTRADA',[x,3.491,5.509],[1,0],2.198,.61)
    bulbs(m,x,3.846,5.504,2.393,.122,gold)
    bulbs(m,x,3.081,5.504,2.393,.124,gold)
  }
  m.box(0,4.594,5.027,6.737,1.214,.47,blue,M.metal)
  for(const s of [-1,1]){
    m.post(2.893*s,0,5.063,4.595,.13,blue,M.metal)
    bulbs(m,s*2.86,2.299,5.218,.169,3.41,ivory)
    bulbs(m,0,4.594+s*.546,5.288,6.672,.168,gold)
  }
  letters(m,'LA NORIA',[0,4.593,5.31],[1,0],6.23,1.09)
}

function spokes(m){
  // Origin at the axle. A segment begins directly underneath the axle.
  for(let i=0;i<count;i++){
    const a=spacing*i
    const light=tones[i%tones.length]
    for(const s of [-1,1]){
      const pt=(t,r,v)=>[Math.sin(t)*r,-Math.cos(t)*r,s*v]
      m.tube(pt(a,.791,1.337),pt(a,radius,1.37),.091,.084,white,M.metal,6,false)
      m.tube(pt(a,4.14,1.36),pt(a+spacing,radius,1.368),.054,.056,blue,M.metal,5,false)
      for(const r of [radius,radius-.22,7.113]){
        m.tube(pt(a,r,1.37),pt(a+spacing,r,1.37),.126,.126,white,M.metal,5,false)
      }
      m.tube(pt(a,radius,1.37),pt(a+spacing,radius-.22,1.37),.032,.032,0xe8891a,M.metal,4,false)
      for(const [r,w,tone] of [[radius,.13,ivory],[radius-.217,.106,gold],[7.113,.17,light],[2.5,.15,ivory],[1.61,.3,gold]]){
        const l=Math.round(spacing*r/.118)
        m.quad(pt(a,r,1.505),pt(a+spacing,r,1.505),pt(a+spacing,r+w,1.505),pt(a,r+w,1.505),tone,M.bulbs,[0,0,l,2])
      }
      m.at(pose(0,0,0,0,0,a),()=>{
        bulbs(m,0,-8.067,s*1.551,.202,10.541,light,.114)
        bulbs(m,0,-3.219,s*1.583,.123,2.96,ivory,.123)
      })
      // A luminous rosette encircles the motor on each side.
      for(let j=0;j<7;j++){
        const point=k=>pt(a+spacing*k/7,2.44+Math.sin(k*Math.PI/7)*1.21,1.525)
        m.tube(point(j),point(j+1),.072,.083,i%2?ivory:gold,M.lamp,4,false)
      }
    }
    const l=radius*Math.sin(a),v=-radius*Math.cos(a)
    m.tube([l,v,-1.471],[l,v,1.471],.091,.091,white,M.metal,6)
  }
}

// The benches and safety rail stay horizontal as their suspension rotates.
function cabin(m,color){
  m.post(0,-.157,0,.137,.966,0x292c36,M.rubber,10)
  m.post(0,-.044,0,.56,1.002,color,M.metal,10,1.128)
  m.post(0,.521,0,.058,1.14,white,M.metal,10)
  m.post(0,.584,0,.163,1.138,color,M.metal,10)
  m.floor(0,.524,0,1.361,1.349,0x4c3b39,M.rubber)
  m.box(0,.817,0,1.22,.177,.426,white,M.plaster)
  for(const s of [-1,1]){
    m.box(s*.662,.82,0,.372,.187,1.061,white,M.plaster)
    m.post(s*.978,.602,0,1.46,.045,white,M.metal,6)
    m.tube([s*.978,1.956,0],[0,floor,0],.055,.058,white,M.metal,5)
    m.tube([0,floor,s*1.201],[0,floor,s*.02],.075,.075,white,M.metal,6)
    m.post(s*.83,.74,0,.211,.024,white,M.metal,6)
  }
  for(let j=0;j<10;j++){
    const p=(j,y,r)=>[Math.cos(j*TAU/10)*r,y,Math.sin(j*TAU/10)*r]
    m.tube(p(j,.947,1.088),p(j+1,.947,1.088),.037,.037,white,M.metal,5,false)
    m.tube(p(j,.277,1.086),p(j+1,.277,1.086),.038,.038,gold,M.lamp,4,false)
    if(j%2)m.tube(p(j,.622,1.086),p(j,.947,1.086),.037,.037,white,M.metal,5,false)
  }
  m.post(0,1.956,0,.066,1.195,ivory,M.lamp,10)
  m.post(0,2.023,0,.221,1.201,color,M.metal,10,.243)
}

export function fairWheel(world){
  const [ox,oz,yaw]=wheel
  const p=world.city.site(ox,oz,34.38,15.675,yaw,23)
  if(!p)return
  const [x,z]=p
  precinct(world,wheel,[36,21],[0,0,24,12],/noria/i,64,site=>{
    frame(site.m)
    site.block(0,.366,18.48,11.96,1.59)
    for(const s of [-1,1]){
      site.block(s*7.297,0,1.02,8.88,12.62)
      site.tree(11.17*s,7.51,'lamp',6.44)
    }
    const collect=draw=>{
      const m=new Mesh(512)
      draw(m)
      return {mesh:world.renderer.upload(m)}
    }
    const rim=collect(spokes),cars=tones.map(t=>collect(m=>cabin(m,t)))
    const entry=site.point(0,10.112)
    const origin={x,y:site.y+hub,z,yaw,entry}
    world.city.wheel=origin
    world.wheel={...origin,rim,cars}
  },{anchor:[x,z,1,yaw],distance:1060,light:.48})
}

export function cabinPose({x,y,z,yaw},time,index){
  const a=rate*time+spacing*index
  const [u,v]=offset([x,z],radius*Math.sin(a),0,yaw)
  return [u,y-floor-radius*Math.cos(a),v]
}

export function drawWheel(w,list,camera){
  const {eye,time=0}=camera
  const d=len2(eye[0]-w.x,eye[2]-w.z)
  if(d>1050)return
  const cast=d<120
  list.push({...w.rim,model:pose(w.x,w.y,w.z,w.yaw,0,rate*time),far:1100,cast})
  for(let i=0;i<count;i++){
    const [x,y,z]=cabinPose(w,time,i)
    list.push({...w.cars[i%tones.length],model:pose(x,y,z,w.yaw),far:1100,cast})
  }
}

export function startWheel(sim,silent=false){
  const w=sim.city.wheel
  if(!w || sim.drive || sim.room || sim.ride)return false
  const index=-Math.round(rate*sim.time/spacing)
  sim.outside={x:sim.walker.x,z:sim.walker.z,yaw:sim.camera.yaw}
  sim.ride={index,until:sim.time+period,view:0}
  sim.placeWalker(...w.entry,heading(w.entry,sim.resolve(places[9]).face))
  sim.resetCamera()
  sim.camera.pitch=.083
  moveCabin(sim)
  if(!sim.found.has(64)){
    sim.found.add(64)
    sim.event('discover',places[64])
  }
  if(!silent)sim.announce('Noria · V para cambiar de vista · F para bajar')
  return true
}

export function moveCabin(sim){
  if(sim.time>=sim.ride.until)return leaveWheel(sim)
  const [x,y,z]=cabinPose(sim.city.wheel,sim.time,sim.ride.index)
  Object.assign(sim.walker,{x,y:y+.756,z})
}
export function leaveWheel(sim){
  const {x,z,yaw}=sim.outside
  sim.ride=sim.outside=null
  sim.placeWalker(x,z,yaw)
  sim.resetCamera()
  sim.camera.pitch=-.218
  sim.replan()
  sim.announce('De vuelta en la Feria')
}
export function wheelView(sim){
  const {x,y,z}=sim.walker
  const yaw=sim.camera.yaw+(sim.lookBack?Math.PI:0)
  const {pitch}=sim.camera,dx=Math.sin(yaw),dz=-Math.cos(yaw)
  if(sim.ride.view===0){
    const eye=[x+.18*dx,y+.836,z+.18*dz]
    return {eye,target:[x+dx,eye[1]-Math.tan(pitch),z+dz],fov:1.153,inside:true,yaw,hour:sim.hour}
  }
  // Keep the pivot on the occupied gondola as it rises over the fairground.
  const length=sim.ride.view===1?9.35:29.74
  const height=Math.max(sim.city.wheel.y-hub+1.39,y+length*Math.tan(pitch)+1.85)
  const eye=[x-dx*length,height,z-dz*length]
  return {eye,target:[x,y+.559,z],fov:sim.ride.view===1?.851:.964,yaw,hour:sim.hour}
}
