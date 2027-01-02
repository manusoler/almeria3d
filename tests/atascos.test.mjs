import test from 'node:test'
import assert from 'node:assert/strict'
import { Traffic } from '../src/traffic.js'

// Hacia el norte: el frente es −Z.
const coche=(id,x,z,yaw,stuck,extra={})=>({id,x,z,yaw,stuck,style:0,speed:0,...extra})
function calle(cars,yaw=0){
  const traffic=new Traffic({net:{},land:{}})
  traffic.cars=cars
  traffic.sight=()=>({yaw,length:0})
  return traffic
}
const ids=t=>t.cars.map(a=>a.id)

test('Un cruce cerrado se abre retirando un vehículo cada vez y antes si no se ve',()=>{
  const player={x:0,z:0,yaw:0,speed:0}
  const seen=calle([coche(1,0,-12,Math.PI/2,30),coche(2,3,-14,-Math.PI/2,28)])
  assert.equal(seen.easeJam(player,player),false)
  for(const a of seen.cars)a.stuck+=10
  assert.equal(seen.easeJam(player,player),true)
  assert.deepEqual(ids(seen),[2])
  const behind=calle([coche(1,0,12,Math.PI/2,23),coche(2,0,16,Math.PI/2,9)])
  assert.equal(behind.easeJam(player,player),true)
  assert.deepEqual(ids(behind),[2])
})
test('La fila detrás del coche del jugador espera el tiempo que haga falta',()=>{
  const player={x:0,z:0,yaw:0,speed:0}
  const traffic=calle([coche(1,0,6,0,400),coche(2,.2,11.4,0,390),coche(3,0,17,0,380)])
  assert.equal(traffic.easeJam(player,player),false)
  // Si el jugador se baja y deja el coche en otro sitio, ya no abren su fila.
  assert.equal(traffic.easeJam({x:30,z:0},{x:40,z:0,yaw:0}),true)
  assert.deepEqual(ids(traffic),[2,3])
})
test('Se respeta a quien cede el paso, al autobús en parada y al vehículo con el jugador a bordo',()=>{
  const walker={x:0,z:0}, parked={x:50,z:50,yaw:0}
  const traffic=calle([coche(1,0,5,0,99),coche(2,20,0,0,99,{door:1}),coche(3,-20,0,0,99,{carrying:true})])
  assert.equal(traffic.easeJam(walker,parked),false)
  assert.deepEqual(ids(traffic),[1,2,3])
})
test('Una rotonda llena también se deshace',()=>{
  const ring=Array.from({length:12},(_,i)=>{
    const t=i*Math.PI/6
    return coche(i,40+10*Math.sin(t),-10*Math.cos(t),t+Math.PI/2,60)
  })
  const traffic=calle(ring),player={x:0,z:0,yaw:0,speed:0}
  assert.equal(traffic.easeJam(player,player),true)
  assert.equal(traffic.cars.length,11)
})

test('El paso conserva la lista si nadie se retira y, si no, entrega otra con los mismos en su orden',()=>{
  const vistos=[]
  const t={fuera:new Set(),updateAgent(a,dt,player,car,time,walk,scooter){
    vistos.push([a,dt,player,car,time,walk,scooter,this.lista.length])
    return !this.fuera.has(a)
  }}
  const paso=(lista,walk)=>{t.lista=lista;return Traffic.prototype.avanzar.call(t,lista,.1,'p','c',7,walk,'s')}
  const lista=['a','b','c','d','e']
  assert.equal(paso(lista,false),lista)
  assert.deepEqual(vistos.map(v=>v[0]),lista)
  assert.deepEqual(vistos[0],['a',.1,'p','c',7,false,'s',5])
  // La lista recorrida no cambia: durante el paso los demás la consultan entera.
  for(const fuera of [['a'],['e'],['b','d'],['a','b','c','d','e'],['c']]){
    t.fuera=new Set(fuera)
    vistos.length=0
    const queda=paso(lista,true)
    assert.notEqual(queda,lista)
    assert.deepEqual(queda,lista.filter(a=>!t.fuera.has(a)))
    assert.deepEqual(lista,['a','b','c','d','e'])
    assert.deepEqual(vistos.map(v=>v[7]),[5,5,5,5,5])
  }
  assert.deepEqual(paso([],true),[])
})
