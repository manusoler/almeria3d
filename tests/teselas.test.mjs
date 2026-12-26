import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { fallbackMap } from '../src/almeria.js'

const live=new Set()
const renderer={quality:2,width:16,height:9,profile:{far:720,near:194},
  upload(m){const h={bytes:m.n*28,data:Buffer.from(m.data().vertices),n:m.n};live.add(h);return h},
  free(h){live.delete(h)}}
const city=new City(fallbackMap()),world=new World(city,renderer)
const camera=(x,z)=>({eye:[x,city.land.height(x,z)+3,z],target:[x,city.land.height(x,z)+2,z-50],fov:1,hour:12,time:0})

test('Una tesela construida por piezas es idéntica a la de una vez',()=>{
  const [k]=[...world.tiles].sort((a,b)=>b[1].blocks.length-a[1].blocks.length)[0]
  const z=Math.round(k/65536),x=k-z*65536
  const whole=world.build(x,z,2),before={data:whole.mesh.data,n:whole.mesh.n}
  let block=null,turns=0
  while(!block){
    assert.equal(world.cache.get(k),whole,'la anterior sigue visible hasta terminar')
    // Otra tesela urgente puede colarse a mitad.
    if(turns===3)world.build(x+1,z,2)
    block=world.advance(x,z,2,()=>true)
    turns++
  }
  assert.ok(turns>10)
  assert.equal(block.mesh.n,before.n)
  assert.deepEqual(block.mesh.data,before.data)
})
test('Sin tiempo por fotograma la ciudad termina de construirse y no recarga los singulares',()=>{
  const here=camera(0,0)
  world.visible(here,0)
  assert.ok(world.cache.size>0)
  let frames=0
  while(world.pending && frames<20000){world.visible(here,0);frames++}
  assert.equal(world.pending,0)
  const {upload}=renderer
  let uploads=0
  renderer.upload=m=>{uploads++;return upload.call(renderer,m)}
  for(let i=0;i<5;i++)world.visible(here,0)
  renderer.upload=upload
  assert.equal(uploads,0)
})
test('Al hacer una foto a mitad de carga se termina todo el encuadre',()=>{
  const here=camera(260,14)
  const scene=Object.assign(Object.create(World.prototype),world,
    {cache:new Map(),last:here.eye,job:null,bytes:0,arrival:0,renderer:{...renderer,profile:{near:90,far:245}}})
  scene.visible(here,0)
  assert.ok(scene.job && scene.pending>0)
  scene.visible(here,Infinity)
  assert.equal(scene.pending,0)
  for(const k of scene.cache.keys())scene.evict(k)
})
test('Un mundo a medio construir devuelve todos sus búferes',()=>{
  for(const stop of [1,60,400]){
    const before=live.size,half=new World(),work=half.prepare(new City(fallbackMap()),renderer)
    for(let i=0;i<stop;i++)work.next()
    half.dispose()
    assert.equal(live.size,before,'tras '+stop+' pasos')
  }
})
