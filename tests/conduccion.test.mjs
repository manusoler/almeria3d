import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue,halfTrack,roadBody } from '../src/body-spec.js'
import { fitChassis,rollWheels,wheelAngle } from '../src/chassis.js'
import { driveCar } from '../src/driving.js'
import { newDriver } from '../src/simulation.js'
import { offset,point,pose } from '../src/math.js'
import { SURFACE } from '../src/terrain.js'

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b} ± ${tol}`)
const flat=()=>0
function road({garage=-1,speed=0,base=flat,type=SURFACE.town,paved=true}={}){
  const city={land:{base,height:base,type:()=>type},net:{surface:()=>paved?{delta:-2}:null},collision:()=>null}
  const car={...newDriver(),garage,speed}
  const events=[]
  const sim={car,city,time:0,distanceDriven:0,impact:0,event:(...a)=>events.push(a),events}
  fitChassis(car,city)
  return sim
}
function tick(s,t,input={},hz=120){
  const keys={forward:0,right:0,...input}
  for(let i=0;i<Math.round(t*hz);i++){
    driveCar(s,1/hz,keys)
    s.time+=1/hz
  }
  return s.car
}

test('Ackermann y diferencial mantienen un mismo centro de giro en ambos sentidos',()=>{
  for(const {id} of catalogue)for(const sign of [-1,1]){
    const c={...newDriver(),garage:id,steer:sign*.407},b=roadBody(c)
    const base=b.rear-b.front,track=halfTrack(b,true)
    const radius=base/Math.tan(c.steer)
    const inner=wheelAngle(c.steer,base,sign*track)
    const outer=wheelAngle(c.steer,base,-sign*track)
    assert.ok(Math.abs(inner)>Math.abs(outer))
    close(base/Math.tan(inner)+sign*track,radius)
    close(base/Math.tan(outer)-sign*track,radius)
    rollWheels(c,b,1,b.rear/radius,1/radius)
    const [left,right,rearLeft,rearRight]=c.wheels
    assert.ok(sign*(left-right)>0 && sign*(rearLeft-rearRight)>0)
    close((rearLeft+rearRight)*.5,1)
    close(left,Math.hypot(radius+track,base)/Math.abs(radius))
    rollWheels(c,b,-1,-b.rear/radius,-1/radius)
    for(const d of c.wheels)close(d,0)
  }
})

test('Cuatro apoyos siguen el peralte y el desnivel de una sola rueda sin levantar las demás',()=>{
  for(const {id} of catalogue){
    const base=(x,z)=>12+.034*x-.068*z+(x<0 && z<0?.089:0)
    const {car:c}=road({garage:id,base}),b=roadBody(c)
    const frame=pose(c.x,c.y,c.z,c.yaw,c.pitch,c.roll)
    const offsets=c.chassis.offsets
    assert.ok(c.pitch>0 && c.roll>0)
    assert.ok(offsets[0]>.019 && offsets[1]<-.019)
    for(let i=0;i<4;i++){
      const x=(i%2?1:-1)*halfTrack(b,i<2),z=b.axles[i>>1]
      close(point(frame,[x,offsets[i],z])[1],base(x,z)+.008,1e-5)
    }
  }
})

test('Bordillos, vados de aparcamiento y cruces usan la posición de cada neumático',()=>{
  const {city,car}=road()
  const e={id:5,len:20,dx:1,dz:0,a:[-10,0],from:{},to:{},road:{}}
  city.net.surface=(x,z)=>({e,t:(10+x)/20,delta:z-1})
  fitChassis(car,city)
  const {heights}=car.chassis
  assert.ok(heights[2]-heights[0]>.087 && car.pitch<0)
  city.parking=new Map([[5,[{s:1,start:8,end:12}]]])
  fitChassis(car,city)
  close(car.pitch,0)
  city.parking.clear()
  e.to={junction:true,radius:12}
  fitChassis(car,city)
  close(car.pitch,0)
})

test('El eje trasero sigue la tangente al aparcar, también al dar marcha atrás',()=>{
  for(const sign of [-1,1]){
    const s=road(),c=s.car
    tick(s,.8,{right:.84})
    close(c.yaw,0)
    close(c.odometer,0)
    const b=roadBody(c)
    const rear=()=>offset([c.x,c.z],0,b.rear,c.yaw)
    const start=rear()
    tick(s,.25,{forward:sign,right:.84})
    const end=rear()
    assert.ok(c.speed*sign>0 && c.yaw*sign>0 && end[0]>start[0])
    close(Math.atan2(sign*(end[0]-start[0]),-sign*(end[1]-start[1])),c.yaw*.5,.003)
  }
})

test('La pendiente modifica el impulso y el agarre limita la frenada',()=>{
  const climb=road({base:(x,z)=>-.12*z}),downhill=road({base:(x,z)=>.12*z})
  for(const s of [climb,downhill])close(tick(s,1).speed,0)
  const slow=tick(climb,1,{forward:1}),fast=tick(downhill,1,{forward:1})
  assert.ok(fast.speed>slow.speed+1.85)
  const asphalt=road({speed:16}),sand=road({speed:16,paved:false,type:SURFACE.sand})
  for(const s of [asphalt,sand]){
    tick(s,.25,{brake:true})
    assert.ok(s.car.dive<-.012 && s.car.brake)
    tick(s,4,{brake:true})
    close(s.car.speed,0)
    close(s.car.dive,0,.001)
    close(s.car.chassis.side,0)
  }
  assert.ok(sand.distanceDriven>asphalt.distanceDriven*1.35)
})

test('La suspensión absorbe el escalón, se asienta y se reinicia al cambiar de coche',()=>{
  let h=0
  const {city,car}=road({base:()=>h})
  h=.06
  fitChassis(car,city,1/120)
  assert.ok(car.heave<-.055)
  for(let i=0;i<170;i++)fitChassis(car,city,1/120,3,-4)
  close(car.heave,0,.0001)
  assert.ok(car.lean<-.015 && car.dive>.006)
  car.garage=7
  fitChassis(car,city)
  close(car.heave,0)
  close(car.lean,0)
  close(car.dive,0)
  assert.equal(car.chassis.body,roadBody(car))
})

test('A 144 km/h el giro se estabiliza y enderezar el volante recupera la trayectoria',()=>{
  for(const hz of [120,240]){
    const s=road({speed:40}),c=s.car
    tick(s,4,{right:1,forward:.5},hz)
    assert.ok(c.lean>.024 && c.slide>1.5)
    assert.ok(Math.hypot(c.speed,c.chassis.side)<40)
    assert.ok(Math.abs(c.chassis.side)<c.speed*.22)
    assert.ok(c.yaw>.75 && c.yaw<1.53)
    tick(s,2,{},hz)
    assert.ok(Math.abs(c.chassis.yawRate)<.01 && Math.abs(c.chassis.side)<.1)
    assert.ok(Math.abs(c.lean)<.001 && c.slide<.08)
  }
})

test('Las ruedas, las marchas y el recorrido se mantienen estables al duplicar la frecuencia',()=>{
  const drive=hz=>{
    const s=road()
    tick(s,4,{forward:1},hz)
    assert.ok(s.car.gear>=3)
    tick(s,1,{forward:.4,right:.47},hz)
    tick(s,1,{forward:.2,right:-.37},hz)
    return tick(s,1,{brake:true},hz)
  }
  const a=drive(120),b=drive(240)
  close(a.speed,b.speed,.08)
  close(a.yaw,b.yaw,.02)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.35)
  for(let i=0;i<4;i++)close(a.wheels[i],b.wheels[i],.35)
})

test('Un impacto frontal detiene el avance y un roce conserva movimiento tangencial',()=>{
  const s=road({speed:24})
  s.city.collision=(x,z,r)=>z-r<=-5?'wall':null
  s.city.buildingAt=()=>({points:[[-100,-5],[100,-5],[100,-10],[-100,-10]]})
  tick(s,.25)
  assert.ok(s.car.z>-2.73 && s.car.z<-2.4)
  assert.ok(s.car.speed<0 && s.car.speed>-2)
  assert.equal(s.events.length,1)
  assert.equal(s.events[0][0],'bump')
  const g=road({speed:14})
  g.city.collision=s.city.collision
  g.city.buildingAt=s.city.buildingAt
  g.car.yaw=1.36
  g.car.z=-3.76
  tick(g,.125)
  assert.ok(g.car.z>-3.83 && g.car.x>1 && g.car.speed>5)
})
