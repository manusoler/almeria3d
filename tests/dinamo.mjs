import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { dibujar59 } from '../src/vitrina-granada.js'
import { letrero59, rodar } from '../src/dinamo.js'
import { advance, follow } from './a-pie.mjs'

const barrio='Centro',key='Ciclos59'
export function checkDinamo(check,city,plan){
  const titulo=plan+' · Un recuerdo de la calle Granada · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las actividades de la cafetería',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'CafeAguja') && !activityEntry(s,key) && !s.juntoAl59)
    })
    return
  }
  check(titulo+'Del coche al 59 y vuelta a la calle al andar',()=>{
    const s=new Simulation(city),a=activityEntry(s,key)
    assert.ok(a && beginActivity(s,a,true) && s.drive)
    assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.juntoAl59 && !stopChoices(s).length)
    assert.ok(s.interact() && s.camera.recuerdo59)
    advance(s,.3,{right:1})
    assert.ok(!s.camera.recuerdo59)
  })
  check(titulo+'El timbre no reinicia la rueda y las mallas se reutilizan entre visitas',()=>{
    const s=new Simulation(city),a=activityEntry(s,key)
    assert.ok(beginActivity(s,a) && s.juntoAl59)
    const world={city,renderer:{upload:m=>m.n}},dibujar=cam=>{
      const list=[]
      if(cam.recuerdo59)dibujar59(world,list,cam)
      return list
    }
    assert.equal(dibujar(s.viewpoint()).length,0)
    assert.ok(!world.vitrina59)
    const pos=at(s.player)
    assert.ok(s.interact())
    advance(s,.22)
    s.interact()
    const j=s.camera.recuerdo59
    assert.ok(!j.pedal)
    assert.ok(dibujar(s.viewpoint()).length>12)
    advance(s,1.44)
    assert.equal(letrero59(s),'Dale a los pedales')
    const parada=dibujar(s.viewpoint())
    s.interact()
    advance(s,.77)
    const desde=j.pedal
    assert.equal(letrero59(s),'Toca el timbre')
    const antes=dibujar(s.viewpoint())
    assert.equal(antes.length,parada.length+1)
    assert.notDeepEqual(antes[3].model,parada[3].model)
    s.interact()
    assert.equal(j.pedal,desde)
    assert.ok(j.timbre>desde)
    assert.equal(dibujar(s.viewpoint()).length,antes.length+1)
    const guardada=new Simulation(city)
    guardada.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!guardada.camera.recuerdo59 && guardada.juntoAl59)
    const recursos=world.vitrina59
    assert.equal(recursos.length,8)
    for(const aspect of [.46,1,1.7,2.1]){
      const cam=s.viewpoint(1/30,aspect,680),list=dibujar(cam)
      assert.ok(cam.hideActor && cam.recuerdo59===j && cam.fov>0 && cam.fov<Math.PI)
      assert.deepEqual(list,dibujar(cam))
      assert.ok(list.every(v=>v.model.every(Number.isFinite)))
    }
    advance(s,rodar)
    assert.equal(letrero59(s),'Volver a pedalear')
    assert.equal(dibujar(s.viewpoint()).length,parada.length)
    assert.ok(distance(at(s.player),pos)<.07)
    assert.ok(s.visit(districtEntry(barrio,'PaseoFama'),false))
    assert.ok(!s.juntoAl59 && !s.camera.recuerdo59)
    assert.ok(beginActivity(s,a) && s.interact())
    dibujar(s.viewpoint())
    assert.equal(world.vitrina59,recursos)
  })
}
