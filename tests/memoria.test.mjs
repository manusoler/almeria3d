import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, M } from '../src/mesh.js'
import { diff, pose, unit } from '../src/math.js'
import { World } from '../src/world.js'
import { registerRoom } from '../src/rooms.js'
import { LandmarkMesh } from '../src/landmark-mesh.js'
import { fitMesh } from '../src/architecture.js'
import { crown } from '../src/landscape.js'
import { nozzle } from '../src/familias.js'
import { medirMallas, observarMallas } from '../tools/medir-mallas.mjs'

test('El medidor de la pausa sustituye la memoria de una malla al actualizarla',()=>{
  class Motor{
    update(mesh,n){mesh.bytes=n*this.size;return mesh}
    free(mesh){this.last=mesh}
  }
  const stats=observarMallas(Motor.prototype),engine=new Motor()
  engine.size=10
  const a=engine.update({},3),b=engine.update({},2)
  assert.equal(stats.bytes,50)
  assert.equal(stats.projection,0)
  assert.equal(stats.bounds.bytes,0)
  engine.vertex=new Float64Array(4*6)
  a.bounds=new Float32Array(12)
  b.bounds=new Float32Array(6)
  engine.update(a,3)
  engine.update(b,2)
  assert.equal(stats.bounds.bytes,72)
  a.bounds=new Float32Array(6)
  engine.update(a,1)
  assert.equal(stats.bytes,30)
  assert.equal(stats.bounds.bytes,48)
  assert.equal(stats.bounds.peak,72)
  assert.equal(stats.projection,192)
  assert.equal(stats.peak,50)
  engine.free(b)
  assert.equal(engine.last,b)
  assert.equal(stats.bounds.bytes,24)
  delete a.bounds
  engine.update(a,1)
  assert.equal(stats.bounds.bytes,0)
  engine.free(a)
  engine.free(null)
  assert.equal(stats.bytes,0)
  assert.equal(stats.bounds.bytes,0)
  assert.equal(stats.projection,192)
})

test('El motor por software reutiliza las farolas de su entorno y las suelta al cambiar de mapa',()=>{
  const renderer={lightRadius:86}
  const consultas=[]
  const crear=x=>{
    const fixtures={near:(u,v,r)=>{consultas.push([u,v,r]);return [[x,5,-4,1]]}}
    const city={beacons:[],fixtures,features:{near:()=>[]}}
    return Object.assign(new World(),{city,renderer,cache:new Map(),reflectionTiles:new Map()})
  }
  const antes=crear(0),despues=crear(31)
  antes.connect()
  const focos=renderer.lightSources(0,0)
  assert.equal(renderer.lightSources(22,0),focos)
  assert.notEqual(renderer.lightSources(23,0),focos)
  antes.lamps(23,0)
  despues.connect()
  antes.dispose()
  assert.deepEqual(renderer.lightSources(23,0),[[31,5,-4,1]])
  assert.deepEqual(consultas,[[0,0,86],[23,0,86],[23,0,178],[23,0,86]])
  despues.dispose()
  assert.equal(renderer.lightSources,null)
})

test('La medida recoge el pico, distingue los índices dinámicos y detecta liberaciones dobles',()=>{
  const renderer=medirMallas(),m=new Mesh()
  m.floor(0,0,0,2,2,0xffffff)
  const small=renderer.upload(m),dynamic=renderer.upload(m,true)
  assert.equal(small.bytes,4*24+6*2)
  assert.equal(dynamic.bytes,4*28+6*2)
  assert.equal(renderer.bytes,small.bytes+dynamic.bytes)
  renderer.free(small)
  assert.throws(()=>renderer.free(small),/liberado/)
  assert.equal(renderer.bytes,dynamic.bytes)
  renderer.free(dynamic)
  assert.equal(renderer.bytes,0)
  assert.equal(renderer.peak,small.bytes+dynamic.bytes)

  // Una reserva grande ya usa índices de cuatro bytes. Si se envía
  // como dinámica los conserva incluso si por ahora solo hay un suelo.
  const large=new Mesh(65536,6)
  large.floor(0,0,0,2,2,0xffffff)
  const fixed=renderer.upload(large),changing=renderer.upload(large,true)
  assert.equal(fixed.bytes,4*24+6*2)
  assert.equal(changing.bytes,4*28+6*4)
  assert.equal(renderer.bytes,fixed.bytes+changing.bytes)
  renderer.free(fixed)
  renderer.free(changing)
  assert.equal(renderer.bytes,0)
  assert.equal(renderer.peak,fixed.bytes+changing.bytes)
})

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

test('El color entero conserva los tres canales, también con sombra en el vértice',()=>{
  const m=new Mesh()
  for(const ao of [1,.93,0,1.4]){
    const add=color=>m.vertex([1,2,3],[0,1,0],color,M.granito,0,1,ao)
    const a=add(0x27abfe),b=add([39,171,254])
    assert.deepEqual(m.bytes.subarray(a*28,b*28),m.bytes.subarray(b*28,b*28+28))
    assert.deepEqual([...m.bytes.subarray(a*28+16,a*28+20)],
      [39,171,254].map(v=>Math.min(255,Math.trunc(v*ao))).concat(255))
  }
})

test('Las normales conservan la precisión y el tipo de cada vector',()=>{
  for(const a of [[0,0,0],[-45.63,23,1.5],[3,4],new Float32Array([1.37,3,7]),new Float64Array([2,4,0])]){
    const d=Math.hypot(...a)||1,b=[4.3,1.7,-6.8]
    assert.deepEqual(unit(a),a.map(x=>x/d))
    assert.deepEqual(diff(a,b),a.map((x,i)=>x-b[i]))
  }
})

test('La malla diferida reserva los índices de cada modelo y admite ampliar una reserva vacía',()=>{
  for(const tipo of ['caja','esfera','vacía']){
    const modelo=new LandmarkMesh()
    if(tipo==='caja')modelo.box(0,0,0,1,1,1,0x337799)
    if(tipo==='esfera')modelo.ellipsoid(0,0,0,1,1,1,0x337799)
    const m=modelo.finish(0).build()
    assert.equal(m.capacity,Math.max(1,modelo.n))
    assert.equal(m.indices.length,Math.max(3,modelo.count))
    const antes=m.n
    m.floor(1,2,3,4,5,0xaabbcc)
    assert.deepEqual([...m.data().indices.slice(-6)],[0,1,2,0,2,3].map(i=>antes+i))
    assert.equal(m.n,antes+4)
    assert.equal(m.floats[antes*7+1],2)
  }
})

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

test('El plano compacto conserva tintes, cambios de matriz y ediciones entre varias figuras',()=>{
  function prepare(m){
    const color=[276.8,173.21,74.9]
    m.box(0,0,0,1,1,1,color,M.granito)
    m.at(pose(9,43,17,.67),()=>{
      m.floor(1,2,3,4,5,0xaabbcc)
      m.tube([0,2,3],[1,1,1],.13,.14,color,M.rejilla)
      m.floats[1]=.25
      m.ellipsoid(.6,.9,1,1,2,.29,color,M.gente)
      m.index(1,2,3)
      m.box(1,2,3,1,2,3,0xffffff)
    })
    m.box(2,2,2,3,4,5,color,M.granito,false)
    m.floor(3,3,3,4,5,0x446699)
    return m
  }
  const plan=prepare(new LandmarkMesh()).finish(0)
  assert.deepEqual(plan.build().data(),prepare(new Mesh()).data())
  const series=new LandmarkMesh()
  for(let i=0;i<100;i++)series.box(i,1,2,3,4,5,0xaabbcc)
  assert.ok(series.finish(0).bytes<=100*80)
})

test('Los interiores sueltan los búferes de construcción y conservan la malla lista para volver',()=>{
  const city={},live=new Set(),drafts=[]
  const renderer={
    upload(m){
      drafts.push(m)
      const {vertices,indices}=m.data()
      const mesh={vertices:vertices.slice(),indices:indices.slice()}
      live.add(mesh)
      return mesh
    },
    free(mesh){assert.ok(live.delete(mesh))}
  }
  const scene=Object.assign(new World(),{city,renderer,cache:new Map(),reflectionTiles:new Map()})
  const draws=[]
  function room(id){
    registerRoom(city,id,[1,2,1,.25],4,{
      doors:[],pool:1.5,h:5,
      draw(m,r,roof){
        draws.push(id)
        m.floor(0,0,0,6,6,0xbcbcbc)
        roof.floor(0,5,0,6,6,0xffffff)
        r.block(0,0,1,1)
        r.person(1,1,.5)
      }
    })
    return city.rooms.get(id)
  }
  const a=room(1),b=room(2),c=room(3)
  const visit=room=>scene.visible({room,time:2,hour:15})
  const first=visit(a)
  assert.equal(first[1].mesh,first[2].mesh)
  visit(b);visit(a);visit(c)
  scene.clearViews()
  assert.equal(live.size,6)
  assert.ok(drafts.every(m=>!m.bytes && !m.floats && !m.indices))
  assert.equal(visit(a)[0].mesh,first[0].mesh)
  assert.deepEqual(draws,[1,2,3])
  assert.equal(b.guests.length,1)
  assert.equal(b.obstacles.length,2)
  assert.ok(b.blocked(...b.point(0,0)))
  scene.dispose()
  assert.equal(live.size,0)
  assert.equal(renderer.hall,null)
  assert.equal(a.handle,null)
  assert.equal(a.reflection,null)
  const again=visit(a)
  assert.notEqual(again[0].mesh,first[0].mesh)
  assert.deepEqual(again[0].mesh,first[0].mesh)
  assert.equal(again[1].mesh,again[2].mesh)
  assert.equal(a.guests.length,1)
  assert.equal(a.obstacles.length,2)
  scene.dispose()
  assert.equal(live.size,0)
})

test('Cambiar de mapa desconecta el anterior sin tocar los reflejos ni las luces del nuevo',()=>{
  const renderer={supportProbe:true}
  const create=()=>Object.assign(new World(),{city:{beacons:[]},renderer,cache:new Map(),reflectionTiles:new Map()})
  const before=create(),after=create()
  before.connect()
  renderer.lastProbe={time:1}
  renderer.neighborhoodPending=true
  before.clearViews()
  assert.equal(renderer.lastProbe,null)
  assert.equal(renderer.neighborhoodPending,false)
  assert.ok(renderer.neighborhood && renderer.lightSources)
  const old=renderer.neighborhood
  after.connect()
  renderer.lastProbe={time:2}
  const {neighborhood,lightSources}=renderer
  assert.notEqual(neighborhood,old)
  before.dispose()
  assert.equal(renderer.neighborhood,neighborhood)
  assert.equal(renderer.lightSources,lightSources)
  assert.equal(renderer.beacons,after.city.beacons)
  assert.equal(renderer.lastProbe.time,2)
  after.dispose()
  assert.equal(renderer.neighborhood,null)
  assert.equal(renderer.lightSources,null)
  assert.equal(renderer.beacons,null)
})

test('Un edificio a medias puede terminarse de inmediato sin repetir trabajo ni subir una malla parcial',()=>{
  const scene=new World(),uploaded=[]
  const renderer={upload(m){uploaded.push(m.data());return {bytes:m.n*28}}}
  Object.assign(scene,{renderer,resident:0,frame:1,landmarks:[]})
  const model=new LandmarkMesh()
  for(let i=0;i<512;i++)model.box(i,2,-7,1,2,1,0xacebba)
  const building=scene.attachLandmark(0,-95,model,38,321,.46)
  const other=scene.attachLandmark(0,-75,example(new LandmarkMesh()),38,321,.46)
  assert.equal(scene.loadLandmark(building,()=>true),false)
  assert.equal(scene.resident,0)
  assert.equal(building.mesh,null)
  const {work}=scene.landmarkJob
  scene.loadLandmark(other)
  assert.equal(scene.landmarkJob.work,work)
  assert.equal(scene.loadLandmark(building,()=>true),false)
  assert.equal(scene.landmarkJob.work,work)
  scene.loadLandmark(building)
  assert.equal(scene.landmarkJob,null)
  assert.equal(uploaded.length,2)
  assert.deepEqual(uploaded[1],building.plan.build().data())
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
  scene.cache=new Map()
  scene.reflectionTiles=new Map()
  scene.clearViews()
  assert.equal(released,2)
  assert.equal(scene.resident,0)
  assert.equal(obj.mesh,null)
  scene.loadLandmark(obj)
  assert.equal(uploads,3)
  assert.deepEqual(obj.box,first)
})

test('Ocultar la página conserva la calle visible, la sala ocupada y los reflejos en uso',()=>{
  const freed=[],renderer={free(m){if(m)freed.push(m)}}
  const street={bytes:29},old={bytes:8},shade={bytes:5}
  const visible={last:2,plan:{},mesh:{bytes:7}},mirror={last:1,plan:{},mesh:{bytes:5}}
  const distant={last:1,plan:{},mesh:{bytes:9}},fixed={last:1,mesh:{bytes:11}}
  const active={handle:[],release(){assert.fail('Interior activo')}}
  const other={handle:[],release(r){assert.equal(r,renderer);freed.push(this);this.handle=null}}
  const scene=Object.assign(new World(),{
    city:{rooms:new Map([[1,active],[2,other]])},renderer,frame:2,bytes:42,resident:21,local:{objects:[mirror],frame:2},
    cache:new Map([[0,{used:2,mesh:street,bytes:29}],[1,{used:1,mesh:old,shade,bytes:13}]]),
    landmarks:[visible,mirror,distant,fixed]
  })
  const discard=distant.mesh
  scene.releaseInactive(active)
  scene.releaseInactive(active)
  assert.deepEqual(freed,[old,shade,discard,other])
  assert.equal(scene.bytes,29)
  assert.equal(scene.cache.size,1)
  assert.equal(scene.cache.get(0).mesh,street)
  assert.equal(scene.resident,12)
  assert.equal(distant.mesh,null)
  assert.ok(distant.plan && fixed.mesh && mirror.mesh && visible.mesh)
})
