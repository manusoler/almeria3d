import test from 'node:test'
import assert from 'node:assert/strict'
import { rollingStock } from '../src/locomotora.js'
import { point } from '../src/math.js'
import { chassis, circuit, crank, track, trainDrive } from '../src/tren.js'

test('La maqueta integra el arranque, la inversión de la palanca y el frenado entre 5 y 120 Hz',()=>{
  const reference=[]
  for(const hz of [5,20,30,60,120]){
    const state=trainDrive.start(),initial=state.speed
    for(const [i,t] of [2,.6,.4,2,2,3].entries()){
      state.running=i%2===0
      for(let j=0;j<Math.round(t*hz);j++){
        trainDrive.advanceMotion(state,1/hz)
        assert.ok(state.speed>=0 && state.speed<=initial)
      }
      if(i===1 || i===2)assert.ok(state.speed>0 && state.speed<initial)
      else assert.equal(state.speed,state.running?initial:0)
      reference[i]??=state.distance
      assert.ok(Math.abs(reference[i]-state.distance)<1e-10)
    }
    const distance=state.distance
    trainDrive.advanceMotion(state,120)
    assert.equal(state.distance,distance)
  }
})

test('Las bielas mantienen los dos bulones sobre las ruedas al entrar y salir de cada curva',()=>{
  const room={...trainDrive,point:()=>[0,0],y:0,yaw:0,mobiles:[]}
  rollingStock(room)
  const rods=room.mobiles.at(-1)
  for(let distance=0;distance<circuit;distance+=.0172){
    const f=room.frame(0,{distance},15)
    const [left,right]=rods.copies(0,null,f)
    for(const span of [.109,.141]){
      const {front,rear}=chassis(distance,span)
      assert.ok(Math.abs(Math.hypot(front.x-rear.x,front.z-rear.z)-span*2)<1e-7)
    }
    for(const j of [0,1])for(const s of [-1,1]){
      const a=s<0?0:Math.PI/2
      const pivot=point(f.wheels[j],[s*.045,crank*Math.sin(a),crank*Math.cos(a)])
      const pin=point(s<0?left:right,[0,0,j?.109:-.109])
      assert.ok(Math.hypot(...pin.map((v,k)=>v-pivot[k]))<1e-6)
    }
    for(const rod of f.couplings){
      const length=Math.hypot(...rod.slice(8,11))
      assert.ok(length>.145 && length<.15)
    }
    const p=track(distance),q=track(distance-2*circuit)
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1e-10)
  }
})
