import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { fountainSound } from '../src/audio.js'
import { sailing } from '../src/bahia.js'
import { alongBeach, beachU, beachV, localBeach, promenadeOrigin } from '../src/carmen-plan.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { along, distance, heading, nearest, offset, TAU } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { palmeral } from '../src/paseo-mar.js'
import { walkAshore } from '../src/paseo-litoral.js'
import { besideStop, boardingPlaces } from '../src/platforms.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { SURFACE } from '../src/terrain.js'
import { playPiano } from '../src/teclado.js'
import { Traffic } from '../src/traffic.js'
import { channelOutline, inChannel } from '../src/travesia.js'

const west='El Zapillo',east='Nueva Almería'
const visits=[
  [west,4,['Fuente','Luz','Madres','Juegos','Columpio','Palmeral','TravesiaLuz','Timon']],
  [east,15,['Faluca','Popa','Plaza','Patio','Cubierta']]
]
const routes=[
  [districtEntry(west),districtEntry(east),'walk'],
  [districtEntry(west,'Madres'),districtEntry(east,'Patio'),'patio'],
  [districtEntry(east,'Popa'),districtEntry(east,'Plaza'),'doors'],
  [districtEntry(west,'Palmeral'),districtEntry(east,'Faluca'),'coast']
]
function advance(sim,t,keys={}){
  for(let n=0;n<Math.round(30*t);n++)sim.update(1/30,keys)
}
function follow(sim,points){
  for(const q of points){
    const limit=Math.ceil((distance(at(sim.player),q)+8)*30)
    for(let i=0;distance(at(sim.player),q)>.15;i++){
      assert.ok(i<limit,'Paso interrumpido en '+q)
      const d=distance(at(sim.player),q)
      sim.camera.yaw=heading(at(sim.player),q)
      sim.update(1/30,{forward:d<.82?.69:1,run:d>1.82})
    }
  }
}

export function checkShore(check,city,world,plan){
  const title=plan+' · El Zapillo y Nueva Almería · '
  const shore=city.litoral
  check(title+'Las llegadas anteriores, las fuentes y los embarques se conservan también al cambiar de vehículo',()=>{
    const sim=new Simulation(city)
    for(const [name,id,views] of visits){
      const options=districtOptions(districtEntry(name),city)
      const ref=sim.resolve(places[id])
      const street=city.survey && name===west?[1508.944,1743.444]:ref.access||ref.p
      assert.deepEqual(sim.resolve(districtEntry(name,'Calle')).access,street)
      for(const key of [...views,'Banco','Calle','Travesia']){
        const place=options.find(v=>v.place.corner===key)?.place
        assert.ok(place,key)
        assert.ok(sim.visit(place,false))
        const resolved=sim.resolve(place)
        if(!resolved.seat)assert.ok(distance(at(sim.player),resolved.access)<.01,key)
        assert.equal(!!sim.voyage,['Travesia','TravesiaLuz','Timon','Cubierta'].includes(key))
        if(key==='Luz' || key==='TravesiaLuz')assert.ok(sim.hour>21)
        if(key==='TravesiaLuz')assert.equal(sim.voyage.camera,1)
        if(key==='Cubierta')assert.equal(sim.voyage.camera,2)
        if(key==='Timon'){
          assert.equal(sim.voyage.camera,3)
          sim.changeCamera()
          assert.equal(sim.voyage.camera,0)
        }
        if(key==='Fuente' || key==='Patio')assert.ok(fountainSound(sim)?.gain>0)
        if(key==='Travesia')assert.ok(!fountainSound(sim))
        assert.ok(sim.visit(place,true))
        const {x,z,yaw}=sim.car
        assert.ok(sim.drive && !sim.voyage && !sim.room && !sim.walker.bench)
        assert.ok(!carCollision(city,x,z,yaw),key)
        assert.ok(city.net.surface(x,z,.35,true),key)
      }
    }
    assert.equal(shore.fountains.length,2)
    for(const [id,corner] of [[4,'Palmeral'],[15,'Faluca']]){
      const options=otherViews(places[id],city)
      for(const key of [corner,'Travesia']){
        const link=galleryEntry(new URLSearchParams({lugar:id,vista:key}))
        assert.deepEqual(options.find(v=>v.place.corner===key)?.place,link)
        assert.ok(sim.visit(link,false))
        assert.equal(!!sim.voyage,key==='Travesia')
        assert.equal(sim.voyage?.from.key||sim.nearbyHarbour?.key,corner)
      }
    }
    assert.ok(sim.visit(districtEntry(east,'Interior'),false))
    assert.equal(sim.room.id,15)
    assert.ok(sim.leaveRoom())
    assert.equal(sim.doorway?.id,15)
  })

  check(title+'Se llega desde las butacas al piano y la partida se recupera en la puerta',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(east,'Interior'),false))
    const {room}=sim,[x,z]=room.arrivals.Piano
    follow(sim,[room.point(-5.265,-12.7),room.point(x,-12.7),room.point(x,z)])
    assert.equal(sim.roomAction,'Tocar el piano')
    assert.ok(sim.interact())
    assert.equal(sim.roomAction,'Dejar de tocar')
    const p=at(sim.player),close=sim.currentView(0,16/9)
    assert.ok(close.inside && close.hideActor)
    playPiano(sim,'view')
    const stage=sim.currentView(0,16/9)
    assert.notDeepEqual(stage.eye,close.eye)
    playPiano(sim,'lesson')
    advance(sim,2,{forward:1,run:true})
    assert.deepEqual(at(sim.player),p)
    assert.ok(sim.roomState.index>0)
    assert.ok(sim.interact())
    assert.equal(sim.roomAction,'Tocar el piano')
    assert.ok(!sim.roomState.held.size && !sim.roomState.playing)
    assert.ok(sim.leaveRoom())
    assert.ok(sim.visit(districtEntry(east,'Piano'),false))
    assert.ok(sim.roomState.playing && sim.roomState.piano)
    assert.equal(sim.room.id,15)
    const save=snapshot(sim),restored=new Simulation(city)
    assert.ok(!save.drive && distance(at(save.walker),at(sim.outside))<.1)
    restored.resumeFrom(restorable(save,city.map))
    assert.equal(restored.doorway?.id,15)
    assert.ok(!restored.roomState)
    const option=otherViews(places[15],city).find(v=>v.place.insideAt==='Piano')
    assert.ok(sim.visit(option.place,false) && sim.roomState?.playing)
    assert.ok(sim.visit(option.place,true) && sim.drive && !sim.room)
  })

  check(title+'Las pasarelas, el parque, la avenida y las puertas del Auditorio tienen paso libre',()=>{
    const sim=new Simulation(city)
    for(const {points} of shore.trails)for(const [i,p] of points.entries()){
      const y=sim.groundY(...p)
      assert.ok(city.stepAt(...p)!=null,p.join())
      // En los extremos se admite el resalto de 5 cm de la plaza.
      const rise=i===0 || i===points.length-1?.055:.005
      for(const q of [points[i-1],points[i+1]])if(q){
        const next=along(p,q,.005/distance(p,q))
        assert.ok(Math.abs(y-sim.groundY(...next))<rise,'Junta en '+p)
      }
    }
    for(const [x,z] of shore.crossings){
      const {e,t}=city.net.nearest(x,z,{drive:true,radius:5})
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.22),[x,z].join())
      for(const o of city.features.near(x,z,10))assert.ok(!shore.onCrossing(o.x,o.z),o.type+' en '+[x,z])
    }
    function clear(points){
      let prev
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],n=Math.ceil(distance(a,b)/.19)
        for(let i=0;i<=n;i++){
          const p=along(a,b,i/n)
          assert.ok(!city.collision(...p,.425) && !city.land.water(...p),p.join())
          const y=sim.groundY(...p)
          assert.ok(prev==null || Math.abs(y-prev)<.25,p.join())
          prev=y
        }
      }
    }
    for(const [a,b,key] of routes){
      const {points,edges,signs}=shore[key]
      assert.equal(points.length,edges.length+1)
      assert.deepEqual(points[0],sim.resolve(a).access)
      assert.deepEqual(points.at(-1),sim.resolve(b).access)
      for(const goal of [a,b])clear(sim.resolve(goal).streetWalk.points)
      clear(points)
      if(key!=='coast')assert.ok(signs.length>=1,key)
      for(const {x,z} of signs||[]){
        assert.ok(!city.net.surface(x,z,.63))
        for(const [,,name] of routes){
          const path=shore[name].points
          assert.ok(!path.some((p,i)=>i && nearest(x,z,path[i-1],p).d<1.17))
        }
      }
    }
    for(const {points} of shore.trails)clear(points)
    const door=city.rooms.get(15).doors[0].slice(0,2)
    clear([shore.doors.points.at(-1),door])
    sim.visit(districtEntry(east,'Plaza'),false)
    follow(sim,[door])
    assert.equal(sim.doorway?.id,15)
    assert.ok(sim.interact())
    assert.equal(sim.room.id,15)
  })

  check(title+'El GPS orienta los cuatro paseos en ambos sentidos y recupera el tramo guardado',()=>{
    const lengths=city.survey?[664,279,110,334]:[598,232,84,361]
    for(const [i,[a,b,key]] of routes.entries())for(const reverse of [false,true]){
      const [from,to]=reverse?[b,a]:[a,b]
      let sim=new Simulation(city)
      sim.visit(from,false)
      assert.deepEqual(stopChoices(sim),[])
      if(key==='coast')sim.target(to)
      else assert.ok(sim.interact())
      assert.equal(sim.goal.name,to.name)
      assert.equal(sim.goal.corner,to.corner)
      assert.ok(sim.route?.guidedWalk)
      const {points,total}=sim.route
      assert.ok(Math.abs(total-lengths[i])<1)
      const half=Math.floor(points.length/2)
      follow(sim,points.slice(1,half+1))
      const data=snapshot(sim),left=sim.remaining
      sim=new Simulation(city)
      sim.resumeFrom(restorable(data,city.map))
      assert.ok(sim.route?.guidedWalk)
      assert.ok(Math.abs(sim.remaining-left)<.5)
      follow(sim,points.slice(half+1))
      advance(sim,.5)
      assert.ok(!sim.route && !sim.goal)
      assert.ok(sim.interact())
      if(key==='coast')assert.equal(sim.voyage?.from.key,to.corner)
      else assert.ok(sim.route?.guidedWalk && sim.goal.corner===from.corner)
    }
  })

  check(title+'Se puede embarcar junto a los dos carteles y al mostrador de El Palmeral',()=>{
    const sim=new Simulation(city)
    const sand=(x,z)=>offset(alongBeach(palmeral,16.627),x,z,promenadeOrigin[2])
    const lawn=(x,z)=>offset(shore.ship,x,z,shore.ship[2])
    for(const [harbour,point] of [
      [shore.harbours[0],sand(-2.87,-.08)],
      [shore.harbours[0],sand(3.47,-.37)],
      [shore.harbours[0],sand(.05,1.144)],
      [shore.harbours[1],lawn(-10.89,4.22)]
    ]){
      sim.visit(districtEntry(harbour.index?east:west,harbour.key),false)
      for(let i=1;i<=6;i++){
        follow(sim,[along(harbour.access,point,i/6)])
        assert.equal(sim.nearbyHarbour?.key,harbour.key,'Embarque en '+at(sim.walker))
      }
      assert.deepEqual(stopChoices(sim),[])
      const before=snapshot(sim)
      assert.ok(sim.interact())
      assert.equal(sim.voyage?.from,harbour)
      assert.ok(sim.interact())
      assert.deepEqual(snapshot(sim),before)
    }
    for(const [x,z] of [sand(0,-7),sand(0,6),lawn(-11.21,8.5)]){
      sim.placeWalker(x,z,0)
      assert.ok(!sim.nearbyHarbour)
    }
  })

  check(title+'Se conserva el coche y se guarda en tierra al interrumpir, terminar y regresar a pie',()=>{
    for(const [index,harbour] of shore.harbours.entries()){
      const name=index?east:west
      const sim=new Simulation(city)
      sim.visit(districtEntry(name,harbour.key),false)
      const before=snapshot(sim)
      assert.equal(sim.nearbyHarbour,harbour)
      assert.ok(sim.interact())
      assert.deepEqual(stopChoices(sim),[])
      assert.equal(sim.voyage.from,harbour)
      sim.changeCamera()
      advance(sim,4,{forward:1})
      assert.equal(sim.voyage.camera,1)
      assert.ok(sim.voyage.distance>5)
      assert.ok(!walkAshore(sim))
      assert.ok(!sim.toggleScooter())
      assert.deepEqual(snapshot(sim),before)
      const resumed=new Simulation(city)
      resumed.resumeFrom(restorable(snapshot(sim),city.map))
      assert.equal(resumed.nearbyHarbour,harbour)
      assert.ok(!resumed.voyage)
      assert.ok(sim.interact())
      assert.equal(sim.nearbyHarbour,harbour)
      assert.ok(sim.interact())
      assert.ok(sim.switchAssist())
      advance(sim,122)
      const trip=sim.voyage
      assert.ok(trip.finish)
      assert.ok(walkAshore(sim))
      assert.ok(!sim.voyage && !sim.drive && !sim.scooter)
      assert.equal(sim.nearbyHarbour,trip.to)
      assert.deepEqual(snapshot(sim).car,before.car)
      assert.deepEqual(snapshot(sim).gps,{district:name,corner:harbour.key})
      assert.deepEqual(sim.route.points.at(-1),harbour.access)
      assert.ok(sim.route.guidedWalk)
      sim.visit(districtEntry(name,'Travesia'),false)
      sim.target(places[30])
      assert.ok(!sim.voyage)
    }
  })

  check(title+'El canal tiene calado hasta los bordes y deja libre la virada de los veleros',()=>{
    const points=channelOutline.map(([x,z])=>[beachU(x,z),beachV(x,z)])
    for(const [i,q] of points.entries()){
      const a=points.at(i-1),n=Math.ceil(distance(a,q)/3)
      for(let k=0;k<=n;k++){
        const [u,v]=along(a,q,k/n)
        for(let j=0;j<8;j++){
          const h=TAU*j/8
          assert.equal(city.land.type(...localBeach(u+10*Math.cos(h),v+10*Math.sin(h))),SURFACE.sea)
        }
      }
    }
    for(const {route} of world.bay.boats)if(route){
      const length=4*route.half+TAU*route.radius
      for(let d=0;d<length;d+=2){
        const {x,z}=sailing(route,d/Math.abs(route.speed))
        const u=beachU(x,z),v=beachV(x,z)
        assert.ok(!inChannel(u,v))
        for(let i=0;i<points.length;i++)assert.ok(nearest(u,v,points.at(i-1),points[i]).d>18)
      }
    }
  })

  if(city.survey)check(title+'Se puede esperar el autobús a ambos lados de El Palmeral y el Auditorio',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=true
    for(const ref of [135,164,136,152]){
      const stop=boardingPlaces(city).find(item=>Number(item.platform.ref)===ref)
      assert.ok(stop?.lineNames.length,ref)
      assert.ok(!city.collision(...stop.access,.38))
      assert.ok(sim.visit(stop,false))
      advance(sim,2)
      assert.equal(besideStop(sim)?.ref,stop.platform.ref)
      assert.ok(!sim.drive && !sim.voyage && !sim.scooter)
    }
  })
}
