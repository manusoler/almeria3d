import test from 'node:test'
import assert from 'node:assert/strict'
import { CheckpointClock, snapshot, restorable, gameKeyFor, readGame, writeGame } from '../src/partida.js'

const map={source:'osm',date:'2026-12-17',roads:new Array(7)}
const game=extra=>({city:{map},drive:false,view:1,distanceDriven:1234.6,distanceWalked:80.2,distanceScooted:0,
  car:{x:10.123,z:-20.456,yaw:.5,lights:true},walker:{x:30,z:40,yaw:1.25},...extra})

function storage(){
  const data=new Map()
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
}

test('el HTML portátil recupera la partida de la pestaña si falta la persistente',()=>{
  const env={location:{protocol:'file:'},localStorage:storage(),sessionStorage:storage()}
  const key=gameKeyFor(map),saved=snapshot(game())
  assert.ok(writeGame(key,JSON.stringify(saved),env))
  env.localStorage=storage()
  assert.deepEqual(readGame(key,env),saved)
  assert.equal(restorable(readGame(key,env),map).player.x,30)
  assert.equal(readGame(gameKeyFor({source:'local'}),env),null)
  const other=snapshot(game({drive:true}))
  env.localStorage.setItem(key,JSON.stringify(other))
  assert.deepEqual(readGame(key,env),other)
})

test('la copia de pestaña no oculta un bloqueo del guardado permanente',()=>{
  const denied={getItem(){throw Error()},setItem(){throw Error()}}
  const env={location:{protocol:'file:'},localStorage:denied,sessionStorage:storage()}
  const key=gameKeyFor(map),saved=snapshot(game())
  assert.equal(writeGame(key,JSON.stringify(saved),env),false)
  assert.deepEqual(readGame(key,env),saved)
  env.sessionStorage.setItem(key,'{')
  assert.equal(readGame(key,env),null)
  env.sessionStorage=denied
  assert.equal(readGame(key,env),null)
  env.localStorage=storage()
  assert.ok(writeGame(key,JSON.stringify(saved),env))
  assert.deepEqual(readGame(key,env),saved)
})

test('la web utiliza solo el guardado permanente',()=>{
  const env={location:{protocol:'https:'},localStorage:storage(),sessionStorage:storage()}
  const key=gameKeyFor(map),saved=snapshot(game())
  env.sessionStorage.setItem(key,'{}')
  assert.equal(readGame(key,env),null)
  assert.ok(writeGame(key,JSON.stringify(saved),env))
  assert.deepEqual(readGame(key,env),saved)
  assert.equal(env.sessionStorage.getItem(key),'{}')
})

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

test('El coche en movimiento guarda cada segundo y al detenerse. El resto sigue a doce segundos',t=>{
  t.mock.method(performance,'now',()=>0)
  const seconds=[]
  const clock=new CheckpointClock(()=>seconds.push(clock.seconds))
  for(let i=1;i<=25;i++)clock.tick(i>=4 && i<8,60)
  assert.deepEqual(seconds,[4,5,6,7,8,12,24])
})

test('Una pausa aislada de 47,8 ms al conducir no deja cuatro segundos sin guardar',t=>{
  let time=0
  t.mock.method(performance,'now',()=>time)
  const seconds=[]
  const clock=new CheckpointClock(()=>{
    const s=clock.seconds
    seconds.push(s)
    time+=s===2?47.8:.7
    return true
  })
  for(let i=1;i<=7;i++)clock.tick(true,30)
  assert.deepEqual(seconds,[1,2,3,4,5,6,7])
})

test('Un bloqueo o dos escrituras lentas seguidas espacian los intentos hasta que se recupera el almacén',t=>{
  let time=0
  t.mock.method(performance,'now',()=>time)
  const seconds=[]
  const clock=new CheckpointClock(()=>{
    const s=clock.seconds
    seconds.push(s)
    if(s<3 || s>=11)time+=25
    return s!==6
  })
  for(let i=1;i<=13;i++)clock.tick(true,i<11?60:30)
  assert.deepEqual(seconds,[1,2,6,10,11,12,13])
  const blocked=new CheckpointClock(()=>false)
  for(let i=1;i<=12;i++)blocked.tick(true)
  assert.equal(blocked.next,13)
  blocked.tick(false)
  assert.equal(blocked.next,17)
})
