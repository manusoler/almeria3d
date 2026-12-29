import test from 'node:test'
import assert from 'node:assert/strict'
import { canSpawn,chassis,closing,contact,entersPlayer,movement,trafficConflict,person,slideContact,strollerParts,twoWheels,vehicleParts } from '../src/contactos.js'
import { avoidParked,passingCoaches } from '../src/lane-space.js'
import { clearCoach,makeRoom,riderGap } from '../src/bus-traffic.js'
import { busContact,busKey,exitBus } from '../src/bus-control.js'
import { design } from '../src/bus-types.js'
import { taxiKey } from '../src/taxista.js'
import { clearCrossing,giveWay,stepOut } from '../src/crossing.js'
import { busHit } from '../src/surbus.js'
import { driveCar } from '../src/driving.js'
import { newDriver,Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { promenade,Strollers } from '../src/paseantes.js'
import { newScooter,scooterStep } from '../src/scooter.js'
import { obstructed } from '../src/dos-ruedas.js'
import { parkRide } from '../src/patinetes.js'
import { bikeStep,newBike } from '../src/bicicleta.js'
import { ciclo } from '../src/pedaleo.js'
import { catalogue } from '../src/body-spec.js'
import { Grid,offset,random } from '../src/math.js'
import { City } from '../src/city.js'
import { SURFACE } from '../src/terrain.js'

const flat=()=>0
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)
const modes=['coche','patinete','bici']
const drivers=['turismo','aparcado','furgoneta','bus','remolque','patinete','bici','peatón','carrito']
function scene(mode){
  const obstacles=[]
  const city={land:{base:flat,height:flat,type:()=>SURFACE.town},net:{surface:()=>({delta:-2})},
    collision:()=>null,obstacles:{cell:()=>obstacles}}
  const car=newDriver(),walker={x:0,z:0,y:0,yaw:0,vx:0,vz:0,speed:0}
  const traffic={enabled:true,peds:[],cars:[],riders:{list:[]},strollers:{list:[]}}
  const events=[]
  const sim={city,car,walker,traffic,obstacles,events,groundY:flat,time:0,distanceDriven:0,
    distanceScooted:0,distanceCycled:0,impact:0,event:(...a)=>events.push(a)}
  if(mode==='bici')sim.bike=newBike({id:0,finish:0x336a8c})
  if(mode==='patinete')sim.scooter=newScooter()
  const wheels=sim.bike||sim.scooter
  if(wheels)car.x=100
  const p=wheels?walker:car
  const step=sim.bike?bikeStep:sim.scooter?scooterStep:driveCar
  const tick=(s,forward=0,right=0,hz=120)=>{
    const dt=1/hz
    for(let i=0;i<Math.round(s*hz);i++){
      step(sim,dt,{forward,right})
      sim.time+=dt
    }
  }
  const shape=(q=p)=>wheels?twoWheels(q,!!sim.bike):chassis(q)
  return {sim,p,shape,tick,engine:wheels||car}
}

function add(s,kind,x,z,yaw=0){
  const a={x,z,yaw,speed:0}
  if(kind==='peatón')s.traffic.peds.push(a)
  else if(kind==='carrito')s.traffic.strollers.list.push({...a,pushing:true})
  else if(kind==='bici'||kind==='patinete')s.traffic.riders.list.push({...a,cycle:kind==='bici' && ciclo(0)})
  else if(kind==='aparcado')s.obstacles.push({...a,type:'parked',radius:1.26,variant:7})
  else {
    a.style=kind==='furgoneta'?7:2
    if(kind==='bus'||kind==='remolque')a.bus=true
    if(kind==='remolque'){a.articulated=true;a.z-=9.143}
    s.traffic.cars.push(a)
  }
  return a
}

test('Las normales de contacto separan carrocerías giradas, cantos, ruedas y peatones',()=>{
  const rng=random(89007)
  let hits=0
  for(let i=0;i<5000;i++){
    const p={x:rng()*4-2,z:rng()*6-3,yaw:rng()*6.28,garage:catalogue[i%catalogue.length].id}
    const q={x:0,z:0,yaw:rng()*6.28}
    const a=i%3?chassis(p):twoWheels(p,true)
    const b=[person(q),twoWheels(q,true),twoWheels(q,false),chassis(q)][i%4]
    const ab=contact(a,b),ba=contact(b,a)
    assert.equal(!!ab,!!ba)
    if(!ab)continue
    hits++
    close(ab.gap,ba.gap)
    close(Math.hypot(ab.nx,ab.nz),1)
    close(ab.nx,-ba.nx)
    close(ab.nz,-ba.nz)
    const d=.00001-ab.gap
    assert.ok(!contact({...a,x:a.x+d*ab.nx,z:a.z+d*ab.nz},b))
  }
  assert.ok(hits>1500)
})

for(const mode of modes)test(mode+' · se puede frenar, retroceder y salir de un solapamiento sin reiniciar',()=>{
  for(const kind of drivers){
    const {sim,p,engine,tick}=scene(mode)
    add(sim,kind,0,0)
    for(let i=0;i<130;i++){
      const {x,z}=p
      tick(1/120)
      assert.ok(Math.hypot(p.x-x,p.z-z)<=2.421/120,kind)
    }
    assert.ok(Math.hypot(p.x,p.z)>.51,kind)
    assert.equal(engine.speed,0)
    assert.equal(sim.distanceCycled+sim.distanceDriven+sim.distanceScooted,0)
    assert.equal(sim.events.length,0)
    const {x,z}=p
    tick(1,-1)
    assert.ok(Math.hypot(p.x-x,p.z-z)>.86,kind)
  }
})

for(const mode of modes)test(mode+' · ningún contacto frontal atraviesa al otro usuario ni impide la marcha atrás',()=>{
  for(const kind of drivers){
    const {sim,p,engine,tick}=scene(mode)
    add(sim,kind,0,-10,kind==='remolque'?0:Math.PI*.5)
    engine.speed=mode==='coche'?41:6.23
    // Incluye caerse de las dos ruedas, levantarse y volver a apoyarse.
    tick(6,1)
    assert.ok(!engine.golpe,kind)
    assert.ok(p.z< -1.5 && p.z> -9.48,kind+' '+p.z)
    assert.ok(Math.abs(engine.speed)<.141,kind)
    if(['peatón','patinete','bici','carrito'].includes(kind))assert.equal(sim.events.length,0,kind)
    const {z}=p
    tick(1,-1)
    assert.ok(p.z>z+.85,kind+' '+p.z+' desde '+z)
  }
})

test('El conductor del Surbus ve al peatón y a las dos ruedas en ambos extremos, incluido el remolque',()=>{
  for(const [line,end] of [[1,-4.234],[3,-6],[11,-5.453],[11,12.554]]){
    for(const kind of ['peatón','patinete','bici','carrito']){
      const {sim}=scene('coche')
      const dir=Math.sign(end)
      const v={line,articulated:line===11,x:0,z:0,yaw:0}
      const before={...v,bus:true,z:-dir*.1}
      // La pose candidata todavía no lleva el estado del vehículo.
      add(sim,kind,0,end+dir*.211,dir<0?0:Math.PI)
      assert.equal(busContact(sim.city,sim.traffic,v,before),'pedestrian',line+' '+kind)
      assert.equal(busContact(sim.city,sim.traffic,before,{...v,bus:true}),null)
    }
  }
})

test('El frontal del autobús frena antes de hundirse en el paragolpes de un coche',()=>{
  const {sim}=scene('coche')
  const v={line:3,x:0,z:0,yaw:0}
  const before={...v,bus:true,z:.071}
  const other=add(sim,'turismo',0,-6,0)
  const b=vehicleParts(other)[0]
  other.z-=b.n+b.r-.013
  assert.equal(busContact(sim.city,sim.traffic,v,before),'car')
  assert.equal(busContact(sim.city,sim.traffic,before,{...v,bus:true}),null)
})

test('Un autobús respeta el barrido del remolque que aún está cruzando delante',()=>{
  const {sim}=scene('coche')
  const v={bus:true,line:3,x:0,z:0,yaw:0}
  const next={...v,z:-.05}
  const other={bus:true,line:11,articulated:true,x:10,z:-8,yaw:Math.PI/2}
  sim.traffic.cars.push(other)
  assert.ok(!vehicleParts(other).some(b=>contact(vehicleParts(next)[0],b)))
  assert.equal(busContact(sim.city,sim.traffic,next,v),'car')
  assert.equal(busContact(sim.city,sim.traffic,v,next),null)
  other.x+=5
  assert.equal(busContact(sim.city,sim.traffic,next,v),null)
})

test('La zaga del articulado respeta una plaza situada en la celda siguiente',()=>{
  const {sim}=scene('coche')
  const {city,traffic}=sim
  traffic.city=city
  Object.assign(city,{obstacles:new Grid(36),parkedCars:new Grid(20),features:new Grid(56),streetProps:[]})
  const bus={bus:true,line:11,articulated:true,x:0,z:32.84,yaw:0}
  const tail=vehicleParts(bus)[1]
  const car=City.prototype.prop.call(city,'parked',0,tail.z+tail.n+tail.r+2.35,0,1.26,1.53,0)
  assert.equal(city.obstacles.cell(bus.x,bus.z).length,0)
  const reverse={...bus,z:bus.z+.14}
  assert.ok(!busContact(city,traffic,bus))
  assert.equal(busContact(city,traffic,reverse,bus),'car')
  assert.ok(!busContact(city,traffic,bus,reverse))
  assert.equal(trafficConflict(traffic,bus,reverse)?.actor,car)
  assert.ok(!canSpawn(traffic,reverse,'car'))
  car.departed=true
  assert.ok(!trafficConflict(traffic,bus,reverse))
  assert.ok(canSpawn(traffic,reverse,'car'))
})

test('Bici y patinete se aparcan en huecos separados y sólo se retira el que se va a usar',()=>{
  const {sim}=scene('patinete')
  sim.touchCar=()=>false
  sim.traffic.hitCar=sim.traffic.hitPerson=()=>false
  sim.city.docks=[{x:10,z:5}]
  sim.city.net.surface=()=>null
  sim.parkedBike={x:-.81,z:.035,yaw:.55}
  const ride=parkRide(sim,{...sim.scooter,dock:0})
  assert.ok(ride && ride.x>0)
  sim.parkedRide=ride
  const shape=twoWheels(ride,false)
  assert.ok(!contact(shape,twoWheels(sim.parkedBike,true)))
  const spec={front:-.455,rear:.455,clearance:.149}
  assert.ok(!obstructed(sim,ride.x,ride.z,ride.yaw,spec))
  assert.ok(obstructed(sim,-.81,0,0,spec))
  assert.ok(!obstructed(sim,-.81,0,0,{...spec,bike:true}))
  assert.ok(obstructed(sim,ride.x,ride.z,ride.yaw,{...spec,bike:true}))
})

test('El conductor del autobús y el tráfico respetan las dos ruedas aunque ya no haya nadie al manillar',()=>{
  const {sim}=scene('coche')
  const t=sim.traffic,far={x:100,z:200,yaw:0}
  const bus={bus:true,line:3,x:0,z:0,yaw:0}
  const next={...bus,z:-1}
  const a={x:-6,z:-7,yaw:Math.PI/2}
  for(const field of ['parkedBike','parkedRide']){
    t[field]={x:0,z:-7,yaw:0}
    assert.ok(entersPlayer(t,a,{...a,x:6},'car',far,far))
    assert.equal(busContact(sim.city,t,next,bus),'pedestrian')
    assert.equal(busContact(sim.city,t,bus,next),null)
    t[field]=null
    assert.ok(!entersPlayer(t,a,{...a,x:6},'car',far,far))
  }
})

test('Al poblar una calle se reserva el espacio del coche, las bicis y los paseantes',()=>{
  const {sim}=scene('coche')
  const t=Object.assign(sim.traffic,{city:sim.city})
  const player={x:83,z:15}
  t.parkedBike={x:5,z:0,yaw:0}
  t.parkedRide={x:-5,z:0,yaw:0}
  const available=(x,z,kind='walker')=>canSpawn(t,{x,z,yaw:0,pushing:true,cycle:true},kind,player,sim.car)
  for(const kind of ['car','rider','walker','stroller']){
    assert.ok(available(0,20,kind))
    for(const x of [-5,0,5])assert.ok(!available(x,0,kind))
  }
  assert.ok(!available(5,-1.03))
  assert.ok(!available(0,3.12,'stroller'))
  add(sim,'peatón',0,20)
  assert.ok(!available(0,20,'car'))
  assert.ok(!available(0,20.87,'rider'))
  assert.ok(available(0,21.88,'rider'))
})

test('El tráfico pasa bajo el Cable Inglés y sigue respetando al peatón al bajar a la calle',()=>{
  for(const kind of ['car','walker','rider','stroller'])for(const hz of [20,30,60]){
    const {sim}=scene('coche'),{city,car,walker:p}=sim
    car.x=23
    city.net.grid={cell:()=>[]}
    city.stepAt=city.net.surface=()=>null
    p.onDeck=true;p.y=9
    const road=kind==='car'?{width:4,lanes:1}:kind==='rider'?{width:1.75,hw:'cycleway',foot:true,oneway:true}:{width:4,foot:true}
    const x=kind==='walker'?-.55:0
    const e={road,a:[x,40],b:[x,-40],from:{edges:[]},to:{edges:[]},yaw:0,dx:0,dz:-1,len:80}
    const a={...newScooter(),x:0,z:4,yaw:0,dist:36,e,id:3,style:1,base:kind==='walker'?1.5:4.7,
      phase:0,age:0,stuck:0,gait:1,side:1}
    if(kind==='rider')a.cycle=ciclo(0)
    if(kind==='stroller')promenade(city,1,0,0,-Math.PI/2,80,1,[[36,2,1.5,true]])
    const t=new Traffic(city)
    t.cooldown=60
    const atGround={...a,z:0,pushing:true}
    assert.ok(canSpawn(t,atGround,kind,p,car))
    assert.ok(!canSpawn(t,atGround,kind,{...p,y:0,onDeck:false},car))
    assert.ok(!canSpawn(t,atGround,kind,p,{...car,x:0}))
    if(kind==='car')t.cars.push(a)
    if(kind==='walker')t.peds.push(a)
    if(kind==='rider')t.riders.list.push(a)
    if(kind==='stroller')t.strollers.reset(p,car,t)
    const actor=kind==='stroller'?t.strollers.list[0]:a
    for(let i=0;i<5*hz;i++){
      t.step(1/hz,p,car,i/hz)
      close(actor.x,0)
    }
    assert.ok(actor.z< -2,kind+' · '+hz+' FPS · '+actor.z)
  }
})

test('Al reactivar el tráfico en un paseo, nadie aparece sobre la rueda delantera o trasera',()=>{
  for(const mode of ['bici','patinete'])for(const end of [-1,1]){
    const {sim,p,engine}=scene(mode)
    const t=Object.assign(sim.traffic,{city:sim.city})
    // A 72 cm del centro cabe una persona a pie, pero la rueda ocupa el paso.
    promenade(sim.city,0,0,1+end*.72,0,12,1,[[6,2,1.21]])
    t.strollers=new Strollers(sim.city)
    t.strollers.reset(p,sim.car,t,engine)
    assert.equal(t.strollers.list.length,0,mode+' · '+end)
    t.strollers.step(.05,p,sim.car,engine,t)
    assert.equal(t.strollers.list.length,0)
    p.x+=2
    t.strollers.step(.05,p,sim.car,engine,t)
    assert.equal(t.strollers.list.length,1)
  }
})

test('Los viandantes se cruzan y rodean bicicletas, patinetes y carritos sin atravesarlos',()=>{
  for(const kind of ['peatón','bici','patinete','carrito'])for(const hz of [20,30,60,120])for(const wall of [-1,0,1]){
    const {sim}=scene('coche'),car=sim.car
    const traffic=sim.traffic=new Traffic(sim.city)
    car.x=23
    sim.city.stepAt=flat
    sim.city.collision=(x,z,r)=>wall*x+r>.32?'wall':null
    const e={road:{width:4,foot:true},a:[-.55,40],b:[-.55,-40],from:{},to:{},yaw:0,dx:0,dz:-1,len:80}
    const walker=dir=>{
      const p=add(sim,'peatón',0,dir*3,dir===1?0:Math.PI)
      return Object.assign(p,{e,dist:37,age:0,stuck:0,gait:1,phase:0,base:1.41,speed:1.41,side:dir,reverse:dir<0})
    }
    const a=walker(1)
    const b=kind==='peatón'?walker(-1):add(sim,kind,0,0)
    const parts=()=>kind==='peatón'?[person(b)]:kind==='carrito'?strollerParts({...b,pushing:true}):[twoWheels(b,kind==='bici')]
    const label=kind+' · '+hz+' FPS · muro '+wall
    for(let i=0;i<6*hz;i++){
      for(const p of traffic.peds){
        assert.ok(traffic.updateAgent(p,1/hz,car,car,i/hz,true))
        assert.ok(!parts().some(c=>contact(person(a),c)),label)
        assert.ok(Math.abs(p.x)<1.17,label)
      }
    }
    assert.ok(a.z< -2 && (kind!=='peatón' || b.z>2),label+' · '+a.z+' / '+b.z)
  }
})

test('Después de levantarse, el peatón bordea un coche compacto sin quedarse pegado al lateral',()=>{
  const {sim}=scene('coche'),c=sim.car
  c.x=23
  const city=sim.city,t=sim.traffic=new Traffic(city)
  city.stepAt=flat
  city.objectAt=City.prototype.objectAt
  city.collision=(x,z,r,altura,terreno)=>!terreno && city.objectAt(x,z,r)?'prop':null
  const coche={type:'parked',x:0,z:0,yaw:0,variant:6}
  sim.obstacles.push(coche)
  const caja=vehicleParts(coche)[0]
  const e={road:{width:4,foot:true},a:[1.65,40],b:[1.65,-40],from:{},to:{},yaw:0,dx:0,dz:-1,len:80}
  // El sondeo general de las plazas mide 1,88 m de ancho. Este coche
  // mide 1,686 m y deja paso entre la puerta y la acera.
  const p=add(sim,'peatón',-1.157,-.71)
  Object.assign(p,{e,dist:40.71,age:0,stuck:0,gait:0,phase:0,base:1.41,speed:0,side:1})
  for(let i=0;i<6*60;i++){
    assert.ok(t.updateAgent(p,1/60,c,c,i/60,true))
    assert.ok(!contact(person(p),caja))
  }
  assert.ok(p.x>1,'ha vuelto a la acera '+p.x)
})

test('El peatón rodea los paragolpes de cada modelo y reconoce cuándo queda libre la plaza',()=>{
  for(const hz of [20,30,60])for(const side of [1,-1])for(const variant of [0,2,7,10]){
    const {sim}=scene('coche'),c=sim.car
    c.x=23
    const t=sim.traffic=new Traffic(sim.city)
    sim.city.stepAt=flat
    const parked={type:'parked',x:0,z:0,yaw:side*Math.PI/2,variant}
    sim.obstacles.push(parked)
    const b=vehicleParts(parked)[0],x=(b.n+b.r+.072)*side
    const e={road:{width:4,foot:true},a:[x-.55,40],b:[x-.55,-40],from:{},to:{},yaw:0,dx:0,dz:-1,len:80}
    const p=add(sim,'peatón',x,3)
    Object.assign(p,{e,dist:37,age:0,stuck:0,gait:1,phase:0,base:1.41,speed:1.41,side:1})
    for(let i=0;i<6*hz;i++){
      assert.ok(t.updateAgent(p,1/hz,c,c,i/hz,true))
      assert.ok(!contact(person(p),b))
      assert.ok(Math.abs(p.x-x)<.64)
    }
    assert.ok(p.z< -2)
    for(const kind of ['walker','rider','stroller']){
      const start={x,z:2,yaw:0,pushing:true,cycle:ciclo(0)},end={x,z:-2,yaw:0}
      parked.departed=false
      assert.equal(entersPlayer(t,start,end,kind,c,c)?.actor,parked)
      parked.departed=true
      assert.ok(!entersPlayer(t,start,end,kind,c,c))
    }
  }
})

test('Al salir de una cola se sigue cediendo el paso al peatón que cruza',()=>{
  for(const hz of [20,30,60])for(const type of ['turismo','bus']){
    const {sim}=scene('coche'),c=sim.car,t=sim.traffic=new Traffic(sim.city)
    c.x=18
    const e={road:{width:4,lanes:1},a:[0,40],b:[0,-80],from:{},to:{},yaw:0,dx:0,dz:-1,len:120,crossings:[40]}
    const a=add(sim,type,0,type==='bus'?7.86:4.19)
    Object.assign(a,{dist:40-a.z,e,id:1,stuck:3,base:7,phase:0,age:10,gait:1,side:1})
    const p={x:-3.6,z:0,vx:1.55,vz:0,yaw:Math.PI/2,speed:1.55}
    for(let i=0;i<8*hz;i++){
      assert.ok(t.updateAgent(a,1/hz,p,c,i/hz,false,null))
      if(p.x<1)assert.equal(a.speed,0,type+' a '+hz+' fps')
      assert.ok(!contact(vehicleParts(a)[0],person(p,.318)))
      p.x+=p.vx/hz
    }
    assert.ok(a.z<0,type+' a '+hz+' fps')
  }
})

test('Un vehículo ya sobre el paso puede avanzar sin arrimar el costado al peatón',()=>{
  for(const hz of [20,30,60])for(const type of ['turismo','bus'])for(const side of [-1,1]){
    const {sim}=scene('coche'),c=sim.car,t=sim.traffic=new Traffic(sim.city)
    c.x=18
    const e={road:{width:4,lanes:1},a:[0,40],b:[0,-80],from:{},to:{},yaw:0,dx:0,dz:-1,len:120,crossings:[40]}
    const a=add(sim,type,side*.032,0),b=vehicleParts(a)[0]
    Object.assign(a,{dist:40,e,id:1,stuck:0,base:7,phase:0,age:10,gait:1,side:1})
    const p={x:a.x-side*(b.w+b.r+.319),z:-.51,yaw:side*Math.PI/2,speed:0}
    for(let i=0;i<12*hz && a.z>=-8;i++){
      const before={...a}
      assert.ok(t.updateAgent(a,1/hz,p,c,i/hz,false,null))
      assert.ok(!entersPlayer(t,before,a,'car',p,c))
      assert.ok(!contact(vehicleParts(a)[0],person(p,.318)))
      assert.ok(Math.hypot(a.x-before.x,a.z-before.z)<8/hz)
    }
    assert.ok(a.z< -8,type+' a '+hz+' fps')
  }
})

test('Un coche aparcado no forma parte de la cola y se rebasa por el lado libre',()=>{
  for(const hz of [20,30,60])for(const side of [-1,1])for(const yaw of [0,.01357*side,-.11*side])for(const x of [.75,1.3,1.78]){
    const {sim}=scene('coche'),c=sim.car
    c.x=18
    const city=sim.city,t=sim.traffic=new Traffic(city)
    city.objectAt=City.prototype.objectAt
    city.collision=(x,z,r)=>city.objectAt(x,z,r)?'prop':null
    const e={road:{width:4,lanes:1},a:[0,40],b:[0,-80],from:{},to:{},yaw:0,dx:0,dz:-1,len:120}
    const parked={type:'parked',x:side*x,z:0,yaw,variant:0}
    sim.obstacles.push(parked)
    const a=add(sim,'turismo',0,5),body=vehicleParts(parked)[0]
    Object.assign(a,{dist:35,e,id:1,stuck:0,base:7,phase:0,age:10,gait:1,side:1})
    for(let i=0;i<16*hz && a.z>=-9;i++){
      const before=a.x
      assert.ok(t.updateAgent(a,1/hz,c,c,i/hz,false,null))
      assert.ok(!contact(vehicleParts(a)[0],body))
      assert.ok(Math.abs(a.x-before)*hz<1.8)
    }
    assert.ok(a.z< -9)
    close(parked.x,side*x)
    close(parked.z,0)
  }
})

test('Al adelantar se descarta un lado si hay otro coche aparcado a mitad de camino',()=>{
  const {sim}=scene('coche')
  sim.city.objectAt=City.prototype.objectAt
  for(const side of [-1,1]){
    sim.obstacles.length=0
    const a={x:0,z:19,yaw:0,style:2,odometer:0}
    const c={x:-side*.7,z:0,yaw:0}
    const first=avoidParked(sim.city,a,c)
    assert.ok(first*side>0)
    a.pass=null
    add(sim,'aparcado',first,9)
    assert.ok(avoidParked(sim.city,a,c)*side<0)
  }
})

test('Entre dos vehículos del tráfico también se comprueba todo el recorrido de cada maniobra',()=>{
  for(const kind of drivers){
    const {sim}=scene('coche')
    sim.traffic.city=sim.city
    const a=add(sim,'turismo',-14,0,Math.PI/2)
    add(sim,kind,0,0)
    const hit=trafficConflict(sim.traffic,a,{x:14,z:0,yaw:a.yaw})
    assert.ok(hit && hit.actor!==a,kind)
    assert.ok(!trafficConflict(sim.traffic,a,{x:-15,z:0,yaw:a.yaw}),kind)
  }
})

test('Dos coches pueden retroceder en fila sólo si ambos conservan el hueco del paragolpes',()=>{
  const {sim}=scene('coche')
  const a=add(sim,'turismo',0,0)
  const body=vehicleParts(a)[0]
  const b=add(sim,'turismo',0,2*(body.n+body.r)+.029)
  const next={x:0,z:.084,yaw:0}
  const queue=new Map([[a,next],[b,{...next,z:b.z+.084}]])
  const conflict=()=>trafficConflict(sim.traffic,a,next,null,queue)
  assert.equal(trafficConflict(sim.traffic,a,next).actor,b)
  assert.ok(!conflict())
  assert.ok(!trafficConflict(sim.traffic,b,queue.get(b),null,queue))
  queue.get(b).z-=.051
  assert.equal(conflict().actor,b)
  queue.get(b).z+=.051
  const p=add(sim,'peatón',0,b.z+body.n+body.r+.34)
  assert.equal(trafficConflict(sim.traffic,b,queue.get(b),null,queue).actor,p)
})

test('La fila deja sitio al autobús sólo cuando puede retroceder hasta el último vehículo',()=>{
  for(const hz of [20,30,60,120]){
    const {sim}=scene('coche')
    const traffic=Object.assign(sim.traffic,{city:sim.city,hitPerson:()=>false})
    const c={bus:true,line:3,x:0,z:0,yaw:0,speed:0,
      work:{blocked:3,assist:true,s:0,path:{frame:d=>({x:0,z:-d,yaw:0})}}}
    const bumper=vehicleParts(c)[0]
    let front=bumper.z-bumper.n-bumper.r
    const queue=[]
    for(const kind of ['turismo','furgoneta','turismo']){
      const a=add(sim,kind,0,0,Math.PI),b=vehicleParts(a)[0]
      a.z=front-b.n-b.r-.029
      Object.assign(a,{dist:5,stuck:2,e:{yaw:a.yaw}})
      front=a.z-b.n-b.r
      queue.push(a)
    }
    const start=queue.map(a=>a.z)
    const move=()=>makeRoom(traffic,c,queue[0],1/hz)
    add(sim,'peatón',0,front-.314)
    assert.ok(!move())
    traffic.peds.length=0
    queue[2].door=1
    assert.ok(!move())
    assert.deepEqual(queue.map(a=>a.z),start)
    queue[2].door=0
    assert.ok(move())
    const shift=start[0]-queue[0].z
    assert.ok(shift>1/hz && shift<1.6/hz)
    for(const [i,a] of queue.entries()){
      close(start[i]-a.z,shift)
      close(a.speed,0)
    }
  }
})

function behind(mode,space){
  const state=scene(mode),{sim,p,shape,engine}=state
  const traffic=sim.traffic=new Traffic(sim.city),car=sim.car
  const rider=mode==='coche'?null:engine
  const e={road:{width:6.53,major:true,lanes:1},a:[0,50],b:[0,-90],from:{},to:{},yaw:0,dx:0,dz:-1,len:140}
  const queue=[]
  const lead=shape()
  let rear=lead.z+lead.n+lead.r
  for(let i=0;i<2;i++){
    const a=add(sim,i?'furgoneta':'turismo',0,0)
    const b=vehicleParts(a)[0]
    a.z=rear+b.n+b.r+(i?.028:space)
    Object.assign(a,{dist:50-a.z,e,id:i+1,base:9,stuck:0,phase:0,age:0,gait:1,side:1})
    rear=a.z+b.n+b.r
    queue.push(a)
  }
  const run=(hz,seconds,input)=>{
    for(let i=0;i<Math.round(seconds*hz);i++){
      state.tick(1/hz,input)
      let front=shape()
      for(const a of queue){
        assert.ok(traffic.updateAgent(a,1/hz,p,car,sim.time,false,rider))
        const body=vehicleParts(a)[0]
        const gap=contact(front,body)?.gap
        assert.ok(!gap,mode+' · '+hz+' FPS · '+i+' / '+a.id+' / '+gap+' / '+p.z)
        front=body
      }
    }
  }
  return {sim,p,queue,rear,run}
}

test('Un coche en espera deja espacio para iniciar la marcha atrás en coche, bici o patinete',()=>{
  for(const mode of modes)for(const hz of [20,30,60]){
    const {sim,p,queue,rear,run}=behind(mode,.026)
    const start=queue.map(a=>a.z)
    run(hz,1,0)
    add(sim,'peatón',0,rear+.313)
    run(hz,.5,-1)
    for(const [i,a] of queue.entries())close(a.z,start[i])
    assert.ok(p.z<.027)
    sim.traffic.peds.length=0
    run(hz,4,-1)
    assert.ok(p.z>1.92 && p.z<2.18,mode+' · '+hz+' FPS · '+p.z)
    for(const [i,a] of queue.entries()){
      assert.ok(a.z>start[i]+1.89 && a.z<=start[i]+2.141)
      for(const wheel of a.wheels)close(wheel,start[i]-a.z,.001)
    }
  }
})

test('Al recular, las dos ruedas y los peatones detrás eligen el hueco que deja la pared',()=>{
  for(const mode of modes)for(const kind of ['bici','patinete','peatón','carrito']){
    for(const hz of [20,30,60])for(const wall of [-1,1,2]){
      if(wall===2 && mode!=='coche')continue
      const {sim,p,tick,shape}=scene(mode),{car,city}=sim,rider=sim.bike||sim.scooter
      const foot=kind==='peatón',stroller=kind==='carrito'
      city.net.grid={cell:()=>[]}
      city.stepAt=city.net.surface=()=>null
      city.collision=(x,z,r)=>(wall===2?Math.abs(x):x*wall)+r>1.11?'wall':null
      const e={road:{width:1.75,hw:'cycleway',foot:true,oneway:true},a:[0,50],b:[0,-90],
        from:{edges:[]},to:{edges:[]},yaw:0,dx:0,dz:-1,len:140}
      const a={...newScooter(),x:0,z:0,e,id:3,base:foot||stroller?1.32:4.7,yaw:0,stuck:0,
        phase:0,age:0,gait:1,side:1,pushing:stroller}
      if(kind==='bici')a.cycle=ciclo(0)
      const footprint=()=>foot?[person(a)]:stroller?strollerParts(a):[twoWheels(a,a.cycle)]
      const lead=shape(),rear=lead.z+lead.n+lead.r
      a.z=rear-Math.min(...footprint().map(b=>b.z-b.n-b.r))+.038
      a.dist=50-a.z
      if(stroller)promenade(city,1,0,0,-Math.PI/2,80,1,[])
      const traffic=sim.traffic=new Traffic(city)
      if(foot)traffic.peds.push(a)
      else if(stroller){
        a.path=city.promenades[0];a.d=40-a.z
        traffic.strollers.list.push(a)
      }else traffic.riders.list.push(a)
      const label=[mode,kind,hz,wall].join(' · ')
      for(let i=0;i<4*hz;i++){
        const {x,z}=a
        tick(1/hz,i<hz?0:-1)
        if(foot)traffic.updateAgent(a,1/hz,p,car,sim.time,true,rider)
        else if(stroller)traffic.strollers.step(1/hz,p,car,rider,traffic)
        else traffic.riders.step(1/hz,p,car,rider)
        for(const b of footprint())assert.ok(!contact(shape(),b),label)
        assert.ok(Math.hypot(a.x-x,a.z-z)*hz<5,label)
      }
      assert.ok(wall===2?p.z<.04:p.z>1.5,label+' · '+p.z)
    }
  }
})

test('La fila se detiene antes de rozar una farola con la esquina del último coche',()=>{
  const {sim,queue,rear,run}=behind('coche',.026)
  const b=queue[1],z=b.z,body=vehicleParts(b)[0]
  const pole={type:'lamp',radius:.12,x:body.w+.1,z:rear+.336}
  sim.obstacles.push(pole)
  run(30,1,0)
  run(30,3,-1)
  assert.ok(b.z>z+.12 && b.z<z+.28)
  assert.ok(!contact(vehicleParts(b)[0],person(pole,pole.radius)))
})

test('Tras esperar en el semáforo se conserva la distancia con el jugador detenido',()=>{
  for(const mode of modes){
    const {queue,run}=behind(mode,2.4)
    const start=queue[0].z
    run(30,10,0)
    assert.ok(start-queue[0].z<1.46,mode)
  }
})

test('Al encadenar dos autobuses en un giro se mantiene el hueco hasta que arranca el primero',()=>{
  for(const hz of [20,30,60]){
    const {sim}=scene('coche')
    const t=sim.traffic=new Traffic(sim.city),c=sim.car
    Object.assign(c,{bus:true,line:15,work:{blocked:0,yielding:5}})
    const e={road:{width:4,lanes:1},a:[0,40],b:[0,-40],from:{},to:{},yaw:0,dx:0,dz:-1,len:80}
    const a=add(sim,'bus',0,12.76)
    Object.assign(a,{dist:40-a.z,e,id:1,line:15,stuck:5,base:9,phase:0,age:10,gait:1,side:1})
    for(let i=0;i<4*hz;i++){
      assert.ok(t.updateAgent(a,1/hz,c,c,i/hz,false,null))
      if(i<hz)close(a.z,12.76)
      else {c.work.yielding=0;c.speed=3;c.z-=c.speed/hz}
      assert.ok(!contact(vehicleParts(c)[0],vehicleParts(a)[0]))
    }
    assert.ok(a.z<9)
  }
})

test('Un autobús entre una esquina y la fila puede girar a ambos lados sin invadir la zaga',()=>{
  for(const hz of [20,30,60,120])for(const side of [-1,1]){
    const {sim}=scene('coche'),c=sim.car
    const traffic=sim.traffic=new Traffic(sim.city)
    Object.assign(c,{x:17*side,bus:true,line:6,work:{blocked:5}})
    const a=add(sim,'bus',0,0)
    const yaw=.694*side,dx=Math.sin(yaw),dz=-Math.cos(yaw)
    const e={road:{width:4,lanes:1},a:[7*side,4.16],b:[7*side+dx*90,4.16+dz*90],from:{},to:{},yaw,dx,dz,len:90}
    Object.assign(a,{dist:2.86,e,id:1,stuck:5,line:8,base:6.95,phase:0,age:10,gait:1,side:1})
    const b=add(sim,'furgoneta',1.43*side,8.365,-.617*side)
    const rear=vehicleParts(b)[0]
    sim.city.collision=(x,z,r)=>z-r< -5.0701 && x*side<1.6?'wall':null
    for(let i=0;i<2*hz;i++){
      assert.ok(traffic.updateAgent(a,1/hz,c,c,i/hz,false,null))
      assert.ok(!contact(vehicleParts(a)[0],rear))
      assert.ok(!sim.city.collision(a.x+4*Math.sin(a.yaw),a.z-4*Math.cos(a.yaw),1.07))
    }
    assert.ok(a.yaw*side>.12 && a.x*side>.9)
  }
})

test('Al recular junto a una fachada se vuelve a revisar la zaga en cada paso',()=>{
  for(const hz of [20,30,60])for(const side of [-1,1])for(const kind of ['peatón','bici','patinete','turismo','farola','libre']){
    const {sim}=scene('coche'),c=sim.car
    const traffic=sim.traffic=new Traffic(sim.city)
    Object.assign(c,{x:10*side,bus:true,line:1,work:{blocked:8}})
    const e={road:{width:4,lanes:1},a:[0,1],b:[0,-80],from:{},to:{},yaw:0,dx:0,dz:-1,len:81}
    const a=add(sim,'turismo',0,0)
    Object.assign(a,{dist:1,e,id:1,stuck:5,base:9,phase:0,age:10,gait:1,side:1,withdraw:3.65*side})
    const rear=vehicleParts(a)[0]
    let obstacle
    for(let i=0;i<5*hz;i++){
      if(i===hz && kind!=='libre'){
        const x=a.x,z=a.z+rear.n+rear.r+.36
        if(kind==='farola'){
          const lamp={x,z:z+.15,radius:.15}
          sim.obstacles.push(lamp)
          obstacle=person(lamp,lamp.radius)
        }else if(kind==='turismo')obstacle=vehicleParts(add(sim,kind,x,z+rear.n+rear.r))[0]
        else if(kind==='peatón')obstacle=person(add(sim,kind,x,z+.285))
        else obstacle=twoWheels(add(sim,kind,x,z+1),kind==='bici')
      }
      assert.ok(traffic.updateAgent(a,1/hz,c,c,i/hz,false,null))
      if(obstacle)assert.ok(!contact(vehicleParts(a)[0],obstacle))
      if(i===hz-1)close(a.z,.89)
      if(!a.withdraw)break
    }
    if(obstacle)assert.ok(a.z>.89 && a.z<1.78,kind+' '+a.z)
    else close(a.z,3.65)
    close(a.odometer,-a.z)
    close(a.dist,1-a.z)
    assert.ok(a.wheels.every(d=>d<0))
  }
})

test('Las ruedas giran hacia atrás al dejar hueco para la zaga de un autobús',()=>{
  for(const hz of [20,30,60,120]){
    const {sim}=scene('coche'),c=sim.car
    const traffic=sim.traffic=new Traffic(sim.city)
    c.x=20
    const a=add(sim,'turismo',0,0),b=add(sim,'bus',0,0)
    const body=vehicleParts(a)[0],bus=vehicleParts(b)[0]
    b.stuck=8
    b.z=-(bus.n+bus.r+body.n+body.r+.026)
    const e={road:{width:4,lanes:1},a:[0,40],b:[0,-40],from:{},to:{},yaw:0,dx:0,dz:-1,len:80}
    Object.assign(a,{dist:40,e,id:1,stuck:5,base:9,phase:0,age:10,gait:1,side:1})
    assert.ok(traffic.updateAgent(a,1/hz,c,c,10,false,null))
    assert.ok(a.z>0)
    for(const d of a.wheels)close(d,-a.z)
    close(a.odometer,-a.z)
  }
})

test('De frente con el jugador parado, el conductor sale por el lado libre sin empujarlo',()=>{
  for(const wall of [-1,1])for(const hz of [20,30,60]){
    const {sim}=scene('coche')
    sim.city.collision=x=>x*wall>1.3?'wall':null
    const traffic=new Traffic(sim.city),car=sim.car
    car.yaw=Math.PI
    const e={road:{width:6.53,major:true,lanes:1},a:[0,50],b:[0,-90],from:{},to:{},yaw:0,dx:0,dz:-1,len:140}
    const a={e,id:1,style:2,x:0,yaw:0,speed:0,base:9,stuck:0,phase:0,age:0,gait:1,side:1}
    const body=chassis(car),other=vehicleParts({...a,z:0})[0]
    a.z=body.n+body.r+other.n+other.r+.025
    a.dist=50-a.z
    traffic.cars.push(a)
    for(let i=0;i<8*hz && a.z> -8;i++){
      assert.ok(traffic.updateAgent(a,1/hz,car,car,i/hz,false,null))
      assert.ok(!contact(body,vehicleParts(a)[0]))
      assert.ok(!sim.city.collision(a.x))
    }
    assert.ok(a.z<=-8,'Maniobra incompleta a '+hz+' FPS')
    assert.deepEqual([car.x,car.z,car.speed],[0,0,0])
  }
})

test('Junto al Surbus, un peatón puede rodear una farola y una bici apartar la rueda delantera',()=>{
  const {sim}=scene('coche')
  const c={bus:true,line:3,x:0,z:0,yaw:0}
  const p={x:1.602,z:4.983,yaw:0,phase:0},a={x:2.169,z:0,yaw:-Math.PI/2,cycle:ciclo(0),lean:0}
  const traffic={city:sim.city,hitCar:()=>false}
  // En este punto el radio de paso normal ya solapaba un objeto de la acera.
  sim.city.collision=(x,z,r)=>x<1.66 && r>.245?'prop':null
  assert.ok(clearCoach(traffic,c,p,1/60))
  assert.ok(p.x>1.602)
  assert.ok(clearCoach(traffic,c,a,1/60,true))
  assert.ok(a.x>2.169)
})

test('El peatón que cede el paso a un coche ve también la rueda delantera del jugador',()=>{
  for(const bike of [true,false]){
    const {sim,p,shape,engine}=scene(bike?'bici':'patinete')
    const traffic=Object.assign(sim.traffic,{city:sim.city,hitCar:()=>false})
    const vehicle=add(sim,'turismo',2,0)
    const b=shape(),x=b.r+.286,z=b.z-b.n
    const a=add(sim,'peatón',x,z)
    Object.assign(a,{base:1.75,phase:0,e:{a:[0,-2],b:[0,2],len:4},
      yielding:{x:-1,z:0,v:vehicle,remaining:.48}})
    assert.ok(stepOut(traffic,a,1/30,p,sim.car,engine))
    assert.ok(!contact(person(a),b))
    assert.ok(Math.abs(a.z-z)>.04)
  }
})

test('El peatón encajonado entre el lateral de un autobús y un muro conserva el sentido de salida',()=>{
  for(const hz of [20,30,60,120])for(const parado of [false,true]){
    const {sim}=scene('coche')
    const c={bus:true,articulated:true,line:12,x:0,z:0,yaw:0,work:{blocked:parado?2:0}}
    const p={x:1.591,z:3.37,yaw:0,phase:0}
    const traffic={city:sim.city,hitCar:()=>false}
    sim.city.collision=(x,z,r=.17)=>z+r>3.571 || z>1.71 && x+r>1.763?'wall':null
    for(let i=0;i<2*hz;i++){
      if(!parado)c.z-=.015/hz
      if(!clearCoach(traffic,c,p,1/hz))break
      assert.ok(!sim.city.collision(p.x,p.z))
      assert.ok(vehicleParts(c).every(b=>!contact(person(p),b)))
    }
    assert.ok(p.x>1.97 && p.z<1.72,hz+' FPS · '+p.x+', '+p.z)
  }
})

test('Un peatón entre dos autobuses puede salir en diagonal por el hueco de la esquina',()=>{
  for(const hz of [20,30,60,120]){
    const {sim}=scene('coche')
    const bus={bus:true,line:3,x:0,z:0,yaw:0}
    const p={x:-1.344,z:-6.213,yaw:0,phase:0}
    const angle=.16
    const second={...bus,x:p.x-1.5755*Math.cos(angle),z:p.z-1.5755*Math.sin(angle),yaw:Math.PI+angle}
    const t=Object.assign(sim.traffic,{city:sim.city,hitCar:(x,z,r)=>busHit(second,x,z,r)})
    t.cars.push(second)
    const bodies=[...vehicleParts(bus),...vehicleParts(second)]
    assert.ok(t.hitCar(p.x,p.z,.5) && busHit(bus,p.x,p.z,.5))
    for(let i=0;i<hz;i++){
      if(!clearCoach(t,bus,p,1/hz))break
      assert.ok(!bodies.some(b=>contact(b,person(p),.026)))
    }
    assert.ok(p.z< -6.68 && !busHit(bus,p.x,p.z,.764),'Salida a '+hz+' FPS')
  }
})

test('Al ceder el paso a la zaga de un autobús se comprueba quién espera detrás de la bici',()=>{
  for(const hz of [20,30,60,120]){
    const {sim}=scene('coche')
    const traffic=sim.traffic=new Traffic(sim.city)
    const bus=add(sim,'bus',0,0)
    bus.line=7
    const rear=vehicleParts(bus)[0]
    const a={...newScooter(),x:rear.w+rear.r+1,z:rear.z+rear.n,yaw:-Math.PI/2,cycle:ciclo(1),base:4.7}
    const other={...newScooter(),x:a.x+1.46,z:a.z-.277,yaw:a.yaw}
    const wait=twoWheels(other,false)
    traffic.riders.list=[a,other]
    const swept={...bus,x:.24}
    const free=()=>!contact(twoWheels(a,true),wait) && !contact(twoWheels(a,true),rear)
    assert.ok(free() && riderGap(swept,a)<0)
    giveWay(bus,a,swept)
    for(let i=0;i<2*hz && a.crossing;i++){
      clearCrossing(traffic,a,1/hz,true)
      assert.ok(free(),'Ruedas en el cruce a '+hz+' FPS')
    }
    assert.ok(!a.crossing && riderGap(swept,a)>.34,'Paso libre a '+hz+' FPS')
  }
})

test('Un coche puede completar el giro al rozar la esquina de un autobús detenido',()=>{
  const {sim}=scene('coche')
  const traffic=Object.assign(sim.traffic,{city:sim.city,hitPerson:()=>false})
  const c={bus:true,line:3,x:0,z:0,yaw:0,speed:0,
    work:{blocked:2,assist:true,s:0,path:{frame:d=>({x:0,z:-d,yaw:0})}}}
  const a=add(sim,'turismo',0,0,.33)
  Object.assign(a,{e:{yaw:a.yaw},stuck:2,dist:10})
  const gap=()=>contact(vehicleParts(c)[0],vehicleParts(a)[0],1)?.gap+1
  a.z=-8.75
  a.z+=gap()-.023
  close(gap(),.023)
  assert.ok(makeRoom(traffic,c,a,1/30))
  assert.ok(gap()>.055)
})

test('Para bajar del coche hay que poder dar el primer paso sin atravesar a nadie',()=>{
  for(const kind of ['peatón','bici','patinete','carrito','furgoneta','aparcada']){
    const {sim}=scene('coche')
    sim.traffic=new Traffic(sim.city)
    Object.assign(sim,{drive:true,camera:{},view:2,placeWalker:Simulation.prototype.placeWalker,
      viewpoint:()=>({}),resetCamera(){},replan(){},announce(){}})
    const exit=()=>Simulation.prototype.exitVehicle.call(sim)
    const block=side=>{
      if(kind==='aparcada')sim.parkedBike={x:side*1.52,z:0,yaw:0}
      else if(kind==='furgoneta')add(sim,kind,side*2.35,0)
      else add(sim,kind,side*1.52,kind==='carrito'?.96:kind==='bici'?.75:0)
    }
    block(-1)
    assert.ok(exit(),kind)
    assert.ok(sim.walker.x>0,kind)
    sim.drive=true
    add(sim,'peatón',1.57,0)
    assert.equal(exit(),false,kind)
    assert.equal(sim.drive,true)
    sim.traffic.peds.pop()
    assert.ok(exit(),kind)
  }
})

test('El conductor del Surbus evita la rueda que asoma por la puerta y sale por la siguiente',()=>{
  const {sim}=scene('coche'),c=sim.car
  sim.traffic=new Traffic(sim.city)
  Object.assign(c,{bus:true,line:6,door:1,work:{}})
  Object.assign(sim,{drive:true,camera:{},placeWalker:Simulation.prototype.placeWalker,resetCamera(){},announce(){}})
  const [front,middle]=design(c).doors
  const bike=add(sim,'bici',1.91,front+.92)
  assert.ok(exitBus(sim))
  assert.equal(sim.walker.z,middle)
  assert.ok(!contact(person(sim.walker,.318),twoWheels(bike,true)))
})

test('Mientras se abren las puertas del taxi o del Surbus, una bici respeta el paso de los viajeros',()=>{
  for(const bus of [true,false]){
    const {sim}=scene('coche'),c=sim.car
    const t=sim.traffic=new Traffic(sim.city)
    const [x,z]=bus?[3.15,-.128]:[3.94,.962]
    const work=bus?{path:{points:[[0,0]],departure:{next:{name:'Acera'}}}}:{kind:'taxi',customer:true}
    Object.assign(c,{bus,line:bus?3:null,work})
    sim.announce=()=>{}
    if(bus)busKey(sim)
    else taxiKey(sim)
    assert.equal(work.exchange.steps.length,bus?2:1)
    const rider={x,z:z-2,cycle:ciclo(1),yaw:Math.PI}
    const next={x,z:z-.85,yaw:Math.PI}
    assert.ok(entersPlayer(t,rider,next,'rider',c,c))
    work.exchange=null
    assert.ok(!entersPlayer(t,rider,next,'rider',c,c))
  }
})

test('La cámara exterior permite ver al jugador con un autobús a centímetros de su espalda',()=>{
  for(const mode of [...modes,'a pie'])for(const ratio of [.56,1.77]){
    const foot=mode==='a pie'
    const {sim,p,shape}=scene(foot?'bici':mode)
    if(foot)sim.bike=null
    Object.assign(sim.city,{stepAt:()=>null,objectAt:()=>null,buildingAt:()=>null,belowCeiling:(x,z,y)=>y})
    Object.assign(sim,{player:p,rider:sim.bike||sim.scooter,drive:p===sim.car,view:0,
      touchCar:()=>false,toCar:100})
    const reset=()=>Simulation.prototype.resetCamera.call(sim)
    const view=()=>Simulation.prototype.currentView.call(sim,1/60,ratio)
    reset()
    const first=view()
    const a=foot?person(p,.318):shape()
    const bus=add(sim,'bus',0,0)
    bus.y=0
    const b=vehicleParts(bus)[0]
    const front=a.z+a.n+a.r+.027
    bus.z=front-b.z+b.n+b.r
    const above=view()
    assert.ok(!above.hideActor)
    assert.ok(above.eye[1]>3.48)
    assert.ok(above.eye[2]<first.eye[2])
    const line=1.05+(above.eye[1]-1.05)*front/above.eye[2]
    assert.ok(line>3.37,mode+' · '+line)
    assert.deepEqual([p.x,p.z],[0,0])
    sim.traffic.cars.length=0
    for(let i=0;i<120;i++)view()
    const normal=view()
    reset()
    for(let i=0;i<120;i++)view()
    const steady=view()
    for(const [i,n] of normal.eye.entries())close(n,steady.eye[i],.001)
  }
})

test('Un contacto previo permite alejarse sin meterse en un segundo coche',()=>{
  const {sim}=scene('patinete')
  add(sim,'turismo',0,0)
  add(sim,'turismo',1.81,0)
  const p={x:.68,z:0,yaw:0}
  const check=movement(sim,p,q=>person(q,.318),.318,()=>null,1/120)
  assert.ok(check(p.x+.01,p.z))
  assert.ok(check(p.x-.01,p.z))
  assert.ok(!check(p.x,p.z+.05))
  for(let i=0;i<241;i++){
    const blocked=movement(sim,p,q=>person(q,.318),.318,()=>null,1/120)
    if(!blocked(p.x,p.z+.016))p.z+=.016
  }
  assert.ok(p.z>3.67)
})

test('La IA no recorta la curva a través del jugador, incluso entre dos fotogramas libres',()=>{
  const car={...newDriver(),x:91}
  const traffic={onboard:false}
  const walker={x:0,z:0,yaw:0}
  for(const rider of [null,newScooter(),{cycle:ciclo(1)}]){
    for(const kind of ['car','rider','walker','stroller']){
      const a={x:-4,z:0,yaw:Math.PI/2,cycle:ciclo(1),pushing:true}
      assert.ok(entersPlayer(traffic,a,{x:4,z:0,yaw:a.yaw},kind,walker,car,rider))
      a.z=5
      assert.ok(!entersPlayer(traffic,a,{x:4,z:5,yaw:a.yaw},kind,walker,car,rider))
    }
  }
  const bus={bus:true,articulated:true,busAngle:-.51,line:11,x:0,z:0,yaw:.7}
  const tail=vehicleParts(bus)[1]
  const [x,z]=offset([tail.x,tail.z],1.843,2,bus.yaw+bus.busAngle)
  const a={x,z,yaw:0}
  assert.ok(entersPlayer(traffic,a,{x:tail.x,z:tail.z,yaw:0},'walker',bus,bus))
})

test('El pasajero conserva la huella de su taxi o Surbus en las dos direcciones del cruce',()=>{
  for(const bus of [false,true])for(const kind of drivers.filter(v=>v!=='aparcado')){
    const {sim}=scene('coche')
    const t=sim.traffic
    const cabin={bus,line:11,articulated:bus,style:9,x:0,z:0,yaw:0,carrying:true}
    t.cabin=cabin
    t.onboard=true
    t.cars.push(cabin)
    const obstacle=add(sim,kind,0,-12)
    assert.ok(!trafficConflict(t,cabin,{x:0,z:1,yaw:0}),kind)
    const hit=trafficConflict(t,cabin,{x:0,z:-25,yaw:0})
    assert.ok(hit && hit.actor!==cabin,kind)
    assert.equal(hit.hit,obstacle.style!=null?'car':'pedestrian')
    const p={x:100,z:100,yaw:0}
    assert.ok(entersPlayer(t,{x:-8,z:0,yaw:0},{x:8,z:0,yaw:0},'walker',p,p))
    assert.ok(!entersPlayer(t,{x:-8,z:0,yaw:0},{x:-9,z:0,yaw:0},'walker',p,p))
  }
})

test('El taxi deja espacio a la zaga de un articulado al cruzar y no hace retroceder al que va delante',()=>{
  const {sim}=scene('coche')
  const taxi={x:0,z:0,yaw:0,hire:{},modelId:9,speed:0}
  const bus={bus:true,articulated:true,line:11,x:5,z:-5,yaw:Math.PI/2,speed:0}
  sim.traffic.cars.push(taxi,bus)
  const near=trafficConflict(sim.traffic,taxi,{x:0,z:-1,yaw:0})
  assert.ok(near && near.actor===bus)
  assert.ok(!vehicleParts(bus).some(b=>contact(vehicleParts({...taxi,z:-1})[0],b)))
  taxi.obstruction=near
  const service={blocked:2,assist:true}
  assert.ok(!makeRoom(sim.traffic,taxi,bus,1/60,service))
  Object.assign(bus,{yaw:0,x:0,z:-14.9})
  assert.ok(!makeRoom(sim.traffic,taxi,bus,1/30,service))
})

test('El articulado que termina de cruzar conserva el avance al enderezar el fuelle',()=>{
  for(const side of [-1,1])for(const [x,z,bend] of [[4.2,-9.18,.17],[5.8,-10.38,.23],[5.6,-10.58,.31]]){
    const {sim}=scene('coche'),t=sim.traffic=new Traffic(sim.city),c=sim.car
    const path={frame:s=>({x:0,z:-s,yaw:0,bus:true})}
    Object.assign(c,{bus:true,line:11,articulated:true,busAngle:0,work:{assist:true,s:0,blocked:9,yielding:9,path}})
    const a=add(sim,'bus',side*x,z,1.2*side)
    Object.assign(a,{articulated:true,line:11,busAngle:-side*bend,e:{yaw:a.yaw},stuck:5,dist:9})
    // Aún está al alcance del morro, pero ya ha pasado el eje delantero.
    const rear=vehicleParts(a)[1],front=vehicleParts(c)[0]
    assert.ok(!contact(front,rear) && contact(front,rear,.31))
    for(const hz of [20,30,60]){
      assert.ok(!makeRoom(t,c,a,1/hz))
      close(a.dist,9)
    }
  }
})

test('Dos autobuses se reparten el giro y el articulado no vuelve al carril encima del coche aparcado',()=>{
  const bus={bus:true,line:11,articulated:true,x:0,z:8,yaw:0,odometer:0}
  const other={bus:true,line:1,x:-2.28,z:-1,yaw:Math.PI+.21}
  const room=passingCoaches(bus,other)
  assert.ok(room>0 && room<3.14)
  close(passingCoaches(other,bus),room)
  const car={x:0,z:0,yaw:0}
  const road={collision:()=>null}
  const width=avoidParked(road,bus,car)
  assert.ok(Math.abs(width)>2)
  for(const d of [4,8,12,16,20,22]){
    Object.assign(bus,{x:width,z:8-d,odometer:d,edgeSpace:width})
    close(avoidParked(road,bus,car),width)
    assert.ok(!vehicleParts(bus).some(b=>contact(b,chassis(car))))
  }
  Object.assign(bus,{z:-22,odometer:30})
  assert.equal(avoidParked(road,bus,car),0)
})

test('Un roce en el lateral y la esquina del parachoques deja avanzar sin penetrar ni pararse',()=>{
  for(const mode of modes)for(const yaw of [.13,.28,.37,.45]){
    const {sim,p,engine,tick,shape}=scene(mode)
    const b=vehicleParts(add(sim,'turismo',0,0))[0]
    p.yaw=-yaw
    p.z=3.56
    p.x=shape().w+shape().r+b.w+b.r+3.46*Math.tan(yaw)+.07
    engine.speed=mode==='coche'?16:6
    let min=Infinity
    for(let i=0;i<200;i++){
      tick(1/120,1)
      min=Math.min(min,engine.speed)
      const q=contact(shape(),b)
      assert.ok(!q || q.gap> -1e-7,mode+' '+yaw)
    }
    assert.ok(min>1 && p.z< -2.35,mode+' '+yaw+' '+min+' '+p.z)
  }
})

test('Un lateral cerrado no impide salir por el otro ni pone el contador en marcha',()=>{
  for(const mode of modes){
    const {sim,p,tick}=scene(mode)
    add(sim,'aparcado',0,0)
    sim.city.collision=x=>x>0?'wall':null
    tick(1)
    assert.ok(p.x< -1.08 && p.z===0,mode)
    assert.equal(sim.distanceCycled+sim.distanceDriven+sim.distanceScooted,0)
  }
})

test('Se puede salir marcha atrás con giro y reanudar el viaje a distintas frecuencias',()=>{
  for(const mode of modes){
    const results=[]
    for(const hz of [60,120,240]){
      const {sim,p,engine,tick}=scene(mode)
      add(sim,'turismo',0,-7,.16)
      engine.speed=mode==='coche'?22:6
      tick(2,1,0,hz)
      const z=p.z
      tick(1.5,-1,1,hz)
      assert.ok(p.z>z+.63 && Math.abs(p.yaw)>.2,mode)
      assert.ok(Number.isFinite(p.x+p.z+p.yaw))
      results.push({x:p.x,z:p.z,yaw:p.yaw})
    }
    for(const p of results){
      close(p.x,results[1].x,.136)
      close(p.z,results[1].z,.141)
      close(p.yaw,results[1].yaw,.045)
    }
  }
})

test('A pie se puede salir entre dos paragolpes o dos ruedas al recuperar la partida',()=>{
  for(const kind of ['turismo','bici','patinete'])for(const side of [-1,1]){
    const {sim}=scene('coche'),p=sim.walker
    sim.car.x=19
    const shape=q=>person(q,.318)
    const pair=[-1,1].map(s=>{
      add(sim,kind,0,0)
      const car=kind==='turismo'
      const v=(car?sim.traffic.cars:sim.traffic.riders.list).at(-1)
      const body=()=>car?vehicleParts(v)[0]:twoWheels(v,v.cycle)
      const b=body()
      v.z=-b.z+s*(b.n+b.r+.218)
      return body()
    })
    for(let i=0;i<120;i++){
      const x=p.x
      movement(sim,p,shape,.318,x=>x*side>0 && {hit:'wall'},1/120)
      assert.ok(Math.abs(x-p.x)<=2.421/120 && p.x*side<=0)
    }
    assert.ok(pair.every(b=>!contact(shape(p),b)),kind)
    assert.equal(p.speed,0)
  }
})

test('Si dos paragolpes lo aprietan, el vehículo se libera por un costado abierto',()=>{
  for(const mode of modes)for(const side of [-1,1]){
    const {p,shape,sim,tick}=scene(mode),a=shape()
    const pair=[1,-1].map(s=>{
      const v=add(sim,'turismo',0,0)
      const b=vehicleParts(v)[0]
      v.z=a.z+s*(a.n+a.r+b.n+b.r-.086)
      return vehicleParts(v)[0]
    })
    sim.city.collision=x=>x*side>0?'wall':null
    let depths=pair.map(b=>contact(a,b).gap)
    for(let i=0;i<241;i++){
      const {x,z}=p
      tick(1/120)
      assert.ok(Math.hypot(p.x-x,p.z-z)<=2.421/120)
      assert.ok(p.x*side<=0)
      depths=pair.map((b,k)=>{
        const gap=contact(shape(),b)?.gap??0
        assert.ok(gap>=depths[k]-1e-8,mode+' '+i+' '+k)
        return gap
      })
    }
    assert.deepEqual(depths,[0,0],mode+' '+side+' '+p.x)
    assert.equal(sim.distanceCycled+sim.distanceDriven+sim.distanceScooted,0)
    assert.equal(sim.events.length,0)
  }
})

test('Una esquina redondeada no aporta distancia ni impulso durante un roce',()=>{
  const rng=random(890031)
  let slides=0
  for(let i=0;i<5000;i++){
    const p={x:rng()*4-2,z:rng()*5-2.5,yaw:rng()*Math.PI}
    const a=twoWheels(p,i%2)
    const b=chassis({x:0,z:0,yaw:rng()*Math.PI})
    const dx=rng()*.64-.32,dz=rng()*.64-.32
    const hit=closing(a,{...a,x:a.x+dx,z:a.z+dz},b)
    if(!hit)continue
    const s=slideContact(hit,dx,dz,.67)
    if(!s)continue
    assert.ok(Math.hypot(s.x,s.z)<=Math.hypot(dx,dz)+1e-8)
    assert.equal(closing(a,{...a,x:a.x+s.x,z:a.z+s.z},b),null)
    slides++
  }
  assert.ok(slides>240)
})

test('Un encaje oblicuo se corrige sin agravar ninguno de los dos contactos',()=>{
  const rng=random(12958)
  for(const mode of modes)for(let i=0;i<100;i++){
    const {p,shape,sim}=scene(mode)
    p.yaw=rng()*Math.PI*2
    const a=shape(),start=rng()*Math.PI*2
    const bodies=[start,start+Math.PI+(rng()-.5)*2.65].map(yaw=>{
      const v=add(sim,'turismo',0,0,rng()*Math.PI*2)
      v.style=Math.floor(12*rng())
      const d=.002+.28*rng()
      let lo=0,hi=7
      for(let j=0;j<20;j++){
        const r=(lo+hi)*.5
        v.x=Math.cos(yaw)*r
        v.z=Math.sin(yaw)*r
        const hit=contact(a,vehicleParts(v)[0])
        if(hit && hit.gap< -d)lo=r
        else hi=r
      }
      return vehicleParts(v)[0]
    })
    let last=a
    for(let j=0;j<360 && bodies.some(b=>contact(last,b));j++){
      movement(sim,p,shape,mode==='coche'?2.52:.896,()=>null,1/120)
      const next=shape()
      assert.ok(Math.hypot(next.x-last.x,next.z-last.z)<=2.421/120)
      for(const b of bodies)assert.equal(closing(last,next,b),null)
      last=next
    }
    assert.ok(!bodies.some(b=>contact(last,b)),mode+' '+i)
  }
})
