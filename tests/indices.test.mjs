import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh } from '../src/mesh.js'
import { LandmarkMesh } from '../src/landmark-mesh.js'

test('Los índices de 16 bits se amplían antes del valor de reinicio de WebGL sin interferir con el crecimiento',()=>{
  for(const initial of [0,3,6,9,12]){
    const mesh=new Mesh(10,initial)
    mesh.index(2,1,0)
    mesh.index(65534,1,2)
    assert.equal(mesh.indices.BYTES_PER_ELEMENT,2)
    mesh.index(0,65535,65536)
    assert.equal(mesh.indices.BYTES_PER_ELEMENT,4)
    mesh.index(65537,5,70000)
    assert.deepEqual([...mesh.data().indices],[2,1,0,65534,1,2,0,65535,65536,65537,5,70000])
    mesh.clear()
    mesh.index(2,1,0)
    assert.deepEqual([...mesh.data().indices],[2,1,0])
  }
})

test('Un edificio puede indexar caras grandes aunque su lista de vértices sin comprimir sea pequeña',()=>{
  const plan=new LandmarkMesh()
  for(let i=0;i<2731;i++)plan.box(i,2,1,3,4,5,0xaabbcc)
  plan.tri([1,0,0],[0,1,0],[0,0,1],0x123456)
  assert.equal(plan.raw.n,3)
  const mesh=plan.finish().build()
  assert.equal(mesh.n,65547)
  assert.deepEqual([...mesh.data().indices.slice(-3)],[65544,65545,65546])
})
