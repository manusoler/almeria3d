import test from 'node:test'
import assert from 'node:assert/strict'
import { capacity, fallTime, fruit, newOrders, weigh, weighStep } from '../src/balanza.js'
import { drawScale } from '../src/fruteria.js'
import { point } from '../src/math.js'

function solve(grams,free=capacity){
  if(grams===0)return []
  if(grams<0 || !free)return
  for(const [i,p] of fruit.entries()){
    const tail=solve(grams-p.grams,free-1)
    if(tail)return ['fruit'+i,...tail]
  }
}

test('Balanza · Cada tanda se puede entregar sin exceder la capacidad y repetir con pedidos distintos',()=>{
  const s=newOrders()
  for(let i=0;i<3;i++){
    const prev=s.targets
    for(const [index,target] of prev.entries()){
      assert.equal(s.target,target)
      assert.equal(s.index,index)
      assert.equal(s.items.length,0)
      const steps=solve(target)
      assert.ok(steps && steps.length<=capacity)
      for(const name of steps)assert.ok(weigh(s,name))
      assert.equal(s.grams,target)
      assert.ok(weigh(s,'fruit2'))
      assert.equal(s.grams,target)
      assert.ok(weigh(s,'weigh'))
    }
    assert.ok(s.finished && !s.edits)
    weigh(s,'undoFruit')
    assert.ok(s.finished && s.target===s.grams)
    s.side=true
    weigh(s,'weigh')
    assert.notDeepEqual(s.targets,prev)
    assert.ok(!s.finished && s.side)
  }
  assert.deepEqual(s.targets,newOrders().targets)
})

test('Balanza · Selección circular, exceso de peso, última pieza, plato lleno y vaciado',()=>{
  const s=newOrders()
  assert.equal(weigh(null,'weigh'),false)
  for(const action of ['enter','view','fruit8','map'])assert.equal(weigh(s,action),false)
  weigh(s,'fruitLeft')
  assert.equal(s.selected,2)
  weigh(s,'weigh')
  weigh(s,'fruitRight')
  assert.equal(s.selected,0)
  weigh(s,'weigh')
  assert.equal(s.grams,280)
  weigh(s,'weigh')
  assert.equal(s.items.length,2)
  assert.equal(s.index,0)
  weigh(s,'undoFruit')
  assert.equal(s.grams,200)
  weigh(s,'clearFruit')
  weigh(s,'undoFruit')
  assert.equal(s.grams,0)
  assert.equal(s.edits,2)
  for(let i=0;i<2;i++){
    for(const name of solve(s.target))weigh(s,name)
    weigh(s,'weigh')
  }
  for(let i=0;i<=capacity;i++)weigh(s,'fruit0')
  assert.equal(s.items.length,capacity)
  assert.ok(s.grams<s.target)
  weigh(s,'clearFruit')
  assert.equal(s.grams,0)
  assert.equal(s.index,2)
  assert.equal(s.edits,3)
})

test('Balanza · El brazo responde al peso al caer la fruta y se nivela a distintas frecuencias',()=>{
  let trace
  for(const hz of [20,30,60,120]){
    const s=newOrders(),samples=[]
    const advance=t=>{
      const steps=Math.ceil(120/hz)
      for(let i=0;i<t*hz;i++)for(let j=0;j<steps;j++)weighStep(s,1/hz/steps,false)
      samples.push(s.beam.value)
    }
    advance(1)
    weigh(s,'fruit2')
    advance(.15)
    assert.ok(s.items[0].age<fallTime && s.beam.value>.18)
    advance(1)
    assert.ok(s.beam.value>0 && s.beam.value<.02)
    weigh(s,'fruit0')
    advance(1)
    assert.ok(s.beam.value<-.085)
    weigh(s,'clearFruit')
    weigh(s,'fruit0')
    weigh(s,'fruit1')
    advance(1)
    assert.ok(Math.abs(s.beam.value)<.001)
    if(trace)for(const [i,a] of samples.entries())assert.ok(Math.abs(a-trace[i])<.001)
    trace=samples
  }
  const s=newOrders()
  weigh(s,'fruit0')
  weigh(s,'fruit1')
  weighStep(s,.001,true)
  assert.equal(s.beam.value,0)
  assert.equal(s.beam.velocity,0)
  assert.ok(s.items.every(p=>p.age===fallTime))
})

test('Balanza · Los platillos cuelgan del brazo y se reutilizan las mallas al repetir una vista',()=>{
  const world={city:{quemadero:{scale:{x:1,y:2,z:3,yaw:.32}}},renderer:{upload:m=>m}}
  drawScale(world,[],{eye:[0,2,100]})
  assert.ok(!world.scaleMeshes)
  const s=newOrders()
  weigh(s,'fruit0')
  weigh(s,'fruit0')
  weighStep(s,.1,false)
  const prev=structuredClone(s)
  const a=[],b=[],camera={eye:[1,3,4],weighing:s}
  drawScale(world,a,camera)
  drawScale(world,b,camera)
  assert.deepEqual(s,prev)
  assert.equal(a.length,8)
  for(const [i,item] of a.entries()){
    assert.equal(item.mesh,b[i].mesh)
    assert.deepEqual(item.model,b[i].model)
    assert.ok(item.model.every(Number.isFinite))
  }
  assert.equal(a[3].mesh,a[4].mesh)
  assert.equal(a[6].mesh,a[7].mesh)
  for(const side of [-1,1]){
    const pan=a[side<0?3:4].model
    assert.deepEqual([...pan.slice(4,7)],[0,1,0])
    const anchor=point(a[1].model,[side*.456,0,0])
    const hook=point(pan,[0,.476,0])
    assert.ok(anchor.every((v,i)=>Math.abs(v-hook[i])<.0001))
  }
})
