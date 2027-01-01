import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { Traffic } from '../src/traffic.js'
import { fallbackMap } from '../src/almeria.js'

// Hacia el norte: el frente es −Z. Una manzana entre z=−60 y z=−40.
const manzana=(x,z)=>z<-40 && z>-60 && Math.abs(x)<30?{}:null
function calle(yaw=0,length=0,buildingAt=()=>null){
  const traffic=new Traffic({net:{},land:{},buildingAt})
  traffic.sight=()=>({yaw,length})
  return traffic
}
const coche=(x,z,extra={})=>({x,z,yaw:0,speed:5,dist:20,stuck:0,...extra})
const player={x:0,z:0}

test('Un coche está a la vista delante de la cámara, cerca y sin una manzana que lo tape',()=>{
  const libre=calle()
  assert.equal(libre.aLaVista(coche(0,-90),player),true)
  assert.equal(libre.aLaVista(coche(40,-90),player),true)
  assert.equal(libre.aLaVista(coche(0,90),player),false)
  assert.equal(libre.aLaVista(coche(0,-151),player),false)
  // La cámara de seguimiento queda detrás del jugador.
  assert.equal(calle(0,6.7).aLaVista(coche(0,-145),player),false)
  assert.equal(calle(Math.PI).aLaVista(coche(0,90),player),true)
  const tapada=calle(0,6.7,manzana)
  assert.equal(tapada.aLaVista(coche(0,-90),player),false)
  assert.equal(tapada.aLaVista(coche(0,-30),player),true)
  // Basta con que asome el morro por la esquina.
  assert.equal(tapada.aLaVista(coche(33,-45,{yaw:Math.PI/2}),player),true)
  assert.equal(tapada.aLaVista(coche(25,-64,{yaw:Math.PI/2}),player),false)
  // Sin cámara se conserva el comportamiento anterior.
  const sin=new Traffic({net:{},land:{}})
  assert.equal(sin.aLaVista(coche(0,-90),player),false)
})

test('La retirada de un turismo a la vista se aplaza detenido y con un tope',()=>{
  const traffic=calle(),a=coche(0,-60)
  assert.equal(traffic.retiene(a,player,.5),true)
  assert.equal(a.speed,0)
  assert.equal(a.dist,17.5)
  assert.ok(a.braking)
  let n=1
  while(traffic.retiene(a,player,.5))n++
  assert.equal(n,24)
  assert.equal(traffic.retiene(coche(0,60),player,.5),false)
  assert.equal(traffic.retiene(coche(0,-60,{bus:true}),player,.5),false)
  assert.equal(traffic.retiene(coche(0,-60,{hire:{}}),player,.5),false)
  assert.equal(new Traffic({net:{},land:{}}).retiene(coche(0,-60),player,.5),false)
})

const city=new City(fallbackMap())
// Recorre una avenida y anota dónde nace cada turismo.
function paseo(yaw){
  const traffic=new Traffic(city)
  if(yaw!=null)traffic.sight=()=>({yaw,length:6.7})
  // Junto al punto de partida del plano aproximado.
  const player={x:1721.8,z:-137,yaw:0,speed:0}
  traffic.reset(player)
  const vistos=new Set(traffic.cars),nuevos=[]
  for(let i=0;i<120;i++){
    // Vaciar la calle obliga a reponer coches en cada pasada.
    if(i%4===0)traffic.cars=traffic.cars.filter(a=>a.bus)
    traffic.populate(player,false)
    for(const a of traffic.cars)if(!vistos.has(a)){
      vistos.add(a)
      nuevos.push({x:a.x,z:a.z,yaw:a.yaw,bus:a.bus})
    }
  }
  return {traffic,player,nuevos}
}

test('Los turismos nacen fuera del encuadre sin vaciar la calle y con el mismo resultado en cada pasada',()=>{
  const yaw=.6
  const antes=paseo(),ahora=paseo(yaw)
  const mira=new Traffic(city)
  mira.sight=()=>({yaw,length:6.7})
  const visibles=r=>r.nuevos.filter(a=>!a.bus && mira.aLaVista(a,r.player)).length
  // Sin la comprobación nacían coches delante: la escena sirve de contraste.
  assert.ok(visibles(antes)>5,'contraste '+visibles(antes))
  assert.equal(visibles(ahora),0)
  assert.ok(ahora.nuevos.length>=antes.nuevos.length*.8,ahora.nuevos.length+' de '+antes.nuevos.length)
  assert.deepEqual(paseo(yaw).nuevos,ahora.nuevos)
})
