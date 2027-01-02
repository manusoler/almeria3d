import { checkDistricts } from './recorridos-barrios.mjs'
import { comprobarManiobras } from './maniobras.mjs'
import { checkTrenTuristico } from './tren-turistico.mjs'
import { checkCentrosComerciales } from './centros-comerciales.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { districtRooms } from '../src/rooms.js'
import { Simulation, at, deckAt } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { cablePath, fallbackMap, places, destination } from '../src/almeria.js'
import { along, angle, distance, heading, offset } from '../src/math.js'
import { roadFromTags } from '../src/geo.js'
import { Network, routeProgress } from '../src/network.js'
import { courtPoint } from '../src/baloncesto.js'
import { People } from '../src/people.js'

const city=new City(fallbackMap())
const renderer={upload:m=>({bytes:m.n*28+m.count*4,count:m.count}),free(){},quality:1,width:1280,height:720,profile:{near:110,far:350}}
const world=new World(city,renderer)
const tick=(s,seconds,keys,n=60)=>{
  for(let i=0;i<Math.round(seconds*n);i++)s.update(1/n,keys)
}
const finite=p=>Object.values(p).filter(v=>typeof v==='number').every(Number.isFinite)
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
test('The local map has a connected pedestrian and driving network',()=>{
  const {net}=city
  assert.ok(net.streets.length>=85)
  assert.ok(net.edges.reduce((n,e)=>n+e.len,0)>300000)
  const sim=new Simulation(city)
  assert.equal(sim.location.name,'Carrefour Almería')
  const origin=at(sim.player)
  for(const drive of [true,false]){
    for (const p of places){
      const route=net.route(origin,destination(p,drive),drive)
      assert.ok(route,p.name+' '+drive)
      assert.ok(route.total<18000)
      assert.ok(net.route(destination(p,drive),origin,drive),p.name+' vuelta '+drive)
      assert.equal(route.points.length,route.lengths.length)
      assert.ok(route.points.every(q=>q.every(Number.isFinite)))
      close(routeProgress(route,...route.points[0]).left,route.total)
    }
  }
})
test('No static object, landmark, building or water blocks a local street centreline',()=>{
  for(const e of city.net.edges){
    const steps=Math.ceil(e.len/1.45)
    for(let i=0;i<=steps;i++){
      const p=along(e.a,e.b,i/steps),blocked=city.collision(...p,e.road.foot?.34:.925)
      if(blocked)assert.fail(e.road.name+' '+e.id+' '+p+' '+blocked)
    }
  }
})
test('GPS respects one-way traffic, pedestrian access, and unconnected overpasses',()=>{
  const way=(points,hw='residential',tags={})=>roadFromTags({highway:hw,...tags},points)
  const net=new Network({source:'osm',roads:[
    way([[0,0],[0,-40]],'secondary',{oneway:'yes'}),
    way([[0,-40],[37,-40],[37,0],[0,0]]),
    way([[0,-40],[0,-50]],'footway'),
    way([[-60,-30],[90,-30]],'primary',{bridge:'yes'})
  ]})
  const a=[0,-33],b=[0,-8]
  close(net.route(a,b,false).total,25)
  close(net.route(b,a,true).total,25)
  close(net.route(a,b,true).total,129)
  const mismo=net.route([0,-8.004],b,true)
  close(mismo.total,0)
  assert.equal(mismo.points.length,1)
  assert.equal(mismo.edges.length,0)
  close(net.route([0,-8.11],b,true).total,153.89)
  assert.equal(net.route([35,-30],[0,0],true),null)
  close(net.route(b,[0,-49],false).total,41)
})
test('Fast travel reaches all destinations, both by car and on foot',()=>{
  const sim=new Simulation(city)
  for(const p of places)for(const drive of [true,false]){
    assert.equal(sim.visit(p,drive),true,p.name)
    assert.equal(sim.drive,drive)
    assert.ok(distance(at(sim.player),destination(p,drive))<185,p.name)
    if(sim.walker.onDeck && !drive){
      const deck=deckAt(...at(sim.player))
      assert.ok(!deck.outside && deck.d<deck.width)
      close(sim.player.y,deck.y)
    }else assert.equal(city.collision(...at(sim.player),drive?.87:.313),null,p.name)
    if(!drive)assert.ok(sim.walker.onDeck || !sim.touchCar(...at(sim.player)),p.name)
    for(const aspect of [.52,1,1.77,2.38]){
      for(let view=0;view<3;view++){
        const cam=sim.viewpoint(.017,aspect)
        assert.ok([...cam.eye,...cam.target,cam.fov].every(Number.isFinite))
        sim.changeCamera()
      }
    }
    tick(sim,.1,{})
    assert.ok(finite(sim.player),p.name)
  }
  assert.equal(sim.found.size,places.length)
})
test('Braking, leaving a moving vehicle, boarding and reversing work in sequence',()=>{
  const events=[],sim=new Simulation(city,{event:name=>events.push(name)})
  sim.interact();tick(sim,1.35,{})
  const p=at(sim.car)
  tick(sim,1.9,{forward:1})
  assert.ok(distance(p,at(sim.car))>10)
  assert.ok(sim.car.speed>10)
  sim.interact();assert.equal(sim.exitRequested,true)
  tick(sim,2,{})
  assert.equal(sim.drive,false);assert.equal(sim.car.speed,0)
  assert.equal(sim.nearCar,true)
  sim.interact();assert.equal(sim.drive,true)
  tick(sim,1,{forward:-1})
  assert.ok(sim.car.speed<0 && sim.car.gear===-1)
  tick(sim,1,{brake:true})
  close(sim.car.speed,0)
  assert.equal(events.filter(e=>e==='door').length,3)
})
test('Walking controls, jumping, sprinting, and vehicle recovery',()=>{
  const sim=new Simulation(city)
  const origin=at(sim.player)
  sim.jump();tick(sim,.32,{forward:1})
  assert.ok(sim.walker.jump>.58)
  tick(sim,1.68,{forward:1})
  close(sim.walker.jump,0)
  assert.ok(distance(at(sim.player),origin)>3.7)
  const pos=at(sim.player)
  tick(sim,2,{forward:1,run:true})
  assert.ok(distance(at(sim.player),pos)>10)
  const yaw=sim.camera.yaw
  tick(sim,.5,{turn:1})
  assert.ok(Math.abs(angle(sim.camera.yaw-yaw))>.86)
  sim.recover()
  assert.ok(sim.toCar<55 || sim.drive)
  assert.ok(!city.collision(...at(sim.car),.75))
})
test('Steering changes heading at speed, and frame subdivision is stable',()=>{
  const slow=new Simulation(city),fast=new Simulation(city)
  slow.interact();fast.interact()
  const yaw=slow.car.yaw
  tick(slow,.95,{forward:1,right:.42},20)
  tick(fast,.95,{forward:1,right:.42},120)
  assert.ok(slow.car.yaw-yaw>.1)
  close(slow.car.speed,fast.car.speed,.02)
  assert.ok(distance(at(slow.car),at(fast.car))<.035)
  for(const sim of [slow,fast]){
    tick(sim,2.45,{forward:1})
    assert.ok(!city.collision(...at(sim.car),.855))
  }
})
test('Day/night, route progress, discovery and arrival events are independent',()=>{
  const events=[],sim=new Simulation(city,{event:(event)=>events.push(event)})
  sim.cycle=true;sim.hour=23.999
  sim.target(places[3])
  assert.ok(sim.route?.points.length>2)
  sim.travel(...places[3].access,false)
  tick(sim,.7,{})
  assert.ok(events.includes('arrived'))
  assert.ok(events.includes('discover'))
  assert.equal(sim.goal,null)
  assert.ok(sim.hour<1)
  assert.ok(sim.found.has(3))
})
test('The Cable Inglés deck has guardrails, changing elevation, and an exit',()=>{
  const s=new Simulation(city)
  s.visit(places[1],false)
  assert.equal(s.walker.onDeck,true)
  s.interact();assert.equal(s.walker.onDeck,false)
  s.visit(places[1],false)
  tick(s,1.8,{right:1,run:true})
  assert.ok(deckAt(...at(s.walker)).d<=3.43)
  s.visit(places[1],false)
  for(let i=1;i<cablePath.length;i++){
    const p=cablePath[i]
    for(let n=0;n<2000 && distance(at(s.walker),p)>1.1;n++){
      s.camera.yaw=heading(at(s.walker),p)
      s.update(1/40,{forward:1,run:true})
    }
    assert.ok(distance(at(s.walker),p)<1.15,'deck '+i)
    close(s.walker.y,p[2],.14)
  }
  close(s.walker.y,17)
  const length=cablePath.slice(1).reduce((sum,p,i)=>sum+distance(cablePath[i],p),0)
  close(length,542,.1)
  s.camera.yaw=heading(cablePath.at(-2),cablePath.at(-1))
  tick(s,3,{forward:1,run:true})
  const d=deckAt(...at(s.walker))
  assert.ok(!d.outside && distance(at(s.walker),cablePath.at(-1))<2)
  s.visit(places[1],false)
  s.target(places[33])
  assert.ok(s.route.deck)
  close(s.route.total,530,.38)
  assert.ok(s.visit(places[33],false) && s.walker.onDeck)
  assert.ok(s.routeTo(places[1]).total>520)
})
test('Traffic is deterministic, stays finite through junctions and respects disabling',()=>{
  const a=new Traffic(city),b=new Traffic(city)
  const sim=new Simulation(city,{traffic:a})
  b.reset(sim.player)
  assert.ok(a.cars.length && a.peds.length)
  assert.deepEqual(a.cars.map(at),b.cars.map(at))
  for(let i=0;i<800;i++){
    sim.update(.03,{})
    for(const o of a.cars.concat(a.peds))assert.ok(finite(o))
  }
  a.enabled=false;a.reset(sim.player)
  assert.equal(a.cars.length+a.peds.length,0)
  assert.equal(a.hitCar(...at(sim.player),1.25),false)
})
test('Moving to another district refreshes a bounded tile cache',()=>{
  const sim=new Simulation(city)
  for(const p of [places[4],places[0],places[8],places[14]]){
    sim.visit(p,true)
    const items=world.visible(sim.viewpoint(.1),12)
    assert.ok(items.length>2)
    assert.ok(world.bytes>0)
    assert.ok(world.bytes<205*1048576)
  }
})
// Las pruebas de barrio también consultan las mallas de este mundo.
test.after(()=>{
  world.dispose()
  assert.equal(world.bytes,0)
})

test('An imported passage keeps the sides of the building and an overhead slab',async()=>{
  const {emptyMap,addWay}=await import('../src/geo.js')
  const {Mesh}=await import('../src/mesh.js')
  const {drawBuilding}=await import('../src/buildings.js')
  const data=emptyMap('osm')
  const box=[[880,42],[900,42],[900,56],[880,56],[880,42]]
  addWay(data,{highway:'residential',tunnel:'building_passage'},[[890,25],[890,48],[890,62]])
  addWay(data,{building:'yes',height:'12.3'},box)
  addWay(data,{natural:'water'},[[885,23],[900,23],[900,32],[885,32],[885,23]])
  const city=new City(data)
  for(let z=25;z<=62;z+=.37)assert.equal(city.collision(890,z,.94),null)
  assert.ok(city.buildingAt(890,49,.33,5))
  assert.ok(city.buildingAt(886,49,.33))
  const mesh=new Mesh()
  drawBuilding(mesh,city.buildings[0],city,true)
  assert.ok(mesh.count>60)
  for(let i=0;i<mesh.n;i++)for(const p of [0,1,2,5,6])assert.ok(Number.isFinite(mesh.floats[i*7+p]))
})
test('Imported roads keep priority over custom landmark footprints',async()=>{
  const {emptyMap,addWay}=await import('../src/geo.js')
  const {landmarks}=await import('../src/city.js')
  const map=emptyMap('osm')
  for(const {x,z,rx} of landmarks) {
    addWay(map,{highway:'secondary',name:'Calle de ensayo'},[[x-rx-14,z],[x+rx+14,z]])
  }
  const city=new City(map)
  const next=new World(city,{...renderer})
  for(const e of city.net.edges)for(let i=0;i<e.len;i+=.57) {
    const p=along(e.a,e.b,i/e.len)
    const blocked=city.collision(...p,.925)
    if(blocked)assert.fail(e.id+' at '+p+' '+blocked)
  }
  next.dispose()
})

test('GPS gives named left and right instructions and updates distance to the next turn',async()=>{
  const {nextTurn}=await import('../src/network.js')
  const road=(name,p)=>roadFromTags({highway:'residential',name},p)
  const data={source:'osm',roads:[
    road('Primer tramo',[[0,0],[0,-55]]),road('Derecha',[[0,-55],[30,-55]]),
    road('Izquierda',[[30,-55],[30,-88]])]}
  const route=new Network(data).route([0,-3],[30,-79],true)
  close(nextTurn(route).distance,52)
  assert.equal(nextTurn(route).name,'Derecha')
  assert.equal(nextTurn(route).action,'Gira a la derecha')
  routeProgress(route,.3,-9)
  close(nextTurn(route).distance,46)
  routeProgress(route,10,-55)
  close(nextTurn(route).distance,20)
  assert.equal(nextTurn(route).action,'Gira a la izquierda')
  routeProgress(route,30,-60)
  assert.equal(nextTurn(route),null)
})
test('GPS finds a public approach when an isolated alley is closest',()=>{
  const road=p=>roadFromTags({highway:'residential'},p)
  const roads=Array.from({length:400},(_,i)=>road([[i*8,0],[i*8+8,0]]))
  roads.push(road([[2950,21],[2965,21]]))
  const net=new Network({source:'osm',roads})
  const route=net.route([0,2],[2960,21],true)
  assert.ok(route.approach)
  close(route.total,2960)
})
test('Returning to a parked car preserves its exact location, yaw and colour',()=>{
  const sim=new Simulation(city)
  sim.car.color=3
  const p={...sim.car}
  tick(sim,4,{forward:1,run:true})
  sim.target({parked:true,p:at(sim.car),name:'Mi coche'})
  sim.returnToCar()
  assert.equal(sim.drive,true)
  assert.equal(sim.goal,null)
  for(const key of ['yaw','x','z','color'])close(sim.car[key],p[key])
})

test('Lane centring, opposing green lights and zebra crossings match the network',async()=>{
  const {drivingLane,signalPhase,signalColor}=await import('../src/network.js')
  const road=p=>roadFromTags({highway:'primary',width:13.6,lanes:4},p)
  const map={roads:[road([[-60,0],[0,0],[60,0]]),road([[0,-40],[0,0],[0,40]])],source:'osm',
    crossings:[[0,0,1],[32,0,0]]}
  const net=new Network(map)
  const [west,east,north]=net.edges,n=west.to
  close(drivingLane(west.road),1.7)
  close(drivingLane(west.road,true),5.1)
  assert.ok(n.signal)
  assert.deepEqual(east.crossings,[32])
  for(let t=0;t<16;t+=.1) {
    const light=e=>signalColor(t,signalPhase(e,n))
    assert.equal(light(east),light(west))
    if(light(west)!=='red')assert.equal(light(north),'red')
  }
  assert.equal(signalColor(14.9,0),'amber')
})
test('A pedestrian in the lane stops the player vehicle without an impact',()=>{
  const sim=new Simulation(city)
  sim.interact()
  const [x,z]=offset(at(sim.car),0,-13,sim.car.yaw)
  const traffic=new Traffic(city)
  traffic.peds.push({x,z})
  sim.traffic={hitCar:()=>false,hitPerson:traffic.hitPerson.bind(traffic),step:()=>{}}
  tick(sim,3.8,{forward:1})
  assert.equal(sim.impact,0)
  assert.ok(Math.abs(sim.car.speed)<.2)
  assert.ok(distance(at(sim.car),[x,z])>2.45)
})

test('All named local streets can be visited and reported once per map',()=>{
  const events=new Map()
  const s=new Simulation(city,{event:(event,name)=>{
    if(event==='street')events.set(name,(events.get(name)||0)+1)
  }})
  for(const item of city.net.streets){
    const drive=item.edges.every(e=>e.road.hw.startsWith('motorway'))
    assert.ok(s.visit(item,drive),item.name)
    s.update(.016)
    s.update(.23)
    assert.ok(s.visited.has(item.name),item.name)
  }
  assert.equal(s.visited.size,city.net.names.size)
  assert.equal(events.size,city.net.names.size)
  assert.ok([...events.values()].every(n=>n===1))
})
test('Switching terrain preserves the outing, car and GPS destination',()=>{
  const active=new Simulation(city)
  active.interact()
  active.car.color=3;active.car.lights=false
  tick(active,2.1,{forward:1})
  active.target(places[3])
  active.changeCamera()
  const driver=new Simulation(city)
  driver.resumeFrom(active)
  assert.ok(driver.drive && driver.route)
  assert.deepEqual(driver.goal,places[3])
  close(driver.car.speed,0)
  close(driver.distanceDriven,active.distanceDriven)
  for(const k of ['x','z','yaw','lights','color'])assert.equal(driver.car[k],active.car[k])
  driver.interact()
  tick(driver,8.5,{forward:1,run:true})
  const walker=new Simulation(city)
  walker.resumeFrom(driver)
  assert.ok(!walker.drive && walker.route)
  assert.equal(walker.view,driver.view)
  close(walker.distanceWalked,driver.distanceWalked)
  close(walker.toCar,driver.toCar)
  assert.deepEqual(at(walker.player),at(driver.player))
  assert.deepEqual(at(walker.car),at(driver.car))
  walker.visit(places[1],false)
  tick(walker,2,{forward:1})
  driver.resumeFrom(walker)
  assert.ok(driver.walker.onDeck && !driver.drive)
  assert.deepEqual(at(driver.player),at(walker.player))
  driver.resumeFrom(active)
  assert.ok(driver.drive && !driver.walker.onDeck)
  assert.deepEqual(at(driver.player),at(active.player))
})
test('The local bus approaches a signed stop, waits, then resumes driving',()=>{
  const traffic=new Traffic(city)
  const sim=new Simulation(city,{traffic})
  sim.travel(1463,1611,true,r=>r.name.includes('Cabo de Gata'))
  const bus=traffic.cars.find(c=>c.bus)
  assert.ok(bus && bus.e.road.major)
  assert.ok(traffic.hitCar(...offset(at(bus),0,-3.15,bus.yaw),.4))
  assert.ok(!traffic.hitCar(...offset(at(bus),3,0,bus.yaw),.4))
  traffic.cars=[bus]
  traffic.peds=[]
  traffic.cooldown=100
  const stop={reverse:bus.reverse,d:bus.reverse?bus.e.len-bus.dist-13:bus.dist+13}
  const prior=bus.e.stops
  try{
    bus.e.stops=[stop]
    for(let i=0;i<280 && !bus.waitUntil;i++)sim.update(1/60)
    assert.equal(bus.lastStop,stop)
    const start=bus.waitUntil-3.4
    tick(sim,1.9,{})
    assert.ok(bus.speed<.2 && sim.time-start>=1.8)
    tick(sim,2.3,{})
    assert.ok(bus.speed>1)
  }finally{bus.e.stops=prior}
})

test('The four stadium entrances lead onto level turf, with solid terraces in between',()=>{
  const sim=new Simulation(city)
  assert.ok(sim.visit(places[9],false))
  tick(sim,23.71,{forward:1,run:true})
  const [x,z]=at(sim.player)
  assert.ok(Math.abs(x-2545)<1 && Math.abs(z+4)<1)
  assert.equal(sim.location.name,places[9].name)
  assert.ok(sim.found.has(9))
  tick(sim,19,{forward:1,run:true})
  assert.ok(sim.player.x>2642)
  for(const s of [-1,1]){
    for(let i=0;i<130;i++)assert.equal(city.collision(2545,-4+s*i,.32),null)
    assert.equal(city.collision(2545+69*s,-4+23*s,.32),'wall')
    close(city.land.base(2545+s*34,-4-52.5),city.land.pitchHeight)
    close(city.land.base(2545-s*34,-4+52.5),city.land.pitchHeight)
  }
})
test('Inicio a pie ante Carrefour con acceso directo a la puerta y al coche',()=>{
  const sim=new Simulation(city)
  assert.ok(!sim.drive && sim.nearCar)
  assert.deepEqual(at(sim.player),places[30].access)
  assert.ok(!sim.touchCar(...at(sim.player)))
  assert.equal(city.net.surface(...at(sim.car),.7,true).e.road.parking,true)
  close(sim.camera.yaw,heading(at(sim.player),places[30].face))
  const from=at(sim.player)
  tick(sim,4.7,{forward:1,run:true})
  assert.ok(distance(from,at(sim.player))>26)
  sim.visit(places[30],false)
  sim.interact()
  assert.ok(sim.drive && sim.transfer?.into)
  tick(sim,2.4,{forward:1})
  assert.ok(sim.car.z<-148 && sim.car.speed>10)
  const street=sim.routeTo(places[43])
  assert.ok(street && street.total<590)
})
test('Carrefour has accessible parking aisles and a separate supermarket',()=>{
  const sim=new Simulation(city)
  for(const drive of [true,false]){
    assert.ok(sim.visit(places[30],drive))
    assert.ok(distance(at(sim.player),places[30].access)<16)
    assert.equal(city.collision(...at(sim.player),drive?.93:.32),null)
    if(drive)assert.ok(city.net.surface(...at(sim.car),2,true).e.road.parking)
  }
  assert.equal(city.collision(1808,-150,.33),'wall')
})
test('The city market has a walk-through aisle and a route from Orberá to Navarro Rodrigo',()=>{
  const sim=new Simulation(city)
  assert.ok(sim.visit(places[14],false))
  tick(sim,7.61,{forward:1,run:true})
  assert.equal(sim.location.name,'Mercado Central')
  assert.ok(city.hallAt(...at(sim.walker)))
  assert.ok(distance(at(sim.walker),[122,-38])<.75)
  tick(sim,4.7,{forward:1,run:true})
  assert.ok(sim.walker.z>-13)
  assert.equal(city.hallAt(...at(sim.walker)),undefined)
  const {edges}=city.net.names.get('Mercado Central')
  assert.ok(edges.every(e=>e.road.foot))
  assert.ok(city.net.route([134,-140],[116,12],false).total<160)
})
test('Puerta Grande and the gates of Sol and Sombra give access to a level arena',()=>{
  const sim=new Simulation(city)
  sim.visit(places[11],false)
  tick(sim,11.66,{forward:1,run:true})
  assert.ok(distance(at(sim.player),places[11].p)<1)
  for(let i=-49;i<=49;i++){
    assert.equal(city.collision(95+i,-716,.32),null)
    if(Math.abs(i)<24)close(city.land.base(95+i,-716),city.land.arenaHeight)
  }
  assert.equal(city.collision(95,-749,.32),'wall')
})
test('The fortress ramp and its two historic gates are open on the local map',()=>{
  const sim=new Simulation(city)
  sim.visit(places[0],false)
  const path=city.map.roads.find(v=>v.name==='Acceso a la Alcazaba').points
  for(const p of path.slice(1)){
    for(let i=0;i<700 && distance(at(sim.player),p)>.41;i++){
      sim.camera.yaw=heading(at(sim.player),p)
      sim.update(1/30,{forward:1,run:true})
    }
    assert.ok(distance(at(sim.player),p)<.49,'Ramp segment ending at '+p)
  }
  assert.ok(sim.walker.y>68)
})
test('The Andarax park has distinct vehicle and pedestrian approaches and a crossable lake',()=>{
  const sim=new Simulation(city)
  const park=places.find(p=>p.name==='Parque del Andarax')
  assert.ok(sim.visit(park,true))
  assert.ok(distance(at(sim.player),park.carAccess)<6)
  sim.update(.03)
  assert.ok(sim.found.has(park.id))
  assert.ok(sim.visit(park,false))
  assert.ok(distance(at(sim.car),park.carAccess)<6)
  assert.ok(distance(at(sim.player),park.access)<1)
  assert.ok(city.land.water(3058,1622))
  assert.ok(!city.land.water(3058,1640))
  assert.equal(city.collision(3058,1642.17,.314),'wall')
  tick(sim,19,{forward:1,run:true})
  assert.ok(sim.player.x<3002)
})

test('Imported footprints next to monuments survive and all bullring bays can coexist',async()=>{
  const {emptyMap,addWay}=await import('../src/geo.js')
  const map=emptyMap('osm')
  const footprint=(x,z,name,w=6,d=5)=>addWay(map,{building:'yes',name,height:14},[[x,z],[x+w,z],[x+w,z+d],[x,z+d],[x,z]])
  footprint(-347,222,'Esquina')
  footprint(-307,184,'Catedral')
  footprint(92,-718,'Arena')
  const city=new City(map)
  assert.equal(city.reserved.length,3)
  const next=new World(city,{...renderer})
  assert.deepEqual(city.buildings.map(b=>b.name),['Esquina'])
  assert.equal(city.buildingAt(-345,224).name,'Esquina')
  assert.ok(city.buildingAt(-302,185).monument)
  assert.equal(city.buildingAt(95,-716),null)
  for(let i=0;i<20;i++){
    const a=2*Math.PI*i/20+.108
    assert.ok(city.buildingAt(95+36*Math.sin(a),-716+36*Math.cos(a)),i)
  }
  next.dispose()
})

test('A car arrival shows the destination until steering, throttle or a manual look',()=>{
  const sim=new Simulation(city)
  for(const id of [3,7,9,15,30]) {
    const place=places[id]
    assert.ok(sim.visit(place,true))
    const yaw=sim.camera.yaw
    assert.ok(Math.abs(angle(heading(at(sim.car),place.p)-yaw))<.43,place.name)
    tick(sim,4,{})
    close(sim.camera.yaw,yaw)
    sim.interact()
    assert.ok(!sim.drive)
    assert.ok(Math.abs(angle(sim.walker.yaw-yaw))<.19)
    assert.ok(sim.visit(place,true))
    tick(sim,1.3,{forward:1})
    assert.ok(!sim.camera.framed)
    assert.ok(Math.abs(angle(sim.car.yaw-sim.camera.yaw))<.056)
  }
  sim.visit(places[15],true)
  sim.look(.14,0)
  assert.ok(!sim.camera.framed)
  sim.view=2
  sim.visit(places[15],true)
  close(sim.car.yaw,sim.camera.yaw)
})

test('Street grading keeps the approaches to the Alcazaba drivable across the hillside',()=>{
  const sim=new Simulation(city)
  sim.visit(places[0],true)
  assert.ok(Math.abs(sim.car.roll)<.096)
  for (const e of city.net.edges) if(e.road.name==='Calle Almanzor'){
    for(let i=0;i<e.len;i+=1.2) {
      const [x,z]=along(e.a,e.b,i/e.len)
      Object.assign(sim.car,{x,z,yaw:e.yaw})
      sim.fitCar()
      assert.ok(Math.abs(sim.car.roll)<.205,Math.abs(sim.car.roll))
      assert.ok(Math.abs(sim.car.pitch)<.30,Math.abs(sim.car.pitch))
    }
  }
})

test('Pavía stalls flank an unobstructed aisle, and the maritime fountain stays inside the roundabout',()=>{
  const sim=new Simulation(city),p=places.find(v=>v.name==='Plaza de Pavía')
  assert.ok(sim.visit(p,false))
  tick(sim,4,{forward:1,run:true})
  assert.equal(city.hallAt(sim.player.x,sim.player.z).name,'Mercado de Pavía')
  assert.equal(city.streetProps.filter(v=>v.type==='tree' && Math.abs(v.x+896)<8 && Math.abs(v.z-114)<18).length,0)
  tick(sim,5,{forward:1,run:true})
  assert.ok(sim.player.z<94)
  assert.ok(city.objectAt(-270,476,.3))
  const ring=city.net.nearest(-270,476,{drive:true})
  assert.ok(ring.d>14 && ring.d<21)
  assert.ok(ring.e.road.oneway)
})

test('El faro de San Telmo ilumina el cantil y el peatón pisa la superficie dibujada',()=>{
  const sim=new Simulation(city)
  assert.equal(renderer.beacons.length,1)
  const [x,y,z]=renderer.beacons[0]
  assert.ok(Math.hypot(x+2515,z-1282)<1 && y>city.land.base(x,z)+11)
  assert.equal(sim.visit(places[17],false),true)
  const px=-2504,pz=1273
  assert.ok(Math.abs(sim.groundY(px,pz)+.103-city.land.triangleHeight(px,pz))<.001)
})

test('Las fachadas, las colisiones y la visita giran juntas en parcelas importadas',async()=>{
  const {emptyMap,addWay}=await import('../src/geo.js')
  const {fitPlot}=await import('../src/plots.js')
  const map=emptyMap('osm')
  const sites=[
    [3,-299,192,76,45,0,'Catedral de la Encarnación'],
    [15,1769,1778,48,68,.204,'Auditorio Maestro Padilla'],
    [30,1808,-150,132,107,Math.PI*.5,'Carrefour Almería']
  ]
  for(const [id,x,z,w,d,yaw,name] of sites){
    const p=(u,v)=>offset([x+3,z-5],u,v,yaw+.293)
    const ring=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2],[-w/2,-d/2]]
    addWay(map,{building:'yes',name},ring.map(([u,v])=>p(u,v)))
    for(const s of [-1,1]){
      addWay(map,{highway:'residential',name:'Acceso '+id},[p(-w,s*(d/2+6)),p(w,s*(d/2+6))])
    }
  }
  const testCity=new City(map)
  for(const [,x,z,w,d,yaw] of sites){
    const [u,v,s,a]=fitPlot(testCity,x,z,w,d,yaw,/catedral|padilla|carrefour/i)
    assert.ok(Math.hypot(u-x-3,v-z+5)<.05)
    assert.ok(s>.95)
    assert.ok(Math.abs(a-yaw-.293)<.00001)
  }
  const next=new World(testCity,{...renderer})
  const sim=new Simulation(testCity)
  for(const [id,x,z] of sites){
    const data=sim.resolve(places[id])
    assert.notEqual(data,places[id])
    assert.ok(testCity.buildingAt(x+3,z-5,.7)?.monument)
    assert.equal(testCity.collision(...data.access,.34),null)
    assert.equal(sim.visit(places[id],false),true)
    close(distance(data.access,at(sim.player)),0)
    close(sim.camera.yaw,heading(data.access,data.face))
    sim.target(places[id])
    assert.equal(sim.goal,data)
  }
  for(const e of testCity.net.edges)for(let i=0;i<e.len;i+=1.35)
    assert.equal(testCity.collision(...along(e.a,e.b,i/e.len),.95),null)
  next.dispose()
})

test('Los tres pasos urbanos sobre el Andarax pasan por encima del cauce y tienen acera',()=>{
  const {channel}=city.land
  const list=['Carretera de Níjar','Autovía del Aeropuerto','Carretera de Cabo de Gata']
  for(const name of list){
    const road=city.net.names.get(name)
    let found=false
    for(const e of road.edges){
      for(let d=0;d<e.len;d+=1.2){
        const p=along(e.a,e.b,d/e.len)
        if(Math.abs(p[0]-channel.center(p[1]))>2)continue
        found=true
        assert.ok(city.land.height(...p)<city.land.base(...p)-2.46)
        assert.equal(city.collision(...p,.965),null)
        const sim=new Simulation(city)
        close(sim.groundY(...p),city.land.base(...p)+.013)
        for(const s of [-1,1]){
          const verge=offset(p,s*(e.road.width/2+2.85),0,e.yaw)
          assert.equal(city.collision(...verge,.35),null)
        }
      }
    }
    assert.ok(found,name)
  }
  assert.ok(city.buildings.some(b=>b.type==='greenhouse'))
  assert.equal(city.collision(channel.center(1430),1430,.89),'river')
})

test('both doors and the full driver pose stay connected and reversible at every arrival',async()=>{
  const {PlayerCar}=await import('../src/car.js')
  const {People}=await import('../src/people.js')
  const s=new Simulation(city)
  const car=new PlayerCar(renderer),people=new People(renderer),sides=new Set()
  for (const p of places){
    s.visit(p,true)
    const from=s.viewpoint(1)
    s.interact()
    assert.ok(!s.drive && s.transfer,p.name)
    sides.add(s.transfer.side)
    close(s.transfer.door,0)
    const start=s.viewpoint(0)
    close(distance(start.eye,from.eye),0)
    for(const into of [false,true]){
      if(into)s.interact()
      for(let i=1;i<=16;i++){
        s.update(1/12)
        const camera=s.viewpoint(1/12),items=[]
        assert.ok(!camera.hideActor && camera.eye.every(Number.isFinite),p.name)
        car.draw(items,s.car,false,false,s.transfer)
        people.drawPlayer(items,s,camera)
        if(i===8){
          assert.ok(s.transfer.door>.72,p.name)
          assert.ok(items.length>18)
        }
        for(const item of items)assert.ok(item.model.every(Number.isFinite),p.name)
      }
      assert.equal(s.transfer,null)
      assert.equal(s.drive,into)
    }
  }
  assert.equal(sides.size,2)
  s.interact()
  s.update(.47)
  const state=s.transfer
  s.interact()
  close(s.transfer.door,state.door)
  s.update(.67)
  assert.equal(s.transfer,null)
  s.changeCamera()
  s.changeCamera()
  s.interact()
  assert.equal(s.transfer,null)
  assert.ok(s.viewpoint().inside)
})

import { tours, itinerary } from '../src/tours.js'
import { routeBadges } from '../src/map.js'

test('all guided tours have a route for each stop and advance using the selected travel mode',()=>{
  const s=new Simulation(city)
  let finished=0
  s.announce=message=>{if(message.startsWith('Ruta completada'))finished++}
  for(const drive of [true,false])for(const tour of tours){
    s.travel(1463,1611,drive)
    assert.ok(s.startTour(tour.id))
    const preview=itinerary(s.tour,s)
    assert.equal(preview.missing,false,tour.name)
    assert.equal(preview.legs.length,preview.stops.length)
    assert.ok(preview.total>500)
    for(const p of preview.stops){
      assert.equal(s.goal.id,p.id)
      assert.ok(s.route)
      const [x,z]=destination(p,drive)
      Object.assign(s.player,{x,z})
      s.navigation(.01)
    }
    assert.equal(s.goal,null)
    assert.equal(s.tour,null)
  }
  assert.equal(finished,tours.length*2)
  assert.deepEqual([...s.toursDone].sort((a,b)=>a-b),tours.map(t=>t.id))
  s.visit(places[15],true)
  s.startTour(0,1)
  s.interact()
  assert.equal(s.goal.id,9)
  assert.equal(s.route.drive,false)
  const copy=new Simulation(city)
  copy.resumeFrom(s)
  assert.deepEqual(copy.tour,s.tour)
  copy.target(places[2])
  assert.equal(copy.tour,null)
})
test('clustered itinerary numbers stay separate from each other and the player',()=>{
  const player=[174,240],labels=Array.from({length:6},(_,n)=>({p:[174+n,240-n],n}))
  const marks=routeBadges(labels,p=>p,player,360,760)
  assert.equal(marks.length,6)
  for(const {u,v,n} of marks){
    assert.ok(distance([u,v],player)>=31)
    for(const b of marks)if(b.n!==n)assert.ok(distance([u,v],[b.u,b.v])>=28)
  }
})

import { inner, width, lapLength, runningPosition, ovalOnMap } from '../src/sports-plan.js'
const sideline=court=>courtPoint(court,4.18,9)
function viewpoints(sim){
  const a=sim.sports.runner
  return [sideline(city.adela),offset(at(a),3,0,a.yaw),sideline(city.pickup)]
}
test('El saludo del IES se adapta al plano aproximado y permite salir de una posición guardada allí',()=>{
  const sim=new Simulation(city),f=sim.neighbours
  assert.ok(sim.visit(places[42],false))
  tick(sim,7,{forward:1})
  const host=f.contact
  assert.equal(host.entry.voice,'bienvenida')
  assert.equal(f.message.who,host)
  assert.ok(f.blocks(host.x,host.z))
  assert.ok(sim.travel(host.x,host.z,false))
  assert.ok(distance(at(sim.player),at(host))<.01)
  tick(sim,1,{forward:1})
  assert.ok(distance(at(sim.player),at(host))>1)
})

test('El movimiento del barrio no registra destinos ni etiquetas personales',()=>{
  const sim=new Simulation(city),{sports,neighbours}=sim
  assert.ok(sports.runner.size<sports.shooter.size && sports.shooter.size<sports.team[0].size)
  for(const p of viewpoints(sim)){
    assert.ok(sim.travel(...p,false))
    sim.update(1/60)
    assert.ok(sports.actors.length)
    assert.equal(neighbours.contact,null)
    assert.equal(neighbours.greet(sim,true),false)
    assert.ok(sim.viewpoint(.016,.48).eye.every(Number.isFinite))
    assert.equal(sim.goal,null)
    for(const a of [...sports.actors,...neighbours.cast]){
      assert.equal(a.entry?.name,undefined)
      assert.equal(a.entry?.search,undefined)
      assert.equal(a.entry?.carAccess,undefined)
    }
  }
})

test('Los botes tocan el suelo, cada tiro pasa por el aro y la posesión cambia de equipo sin saltos',()=>{
  const sim=new Simulation(city),{sports:s}=sim
  const scenes=[
    [city.adela,[s.shooter],s.smallBall,8.2,[3.44]],
    [city.pickup,s.team,s.ball,20.8,[5.82,16.22]]
  ]
  for(const [court,team,ball,duration,goals] of scenes){
    sim.time=0
    assert.ok(sim.travel(...sideline(court),false))
    assert.ok(s.balls.includes(ball))
    const start=[...at(ball),ball.y],owners=new Set()
    let bounces=0,previous={...ball}
    for(let i=1;i<=Math.round(duration*120);i++){
      sim.time=i/120
      s.update(sim)
      const step=Math.hypot(distance(at(ball),at(previous)),ball.y-previous.y)
      assert.ok(step<.084)
      assert.ok(ball.y>=court.y+ball.radius-1e-5)
      if(ball.y<=court.y+ball.radius+.04 && previous.y>court.y+ball.radius+.04)bounces++
      previous={...ball}
      for(const [j,p] of team.entries()){
        if(distance(at(ball),at(p))<.55 && ball.y<p.y+p.size*1.5)owners.add(p.style)
        const [u,v]=offset([0,0],p.x-court.x,p.z-court.z,-court.yaw)
        assert.ok(Math.abs(u)<court.w*court.s && Math.abs(v)<court.d*court.s)
        assert.ok(Math.abs(p.y-p.jump-court.y)<1e-5)
        for(const other of team.slice(j+1))assert.ok(distance(at(p),at(other))>.84)
      }
    }
    assert.equal(owners.size,team.length)
    assert.ok(bounces>=7)
    close(distance(start,at(ball)),0)
    close(start[2],ball.y)
    for(const t of goals){
      sim.time=t
      s.update(sim)
      close(distance(at(ball),courtPoint(court,0,0)),0)
      close(ball.y,court.rimY)
    }
  }
})

test('Un jugador que llega a tu posición permite que te apartes de su trayectoria',()=>{
  const sim=new Simulation(city,{traffic:new Traffic(city)})
  sim.time=1.74
  sim.travel(...sideline(city.adela),false)
  const m=sim.sports.shooter
  sim.placeWalker(...offset(at(m),0,.136,m.yaw),m.yaw)
  sim.resetCamera()
  tick(sim,.1,{forward:1})
  close(distance(at(sim.player),at(m)),.136)
  tick(sim,.25,{forward:-1})
  assert.ok(distance(at(sim.player),at(m))>.41)
})

test('El balón, la zancada y la posición de cada jugador dependen del tiempo de simulación',()=>{
  for(const p of viewpoints(new Simulation(city))){
    const poses=[20,60,120].map(hz=>{
      const sim=new Simulation(city)
      assert.ok(sim.travel(...p,false))
      tick(sim,2.4,{},hz)
      return [...sim.sports.actors,...sim.sports.balls].flatMap(a=>[a.x,a.y,a.z,a.phase??a.spin])
    })
    for(const pose of poses.slice(1))pose.forEach((v,i)=>close(v,poses[0][i],.0001))
  }
})

test('Cambiar la cámara conserva la escala, la postura y los estampados de los deportistas',()=>{
  const sim=new Simulation(city),people=new People({...renderer,update(){}})
  for(const p of viewpoints(sim)){
    assert.ok(sim.travel(...p,false))
    tick(sim,1.96)
    const {actors,balls}=sim.sports,view=sim.viewpoint(1/60)
    const frame=eye=>{
      const items=[]
      people.drawPlayer(items,sim,{...view,eye,hideActor:true})
      assert.ok(items.every(o=>o.model.every(Number.isFinite)))
      for(const b of balls){
        const ball=items.find(o=>o.mesh===people.basketball.mesh)
        close(ball.model[13],b.y)
        close(Math.hypot(...ball.model.slice(0,3)),b.radius)
      }
      return actors.map(a=>{
        const rig=people.rigAt(a,a.style)
        const chest=items.find(o=>o.mesh===rig.chest).model
        close(Math.hypot(...chest.slice(0,3)),a.size)
        if(a.size<1)assert.ok(rig.look.print)
        return chest
      })
    }
    const closeUp=frame(view.eye)
    assert.deepEqual(frame([view.eye[0]+44,view.eye[1],view.eye[2]]),closeUp)
    assert.deepEqual(frame(view.eye),closeUp)
  }
})

test('El Anexo mantiene ocho calles completas, primera cuerda de 400 m y accesos al césped',()=>{
  const t=city.track
  assert.ok(t.x<2545)
  close(lapLength(inner+.3),400,.008)
  for(let lane=1;lane<=8;lane++){
    const lap=lapLength(inner+(lane-.5)*width)
    for(let d=0;d<lap;d+=.49){
      const p=runningPosition(t,d,lane)
      assert.equal(city.collision(p.x,p.z,.345),null,'calle '+lane+' en '+d)
      close(city.land.base(p.x,p.z),t.y)
      assert.ok(finite(p))
    }
    const a=runningPosition(t,0,lane),b=runningPosition(t,lap,lane)
    close(a.x,b.x)
    close(a.z,b.z)
    close(a.yaw,b.yaw)
  }
  const sim=new Simulation(city)
  assert.ok(sim.visit(places[36],false))
  tick(sim,17,{run:true,forward:1})
  assert.equal(sim.location.name,places[36].name)
  assert.ok(distance([t.x,t.z],at(sim.walker))<4)
})
test('El óvalo importado determina el giro y tiene prioridad sobre el rectángulo de fútbol',()=>{
  const box=(x,z,a,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>offset([x,z],u,v,a))
  const areas=[{kind:'pitch',points:box(2310,2,.61,33,50)},{kind:'pitch',points:box(2545,-4,0,34,52.5)}]
  const p=ovalOnMap({source:'osm',areas})
  close(p.x,2310)
  close(p.yaw,.61)
  assert.equal(p.source,'pitch')
  areas.push({kind:'plaza',athletics:true,points:box(2324,0,-.312,46.26,88.455).reverse()})
  const q=ovalOnMap({source:'osm',areas})
  close(q.x,2324)
  close(q.z,0)
  close(q.yaw,-.312)
  assert.equal(q.source,'track')
})
test('Se puede atravesar el Palacio por los vestíbulos y rodear la red',()=>{
  const sim=new Simulation(city)
  assert.ok(sim.visit(places[37],false))
  tick(sim,9,{forward:1,run:true})
  const hall=city.hallAt(...at(sim.walker))
  assert.equal(hall?.name,places[37].name)
  close(sim.walker.y,hall.y+hall.floor,.011)
  for(const s of [-1,1]){
    for(let i=0;i<42;i++){
      const q=offset([hall.x,hall.z],s*1.38,i,Math.atan2(hall.sin,hall.cos))
      assert.equal(city.collision(...q,.33),null)
    }
  }
  tick(sim,11,{forward:1,run:true})
  assert.equal(city.hallAt(...at(sim.walker)),undefined)
  assert.ok(sim.walker.z<125)
})

import { galleryEntry, views } from '../src/arrivals.js'
import { pitchAnchor } from '../src/molinos-deporte.js'
import { cortes, tenis } from '../src/molinos-plan.js'

test('Los accesos escolares y el patio del mercado se pueden recorrer desde la llegada a pie',()=>{
  const sim=new Simulation(city)
  for(const [id,t] of [[42,6.6],[46,7],[47,9],[49,11],[50,7],[60,6],[61,12],[62,7]]){
    assert.ok(sim.visit(places[id],false))
    const start=at(sim.walker)
    tick(sim,t,{run:true,forward:1})
    assert.ok(distance(start,at(sim.walker))>t*5.58,places[id].name)
    assert.equal(city.collision(...at(sim.walker),.316),null)
  }
})

test('El suelo de los pabellones y la escalinata de la Bola Azul siguen la altura del personaje',()=>{
  const sim=new Simulation(city)
  for(const id of [44,51]){
    sim.visit(places[id],false)
    tick(sim,8,{run:true,forward:1})
    const hall=city.hallAt(...at(sim.walker))
    assert.ok(hall?.arena)
    close(sim.walker.y,hall.y+hall.floor,.012)
  }
  sim.visit(places[52],false)
  const heights=new Set()
  for(let i=0;i<500;i++){
    sim.update(1/60,{run:true,forward:1})
    const p=at(sim.walker)
    const h=city.stepAt(...p)
    if(h==null)continue
    heights.add(h)
    assert.ok(Math.abs(sim.walker.y-h)<.229)
  }
  assert.ok(heights.size>=7)
  assert.ok(Math.max(...heights)-Math.min(...heights)>1.16)
})

test('El campo de Los Molinos usa 99 × 58 m y hay cuatro redes de tenis independientes',()=>{
  const sim=new Simulation(city)
  for(const s of [-1,1])for(const t of [-1,1]){
    const p=offset(cortes,s*3.66,t*49.5,cortes[2])
    assert.equal(city.collision(...p,.095),'prop')
    assert.equal(city.objectAt(...p,.095).type,'wall')
    assert.equal(city.collision(...offset(cortes,s*3.66,t*52.5,cortes[2]),.095),null)
    const q=offset(tenis,s*9.142,t*18.656,tenis[2])
    assert.ok(city.collision(...q,.1))
    for(const z of [-8,8])assert.equal(city.collision(...offset(q,0,z,tenis[2]),.34),null)
  }
  sim.visit(places[61],false)
  tick(sim,11,{run:true,forward:1})
  assert.ok(distance(at(sim.player),cortes)<7)
})
test('El eje importado del campo de Los Molinos descarta las pistas y respeta los viales',()=>{
  const poly=(w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>offset([1868,-1049],u,v,-.361))
  const areas=[{kind:'pitch',points:poly(6,12)},{kind:'pitch',points:poly(29,49.5).reverse()}]
  const mock={map:{source:'osm',areas},site:()=>true}
  const [x,z,s,a]=pitchAnchor(mock)
  close(x,1868);close(z,-1049);close(s,1);close(a,-.361)
  mock.site=()=>false
  assert.equal(pitchAnchor(mock),undefined)
})

test('Los enlaces de la galería identifican cada vista y conservan la llegada en coche',()=>{
  const sim=new Simulation(city)
  const opt=q=>galleryEntry(new URLSearchParams(q))
  assert.equal(opt(''),null)
  assert.equal(opt('lugar=99999'),null)
  assert.equal(opt('lugar=53&vista=Volley'),places[53])
  assert.equal(opt('lugar=51&vista=__proto__'),places[51])
  for(const [name,[id,access]] of Object.entries(views)){
    const key='lugar='+id+'&vista='+name
    const p=opt(key)
    assert.equal(p.variant,name)
    assert.ok(sim.visit(p,false))
    const q=name==='CentroBus'?[access[0]+7.82,access[1]+20]:
      name==='Articulado'?[access[0]-8.756,access[1]]:access
    close(distance(at(sim.player),q),0,.05)
    const coche=opt(key+'&coche')
    if(name==='Ruedo'){
      assert.ok(coche.district && coche.corner===name)
      assert.deepEqual(sim.resolve(coche).access,sim.resolve(p).access)
      assert.ok(sim.visit(coche,true) && sim.drive && sim.walkPreview?.total<60)
    }else if(name==='Faro'){
      assert.equal(coche.variant,name)
      assert.ok(sim.visit(coche,true) && sim.drive && sim.walkPreview?.total<205)
      assert.ok(distance(sim.walkPreview.points.at(-1),q)<.05)
    }else assert.equal(coche,places[id])
  }
})

import { markerAt, orderedPlaces, visiblePlaces } from '../src/map-places.js'
test('Los filtros destacan el barrio solicitado, la cercanía y los lugares que faltan',()=>{
  const sim=new Simulation(city),all=orderedPlaces('all',sim)
  assert.deepEqual(all.slice(0,4).map(p=>p.id),[30,9,36,37])
  assert.equal(new Set(all).size,places.length)
  assert.equal(orderedPlaces('near',sim)[0].id,30)
  sim.found.add(30)
  assert.equal(orderedPlaces('pending',sim).length,places.length-1)
  for(const [category,id] of [['sports',51],['east',41],['nueva',52],['molinos',54],['heritage',3],['parks',45]]){
    assert.ok(orderedPlaces(category,sim).some(p=>p.id===id))
  }
})
test('Las marcas visibles del plano mantienen distancia y se pueden pulsar en su punto o etiqueta',()=>{
  const sim=new Simulation(city)
  for(const scale of [.089,.206,.46,.88,2]){
    const xy=([x,z])=>[(x-1420)*scale+644,(z+29)*scale+401]
    const hits=visiblePlaces(sim,xy,1288,802,scale,null)
    assert.ok(hits.length)
    for(const a of hits) {
      assert.equal(markerAt(hits,a.u,a.v),a.item)
      for(const b of hits)if(a!==b)assert.ok(Math.hypot(a.u-b.u,a.v-b.v)>=14)
    }
    const test=hits[0]
    test.box=[-65,1,86,22]
    assert.equal(markerAt(hits,-53,7),test.item)
    assert.equal(markerAt(hits,-360,7),undefined)
  }
})

import { otherView } from '../src/arrivals.js'

test('Entrar desde la calle y volver al exterior mantiene el coche y el GPS',()=>{
  const sim=new Simulation(city)
  const lugares=[3,8,15,18,23,30,49]
  assert.deepEqual([...city.rooms.keys()].sort((a,b)=>a-b),[...lugares,districtRooms.museum,districtRooms.cistern,districtRooms.theatre,districtRooms.guitar,districtRooms.refugio,districtRooms.climbbox,districtRooms.o3,districtRooms.apolo,districtRooms.voz,districtRooms.bonillo,districtRooms.arte,districtRooms.cip,districtRooms.baraka,districtRooms.pizza,districtRooms.cupula,districtRooms.naranjos,
    districtRooms.rachid,districtRooms.rachidVega,districtRooms.patioLuces])
  for(const id of lugares){
    const r=city.rooms.get(id)
    sim.visit(places[id],false)
    const car=at(sim.car)
    assert.equal(sim.doorway,null)
    tick(sim,id===49?12:8.5,{forward:1,run:true})
    assert.equal(sim.doorway?.id,id)
    sim.target(places[9])
    const outdoor=at(sim.walker),streetCount=sim.visited.size
    sim.interact()
    assert.equal(sim.room,r)
    assert.equal(sim.location.name,places[id].name)
    assert.ok(!sim.nearCar&&!sim.drive&&sim.found.has(id))
    const entry=at(sim.walker)
    assert.ok(!r.blocked(...entry))
    for(let i=0;i<720;i++){
      sim.update(1/60,{forward:1,run:true})
      if(i%18===0){
        const {eye,room}=sim.viewpoint(.3)
        assert.equal(room,r)
        assert.ok(eye.every(Number.isFinite))
        assert.ok(!r.blocked(...at(sim.walker),.31,null,false))
      }
    }
    const progress=distance(entry,at(sim.walker))
    assert.ok(progress>({3:8,8:5.51,15:31,18:6.5,23:14,30:55,49:11})[id],r.name+' '+progress)
    if(id===15)close(sim.walker.y,r.y+1.148,.07)
    assert.equal(sim.visited.size,streetCount)
    assert.equal(sim.goal.id,9)
    if(id===49){
      assert.equal(sim.roomAction,'Dirigir el cuarteto')
      sim.interact()
      assert.equal(sim.roomAction,'Dejar la batuta')
      sim.interact()
      tick(sim,1.43,{forward:-1})
      assert.equal(sim.roomAction,undefined)
    }
    sim.interact()
    assert.ok(!sim.room && !sim.drive && !sim.camera.framed)
    // En la estación el pasillo conduce a la segunda puerta del andén.
    const exit=id===8?r.doors[1]:outdoor
    assert.ok(distance(exit,at(sim.walker))<4.4)
    assert.ok(!city.collision(...at(sim.walker),.31))
    assert.ok(sim.route?.points.length>1)
    assert.deepEqual(at(sim.car),car)
  }
})
test('Las vistas de interior se abren a pie y respetan el regreso al coche',()=>{
  const sim=new Simulation(city)
  for(const id of [3,8,15,18,23,30,49]){
    const direct=otherView(places[id],city)
    const link='lugar='+id+'&vista=Interior'
    assert.deepEqual(galleryEntry(new URLSearchParams(link)),direct.place)
    assert.equal(galleryEntry(new URLSearchParams(link+'&coche')),places[id])
    sim.visit(direct.place,false)
    assert.equal(sim.room?.id,id)
    const original=at(sim.player),resumed=new Simulation(city)
    resumed.resumeFrom(sim)
    assert.equal(resumed.room?.id,id)
    close(distance(original,at(resumed.player)),0)
    resumed.recover()
    assert.ok(!resumed.room && !resumed.drive)
    sim.returnToCar()
    assert.ok(sim.drive && !sim.room && !sim.outside)
  }
  assert.equal(galleryEntry(new URLSearchParams('lugar=0&vista=Interior')),places[0])
  for(const [name,[id]] of Object.entries(views))assert.equal(otherView(places[id],city).place.variant,name)
})

import { venueAt, paintSports } from '../src/map-sports.js'
test('Los dibujos deportivos, las porterías y las áreas pulsables tienen el mismo centro y orientación',()=>{
  const keys=city.courts.map(a=>a.id)
  for(const id of [9,36,37,44,51,61,62,26])assert.ok(keys.includes(id))
  assert.equal(keys.filter(id=>id===62).length,4)
  for(const b of city.courts){
    if(b.id!=null)assert.equal(venueAt(city,b.x,b.z),b.id)
    assert.ok(Number.isFinite(b.x+b.z+b.w+b.d+b.s+b.yaw))
    if(b.kind==='football'){
      assert.ok(city.pitches.includes(b))
      for(const s of [-1,1]){
        const post=offset([b.x,b.z],s*3.66*b.s,s*b.d*b.s,b.yaw)
        assert.ok(city.objectAt(...post,.13))
      }
    }
  }
  assert.equal(venueAt(city,2351,26),36)
  assert.equal(venueAt(city,2551,32),9)
  assert.equal(venueAt(city,2379,31),36)
  assert.equal(venueAt(city,328,928),null)
  let depth=0,strokes=0
  const pen=new Proxy({save(){depth++},restore(){depth--},stroke(){strokes++}},{
    get(o,k){return o[k]||((...args)=>{assert.ok(args.every(Number.isFinite))})}
  })
  for(const scale of [.11,.43,1,3.8])paintSports(pen,city,1750,-160,3200,scale)
  assert.equal(depth,0)
  assert.ok(strokes>27)
})

import { cabinPose } from '../src/wheel.js'
test('La Feria tiene acceso peatonal por la portada y una llegada en coche en Árbol del Paraíso',()=>{
  const sim=new Simulation(city)
  assert.ok(city.wheel)
  sim.visit(places[63],false)
  tick(sim,6,{forward:1,run:true})
  assert.ok(sim.walker.x>2900)
  assert.ok(Math.abs(sim.walker.z-236)<.41)
  sim.visit(otherView(places[63],city).place,false)
  assert.ok(sim.hour>21)
  sim.visit(places[64],true)
  assert.ok(sim.car.x<2860)
  assert.ok(!sim.canRide)
  sim.visit(places[64],false)
  tick(sim,5.4,{forward:1,run:true})
  assert.ok(sim.canRide)
  sim.interact()
  assert.ok(sim.ride && !sim.drive)
})
test('El pasajero permanece en la cabina al cambiar de cámara y baja al completar la vuelta',()=>{
  const sim=new Simulation(city),v=otherView(places[64],city).place
  const get=extra=>galleryEntry(new URLSearchParams('lugar=64&vista=Cabina'+extra))
  assert.deepEqual(v,get(''))
  assert.equal(get('&coche'),places[64])
  sim.visit(v,false)
  const index=sim.ride.index
  assert.ok(sim.found.has(64))
  const y=sim.walker.y
  let top=y
  for(let i=0;i<45;i++){
    const [u,h,w]=cabinPose(city.wheel,sim.time,index)
    close(sim.walker.x,u)
    close(sim.walker.z,w)
    close(sim.walker.y,h+.756)
    top=Math.max(h,top)
    const cam=sim.viewpoint()
    assert.equal(cam.time,sim.time)
    assert.equal(!!cam.inside,i%3===0)
    assert.ok(cam.eye.concat(cam.target).every(Number.isFinite))
    sim.changeCamera()
    sim.jump()
    tick(sim,1,{forward:1,right:1})
  }
  tick(sim,.05,{})
  assert.ok(top-y>27.5)
  assert.ok(sim.canRide && !sim.ride && !sim.outside)
  assert.ok(distance(at(sim.player),city.wheel.entry)<.5)
  sim.interact()
  tick(sim,6,{})
  const resumed=new Simulation(city)
  resumed.resumeFrom(sim)
  assert.ok(resumed.ride)
  close(resumed.player.y,sim.player.y)
  resumed.interact()
  assert.ok(resumed.canRide)
  sim.returnToCar()
  assert.ok(sim.drive && !sim.ride && !sim.outside)
  sim.visit(v,false)
  sim.visit(places[30],false)
  assert.ok(!sim.ride && sim.nearCar)
})

test('El Club Natación se puede atravesar hasta la piscina y conserva las pistas exteriores',()=>{
  const sim=new Simulation(city)
  sim.visit(places[65],false)
  tick(sim,11.86,{forward:1,run:true})
  const pool=city.courts.find(b=>b.id===65 && b.training)
  assert.equal(pool.w*2,25)
  assert.ok(city.hallAt(...at(sim.walker))?.name.startsWith('Piscina cubierta'))
  const courts=city.courts.filter(b=>b.id===65)
  assert.equal(courts.filter(c=>c.kind==='tennis').length,10)
  assert.equal(courts.filter(c=>c.clay).length,2)
  assert.equal(courts.filter(c=>c.kind==='padel').length,9)
  assert.equal(courts.filter(c=>c.kind==='pool').length,2)
  assert.ok(courts.find(c=>c.kind==='football'))
  for(const field of city.pitches)close(sim.groundY(field.x,field.z),field.y)
})

test('Cycleways, kerbside bays and signs preserve the pedestrian and driving space',()=>{
  const north=city.net.edges.filter(e=>e.road.name==='Avenida Padre Méndez' && e.road.cycle?.[0])
  assert.ok(north.reduce((d,e)=>d+e.len,0)>414)
  assert.ok(north.every(e=>e.dx>.998))
  for(const [id,bays] of city.parking){
    const e=city.net.edges[id]
    for(const bay of bays){
      assert.ok(bay.start>=0 && bay.end<=e.len)
      assert.ok(!e.road.roundabout && !e.road.foot && !e.road.cycle?.[bay.s<0?0:1])
    }
  }
  const cars=city.streetProps.filter(p=>p.type==='parked' && p.slot!=null)
  assert.ok(cars.some(c=>city.net.edges[c.slot].road.name.includes('Manuel Azaña')))
  assert.ok(cars.every(c=>!city.net.surface(c.x,c.z,.99)))
  assert.ok(city.streetProps.some(p=>p.sign==='name' && p.label.length))
  assert.ok(city.streetProps.some(p=>p.sign==='speed' && p.limit===30))
  assert.ok(city.net.edges.some(e=>e.toSign==='yield' && e.to.roundabout))
})

test('AI drivers brake to a halt before a marked stop, then release the brake',()=>{
  const traffic=new Traffic(city)
  const e=city.net.edges.find(e=>e.toSign==='stop' && !e.to.signal && e.len>34)
  assert.ok(e)
  const p=along(e.a,e.b,1-26/e.len)
  const car={id:1,e,reverse:false,x:p[0],z:p[1],speed:8,base:8,yaw:e.yaw,side:1,dist:e.len-26,phase:0,age:0,gait:1,stuck:0}
  const spectator={x:p[0]+74,z:p[1]+38,speed:0,yaw:0}
  traffic.cars.push(car)
  let stopped=0
  for(let i=0;i<430;i++){
    assert.ok(traffic.updateAgent(car,1/60,spectator,spectator,i/60,false))
    if(car.gaveWay===e.to)break
    if(car.speed<.2)stopped++
  }
  assert.equal(car.gaveWay,e.to)
  assert.ok(stopped>=50)
  assert.ok(car.dist<e.len-e.to.radius-2.8)
  for(let i=0;i<34;i++)traffic.updateAgent(car,1/60,spectator,spectator,i/60+8,false)
  assert.ok(car.speed>1)
})


test('The roundabout prompt counts legal exits and persists along a split ring',async()=>{
  const {nextTurn}=await import('../src/network.js')
  const west=[-18,0],south=[0,18],east=[18,0],north=[0,-18]
  const road=(p,t={})=>roadFromTags({highway:'secondary',...t},p)
  const ring={junction:'roundabout'}
  const net=new Network({source:'osm',roads:[
    road([[-80,0],west]),road([west,south],ring),road([south,east,north,west],ring),
    road([south,[0,80]]),road([[80,0],east],{oneway:'yes'}),
    road([east,[80,-65]],{highway:'footway'}),road([north,[0,-80]],{name:'Salida norte'})]})
  const route=net.route([-78,0],[0,-72],true)
  assert.equal(route.turns.length,1)
  const before=nextTurn(route)
  assert.equal(before.action,'Rotonda · 2.ª salida')
  assert.equal(before.name,'Salida norte')
  close(before.distance,60)
  routeProgress(route,...south)
  const inside=nextTurn(route)
  assert.equal(inside.action,'Toma la 2.ª salida')
  close(inside.distance,2*Math.hypot(18,18))
  routeProgress(route,0,-36)
  assert.equal(nextTurn(route),null)
  assert.equal(nextTurn(net.route([-78,0],[0,71],true)).exit,1)
  assert.ok(!nextTurn(net.route([-78,0],[0,-72],false))?.exit)
})

test('All three islands on Mediterráneo stay clear and Montserrat shares a signal phase',async()=>{
  const {signalPhase}=await import('../src/network.js')
  for(const [x,z,r] of [[1476,46,18.719],[1494,324,25.491],[1523,561,11.50]]){
    const road=city.net.nearest(x,z,{drive:true})
    assert.ok(road.e.road.roundabout && road.e.road.oneway)
    close(road.d,r*Math.cos(Math.PI/32),.04)
    const ring=city.net.edges.filter(e=>e.road===road.e.road)
    assert.equal(ring.length,32)
    assert.ok(ring.every(e=>!e.to.signal && !e.from.signal))
  }
  const crossings=city.net.nodes.filter(n=>n.signal && Math.hypot(n.p[0]-1485,n.p[1]-215)<12)
  assert.equal(crossings.length,2)
  const phase=n=>signalPhase(n.edges.find(e=>e.road.name.endsWith('Montserrat')),n)
  assert.equal(phase(crossings[0]),phase(crossings[1]))
  assert.notEqual(phase(crossings[1]),signalPhase(crossings[1].axis,crossings[1]))
})

test('The original portico, oval and football field at Emilio Campra form one continuous walk',()=>{
  const sim=new Simulation(city)
  assert.ok(sim.visit(places[70],false))
  const start=at(sim.walker)
  tick(sim,13.3,{forward:1,run:true})
  assert.ok(distance(start,at(sim.walker))>76)
  assert.ok(distance(places[70].p,at(sim.walker))<2)
  assert.ok(city.campra)
})
test('Descending to Antonio Rivera keeps the camera above all nine treads',()=>{
  const sim=new Simulation(city)
  sim.visit(places[71],false)
  const heights=new Set()
  let landing=-Infinity
  for(let i=0;i<330;i++){
    sim.update(1/60,{forward:1,run:true})
    const t=city.stepAt(...at(sim.walker))
    if(t!=null){
      heights.add(t)
      landing=Math.max(landing,t)
      // The legs settle over several frames, within one 17.5 cm riser.
      assert.ok(sim.walker.y>=t-.07 && sim.walker.y<t+.175)
    }
    const {eye:[x,y,z]}=sim.viewpoint(1/60,16/9)
    assert.ok(y>=(city.stepAt(x,z)??city.land.height(x,z))+.34)
  }
  assert.equal(heights.size,10)
  close(landing-sim.walker.y,1.56,.02)
  assert.ok(distance(places[71].p,at(sim.walker))<4)
  tick(sim,5.7,{forward:-1,run:true})
  assert.ok(distance(places[71].access,at(sim.walker))<5)
})
test('The entrance and playground at IES Maestro Padilla are accessible from the avenue',()=>{
  const sim=new Simulation(city)
  sim.visit(places[72],false)
  const origin=at(sim.walker)
  tick(sim,7.21,{forward:1,run:true})
  assert.ok(distance(origin,at(sim.walker))>40)
  const court=city.courts.find(c=>c.id===72)
  assert.ok(court && !city.collision(court.x,court.z,.44))
})

test('G desde Carrefour, aceleración, inclinación, frenada y vuelta a pie sin perder el coche',()=>{
  const sounds=[]
  const sim=new Simulation(city,{event:e=>sounds.push(e)})
  const parked=at(sim.car)
  assert.ok(sim.nearCar)
  assert.ok(sim.toggleScooter())
  assert.ok(sim.scooter && !sim.drive && !sim.nearCar)
  assert.ok(sounds.includes('power'))
  tick(sim,1.3,{forward:1})
  assert.ok(sim.walker.speed>2 && sim.distanceScooted>1.3)
  sim.jump()
  tick(sim,.4,{right:.78,forward:1})
  assert.equal(sim.walker.jump,0)
  assert.ok(sim.scooter.lean<-.02)
  assert.ok(sim.scooter.steer>0)
  sim.interact()
  assert.ok(sim.scooter.exit)
  tick(sim,1.86,{})
  assert.equal(sim.scooter,null)
  assert.deepEqual(at(sim.car),parked)
  assert.equal(sim.drive,false)
  assert.ok(sim.visit(places[76],false))
  assert.ok(sim.scooter)
  tick(sim,7,{forward:1})
  assert.ok(sim.scooter.speed*3.6>42 && sim.scooter.speed*3.6<=50+1e-9)
  assert.equal(sim.distanceWalked,0)
  assert.equal(sim.distanceDriven,0)
  assert.ok(sim.distanceScooted>32)
  sim.changeCamera();sim.changeCamera()
  const cam=sim.viewpoint()
  assert.ok(cam.inside && cam.eye.every(Number.isFinite))
  // Desde 45 km/h necesita dos segundos y medio.
  tick(sim,3,{brake:true})
  close(sim.walker.speed,0)
  assert.ok(sim.toggleScooter())
  assert.equal(sim.scooter,null)
  sim.visit(places[30],false)
  sim.interact()
  assert.ok(sim.drive)
  assert.equal(sim.toggleScooter(),false)
  sim.visit({...places[30],indoor:true},false)
  assert.ok(sim.room)
  assert.equal(sim.toggleScooter(),false)
})

test('Un patinete en movimiento se detiene ante la fachada y libera los controles al viajar',()=>{
  const sim=new Simulation(city)
  sim.toggleScooter()
  tick(sim,12,{forward:1})
  assert.ok(sim.distanceScooted>13 && sim.distanceScooted<70)
  assert.equal(sim.player.speed,0)
  assert.equal(city.collision(...at(sim.player),.215),null)
  assert.ok(sim.visit(places[73],true))
  assert.ok(sim.drive && !sim.scooter)
})

test('La fila de taxis de la estación tiene tres licencias y deja libre el vial',()=>{
  const rank=city.taxiRanks.find(r=>distance(r.p,places[75].p)<2)
  assert.ok(rank.post)
  assert.equal(rank.cars.length,3)
  assert.equal(new Set(rank.cars.map(c=>c.modelId)).size,3)
  for(const a of rank.cars){
    assert.equal(a.variant,9)
    assert.equal(city.net.surface(a.x,a.z,.9,true),null)
    assert.equal(city.objectAt(a.x,a.z,.28),a)
  }
})

test('Las paradas seleccionan línea, dirección y puertas del Surbus',()=>{
  const traffic=new Traffic(city)
  const sim=new Simulation(city,{traffic})
  for(const [id,key,line,ref,artic] of [[73,'',3,56,false],[73,'Articulado',11,56,true],[74,'',19,385,true],[74,'CentroBus',30,388,false]]){
    const target=galleryEntry(new URLSearchParams('lugar='+id+'&vista='+key))
    assert.ok(sim.visit(target,false))
    const bus=traffic.cars.find(a=>a.bus && a.lastStop?.ref===ref)
    assert.ok(bus && bus.line===line && bus.articulated===artic)
    assert.equal(bus.door,1)
    assert.ok(distance(at(sim.player),at(bus))<18.3)
    tick(sim,4,{})
    assert.equal(bus.speed,0)
    assert.equal(bus.door,1)
    tick(sim,4,{})
    assert.ok(bus.door<.12)
  }
  traffic.enabled=false
  sim.visit(places[73],false)
  assert.equal(traffic.cars.length,0)
})

test('Los intermitentes se apagan al enderezar el coche, las luces de emergencia permanecen',()=>{
  const sim=new Simulation(city)
  sim.interact()
  tick(sim,1.7,{})
  sim.indicate(1)
  assert.equal(sim.car.signal,1)
  tick(sim,.84,{right:.55,forward:1})
  assert.ok(sim.car.turned)
  tick(sim,.61,{})
  assert.equal(sim.car.signal,0)
  sim.indicate(-1)
  sim.indicate(0)
  assert.equal(sim.car.signal,0)
  tick(sim,.8,{right:-1})
  assert.ok(sim.car.hazards)
  sim.indicate(0)
  assert.equal(sim.car.hazards,false)
})

test('con movimiento reducido la cámara no se sacude ni se balancea', () => {
  const s=new Simulation(city)
  s.travel(1463,1611,false)
  s.view=2
  s.impact=.5;s.time=.013
  Object.assign(s.walker,{phase:1.3,gait:1})
  const moving=s.viewpoint(.016,1.6)
  s.calm=true
  s.impact=.5;s.time=.013
  const calm=s.viewpoint(.016,1.6)
  s.impact=0;s.walker.gait=0
  const still=s.viewpoint(.016,1.6)
  assert.ok(Math.abs(calm.eye[1]-still.eye[1])<1e-6)
  assert.ok(Math.abs(moving.eye[1]-still.eye[1])>1e-4)
})

comprobarManiobras(test,city)
checkDistricts(test,city,world,'Plano aproximado')
checkTrenTuristico(test,city,'Plano aproximado')
checkCentrosComerciales(test,city,world,'Plano aproximado')
