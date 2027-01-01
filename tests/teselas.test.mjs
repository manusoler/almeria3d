import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { fallbackMap } from '../src/almeria.js'
import { Mesh } from '../src/mesh.js'
import { Horizon } from '../src/horizon.js'
import { Renderer } from '../src/render.js'

const live=new Set()
const renderer={quality:2,width:16,height:9,profile:{far:720,near:194},
  upload(m){const h={bytes:m.n*28,data:Buffer.from(m.data().vertices),n:m.n};live.add(h);return h},
  free(h){live.delete(h)}}
const city=new City(fallbackMap()),world=new World(city,renderer)
const camera=(x,z)=>({eye:[x,city.land.height(x,z)+3,z],target:[x,city.land.height(x,z)+2,z-50],fov:1,hour:12,time:0})

test('La cuadrícula de la Alcazaba cede el turno antes de acabar las cotas',()=>{
  let samples=0
  const land={ascent:true,height(){samples++;return 1},type:()=>0}
  const scene=Object.assign(new World(),{city:{land},tiles:new Map(),cache:new Map()})
  assert.equal(scene.advance(-6,0,2,()=>true),null)
  assert.ok(samples>0 && samples<97*97)
  assert.equal(scene.cache.size,0)
  const first=samples
  scene.advance(-6,0,2,()=>true)
  assert.ok(samples>first && samples<97*97)
})

test('El horizonte comparte alturas, descarta sectores al girar y termina el encuadre de una foto',()=>{
  for(const simple of [false,true]){
    let samples=0
    const land={height(x,z){samples++;return 2+x*.05-z*.001},type:()=>0}
    const horizon=new Horizon({land,buildings:[]},{...renderer,ctx:simple})
    const sector={x:0,z:0,buildings:[],ready:false}
    horizon.sectors=[sector]
    const items=[]
    const append=(budget,x=0)=>horizon.append(items,[x,2,0],0,-1,-1,370,budget)
    assert.equal(append(0),1)
    assert.ok(samples>0 && !sector.ready && !items.length)
    assert.equal(append(0,20000),0)
    assert.equal(horizon.job,null)
    samples=0
    assert.equal(append(0),1)
    assert.equal(append(Infinity),0)
    const n=simple?8:16
    assert.equal(samples,(n+1)**2)
    assert.equal(items.length,1)
    assert.equal(items[0].mesh.n,4*n*n)
    horizon.clear()
    assert.equal(sector.ready,false)
    assert.equal(live.has(items[0].mesh),false)
    append(0)
    horizon.clear()
    assert.equal(horizon.job,null)
  }
})

test('Cada azotea lejana comparte su centro y sus esquinas, y conserva el orden de los triángulos',()=>{
  const land={height:()=>-2,base:()=>3}
  const horizon=new Horizon({land,buildings:[]},{upload:m=>m.data()})
  const buildings=[10,20].map(x=>({cx:x+2,cz:2,seed:x,height:8,roofPaint:0xffeedd,
    points:[[x,0],[x,4],[x+4,4],[x+4,0]]}))
  const sector={x:0,z:0,buildings}
  for(const _ of horizon.build(sector)){}
  const {vertices,indices}=sector.mesh
  const floats=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  // Cuatro vértices por fachada, uno por esquina de la azotea y el centro.
  assert.equal(vertices.length/28,2*(4*4+4+1))
  assert.equal(indices.length,2*4*9)
  const at=k=>[floats[k*7],floats[k*7+2]]
  for(let i=0;i<8;i++){
    const [center,a,b]=indices.subarray(i*9+6,i*9+9)
    assert.equal(center,indices[i<4?6:42])
    assert.equal(floats[center*7],i<4?12:22)
    // La azotea no usa coordenadas de textura: cada lado va de la esquina
    // anterior a la siguiente, encogidas como las fachadas.
    const {points,cx,cz}=buildings[i>>2],k=i&3
    const shrink=p=>[Math.fround(cx+(p[0]-cx)*.976),Math.fround(cz+(p[1]-cz)*.976)]
    assert.deepEqual(at(a),shrink(points[(k+3)%4]))
    assert.deepEqual(at(b),shrink(points[k]))
    assert.equal(b,indices[((i>>2)*4+(k+1)%4)*9+7])
    for(const v of [center,a,b])assert.deepEqual([...vertices.subarray(v*28+16,v*28+19)],[255,238,221])
  }
})

test('El barrio del reflejo se devuelve tras un rato sin pedirlo y se rehace al volver',()=>{
  const scene=Object.assign(new World(),{city,renderer:{...renderer},tiles:world.tiles,
    landmarks:[],cache:new Map(),reflectionTiles:new Map(),pending:0,bytes:0,frame:1,
    solid:new Mesh(),shade:new Mesh()})
  const before=live.size
  const full=scene.reflected(48,48,Infinity)
  assert.ok(full.length && scene.reflectionTiles.size && live.size>before)
  scene.frame+=599
  assert.equal(scene.dropReflection(),false)
  assert.equal(scene.reflected(48,48,Infinity).length,full.length)
  // Mientras se siga pidiendo no caduca, aunque lleve mucho tiempo hecho.
  scene.frame+=599
  assert.equal(scene.dropReflection(),false)
  assert.equal(scene.reflected(48,48,Infinity).length,full.length)
  scene.frame+=600
  assert.equal(scene.dropReflection(),true)
  assert.equal(scene.reflectionTiles.size,0)
  assert.equal(scene.local,null)
  assert.equal(live.size,before)
  assert.equal(scene.dropReflection(),false)
  assert.equal(scene.reflected(48,48,Infinity).length,full.length)
  // Al ocultar la página basta medio segundo sin uso.
  scene.frame+=29
  assert.equal(scene.dropReflection(30),false)
  scene.frame++
  assert.equal(scene.dropReflection(30),true)
  assert.equal(live.size,before)
})

test('El retrovisor conserva la calle, comparte los búferes de urgencia y termina sin mover el coche',()=>{
  const scene=()=>Object.assign(new World(),{city,renderer:{...renderer},tiles:world.tiles,
    landmarks:[],cache:new Map(),reflectionTiles:new Map(),pending:0,bytes:0,frame:1,
    solid:new Mesh(),shade:new Mesh()})
  const before=live.size,a=scene(),b=scene()
  const full=a.reflected(48,48,Infinity)
  const first=b.reflected(48,48,0)
  assert.equal(first.length,1)
  assert.ok(b.local.pending && b.renderer.neighborhoodPending)
  b.reflected(48,48,0)
  assert.ok(b.reflecting)
  const street=b.build(2,2,0).mesh
  assert.equal(b.reflecting,null)
  let turns=0
  while(b.local.pending && ++turns<10000)b.reflected(48,48,0)
  assert.equal(b.local.pending,0)
  assert.equal(b.pending,0)
  assert.equal(b.renderer.neighborhoodPending,false)
  assert.ok(b.local.objects.includes(first[0]))
  assert.deepEqual(b.local.objects,full)
  b.reflected(592,48,0)
  b.reflected(592,48,0)
  assert.ok(b.reflecting)
  assert.deepEqual(b.reflected(-430,48,Infinity),a.reflected(-430,48,Infinity))
  assert.equal(b.reflecting,null)
  // Si el nuevo plano no se abre, el antiguo sigue sirviendo la calle
  // y los mismos reflejos, incluso si había otra tesela a medio construir.
  b.advance(3,3,2,()=>true)
  assert.ok(b.job)
  b.clearViews()
  assert.ok(!b.job && !b.drafts && !b.local)
  assert.equal(b.bytes,0)
  assert.equal(b.reflectionTiles.size,0)
  assert.ok(!live.has(street))
  assert.deepEqual(b.build(2,2,0).mesh,street)
  assert.deepEqual(b.reflected(-430,48,Infinity),a.reflected(-430,48,Infinity))
  a.dispose();b.dispose()
  assert.equal(live.size,before)
})

test('Solo se presta el tiempo de los reflejos con la cámara quieta y el barrio ya preparado',()=>{
  const here=camera(260,14)
  const scene=Object.assign(new World(),world,{last:here.eye,job:null,cache:new Map(),bytes:0,arrival:0,
    landmarks:[],horizon:{append:()=>0},renderer:{...renderer,supportProbe:true,profile:{near:90,far:245}}})
  const budget=(view,ms=3)=>{
    scene.pending=1
    scene.visible(view,ms)
    return scene.reflectionBudget
  }
  scene.local={pending:1,objects:[]}
  assert.ok(budget(here)>0)
  scene.local.pending=0
  assert.equal(budget(here),0)
  assert.ok(budget(camera(261,14))>0)
  assert.ok(budget(camera(1450,900))>0)
  assert.equal(budget(here,Infinity),Infinity)
  for(const k of scene.cache.keys())scene.evict(k)
})

test('La pintura puede avanzar el barrio con el coche quieto sin dibujar seis caras por paso',()=>{
  let calls=0,draws=0
  const car={x:0,z:0},camera={eye:[0,1,1]}
  const probe={quality:1,neighborhoodPending:true,
    neighborhood(){this.neighborhoodPending=++calls<2;return []},
    gl:{enable(){},disable(){},scissor(){},depthFunc(){},bindFramebuffer(){},clear(){},viewport(){}},
    capture:{use(){},int(){},vec3(){},mat(){}},environment(){},draw(){draws++},
    lastProbe:{...car,time:1,hour:14}}
  const frame=()=>Renderer.prototype.captureSurroundings.call(probe,[],camera,car,1,14)
  frame()
  assert.deepEqual([calls,draws],[1,0])
  // El barrio terminado entra en el reflejo de dos en dos caras.
  frame()
  assert.deepEqual([calls,draws],[2,2])
  frame()
  assert.deepEqual([calls,draws],[3,4])
  frame()
  assert.deepEqual([calls,draws],[4,6])
  frame()
  assert.deepEqual([calls,draws],[4,6])
})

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
test('Durante la carga se prepara una sola versión de cada tesela y se puede empezar a jugar a medio trabajo',()=>{
  const here=camera(48,48)
  const scene=()=>Object.assign(new World(),world,{last:null,job:null,drafts:null,cache:new Map(),bytes:0,
    landmarks:[],horizon:{append:()=>0},renderer:{...renderer,profile:{near:130,far:145}}})
  const first=scene(),calls=[]
  // La ortofoto del HTML puede seguir decodificándose mientras se hace
  // el barrio. No rehacer el fondo ni bloquear la entrada si falla.
  first.city=Object.create(city)
  first.city.map={...city.map,aerial:[]}
  // Solo el atlas normal abre la ortofoto al arrancar; con el ligero se
  // aplaza hasta pedir el mapa y el fondo no la espera.
  first.renderer.layerSize=1024
  let horizon=0
  first.horizon.append=()=>{
    assert.ok(first.cache.get(0)?.mesh)
    assert.equal(first.pending,0)
    return ++horizon===1?1:0
  }
  first.construct=function(x,z,lod,...args){
    calls.push([x,z,lod])
    return world.construct.call(this,x,z,lod,...args)
  }
  const light=scene()
  light.city=first.city
  light.renderer.layerSize=512
  let early=0
  light.horizon.append=()=>(early++,0)
  for(let i=0;i<1000 && !early;i++)light.visible(here,i?2:0,true)
  assert.ok(early>0,'el fondo ligero no espera a la ortofoto')
  assert.ok(light.pending,'y lo empieza con teselas aún pendientes, como un plano sin ortofoto')
  first.visible(here,0,true)
  assert.ok(first.job && first.cache.size===0 && first.pending)
  assert.deepEqual(calls,[[0,0,2]])
  assert.equal(horizon,0)
  for(let i=0;first.pending && i<1000;i++)first.visible(here,2,true)
  assert.equal(first.pending,0)
  assert.equal(horizon,2)
  assert.equal(first.cache.size,calls.length)
  assert.equal(first.cache.get(0).lod,2)
  first.visible(here,0)
  assert.equal(first.pending,0)
  assert.equal(first.cache.size,calls.length)
  const slow=scene()
  slow.visible(here,0,true)
  slow.visible(here,0)
  assert.ok(slow.cache.get(0).mesh)
  for(const w of [first,slow])for(const key of w.cache.keys())w.evict(key)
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
  scene.visible({...here,target:[260,here.target[1],64]},0)
  assert.ok(scene.cache.get(2).mesh,'la calle bajo la cámara se mantiene al girar')
  scene.visible(here,Infinity)
  assert.equal(scene.pending,0)
  assert.equal(scene.job,null)
  assert.ok(!scene.landmarkJob && !scene.horizon.job)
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
