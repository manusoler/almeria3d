import test from 'node:test'
import assert from 'node:assert/strict'
import { fleet } from '../src/fleet.js'
import { M, STRIDE } from '../src/mesh.js'
import { pose } from '../src/math.js'
import { ParkedCars } from '../src/parking.js'
import { vehiclePaints } from '../src/props.js'
import { TrafficView } from '../src/traffic.js'

function renderer(){
  return {quality:0,uploads:0,upload(m){
    this.uploads++
    const {vertices,indices}=m.data()
    return {vertices:Buffer.from(vertices),indices:Buffer.from(new Uint8Array(indices.buffer,indices.byteOffset,indices.byteLength))}
  }}
}

function sameModel(a,b){
  assert.deepEqual(a.spec,b.spec)
  for(const key of ['body','parked','pane','driver','wheels']){
    assert.ok(a[key].vertices.equals(b[key].vertices),key+' conserva los vértices y materiales')
    assert.ok(a[key].indices.equals(b[key].indices),key+' conserva las caras')
  }
}

test('La primera carrocería se puede terminar al instante o por partes sin subir piezas provisionales',()=>{
  const color=vehiclePaints[4],direct=fleet(renderer()).load(4,color)
  for(const steps of [1,3,12]){
    const r=renderer(),bank=fleet(r)
    bank.approach(4,color,1)
    bank.prime(false)
    assert.equal(bank.draft,null)
    for(let i=0;i<steps;i++){
      bank.approach(4,color,1)
      bank.prime(true)
    }
    assert.equal(!!bank.draft.work,steps<12)
    assert.equal(r.uploads,0)
    const model=bank.load(4,color)
    assert.equal(bank.draft,null)
    sameModel(model,direct)
    const n=r.uploads
    bank.approach(4,color,1)
    assert.equal(bank.next,-1)
    assert.equal(bank.load(4,color),model)
    assert.equal(r.uploads,n)
  }
  const lamps=[M.head,M.brake,M.reverse,M.blinkerL,M.blinkerR]
  const found=new Set()
  for(let i=15;i<direct.body.vertices.length;i+=STRIDE){
    const mat=direct.body.vertices[i]
    if(lamps.includes(mat))found.add(mat)
    assert.equal(direct.parked.vertices[i],lamps.includes(mat)?M.metal:mat)
  }
  assert.ok(found.has(M.head) && found.has(M.brake))
})

test('Solo se prepara el modelo más próximo y el taxi con pasaje sigue teniendo su propio interior',()=>{
  const bank=fleet(renderer()),color=vehiclePaints[9]
  bank.approach(7,vehiclePaints[7],3)
  bank.prime(true)
  const body=bank.draft.m
  bank.approach(12,color,2)
  bank.approach(3,vehiclePaints[3],3)
  bank.prime(true)
  assert.equal(bank.draft.m,body)
  assert.equal(bank.draft.style,12)
  const taxi=bank.load(12,color,true)
  assert.equal(taxi.spec.occupied,true)
  const parked=bank.load(12,color)
  assert.equal(parked.spec.licence,'132')
  assert.equal(parked.spec.occupied,false)
  sameModel(parked,fleet(renderer()).load(12,color))
  assert.equal(bank.models[7],undefined)
  bank.approach(13,color,1)
  bank.prime(true)
  bank.discard()
  assert.equal(bank.draft,null)
  assert.equal(bank.load(12,color),parked)
})

test('Al acercarse a una plaza se respeta el umbral de detalle y se reutiliza la matrícula',()=>{
  const r=renderer(),cars=new ParkedCars(r,{}),bank=cars.fleet
  const car=Object.freeze({x:0,z:-20,variant:4,model:pose(0,0,-20),box:[0,1,-20,2,1,2]})
  const view=(z,previous,dz=-1)=>{
    const items=[]
    cars.draw(items,[car],[0,2,z],0,dz,.4,null,[0,2,previous])
    return items
  }
  view(0,0)
  view(0,-1)
  view(0,1,1)
  view(5,6)
  assert.equal(bank.next,-1)
  assert.equal(view(0,1)[0].mesh,cars.close[4])
  assert.equal(bank.next,4)
  bank.prime(true)
  assert.equal(view(-4.7,-4.6)[0].mesh,cars.close[4])
  const near=view(-4.9,-4.7)
  assert.equal(near[0].mesh,bank.models[4].parked)
  assert.equal(bank.numbers.size,1)
  const uploads=r.uploads
  assert.equal(view(-5,-4.9)[1].mesh,near[1].mesh)
  assert.equal(r.uploads,uploads)
})

test('El tráfico comparte turno con los aparcamientos y solo anticipa coches que se acercan',()=>{
  const r=renderer(),traffic=new TrafficView(r,{}),bank=traffic.fleet
  const car=Object.freeze({x:0,y:0,z:-28,yaw:Math.PI,speed:5,style:1})
  const player={x:0,z:0,speed:0,yaw:0}
  const camera={eye:[0,1,0],yaw:0}
  const draw=(v,p=player,cam=camera)=>{
    const items=[]
    const scene={enabled:true,city:{vendors:[]},cars:[v],riders:{list:[]},strollers:{list:[]},peds:[]}
    traffic.draw(items,scene,p,0,cam)
    return items
  }
  draw({...car,yaw:0})
  draw({...car,z:-33})
  draw({...car,hire:true})
  draw(car,player,{...camera,aerial:true})
  draw(car,{...player,vx:0,vz:6})
  assert.equal(bank.next,-1)
  const n=r.uploads
  assert.equal(draw(car)[0].mesh,traffic.bodies[1])
  assert.equal(bank.next,1)
  bank.prime(true)
  assert.equal(r.uploads,n)
  const near=draw({...car,z:-23})
  assert.equal(near[0].mesh,bank.models[1].body)
  assert.equal(new ParkedCars(r,{}).fleet,bank)
  draw({...car,yaw:0,style:9,modelId:13},{...player,yaw:Math.PI,travel:0,speed:10})
  assert.equal(bank.next,13)
})

test('Dos coches cruzan juntos el límite de detalle aunque solo se haya adelantado una pieza',()=>{
  const r=renderer(),bank=fleet(r)
  const people={draw(items,p,style,time){items.push({pedestrian:p,time})}}
  const view=new TrafficView(r,people),player={x:0,z:0,speed:0,yaw:0}
  const camera={eye:[0,1,0],yaw:0}
  const a={x:0,y:0,z:-24,yaw:Math.PI,speed:9,style:4}
  const b={...a,x:3,style:7}
  const ped={x:0,z:-84.01,style:2}
  const traffic={enabled:true,city:{vendors:[]},cars:[b,a],riders:{list:[]},strollers:{list:[]},peds:[ped]}
  function draw(time){
    const items=[]
    view.draw(items,traffic,player,time,camera)
    return items
  }
  const far=draw(0)
  assert.equal(bank.next,a.style)
  assert.ok(!far.some(item=>item.pedestrian))
  for(const v of traffic.cars)assert.equal(far.find(item=>item.vehicle===v).mesh,view.bodies[v.style])
  bank.prime(true)
  assert.ok(bank.draft.work)
  // Los dos entran en los 24 m en el mismo paso de 1/30 s.
  a.z=b.z=-23.7
  ped.z=-83.97
  const near=draw(1/30)
  assert.equal(bank.draft,null)
  for(const v of traffic.cars){
    const model=bank.models[v.style]
    assert.equal(near.find(item=>item.vehicle===v).mesh,model.body)
    assert.equal(near.filter(item=>item.vehicle===v && item.mesh===model.wheels).length,4)
  }
  assert.equal(near.find(item=>item.pedestrian===ped).time,1/30)
  traffic.enabled=false
  assert.deepEqual(draw(2/30),[])
})

test('Los de doble fila mantienen ambas luces de emergencia en los tres niveles de detalle',()=>{
  const cars=new ParkedCars(renderer(),{})
  for(const d of [8,28,58]){
    const car={x:0,z:-d,variant:4,model:pose(0,0,-d),box:[0,1,-d,2,1,2]}
    const items=[]
    cars.draw(items,[{...car,hazards:true}],[0,2,0],0,-1,.4)
    const [primero]=items,mat=new Set()
    assert.deepEqual(primero.tint,[2,2,1,0])
    for(let i=15;i<primero.mesh.vertices.length;i+=STRIDE)mat.add(primero.mesh.vertices[i])
    assert.ok(mat.has(M.blinkerL) && mat.has(M.blinkerR))
    const otros=[]
    cars.draw(otros,[car],[0,2,0],0,-1,.4)
    assert.equal(otros[0].tint,undefined)
    if(d>15)assert.equal(otros[0].mesh,primero.mesh)
  }
})
