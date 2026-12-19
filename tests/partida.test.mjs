import test from 'node:test'
import assert from 'node:assert/strict'
import { snapshot, restorable, gameKeyFor } from '../src/partida.js'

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

test('de pasajero se guarda a pie junto al vehículo', () => {
  const ride={passenger:{vehicle:{x:70,z:80,yaw:0,bus:true}}}
  // Heading north, the pavement on the right is to the east.
  assert.deepEqual(snapshot(game(ride)).walker,{x:73.6,z:80,yaw:0})
  const saved=snapshot(game({...ride,city:{map,collision:()=>true}}))
  assert.deepEqual(saved.walker,{x:70,z:80,yaw:0})
  assert.equal(saved.drive,false)
  assert.deepEqual(saved.car,{x:10.12,z:-20.46,yaw:.5,lights:true})
})

test('al volante de un Surbus o un taxi se guarda a pie junto al vehículo', () => {
  const bus=snapshot(game({drive:true,goal:{id:9,p:[1,2]},car:{x:1,z:2,yaw:0,bus:true,work:{kind:'bus'}}}))
  assert.equal(bus.drive,false)
  assert.deepEqual(bus.walker,{x:4.6,z:2,yaw:0})
  assert.deepEqual(bus.car,{x:1,z:2,yaw:0,lights:false})
  assert.equal(bus.gps,undefined)
  // Parked and left on foot, the player stays where they walked to.
  const taxi=snapshot(game({car:{x:1,z:2,yaw:0,work:{kind:'taxi'}}}))
  assert.deepEqual(taxi.walker,{x:30,z:40,yaw:1.25})
})

test('en el mirador del Cable Inglés se guarda sobre el tablero', () => {
  const saved=snapshot(game({walker:{x:390,z:725,yaw:.5,onDeck:true}}))
  assert.equal(saved.deck,true)
  const back=restorable(JSON.parse(JSON.stringify(saved)),map)
  assert.equal(back.deck,true)
  assert.equal(back.walker.onDeck,false)
  assert.equal(restorable(snapshot(game()),map).deck,false)
})

test('en la noria se guarda el punto de embarque', () => {
  const saved=snapshot(game({ride:{index:0},outside:{x:5,z:6,yaw:2},walker:{x:9,z:9,yaw:0}}))
  assert.deepEqual(saved.walker,{x:5,z:6,yaw:2})
  assert.equal(saved.drive,false)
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

test('el destino del GPS se conserva', () => {
  const back=extra=>restorable(JSON.parse(JSON.stringify(snapshot(game(extra)))),map)
  assert.deepEqual(back({goal:{id:9,name:'Estadio',p:[1,2]}}).goal,{id:9})
  assert.deepEqual(back({goal:{name:'Calle Real',p:[10.04,-20.06],edges:[1]}}).goal,{name:'Calle Real',p:[10,-20.1]})
  const tour=back({tour:{id:2,index:1},goal:{id:4,p:[1,2]}})
  assert.deepEqual(tour.tour,{id:2,index:1})
  assert.equal(tour.goal,null)
  assert.equal(back({goal:{parked:true,p:[1,2],name:'Mi coche'}}).goal,null)
  assert.equal(back({}).goal,null)
  const saved=snapshot(game())
  assert.equal(restorable({...saved,gps:{place:9999}},map).goal,null)
  assert.equal(restorable({...saved,gps:{tour:2,stop:99}},map).tour,null)
  assert.equal(restorable({...saved,gps:{name:'x',p:[1,'a']}},map).goal,null)
  assert.equal(restorable({...saved,gps:'x'},map).goal,null)
})

test('cada cartografía guarda su propia partida', () => {
  assert.equal(gameKeyFor({source:'osm'}),'almeria.partida.v1.osm')
  assert.notEqual(gameKeyFor({source:'local'}),gameKeyFor({source:'osm'}))
  assert.equal(gameKeyFor({}),'almeria.partida.v1.mapa')
})
