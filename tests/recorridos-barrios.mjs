import assert from 'node:assert/strict'
import { district, districts, destination, places } from '../src/almeria.js'
import { otherViews } from '../src/arrivals.js'
import { sailing } from '../src/bahia.js'
import { carCollision } from '../src/driving.js'
import { orderedPlaces, districtMarkers, markerAt } from '../src/map-places.js'
import { posture } from '../src/marcha.js'
import { distance, offset, TAU } from '../src/math.js'
import { streetFinish } from '../src/mobiliario.js'
import { restorable, snapshot } from '../src/partida.js'
import { scopeReading } from '../src/prismaticos.js'
import { districtEntry } from '../src/rincones.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { SURFACE } from '../src/terrain.js'

const tick=(sim,s,keys={},hz=30)=>{
  for(let i=0;i<Math.round(s*hz);i++)sim.update(1/hz,keys)
}
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

export function checkDistricts(check,city,world,plan){
  check(plan+' · El filtro de barrios comparte llegadas, marcadores y GPS a pie y en coche',()=>{
    const sim=new Simulation(city)
    const list=orderedPlaces('districts',sim)
    assert.equal(list.length,districts.length)
    assert.deepEqual(new Set(list.map(q=>q.name)),new Set(districts.map(([name])=>name)))
    assert.equal(districtEntry('inexistente'),null)
    assert.equal(districtEntry('canada'),null)
    assert.equal(districtEntry('LA CAÑADA').name,'La Cañada')
    assert.equal(districtEntry('casco historico').name,'Casco histórico')
    const xy=([x,z])=>[x+4200,z+3800]
    const hits=districtMarkers(sim,xy,14000,8000)
    assert.equal(hits.length,list.length)
    for(const {item,u,v} of hits)assert.equal(markerAt(hits,u,v),item)
    const home=sim.resolve(places[30])
    const limit=places.length
    const colors=new Set(),styles=new Set()
    for(const place of list){
      const {name}=place
      const start=districtEntry(name)
      const {paint,family}=streetFinish(...place.p)
      colors.add(paint);styles.add(family)
      assert.ok(place.description && !Number.isInteger(place.id))
      assert.equal(place.district,true)
      const found=sim.found.size
      for(const drive of [false,true]){
        assert.ok(sim.visit(home,drive))
        assert.ok(sim.routeTo(place),name)
        assert.ok(sim.visit(start,drive),name)
        const {x,z,yaw}=sim.player
        assert.equal(district(x,z),name)
        assert.ok(Number.isFinite(yaw))
        if(drive)assert.ok(!carCollision(city,x,z,yaw),name)
        else{
          assert.ok(!city.collision(x,z,.34),name)
          close(distance(at(sim.player),destination(place,false)),0)
        }
        assert.ok(sim.routeTo(home),name)
        assert.ok(sim.viewpoint(.01).eye.every(Number.isFinite))
      }
      assert.equal(sim.found.size,found)
    }
    assert.equal(styles.size,4)
    assert.equal(colors.size,list.length)
    assert.equal(places.length,limit)
    sim.visit(home,false)
    const target=districtEntry('Costacabana','Banco')
    sim.target(target)
    const state=snapshot(sim)
    assert.deepEqual(state.gps,{district:'Costacabana',corner:'Banco'})
    const back=new Simulation(city)
    back.resumeFrom(restorable(state,city.map))
    assert.deepEqual(back.goal.access,sim.goal.access)
    assert.ok(back.route)
    const hour=sim.hour
    assert.ok(sim.visit(districtEntry('Centro','Noria'),false))
    assert.equal(sim.hour,hour)
    assert.ok(!sim.ride)
  })

  check(plan+' · En cada barrio el banco queda libre, se puede repetir la acción y se guarda en suelo firme',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    assert.equal(city.restStops.size,districts.length)
    for(const place of orderedPlaces('districts',sim)){
      const option=otherViews(place,city).find(q=>q.place.corner==='Banco')
      assert.ok(option,place.name)
      assert.ok(sim.visit(option.place,false),place.name)
      const p=sim.walker
      const seat=city.restStops.get(place.name).seat
      assert.equal(p.bench?.seat,seat,place.name)
      assert.ok(!seat.occupied)
      tick(sim,2.4)
      const actor=benchActor(p),body=posture(actor,sim.time)
      sitPosture(body,actor,sim.time)
      close(actor.settle.bend,1)
      close(distance(at(seat),at(actor)),.031)
      for(const f of body.feet){
        const q=offset(at(actor),f.x,f.z,seat.yaw)
        close(f.y+actor.y-.087,sim.groundY(...q))
      }
      assert.equal(sim.viewpoint(.01).hideActor,false,place.name)
      const saved=snapshot(sim)
      assert.equal(district(p.x,p.z),place.name)
      assert.ok(!city.collision(saved.walker.x,saved.walker.z,.36),place.name)
      assert.ok(!sim.nearbyBench)
      assert.ok(sim.interact())
      tick(sim,1.1)
      assert.ok(!p.bench)
      assert.equal(sim.nearbyBench?.seat,seat,place.name)
      assert.ok(sim.interact())
      assert.equal(p.bench?.seat,seat,place.name)
    }
    sim.visit(places[30],false)
    assert.equal(sim.walker.bench,null)
  })

  check(plan+' · Las vistas adicionales de cada barrio llegan a pie y admiten volver al plano',()=>{
    const sim=new Simulation(city)
    const home=sim.resolve(places[30])
    for(const place of orderedPlaces('districts',sim)){
      const options=otherViews(place,city)
      assert.equal(options.length,new Set(options.map(({name})=>name)).size)
      for(const {place:item,name} of options){
        const label=place.name+' · '+name
        const q=sim.resolve(item)
        for(const drive of [true,false]){
          assert.ok(sim.visit(home,drive) && sim.routeTo(q),label)
          assert.ok(sim.visit(item,drive) && sim.routeTo(home),label)
        }
        const {x,z,y,yaw}=sim.walker
        assert.ok([x,z,y,yaw,...sim.viewpoint(.01).eye].every(Number.isFinite),label)
        if(item.indoor){
          assert.equal(sim.room?.id,q.roomId,label)
          assert.ok(!sim.room.blocked(x,z,.319),label)
          assert.ok(sim.leaveRoom())
        }else{
          assert.ok(!sim.room && !sim.drive,label)
          close(distance([x,z],destination(q,false)),0,.02)
          assert.ok(!city.collision(x,z,.334),label)
        }
      }
    }
  })

  check(plan+' · Sentarse conserva los apoyos y el progreso al cambiar de ritmo, levantarse o viajar',()=>{
    const samples=[]
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city)
      const bench=districtEntry('Centro','Banco')
      assert.ok(sim.visit(bench,false))
      const p=sim.walker
      tick(sim,1.3,{},hz)
      const actor=benchActor(p)
      assert.ok(actor.settle.bend>0 && actor.settle.bend<1)
      const values=[p.bench.t,...at(actor),actor.settle.bend,actor.y]
      if(samples.length)values.forEach((v,i)=>close(v,samples[i]))
      else samples.push(...values)
      const back=new Simulation(city)
      back.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!back.walker.bench && back.nearbyBench)
      assert.ok(!city.collision(...at(back.walker),.34))
      sim.jump()
      tick(sim,1,{},hz)
      assert.ok(!p.bench && !p.jump)
      assert.ok(sim.interact())
      tick(sim,2,{},hz)
      tick(sim,1.1,{forward:1},hz)
      assert.ok(!p.bench)
      sim.visit(bench,false)
      tick(sim,2,{},hz)
      sim.recover()
      assert.ok(!p.bench)
      sim.visit(bench,false)
      sim.returnToCar()
      assert.ok(!p.bench && sim.drive)
    }
  })

  check(plan+' · Los prismáticos fijan los pies, acotan el giro y restituyen la cámara',()=>{
    const sim=new Simulation(city)
    const views=orderedPlaces('districts',sim).flatMap(place=>otherViews(place,city))
      .filter(q=>q.place.corner==='Prismaticos')
    assert.equal(views.length,city.survey?2:1)
    for(const {place} of views){
      sim.view=2
      assert.ok(sim.visit(place,false))
      const lens=sim.nearbyScope,prior={...sim.camera},start=at(sim.player)
      assert.ok(lens && sim.interact())
      assert.equal(sim.camera.scope.lens,lens)
      for(const zoom of [2,4,8,2]){
        tick(sim,.5)
        const a=sim.viewpoint(0)
        assert.ok(a.inside && a.eye.every(Number.isFinite))
        close(a.zoom,zoom)
        close(Math.tan(a.fov/2)*zoom,Math.tan(.5))
        assert.ok(scopeReading(sim.camera).startsWith(zoom+'×'))
        assert.deepEqual(sim.viewpoint(0),a)
        sim.changeCamera()
        close(sim.viewpoint(0).zoom,zoom)
      }
      tick(sim,1,{forward:1,right:1})
      assert.deepEqual(at(sim.player),start)
      sim.look(-40,60)
      assert.ok(Math.abs(sim.camera.yaw-lens.yaw)<1.28 && sim.camera.pitch<.46)
      assert.ok(sim.interact())
      assert.equal(sim.view,2)
      assert.ok(!sim.camera.scope)
      close(sim.camera.yaw,prior.yaw)
      close(sim.camera.pitch,prior.pitch)
      sim.calm=true
      sim.interact()
      close(sim.viewpoint(0).zoom,2)
      sim.changeCamera()
      close(sim.viewpoint(0).zoom,4)
      sim.jump()
      assert.ok(!sim.camera.scope && !sim.walker.jump)
      sim.interact()
      sim.recover()
      assert.ok(!sim.camera.scope)
      sim.visit(place,false)
      sim.interact()
      sim.visit(places[30],false)
      assert.ok(!sim.camera.scope && !sim.nearbyScope)
      sim.calm=false
    }
  })

  check(plan+' · Los barcos permanecen a flote incluso al virar y vuelven al origen sin saltos',()=>{
    const boats=world.bay.boats
    for(const kind of ['ferry','sail','moored'])assert.ok(boats.some(b=>b.kind===kind))
    if(city.survey)assert.ok(boats.some(b=>b.kind==='fishing'))
    for(const {x,z,route} of boats){
      if(!route){
        assert.equal(city.land.type(x,z),SURFACE.sea)
        continue
      }
      const period=(route.half*4+TAU*route.radius)/Math.abs(route.speed)
      const start=sailing(route,0),end=sailing(route,period)
      close(distance(at(start),at(end)),0)
      for(let i=0;i<300;i++){
        const t=i*period/300,a=sailing(route,t),b=sailing(route,t+.01)
        assert.deepEqual(sailing(route,t),a)
        close(distance(at(a),at(b)),.01*Math.abs(route.speed),.00001)
        close(distance(offset(at(a),0,-.01*Math.abs(route.speed),a.yaw),at(b)),0,.0001)
        for(const v of [-9,0,9])for(const u of [-4,0,4])
          assert.equal(city.land.type(...offset(at(a),u,v,a.yaw)),SURFACE.sea)
      }
    }
  })
}
