import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh } from '../src/mesh.js'
import { World } from '../src/world.js'
import { Horizon } from '../src/horizon.js'
import { registerRoom } from '../src/rooms.js'

function rooms(){
  const city={},live=new Set()
  const renderer={
    profile:{near:120},quality:0,layerSize:256,
    upload(){
      const mesh={bytes:4*1048576}
      live.add(mesh)
      return mesh
    },
    free(m){assert.ok(live.delete(m))}
  }
  const scene=Object.assign(new World(),{city,renderer,cache:new Map(),reflectionTiles:new Map(),resident:0})
  function room(id,x=0){
    registerRoom(city,id,[x,0,1,0],4,{
      name:'Sala '+id,doors:[],h:5,draw(m,r){
        m.floor(0,0,0,6,6,0xbcbcbc)
        r.frame=()=>2
        r.block(0,0,1,1)
        r.person(1,1,.5)
      }
    })
    return city.rooms.get(id)
  }
  const visit=room=>scene.visible({room,time:2,hour:15})
  return {scene,city,live,visit,room}
}

test('Las salas cercanas vuelven a abrir sin carga. Las lejanas sueltan sus mallas y sus obstáculos',()=>{
  const {scene,city,live,visit,room}=rooms()
  const a=room(1),b=room(2,30),c=room(3,600)
  const first=visit(a)[0].mesh
  a.buildMs=10
  visit(b)
  b.buildMs=10
  assert.equal(visit(a)[0].mesh,first)
  visit(c)
  assert.equal(live.size,1)
  assert.equal(city.preparedRooms.size,1)
  assert.equal(a.handle,null)
  assert.equal(a.obstacles.length+a.guests.length,0)
  assert.equal(a.frame,undefined)
  c.buildMs=10
  assert.notEqual(visit(a)[0].mesh,first)
  assert.equal(a.guests.length,1)
  assert.equal(a.obstacles.length,2)
  scene.dispose()
  assert.equal(live.size+city.preparedRooms.size,0)
})

test('Un interior activo y su partida sobreviven a la cámara exterior. Se sueltan antes las salas rápidas',()=>{
  const {scene,live,visit,room}=rooms()
  const a=room(1),b=room(2),c=room(3)
  visit(a)
  a.buildMs=86
  visit(b)
  b.buildMs=12
  visit(c)
  c.buildMs=11
  scene.bytes=scene.streetLimit()
  scene.resident=scene.landmarkLimit()-8*1048576
  scene.trimRooms(c,0,0)
  assert.ok(a.handle && c.handle)
  assert.equal(b.handle,null)
  scene.resident=scene.landmarkLimit()
  scene.trimRooms(c,400,0)
  assert.ok(c.handle)
  assert.equal(a.handle,null)
  scene.trimRooms(null,400,0)
  assert.equal(live.size,0)
})

test('Solo siguen montados los tres interiores más recientes, y volver a uno lo renueva',()=>{
  const {scene,city,live,visit,room}=rooms()
  const salas=[1,2,3,4,5].map(id=>room(id))
  for(const sala of salas){
    visit(sala)
    // Salas lentas de montar: el perfil no las suelta por cercanía.
    sala.buildMs=90
  }
  const montadas=()=>salas.filter(sala=>sala.handle).map(sala=>sala.id).join()
  assert.equal(montadas(),'3,4,5')
  assert.equal(city.preparedRooms.size,3)
  // Sin obstáculos ni invitados de las que se soltaron.
  assert.equal(salas[0].obstacles.length+salas[0].guests.length,0)
  // Volver a la 3 la pone al día: la siguiente entrada suelta la 4.
  visit(salas[2])
  visit(salas[0])
  assert.equal(montadas(),'1,3,5')
  // En la calle se conservan esas tres mientras quepan en el presupuesto.
  scene.trimRooms(null,0,0)
  assert.equal(montadas(),'1,3,5')
  scene.dispose()
  assert.equal(live.size+city.preparedRooms.size,0)
})

test('Se puede abandonar la sala entre la entrada y el primer dibujo, también si se pierde el contexto',()=>{
  const {scene,city,live,room}=rooms()
  const a=room(1).ensure()
  scene.trimRooms(a,500,0)
  assert.ok(a.ready && a.mesh && !a.handle)
  scene.trimRooms(null,0,0)
  assert.ok(!a.ready && !a.mesh && !a.frame)
  assert.equal(city.preparedRooms.size,0)
  a.ensure()
  scene.dispose()
  assert.ok(!a.mesh)
  assert.equal(live.size,0)
})

test('Al girar se conserva el horizonte cercano, al viajar se sueltan solo los sectores lejanos',()=>{
  const free=[]
  const renderer={quality:0,free:m=>free.push(m)}
  const sector=x=>({x:x-256,z:-256,ready:true,mesh:{x},box:[]})
  const near=sector(2000),margin=sector(3300),far=sector(4000)
  const scene=Object.assign(Object.create(Horizon.prototype),{renderer,sectors:[near,margin,far]})
  const items=[]
  const draw=dx=>scene.append(items,[0,3,0],dx,0,.2,650,2)
  draw(-1)
  assert.equal(items.length,0)
  assert.deepEqual(free,[{x:4000}])
  assert.equal(far.mesh,null)
  assert.equal(far.ready,false)
  assert.ok(margin.ready && near.ready)
  draw(1)
  assert.equal(items[0].mesh,near.mesh)
  assert.equal(free.length,1)
  scene.clear()
  assert.equal(free.length,3)
})

test('Un interior costoso solo ocupa el margen disponible de las calles y edificios',()=>{
  const {scene,live,visit,room}=rooms()
  const a=room(1),b=room(2),c=room(3)
  visit(a)
  a.buildMs=92
  visit(b)
  b.buildMs=150
  visit(c)
  c.buildMs=68
  scene.resident=scene.landmarkLimit()
  scene.bytes=scene.streetLimit()-8*1048576
  scene.trimRooms(null,800,0)
  assert.ok(a.handle && b.handle)
  assert.ok(!c.handle)
  assert.equal(live.size,2)
  scene.bytes=scene.streetLimit()
  scene.trimRooms(null,800,0)
  assert.equal(live.size,0)
})

test('Los sectores reconstruidos se dibujan en el mismo orden, incluso con trabajo pendiente',()=>{
  const freed=[]
  const renderer={quality:0,free:m=>freed.push(m)}
  const sectors=[2300,1600,800,4000].map(x=>({x:x-256,z:-256}))
  const scene=Object.assign(Object.create(Horizon.prototype),{renderer,sectors})
  scene.build=function*(s){
    yield
    s.mesh=s.x+256
    s.ready=true
  }
  function draw(x,budget=Infinity){
    const items=[{mesh:'calle'}]
    const pending=scene.append(items,[x,3,0],1,0,-1,650,budget)
    return [pending,...items.map(o=>o.mesh)]
  }
  assert.deepEqual(draw(0),[0,'calle',800,1600,2300])
  const initial=draw(0)
  assert.deepEqual(initial,[0,'calle',2300,1600,800])
  assert.deepEqual(draw(5200),[0,'calle',2300,4000])
  assert.deepEqual(freed,[1600,800])
  assert.deepEqual(draw(0,0),[2,'calle',2300])
  assert.deepEqual(draw(0,0),[1,'calle',2300,800])
  assert.deepEqual(draw(0),initial)
  draw(5200)
  assert.deepEqual(draw(0),initial)
  scene.clear()
  assert.deepEqual(draw(0),[0,'calle',800,1600,2300])
})

test('El borrador de una sala vuelve a estar disponible al terminar su copia y se suelta en segundo plano',()=>{
  const {scene,city,room}=rooms()
  const a=room(3).ensure(),b=room(8).ensure()
  const data=a.mesh.bytes.buffer
  assert.ok(data.byteLength>b.mesh.bytes.buffer.byteLength)
  assert.notEqual(b.mesh.bytes.buffer,data)
  assert.equal(city.roomPool.data,null)
  a.upload(scene.renderer)
  b.upload(scene.renderer)
  assert.equal(city.roomPool.data,data)
  const c=room(18).ensure()
  assert.equal(c.mesh.bytes.buffer,data)
  assert.equal(city.roomPool.data,null)
  c.upload(scene.renderer)
  scene.landmarks=[]
  scene.releaseInactive(c)
  assert.equal(city.roomPool.data,null)
  assert.ok(c.handle && !a.handle && !b.handle)
  scene.dispose()
})

test('El borrador de una sala se suelta tras diez segundos en la calle y se conserva dentro',()=>{
  const {scene,city,room}=rooms()
  const a=room(3).ensure()
  const data=a.mesh.bytes.buffer
  a.upload(scene.renderer)
  assert.equal(city.roomPool.data,data)
  for(let i=0;i<700;i++)scene.trimRooms(a,0,0)
  assert.equal(city.roomPool.data,data)
  for(let i=0;i<600;i++)scene.trimRooms(null,0,0)
  assert.equal(city.roomPool.data,data)
  // Volver a entrar reinicia la cuenta.
  scene.trimRooms(a,0,0)
  for(let i=0;i<600;i++)scene.trimRooms(null,0,0)
  assert.equal(city.roomPool.data,data)
  scene.trimRooms(null,0,0)
  assert.equal(city.roomPool.data,null)
  scene.dispose()
})

test('Un bloque de índices impares deja sitio para los vértices siguientes y puede crecer',()=>{
  const total=Mesh.storage(3,3)+Mesh.storage(1,3)
  const draft={data:new ArrayBuffer(total),offset:0}
  const a=new Mesh(3,3,draft),b=new Mesh(1,3,draft)
  assert.equal(draft.offset,total)
  assert.equal(a.bytes.buffer,draft.data)
  assert.equal(b.bytes.buffer,draft.data)
  b.vertex([3,5,7],[0,1,0],0xffffff)
  a.index(0,1,2)
  a.index(65535,65536,65537)
  assert.deepEqual([...a.data().indices],[0,1,2,65535,65536,65537])
  a.box(3,2,1,2,2,2,0x765432)
  assert.notEqual(a.bytes.buffer,draft.data)
  assert.deepEqual([...b.floats.subarray(0,3)],[3,5,7])
})

test('El resto de perfiles conserva las entradas rápidas sin permitir que la reserva crezca con la ciudad',()=>{
  const {scene,live,visit,room}=rooms()
  scene.renderer.layerSize=512
  const a=room(1),b=room(2),c=room(3)
  const first=visit(a)[0].mesh
  a.buildMs=10
  visit(b)
  b.buildMs=3
  scene.bytes=scene.streetLimit()
  scene.resident=scene.landmarkLimit()
  scene.trimRooms(null,800,0)
  assert.equal(visit(a)[0].mesh,first)
  scene.streetLimit=()=>4*1048576
  scene.landmarkLimit=()=>4*1048576
  visit(c)
  assert.equal(live.size,2)
  assert.ok(a.handle && c.handle && !b.handle)
  scene.landmarks=[]
  scene.releaseInactive(c)
  assert.equal(live.size,1)
  scene.dispose()
  assert.equal(live.size,0)
})

test('El horizonte simplifica la planta sin desviarla más de medio metro y comparte las esquinas de la azotea',async()=>{
  const {outline}=await import('../src/horizon.js')
  const square=[[0,0],[5,.1],[10,0],[10,10],[5,10.2],[0,10]]
  assert.deepEqual(outline(square,.5),[[0,0],[10,0],[10,10],[0,10]])
  assert.equal(outline(square,0),square)
  assert.equal(outline(square.slice(0,4),.5).length,4)
  // Una planta redonda no puede acabar convertida en un cuadrado.
  const round=Array.from({length:64},(_,i)=>[20*Math.cos(i*Math.PI/32),20*Math.sin(i*Math.PI/32)])
  const less=outline(round,.5)
  assert.ok(less.length<round.length && less.length>=12,'quedan '+less.length)
  for(const p of round){
    let near=Infinity
    for(let i=0;i<less.length;i++){
      const a=less[i],b=less[(i+1)%less.length],dx=b[0]-a[0],dz=b[1]-a[1]
      const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)))
      near=Math.min(near,Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz))
    }
    assert.ok(near<=.5+1e-9)
  }
  // Un bloque de seis lados: cuatro vértices por fachada, uno por
  // esquina de la azotea y el central.
  const points=[[100,100],[120,100],[130,110],[120,125],[100,125],[92,112]]
  const building={points,cx:110,cz:112,height:18,seed:5}
  const uploads=[]
  const h=new Horizon({buildings:[building],land:{height:()=>-5,type:()=>0,base:()=>2}},
    {upload:m=>{uploads.push({n:m.n,count:m.count});return {}},free(){}})
  const sector=h.sectors.find(s=>s.buildings.length)
  for(const _ of h.build(sector));
  assert.deepEqual(uploads,[{n:6*4+6+1,count:6*6+6*3}])
})
