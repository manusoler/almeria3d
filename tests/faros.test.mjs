import test from 'node:test'
import assert from 'node:assert/strict'
import { M, Mesh } from '../src/mesh.js'
import { catalogue } from '../src/body-spec.js'
import { fleet } from '../src/fleet.js'
import { Surbus } from '../src/surbus.js'
import { articulated, electric, mini, trailer } from '../src/bus-types.js'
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
