import test from 'node:test'
import assert from 'node:assert/strict'
import { M, Mesh } from '../src/mesh.js'
import { catalogue } from '../src/body-spec.js'
import { fleet } from '../src/fleet.js'
import { Surbus } from '../src/surbus.js'
import { articulated, electric, mini, trailer } from '../src/bus-types.js'
import { StreetLights } from '../src/lights.js'
import { lampPose, lampReach, lampSpots } from '../src/faros.js'

// Vértices de las ópticas en las mallas que se dibujan.
function drawn(build){
  const found={front:[],rear:[]}
  build({free(){},update(){},upload(m){
    for(let i=0;i<m.n;i++){
      const kind=m.bytes[i*28+15],key=kind===M.head?'front':kind===M.brake?'rear':null
      if(key)found[key].push([...m.floats.subarray(i*7,i*7+3)])
    }
    return m
  }})
  return found
}
function near(points,{d,side,y},f,name){
  const gap=Math.min(...points.map(p=>Math.hypot(p[0]-side,p[1]-y,p[2]-f*d)))
  assert.ok(gap<.17,name+': la luz queda a '+gap.toFixed(2)+' m de su óptica')
}
test('Las luces de cada coche del garaje y del tráfico salen de sus ópticas',()=>{
  for(const {id,name} of catalogue){
    if(id<0)continue
    const lamps=drawn(r=>fleet(r).load(id,0xffffff)),spots=lampSpots({garage:id})
    near(lamps.front,spots.front,-1,name)
    near(lamps.rear,spots.rear,1,name)
    assert.equal(lampSpots({style:id},false),spots)
  }
})
test('Las luces de los autobuses quedan en el frontal y en la trasera, también en el remolque',()=>{
  for(const [front,rear,bus] of [[mini,mini,{line:1}],[electric,electric,{line:3}],[articulated,trailer,{line:19,articulated:true}]]){
    const spots=lampSpots({bus:true,...bus})
    near(drawn(r=>new Surbus(r).body(front)).front,spots.front,-1,'L'+bus.line)
    near(drawn(r=>new Surbus(r).body(rear)).rear,spots.rear,1,'L'+bus.line)
  }
})
test('Los pilotos del articulado siguen la altura y la inclinación del remolque',()=>{
  const bus={bus:true,line:19,articulated:true,x:0,y:10,z:0,yaw:0,pitch:.06,busAngle:0,trailerY:9.45,trailerPitch:.03}
  const rear=lampPose(bus,false)
  assert.equal(rear.y,9.45)
  assert.equal(rear.pitch,.03)
  assert.equal(lampPose(bus,true),bus)
  // El resplandor cae detrás del remolque, no debajo del autobús.
  assert.ok(Math.abs(lampReach(bus)[2]-(rear.z+lampSpots(bus).rear.d))<.01)
})

function calle(){
  const data=new Map(),scene={
    int(key,value){data.set(key,value)},
    vec4(key,...v){data.set(key,v)}
  }
  const renderer={upload(){return {}},update(g,m){g.data=m.data()}}
  const lights=new StreetLights(renderer)
  function draw(quality,items=[],night=1){
    data.clear()
    renderer.quality=quality
    return lights.prepare(scene,items,{eye:[0,0,0],inside:true},{x:0,z:0},night,[1,0,0],[0,1,0],4)
  }
  return {renderer,data,draw}
}

test('Los focos más próximos conservan el orden en los empates y los demás mantienen su halo',()=>{
  const {renderer,data,draw}=calle()
  const fijas=[153,9,7,-5,5,4,-4,6,-6,3,-3,8,7,12,10,13,16,19,154].map((x,i)=>[x,i+1,0,.7])
  const boyas=[[1,.6,0,.81],[93,.5,0,.6],[215,.1,0,.9],[216,.5,0,.43]]
  renderer.lightSources=()=>fijas
  const fuentes=[...fijas.slice(0,-1),boyas[0]].sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))
  for(const q of [3,0,2,1]){
    const result=draw(q,[{lights:boyas}])
    const n=4+q*4
    assert.equal(data.get('uLampCount'),n)
    for(let i=0;i<n;i++)assert.deepEqual(data.get('uLamp['+i+']'),fuentes[i])
    assert.equal(data.get('uTrafficCount'),0)
    assert.equal(data.size,n+2)
    assert.ok(result.blend)
    assert.equal(result.mesh.data.indices.length,6*(fijas.length-1+3))
  }
  assert.equal(draw(0,[{lights:boyas}],0),null)
  assert.equal(data.get('uLampCount'),0)
  renderer.lightSources=()=>[]
  assert.equal(draw(0),null)
  assert.equal(data.size,2)
})

test('Desde el aire las farolas se piden y se recortan alrededor del punto mirado',()=>{
  const data=new Map(),scene={int(k,v){data.set(k,v)},vec4(k,...v){data.set(k,v)}}
  const pedidas=[]
  // Una farola junto a la calle mirada y otra junto a la cámara, a 300 m.
  const renderer={quality:1,upload(){return {}},update(g,m){g.data=m.data()},
    lightSources(x,z){pedidas.push([x,z]);return [[300,8,10,.7],[5,8,0,.7]]}}
  const lights=new StreetLights(renderer)
  const ver=camera=>lights.prepare(scene,[],camera,{x:0,z:0},1,[1,0,0],[0,1,0],4)
  const aereo=ver({eye:[0,200,0],target:[300,0,0],aerial:true,inside:true})
  assert.deepEqual(pedidas.pop(),[300,0])
  assert.equal(data.get('uLampCount'),1)
  assert.deepEqual(data.get('uLamp[0]'),[300,8,10,.7])
  assert.equal(aereo.mesh.data.indices.length,6)
  // A pie o en coche sigue mandando la posición del ojo.
  ver({eye:[0,2,0],target:[300,0,0],inside:true})
  assert.deepEqual(pedidas.pop(),[0,0])
  assert.deepEqual(data.get('uLamp[0]'),[5,8,0,.7])
})

test('El halo mira a la cámara y se adelanta hacia el ojo en cada esquina',()=>{
  const {renderer,draw}=calle()
  renderer.lightSources=()=>[[0,0,-10,1]]
  const {vertices,indices}=draw(0).mesh.data
  const v=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  assert.deepEqual([...indices],[0,1,2,0,2,3])
  for(const [i,[x,y]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
    assert.equal(v[7*i],Math.fround(1.12*x))
    assert.equal(v[7*i+1],Math.fround(1.12*y))
    assert.equal(v[7*i+2],Math.fround(-9.86))
    assert.equal(vertices[28*i+14],127)
    assert.equal(vertices[28*i+15],M.lampGlow)
  }
})

test('Las piezas de cada vehículo comparten un haz y una pareja de halos',()=>{
  const {draw,data}=calle()
  const cars=[72,15,12,140,11,73,9,7,141].map((z,i)=>({x:0,y:i,z,yaw:0,style:1}))
  const items=cars.flatMap(vehicle=>[{vehicle},{vehicle},{vehicle}])
  for(const q of [0,3,1]){
    const result=draw(q,items),k=q+2
    assert.equal(data.get('uTrafficCount'),k)
    const queue=[...cars].sort((a,b)=>a.z-b.z)
    for(let i=0;i<k;i++){
      const c=queue[i]
      assert.deepEqual(data.get('uTraffic['+i+']'),[0,c.y,c.z,0])
    }
    assert.equal(result.mesh.data.indices.length,(cars.length-1)*2*6)
  }
  assert.equal(draw(3,[]),null)
  assert.equal(data.get('uTrafficCount'),0)
})
