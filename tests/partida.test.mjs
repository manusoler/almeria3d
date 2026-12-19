import test from 'node:test'
import assert from 'node:assert/strict'
import { snapshot, restorable } from '../src/partida.js'

const map={source:'osm',date:'2026-12-17',roads:new Array(7)}
const game=extra=>({city:{map},drive:false,view:1,distanceDriven:1234.6,distanceWalked:80.2,distanceScooted:0,
  car:{x:10.123,z:-20.456,yaw:.5,lights:true},walker:{x:30,z:40,yaw:1.25},...extra})

test('la partida guarda la posición a pie y la del coche', () => {
  const saved=snapshot(game())
  assert.deepEqual(saved.car,{x:10.12,z:-20.46,yaw:.5,lights:true})
  assert.deepEqual(saved.walker,{x:30,z:40,yaw:1.25})
  const again=restorable(JSON.parse(JSON.stringify(saved)),map,3)
  assert.equal(again.drive,false)
  assert.equal(again.player,again.walker)
  assert.equal(again.car.color,3)
  assert.equal(again.view,1)
  assert.equal(again.distanceDriven,1235)
  assert.equal(restorable(snapshot(game({drive:true})),map).player.x,10.12)
})

test('dentro de un edificio se guarda la puerta de la calle', () => {
  const saved=snapshot(game({room:{},outside:{x:5,z:6,yaw:2}}))
  assert.deepEqual(saved.walker,{x:5,z:6,yaw:2})
})

test('no se guarda al ir de pasajero, en la noria o con un vehículo de servicio', () => {
  assert.equal(snapshot(game({passenger:{}})),null)
  assert.equal(snapshot(game({ride:{}})),null)
  assert.equal(snapshot(game({car:{x:1,z:2,yaw:0,bus:true}})),null)
  assert.equal(snapshot(game({car:{x:1,z:2,yaw:0,work:{kind:'taxi'}}})),null)
  assert.equal(snapshot(game({walker:{x:1,z:2,yaw:0,onDeck:true}})),null)
  assert.equal(snapshot(game({walker:{x:NaN,z:2,yaw:0}})),null)
})

test('una partida de otro mapa o dañada se descarta', () => {
  const saved=snapshot(game())
  assert.equal(restorable(saved,{...map,date:'2027-01-01'}),null)
  assert.equal(restorable(null,map),null)
  assert.equal(restorable('x',map),null)
  assert.equal(restorable({...saved,walker:{x:'a',z:1,yaw:0}},map),null)
  assert.equal(restorable({...saved,car:{x:1e9,z:1,yaw:0}},map),null)
  assert.equal(restorable({...saved,driven:-5,view:9},map).distanceDriven,0)
  assert.equal(restorable({...saved,view:9},map).view,0)
})
