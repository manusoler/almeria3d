import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const vista=k=>districtEntry('Centro',k)

export function checkCupula(check,city,plan){
  const titulo=plan+' · Pastelería del 41 · ',id=districtRooms.cupula
  const r=city.rooms.get(id),p=(u,v)=>r.point(u,v)
  check(titulo+'El paseo desemboca en el salón y se sale a la misma acera entre las dos visitas',()=>{
    const s=new Simulation(city),lugar=vista('LaCupula'),puerta=s.resolve(lugar).access
    for(const key of ['sala-'+id,'CafeAguja']){
      const plan=activityEntry(s,key),ruta=s.routeTo(plan)
      assert.ok(distance(puerta,plan.p)<.01 && distance(ruta.points.at(-1),puerta)<.01,key)
    }
    assert.ok(s.visit(vista('CruzGranada'),false))
    s.target(lugar)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r && s.exitDoor===0)
    follow(s,[p(-1.32,.876),p(...r.arrivals.CafeAguja)])
    assert.equal(s.roomAction,'Servir un café')
    assert.ok(r.blocked(...p(-1.09,-.995)) && r.blocked(...p(3.21,1)) && r.blocked(...p(-2.526,1.091)))
    assert.ok(s.interact())
    const partida=restorable(snapshot(s),city.map)
    follow(s,[p(...r.entry)])
    assert.ok(!s.roomAction && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(at(s.walker),puerta)<.01)
    s.resumeFrom(partida)
    assert.ok(!s.room && s.doorway===r)
    assert.ok(!city.collision(...at(s.player),.381) && !city.net.surface(...at(s.player),.34,true))
    s.target(vista('ParesGranada'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal)
  })

  check(titulo+'El acceso en coche mantiene el último tramo a pie hasta el mostrador',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'CafeAguja'),true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r)
    assert.deepEqual(s.roomState,r.start())
    assert.ok(s.visit(vista('CafeAguja'),false))
    assert.equal(s.roomAction,'Servir un café')
  })

  check(titulo+'La aguja se puede parar y volver a poner en marcha a distintas frecuencias',()=>{
    for(const hz of [24,60,120]){
      const s=new Simulation(city)
      assert.ok(beginActivity(s,activityEntry(s,'CafeAguja')))
      for(const [t,nombre] of [[1,'corto'],[2,'en su punto'],[2.5,'en su punto'],[3.25,'largo'],[4,'largo']]){
        assert.ok(s.interact() && s.roomState.sirviendo)
        for(let i=0;i<Math.round(hz*t);i++)s.update(1/hz,{})
        const instante=s.roomState.t
        assert.ok(Math.abs(instante-Math.min(3.6,t))<.0001)
        if(t<3.6){
          assert.equal(s.roomAction.startsWith('¡Ahora!'),nombre==='en su punto')
          assert.ok(s.interact())
        }
        assert.ok(!s.roomState.sirviendo && s.roomAction.startsWith('Café '+nombre))
        for(const aspecto of [16/9,9/16,1]){
          const cam=s.viewpoint(1/30,aspecto)
          assert.ok(cam.hideActor && cam.room===r && cam.eye.every(Number.isFinite))
        }
        advance(s,.33)
        assert.equal(s.roomState.t,instante)
        assert.equal(s.roomState.palanca,0)
      }
    }
  })
}
