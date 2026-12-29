import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { lighting } from '../src/render.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const barrio='Casco histórico',key='PortalDefensa'
export function checkNaranjos(check,city,plan){
  const titulo=plan+' · Patio de los Naranjos · ',id=districtRooms.naranjos

  check(titulo+'El portal de la Misericordia deja entrar, dar la vuelta por las cuatro galerías y salir a la acera',()=>{
    const s=new Simulation(city),r=city.rooms.get(id),puerta=districtEntry(barrio,key)
    assert.ok(r && s.visit(puerta,false) && s.doorway===r)
    const entrada=at(s.player)
    assert.ok(!city.net.surface(...entrada,.334,true))
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [u,v] of [[0,0],[-7.38,0],[7.38,7.034],[-8.79,1.76],[10.981,-5.27]]){
      assert.ok(r.blocked(...p(u,v)),[u,v].join())
    }
    const giro=[p(-9.963,13.61),p(-9.963,-13.657),p(9.979,-13.657),p(9.979,13.61)]
    follow(s,giro)
    assert.equal(s.exitDoor,null)
    follow(s,[p(0,13.61),p(-2.446,9.563),p(-2.446,-3.93),p(2.446,-3.93)])
    const guardado=restorable(snapshot(s),city.map)
    follow(s,[p(2.446,9.563),p(0,r.d-.717)])
    assert.ok(s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(entrada,at(s.player))<.56)
    assert.ok(!city.net.surface(...at(s.player),.334,true))
    const b=new Simulation(city)
    b.resumeFrom(guardado)
    assert.ok(!b.room && b.doorway===r && b.interact() && b.room===r)
  })

  check(titulo+'Qué hacer abre el patio a cielo abierto y conserva los cambios de luz',()=>{
    const s=new Simulation(city),r=city.rooms.get(id),plan=activityEntry(s,'sala-'+id)
    assert.ok(r && plan && beginActivity(s,plan) && s.room===r)
    assert.equal(r.name,'Patio de los Naranjos')
    for(const hour of [9,15,23]){
      assert.deepEqual(lighting(hour,r),lighting(hour))
      s.hour=hour
      for(const aspect of [.5625,1.778]){
        const v=s.viewpoint(1/30,aspect)
        assert.ok(v.room===r && v.eye.every(Number.isFinite))
      }
    }
    assert.ok(s.interact() && !s.room && s.doorway===r)
  })

  check(titulo+'El coche queda en la calle y se puede seguir a pie hasta la puerta',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(beginActivity(s,activityEntry(s,'sala-'+id),true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive)
    assert.ok(s.route?.points?.length>1)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r)
  })
}
