import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, M } from '../src/mesh.js'
import { pose } from '../src/math.js'
import { World } from '../src/world.js'
import { LandmarkMesh } from '../src/landmark-mesh.js'
import { fitMesh } from '../src/architecture.js'
import { crown } from '../src/landscape.js'
import { nozzle } from '../src/familias.js'

function example(mesh){
  mesh.at(pose(9.4,1,-125.92,.17),()=>{
    for(let i=0;i<36;i++){
      mesh.box(i,1,1,.122,.78,3,0xdeadbb,M.stone,i%2===0)
      mesh.tri([1,0,1],[i+1,0,2],[5,7,9],[222.1,243,202],M.dirt)
      mesh.tube([1.54,8.4,i],[2,1.3,1],i%4?.01:0,.046,0xbcebe5,M.metal,6,i%3===0)
    }
    mesh.at(pose(3.12,2,-.44,-.16),()=>{
      crown(mesh,3,4,0,1,1,1,861)
      nozzle(mesh,1,2,3,.18,5,0)
      mesh.polygon([[2,1],[2,3],[3,4],[4,2]],1,0x567890)
    })
  })
  fitMesh(mesh,1,2,3,.91)
  mesh.floor(0,0,0,42,18,0xab0ee4,M.tile)
  return mesh
}

test('Los modelos con carga diferida conservan los mismos vértices, colores, normales e índices',()=>{
  const direct=example(new Mesh()),plan=example(new LandmarkMesh()).finish(0)
  assert.ok(plan.bytes < direct.n*28*.44)
  assert.equal(plan.n,direct.n)
  assert.equal(plan.count,direct.count)
  for(let i=0;i<2;i++)assert.deepEqual(plan.build().data(),direct.data())
  const m=new LandmarkMesh()
  m.box(0,0,0,1,1,1,0xffffff)
  m.floats[1]=.733
  m.post(0,0,0,2,.22,0xffeeee)
  assert.equal(m.finish(0).build().floats[1],Math.fround(.733))
})

test('Al alejarse se libera la malla, se conservan las dimensiones y se puede volver al lugar',()=>{
  let uploads=0,released=0
  const scene=Object.create(World.prototype)
  const renderer={
    upload(model){uploads++;return {bytes:model.n*28+model.count*4}},
    free(){released++},quality:0
  }
  Object.assign(scene,{renderer,resident:0,frame:1,landmarks:[]})
  const obj=scene.attachLandmark(0,-95,example(new LandmarkMesh()),38,321,.46)
  assert.equal(uploads,0)
  scene.loadLandmark(obj)
  scene.loadLandmark(obj)
  assert.equal(uploads,1)
  const first=obj.box
  scene.frame++
  scene.trimLandmarks([0,2,-95])
  assert.equal(released,0)
  scene.trimLandmarks([1900,2,-990])
  assert.equal(released,1)
  assert.equal(scene.resident,0)
  assert.equal(obj.mesh,null)
  scene.loadLandmark(obj)
  assert.equal(uploads,2)
  assert.deepEqual(obj.box,first)
})
