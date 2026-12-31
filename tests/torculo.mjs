import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { dibujarTaller } from '../src/taller-arte.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Centro',key='Torculo'
export function checkTaller(check,city,plan){
  const titulo=plan+' · Taller de estampación · '
  check(titulo+'Desde el coche hasta la mesa del claustro sin bloquear el zaguán',()=>{
    const s=new Simulation(city),a=activityEntry(s,key),v=city.vistasBarrio.get(barrio).get(key)
    assert.ok(city.collision(city.torculo.x,city.torculo.z,.34) && !city.collision(...v.access,.44))
    assert.ok(a && beginActivity(s,a,true) && s.drive)
    assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.nearbyPress && !stopChoices(s).length)
    assert.ok(s.interact() && s.camera.torculo)
    advance(s,.3,{right:1})
    assert.ok(!s.camera.torculo)
    for(const k of (city.survey?['PabloCazard','VirgenMar']:['EscuelaArte'])){
      assert.ok(s.visit(districtEntry(barrio,k),false))
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(s.nearbyPress)
    }
  })
  check(titulo+'El rodillo sigue la simulación y un viaje o una partida recuperada sueltan la manivela',()=>{
    const s=new Simulation(city),a=activityEntry(s,key)
    assert.ok(beginActivity(s,a) && s.nearbyPress)
    const world={city,renderer:{upload:m=>m.n}},dibujar=cam=>{
      const list=[]
      dibujarTaller(world,list,cam)
      return list
    }
    assert.equal(dibujar({eye:[0,0,0]}).length,0)
    assert.ok(!world.prensaArte)
    const pos=at(s.player)
    assert.ok(s.interact())
    advance(s,2.7)
    s.interact()
    advance(s,4.2)
    s.interact()
    const j=s.camera.torculo
    assert.equal(j.plancha,1)
    assert.equal(j.tinta,2)
    advance(s,1.5)
    const guardada=new Simulation(city)
    guardada.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!guardada.camera.torculo && guardada.nearbyPress)
    const antes=dibujar(s.viewpoint())
    assert.ok(world.prensaArte && world.prensaArte.length===8)
    for(const aspect of [.46,1,1.7,2.1]){
      const cam=s.viewpoint(1/30,aspect,680),list=dibujar(cam)
      assert.ok(cam.hideActor && cam.torculo===j && cam.fov>0 && cam.fov<Math.PI)
      assert.deepEqual(list,dibujar(cam))
      assert.equal(list.length,4)
      assert.ok(list.every(v=>v.model.every(Number.isFinite)))
    }
    advance(s,3)
    const despues=dibujar(s.viewpoint())
    assert.notDeepEqual(antes[0].model,despues[0].model)
    assert.equal(j.fase,'lista')
    assert.ok(distance(at(s.player),pos)<.07)
    assert.ok(s.visit(districtEntry(barrio,'PaseoFama'),false))
    assert.ok(!s.nearbyPress && !s.camera.torculo)
  })
}
