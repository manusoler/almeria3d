import assert from 'node:assert/strict'
import { activityEntry, activityMatches, activities, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { galleryEntry } from '../src/arrivals.js'
import { weigh } from '../src/balanza.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { along, distance, nearest } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { followPark } from '../src/paseo-vega.js'
import { besideStop, boardingPlaces } from '../src/platforms.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { checkToros } from './toros.mjs'

const market=districtEntry('El Quemadero'),ring=districtEntry('Plaza de Toros')
const sand=districtEntry(ring.name,'Ruedo'),stall=districtEntry(market.name,'Balanza')

export function checkRestoy(check,city,plan){
  checkToros(check,city,plan)
  const title=plan+' · Restoy · '
  check(title+'Las visitas conservan las calles, los bancos, el acceso principal y el ruedo',()=>{
    const sim=new Simulation(city)
    assert.equal(sim.resolve(districtEntry(market.name,'Calle')).description,
      city.survey?'Calle Largo Caballero':'Calle de la Estrella')
    assert.deepEqual(sim.resolve(districtEntry(ring.name,'Calle')).access,sim.resolve(places[11]).access)
    const previous=galleryEntry(new URLSearchParams('lugar=11&vista=Ruedo'))
    for(const k of ['access','face','pitch'])assert.deepEqual(sim.resolve(sand)[k],sim.resolve(previous)[k])
    for(const place of [market,ring]){
      const list=districtOptions(place,city)
      for(const key of ['Banco','Calle',place===market?'Balanza':'Ruedo'])
        assert.ok(list.some(v=>v.place.corner===key))
      for(const {place} of list){
        assert.ok(sim.visit(place,false))
        assert.ok(distance(at(sim.player),sim.resolve(place).access)<.01)
        assert.ok(!city.collision(...at(sim.player),.35))
        assert.equal(!!sim.weighing,place.corner==='Balanza')
        const asiento=['CafeJijona','BancoVilches','TostadaSandra'].includes(place.corner)
        assert.equal(!!sim.walker.bench,place.corner==='Banco' || asiento,place.corner)
        if(asiento)assert.equal(sim.walker.bench.seat,sim.resolve(place).seat,place.corner)
        assert.ok(sim.visit(place,true))
        const {x,z,yaw}=sim.car
        assert.ok(sim.drive && !sim.weighing && !sim.walker.bench)
        assert.ok(!carCollision(city,x,z,yaw))
        assert.ok(city.net.surface(x,z,.35,true))
      }
    }
  })

  check(title+'La acera, los pasos, el túnel y la arena se pueden recorrer sin obstáculos',()=>{
    const {crossings,onCrossing,walk:{points,signs}}=city.quemadero
    assert.equal(crossings.length,city.survey?15:5)
    assert.ok(signs.length>=2)
    for(const {x,z} of signs){
      assert.ok(!city.net.surface(x,z,.63))
      assert.ok(!points.some((p,i)=>i && nearest(x,z,points[i-1],p).d<1.17))
    }
    for(const p of crossings){
      const {e,t}=city.net.nearest(...p,{drive:true,radius:5})
      assert.ok(points.includes(p))
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.1))
      for(const o of city.features.near(...p,10))assert.ok(!onCrossing(o.x,o.z),o.type+' en '+p)
    }
    const sim=new Simulation(city)
    let y=sim.groundY(...points[0])
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.12)
      for(let j=1;j<=n;j++){
        const p=along(a,b,j/n),next=sim.groundY(...p)
        assert.ok(!city.collision(...p,.435),p.join(', '))
        assert.ok(Math.abs(next-y)<.24,p.join(', '))
        if(city.net.surface(...p,.31,true))assert.ok(onCrossing(...p),p.join(', '))
        y=next
      }
    }
    const {x,z}=city.land.arena
    assert.equal(sim.groundY(x,z),city.land.arenaHeight+.02)
    assert.equal(y,sim.groundY(x,z))
  })

  check(title+'El GPS se recupera a mitad del paseo en ambos sentidos y tras un desvío',()=>{
    for(const [from,to] of [[market,sand],[sand,market]]){
      const sim=new Simulation(city)
      assert.ok(sim.visit(from,false))
      assert.deepEqual(sim.nearbyWalk.goal,to)
      assert.deepEqual(stopChoices(sim),[])
      assert.ok(sim.interact())
      const {points,total,guidedWalk}=sim.route
      assert.ok(guidedWalk && Math.abs(total-(city.survey?598:418))<1)
      const mid=Math.floor(points.length/2)
      follow(sim,points.slice(0,mid+1))
      const restored=new Simulation(city)
      restored.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(restored.route?.guidedWalk)
      assert.ok(Math.abs(sim.remaining-restored.remaining)<.5)
      assert.deepEqual(restored.goal.access,sim.resolve(to).access)
      follow(restored,restored.route.points)
      advance(restored,.6)
      assert.ok(!restored.goal && !restored.route)
      assert.deepEqual(restored.nearbyWalk?.goal,from)
      sim.visit(places[30],false)
      sim.target(to)
      assert.ok(!sim.route.guidedWalk)
      sim.placeWalker(...points[mid],0)
      advance(sim,2.4)
      assert.ok(sim.route?.guidedWalk)
    }
  })

  check(title+'El GPS entra desde la calle hasta el puesto y atraviesa la Puerta de Sombra',()=>{
    const sim=new Simulation(city)
    const walk=activityMatches(activities(sim),['restoy'],'walk',at(sim.player))[0]
    assert.equal(walk.activity,'Restoy')
    assert.ok(walk && beginActivity(sim,walk))
    assert.ok(sim.route.guidedWalk)
    assert.deepEqual(sim.goal.access,sim.resolve(sand).access)
    for(const to of [market,stall,ring,sand]){
      sim.visit(places[30],false)
      sim.target(to)
      const {points}=sim.goal.streetWalk
      assert.ok(distance(sim.route.points.at(-1),points.at(-1))<.01)
      sim.placeWalker(...points[0],0)
      sim.replan()
      assert.ok(sim.route?.guidedWalk)
      follow(sim,sim.route.points)
      advance(sim,.6)
      assert.ok(!sim.goal)
      assert.ok(distance(at(sim.player),points.at(-1))<.24)
    }
  })

  check(title+'Desde la frutería se puede seguir al ruedo sin pasar por el mapa',()=>{
    const sim=new Simulation(city)
    sim.visit(market,false)
    const {scale}=city.quemadero
    follow(sim,[scale.access])
    advance(sim,.4)
    assert.equal(sim.nearbyScale,scale)
    assert.deepEqual(stopChoices(sim),[])
    assert.ok(sim.interact() && sim.weighing)
    assert.ok(!followPark(sim))
    for(const order of ['01','012','001122']){
      for(const kind of order)weigh(sim.weighing,'fruit'+kind)
      weigh(sim.weighing,'weigh')
    }
    assert.ok(sim.weighing.finished && followPark(sim))
    assert.ok(!sim.weighing && sim.route?.guidedWalk)
    assert.deepEqual(sim.goal.access,sim.resolve(sand).access)
    follow(sim,sim.route.points)
    advance(sim,.6)
    assert.deepEqual(sim.nearbyWalk.goal,market)
  })

  check(title+'La balanza conserva la posición, la partida a pie y los controles al salir',()=>{
    const sim=new Simulation(city)
    const item=activityEntry(sim,'Balanza')
    assert.ok(item && beginActivity(sim,item))
    assert.deepEqual(at(sim.player),city.quemadero.scale.access)
    assert.ok(sim.weighing && !sim.nearbyScale)
    assert.equal(sim.weighing.target,210)
    const start=at(sim.player),walked=sim.distanceWalked
    sim.jump()
    assert.ok(!sim.toggleScooter())
    weigh(sim.weighing,'fruit1')
    advance(sim,.5,{forward:1,right:1,turn:1,run:true})
    assert.equal(sim.distanceWalked,walked)
    assert.deepEqual(at(sim.player),start)
    const camera=sim.viewpoint(0,.46)
    assert.ok(camera.hideActor && camera.weighing && camera.eye.every(Number.isFinite))
    assert.ok(!camera.inside,'La vista de la balanza no usa los retrovisores del coche')
    sim.changeCamera()
    assert.notDeepEqual(sim.viewpoint(0,1.77).eye,camera.eye)
    const back=new Simulation(city)
    back.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!back.weighing && back.nearbyScale===city.quemadero.scale)
    assert.deepEqual(stopChoices(back),[])
    assert.ok(back.interact() && back.weighing)
    assert.ok(back.interact() && !back.weighing)
    assert.ok(back.interact() && back.weighing)
    back.target(sand)
    assert.ok(!back.weighing && back.goal)
    assert.ok(sim.interact() && !sim.weighing)
    advance(sim,.5,{forward:-1})
    assert.ok(distance(at(sim.player),start)>.35)
  })

  if(city.survey)check(title+'Las paradas de la L18 mantienen el acceso peatonal',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=true
    for(const ref of [336,337]){
      const stop=boardingPlaces(city).find(item=>item.platform.ref===ref)
      assert.ok(stop?.lineNames.includes('L18'))
      assert.ok(!city.collision(...stop.access,.38))
      assert.ok(sim.visit(stop,false))
      advance(sim,2)
      assert.equal(besideStop(sim)?.ref,ref)
      assert.ok(!sim.drive && !sim.weighing)
    }
  })
}
