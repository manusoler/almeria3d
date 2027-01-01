import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue,halfTrack,roadBody } from '../src/body-spec.js'
import { PlayerCar } from '../src/car.js'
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

test('En las rampas cada neumático apoya en su posición una vez inclinado el coche',()=>{
  for(const {id} of catalogue)for(const yaw of [0,.45,1.43,2.2,-1.14]){
    const base=(x,z)=>12+.21*x-.091*z
    const {car:c,city}=road({garage:id,base}),b=roadBody(c)
    c.yaw=yaw
    fitChassis(c,city)
    const frame=pose(c.x,c.y,c.z,c.yaw,c.pitch,c.roll)
    for(let i=0;i<4;i++){
      const lateral=(i%2?1:-1)*halfTrack(b,i<2)
      const [x,y,z]=point(frame,[lateral,c.chassis.offsets[i],b.axles[i>>1]])
      close(y,base(x,z)+.008,1e-5)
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
  e.road.enrasada=true
  fitChassis(car,city)
  close(car.pitch,0)
  assert.ok(car.chassis.heights.every(y=>Math.abs(y-.008)<1e-6))
  e.road.enrasada=false
  city.parking=new Map([[5,[{s:1,start:8,end:12}]]])
  fitChassis(car,city)
  close(car.pitch,0)
  city.parking.clear()
  e.to={junction:true,radius:12}
  fitChassis(car,city)
  close(car.pitch,0)
})

// Además de los vértices, una cara de la goma puede atravesar la esquina
// de la acera. Intersectar cada arista con ese plano, sin aproximar el radio.
function holgura({mesh,model}){
  const y=[],z=[]
  let min=Infinity
  for(let i=0;i<mesh.n;i++){
    const p=point(model,mesh.floats.subarray(i*7,i*7+3))
    y.push(p[1]);z.push(p[2])
    min=Math.min(min,p[1]-(p[2]>=0?.104:0))
  }
  for(let j=0;j<mesh.count;j+=3){
    let a=mesh.indices[j+2]
    for(let k=j;k<j+3;k++){
      const b=mesh.indices[k]
      if((z[a]>=0)!==(z[b]>=0))min=Math.min(min,y[a]-z[a]*(y[b]-y[a])/(z[b]-z[a])-.104)
      a=b
    }
  }
  return min
}

test('La goma apoya de frente, en oblicuo y en paralelo sin girar el chasis al mover el volante',()=>{
  const vista=new PlayerCar({upload:m=>m,free(){}})
  const e={id:3,dx:1,dz:0,len:30,from:{},to:{},road:{}}
  for(const garage of [-1,0,7]){
    const {car:c,city}=road({garage}),b=roadBody(c)
    city.net.surface=(x,z)=>({delta:z,e,t:(x+15)/30})
    for(const [yaw,gap] of [[0,-.16],[.45,-.14],[1.04,-.18],[Math.PI/2,-.08],[Math.PI/2,-.14],[0,-1]]){
      c.yaw=yaw
      c.z=gap+halfTrack(b,true)*Math.sin(yaw)-b.front*Math.cos(yaw)
      c.steer=0
      fitChassis(c,city)
      const {pitch,roll,y}=c
      for(const giro of [0,.36,-.45]){
        c.steer=giro
        fitChassis(c,city,1/120)
        assert.deepEqual([c.pitch,c.roll,c.y],[pitch,roll,y])
        const items=[]
        vista.draw(items,c,false,false)
        const rueda=garage<0?vista.wheel:vista.cab.wheels[garage]
        const d=holgura(items.find(o=>o.mesh===rueda))
        assert.ok(d>-.005 && d<.021,`coche ${garage}, giro ${giro}, ángulo ${yaw}, borde ${gap}, holgura ${d}`)
      }
    }
  }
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

test('El volante responde al momento y las esquinas se toman a velocidad de calle',()=>{
  for(const {id} of catalogue){
    // A 50 km/h el morro entra enseguida y la curva cabe en un cruce.
    const s=road({garage:id,speed:14}),c=s.car
    tick(s,.25,{right:1,forward:.3})
    assert.ok(c.yaw>.09,id+' '+c.yaw)
    tick(s,1.25,{right:1,forward:.3})
    assert.ok(Math.hypot(c.speed,c.chassis.side)/c.chassis.yawRate<20,id+' '+Math.hypot(c.speed,c.chassis.side)/c.chassis.yawRate)
    // Sigue rodando sobre los neumáticos, sin cruzarse.
    assert.ok(Math.abs(c.chassis.side)<c.speed*.2 && !c.chassis.deriva)
    // Cambiar de lado es casi inmediato y al soltar deja de girar.
    tick(s,.3,{right:-1,forward:.3})
    assert.ok(c.chassis.yawRate<-.3,id+' '+c.chassis.yawRate)
    tick(s,.5,{forward:.3})
    assert.ok(Math.abs(c.chassis.yawRate)<.04,id+' '+c.chassis.yawRate)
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
