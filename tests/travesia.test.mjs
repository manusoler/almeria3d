import test from 'node:test'
import assert from 'node:assert/strict'
import { Sound } from '../src/audio.js'
import { drawBay } from '../src/bahia.js'
import { beachU, beachV, localBeach } from '../src/carmen-plan.js'
import { angle, distance, inside, TAU } from '../src/math.js'
import { bearing, channelOutline, gateWidth, inChannel, sailLook, sailStep, sailView, setSail, toggleHelm } from '../src/travesia.js'

const harbours=[{index:0,access:[1,0]},{index:1,access:[-13,0]}]
function crew(i=0){
  const events=[]
  const sim={city:{litoral:{harbours}},walker:{x:harbours[i].access[0],z:0},hour:16,time:0,
    camera:{},neighbours:{reset(){}},target(){},events,event:(...a)=>events.push(a)}
  assert.ok(!setSail(sim,harbours[1-i]))
  assert.ok(setSail(sim,harbours[i]))
  return sim
}
function run(sim,seconds,keys={},hz=60){
  const ticks=Math.ceil(120/hz)
  for(let n=0;n<Math.round(seconds*hz);n++){
    for(let i=0;i<ticks;i++)sailStep(sim,1/(ticks*hz),keys)
    sim.time+=1/hz
  }
}

test('Faluca · El contorno de la carta coincide con los límites y las dos travesías usan las mismas boyas',()=>{
  const a=crew().voyage,b=crew(1).voyage
  assert.equal(a.gates.length,9)
  for(const [i,mark] of a.gates.entries()){
    const other=b.gates.at(-i-1)
    assert.deepEqual(mark.p,other.p)
    assert.ok(Math.abs(Math.abs(angle(mark.yaw-other.yaw))-Math.PI)<1e-10)
    assert.ok(inChannel(mark.u,mark.v))
    for(const [j,p] of mark.buoys.entries()){
      assert.ok(distance(p,other.buoys[1-j])<1e-8)
      assert.ok(Math.abs(distance(mark.p,p)-gateWidth)<1e-8)
    }
  }
  for(let u=90.32;u<480;u+=4.5)for(let v=90.12;v<410;v+=5){
    assert.equal(inChannel(u,v),inside(...localBeach(u,v),channelOutline))
  }
})

test('Faluca · La escota conserva su posición y al tomar el timón se desconecta el piloto',()=>{
  const sim=crew(),t=sim.voyage,yaw=t.yaw
  run(sim,2)
  assert.equal(t.distance,0)
  run(sim,.68,{forward:1})
  assert.ok(t.sheet>.5 && t.sheet<.63)
  const sheet=t.sheet
  run(sim,1)
  assert.equal(t.sheet,sheet)
  assert.ok(t.speed>1)
  assert.ok(toggleHelm(t))
  run(sim,2)
  assert.ok(t.assisted && t.sheet>.93)
  run(sim,1,{turn:1})
  assert.ok(!t.assisted && angle(t.yaw-yaw)>.2)
  assert.ok(t.rudder>.86)
  run(sim,1.42,{right:-1})
  assert.ok(t.turnRate<-.32 && t.rudder<-.86)
  run(sim,.2,{forward:-1})
  assert.ok(t.sheet<.79)
  toggleHelm(t)
  run(sim,3.8,{brake:true})
  assert.ok(!t.assisted && !t.sheet && t.speed<.013)
  const old=t.distance
  run(sim,6)
  assert.ok(t.distance-old<.01)
  t.camera=2
  assert.ok(setSail(sim,t.from))
  assert.equal(sim.voyage.camera,2)
  assert.equal(sim.voyage.distance,0)
  assert.equal(sim.voyage.index,1)
  assert.ok(!sim.voyage.sheet && !sim.voyage.assisted)
})

test('Faluca · Basta seguir la aguja con pulsaciones cortas para llegar en ambos sentidos',()=>{
  for(const from of [0,1]){
    const sim=crew(from),t=sim.voyage
    run(sim,1,{forward:1})
    // Consultar sólo la indicación de la brújula dos veces por segundo.
    for(let i=0;i<320 && !t.finish;i++){
      const aim=bearing(t)
      run(sim,.5,{right:Math.abs(aim)>.16?Math.sign(aim):0})
      assert.ok(!t.assisted && !t.edge)
    }
    assert.ok(t.finish && t.index===t.gates.length)
    assert.equal(sim.events.filter(([event])=>event==='buoy').length,7)
    assert.equal(sim.events.at(-1)[0],'arrived')
  }
})

test('Faluca · Las ocho puertas cuentan una vez y el mismo tiempo a 20, 30, 60 y 120 FPS',()=>{
  for(const from of [0,1]){
    let finish
    for(const hz of [20,30,60,120]){
      const sim=crew(from),t=sim.voyage
      assert.ok(Math.abs(bearing(t))<1e-9)
      toggleHelm(t)
      for(let s=0;s<125 && !t.finish;s++){
        run(sim,1,{},hz)
        assert.ok(inChannel(t.u,t.v))
        assert.ok(Math.abs(t.u-beachU(t.x,t.z))<1e-7)
        assert.ok(Math.abs(t.v-beachV(t.x,t.z))<1e-7)
        assert.ok(Math.abs(t.heel)<.18 && !t.edge)
      }
      assert.ok(t.finish && !t.speed && !t.assisted)
      assert.ok(t.time>110 && t.time<120)
      assert.ok(t.distance>675 && t.distance<716)
      assert.equal(t.index,t.gates.length)
      assert.equal(bearing(t),0)
      assert.ok(!toggleHelm(t))
      const landed=[t.x,t.z,t.distance,t.time]
      finish??=landed
      assert.deepEqual(landed,finish)
      run(sim,1,{forward:1,right:1})
      assert.deepEqual([t.x,t.z,t.distance,t.time],landed)
      assert.deepEqual(sim.events,[...Array.from({length:7},(_,i)=>['buoy',i+2]),['arrived']])
    }
  }
})

test('Faluca · El piloto vuelve desde ambos extremos del canal y las dos esquinas interiores',()=>{
  for(const [u,v] of [[110.01,96.01],[466.99,400.99],[239.01,123.01],[349.99,96.01],[466.99,135.01]]){
    for(const from of [0,1]){
      const sim=crew(from),t=sim.voyage
      const [x,z]=localBeach(u,v)
      Object.assign(t,{x,z,u,v,yaw:.66,course:.66,index:t.gates.length-1})
      run(sim,3,{forward:1})
      assert.ok(inChannel(t.u,t.v))
      if(v<100)assert.ok(t.edge && !t.speed)
      toggleHelm(t)
      run(sim,156)
      assert.ok(t.finish,[u,v,from,t.u,t.v].join(' '))
    }
  }
})

test('Faluca · Las cámaras, las luces y la estela comparten una instantánea y reutilizan mallas',()=>{
  const sim=crew(),t=sim.voyage
  const uploads=[]
  const world={city:sim.city,renderer:{quality:2,gl:{},upload(m){
    assert.ok(m.count>0)
    uploads.push(m)
    return uploads.length
  }},bay:{models:new Map(),boats:[]}}
  toggleHelm(t)
  run(sim,4)
  sailLook(t,TAU+.42,-10)
  assert.ok(t.orbit<.43 && t.orbit>.41 && t.tilt>=-.32)
  for(const aspect of [.44,1.9])for(const camera of [0,1,2,3]){
    t.camera=camera
    sim.lookBack=camera===1
    const before=structuredClone(t)
    const capture=()=>{
      const view=sailView(sim,aspect)
      assert.ok([...view.eye,...view.target,view.fov].every(Number.isFinite))
      assert.ok(view.eye[1]>1.2)
      const list=[]
      drawBay(world,list,{...view,time:sim.time,voyage:t},0,0,0)
      return list
    }
    const items=capture(),n=uploads.length
    assert.ok(items.every(o=>o.model.every(Number.isFinite)))
    assert.equal(items.filter(o=>o.lights?.length===1).length,2)
    assert.equal(items.find(o=>o.lights?.length===4).lights.flat().every(Number.isFinite),true)
    assert.ok(items.some(o=>o.mesh===world.bay.models.get('wake')))
    const ropes=items.filter(o=>o.mesh===world.bay.models.get('rope'))
    assert.equal(ropes.length,2)
    for(const {model} of ropes)assert.ok(Math.hypot(model[4],model[5],model[6])>.5)
    assert.deepEqual(capture(),items)
    assert.equal(uploads.length,n)
    assert.deepEqual(t,before)
  }
  run(sim,8)
  assert.ok(Math.abs(t.orbit)<.001 && Math.abs(t.tilt)<.001)
})

test('Faluca · La campana cambia de tono al cruzar y respeta el silencio',()=>{
  const sound=new Sound(),hits=[]
  sound.hit=(...args)=>hits.push(args)
  sound.effect('buoy',2)
  sound.effect('buoy',3)
  assert.equal(hits.length,6)
  assert.notEqual(hits[0][0],hits[3][0])
  sound.paused=true
  sound.effect('buoy',4)
  sound.paused=sound.enabled=false
  sound.effect('buoy',5)
  assert.equal(hits.length,6)
})
