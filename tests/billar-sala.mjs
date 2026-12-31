import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { districtRooms } from '../src/rooms.js'
import { districtEntry } from '../src/rincones.js'
import { restorable, snapshot } from '../src/partida.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.trece
export function checkTrece(check,city,plan){
  const titulo=plan+' · Billar de Calle 13 · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el paseo de las Esclavas',()=>{
      assert.ok(!city.rooms?.has(id) && activityEntry(new Simulation(city),'PaseoEsclavas'))
    })
    return
  }
  check(titulo+'De la puerta de San Pedro al billar, a la barra y otra vez a la calle',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','PuertaTrece'),false) && s.doorway===r)
    const fuera=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[-1.583,1.885],[1.041,-3.446],[-1.59,-2.551],[-4.452,-2.117]])
      assert.ok(r.blocked(...p(x,z)))
    const camino=[p(2.784,3.966),p(1.132,2.724),p(-.398,2.053)]
    follow(s,camino)
    assert.equal(s.roomAction,'Jugar al billar')
    assert.ok(s.interact() && s.roomState.practica)
    const origen=at(s.player),practica=s.roomState.practica
    s.jump()
    assert.equal(practica.fase,'fuerza')
    advance(s,.528)
    s.jump()
    advance(s,.18,{right:1})
    assert.equal(practica.fase,'rodando')
    advance(s,3.268,{forward:1})
    assert.deepEqual(practica.metidas,[1])
    assert.equal(practica.fase,'apuntar')
    assert.deepEqual(at(s.player),origen)
    const v=s.currentView(0,1.78,720)
    s.changeCamera()
    assert.ok(practica.side && v.eye[1]>s.currentView(0,.542,768).eye[1])
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && q.doorway===r)
    assert.ok(s.interact() && !s.roomState.practica)
    follow(s,[p(.331,-.624),p(.338,-1.815),p(.625,1.037),camino[1],camino[0],p(3.355,4.633)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(fuera,at(s.player))<.32)
  })
  check(titulo+'El GPS conduce hasta el cristal desde Piripi y también se puede ir a la mesa',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Centro','Piripi'),false))
    s.target(districtEntry('Centro','PuertaTrece'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===city.rooms.get(id))
    for(const key of ['sala-'+id,'MesaBillar','Billar']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.equal(!!s.roomState.practica,key==='Billar')
    }
    assert.ok(s.visit(districtEntry('Centro','Billar'),false))
    assert.ok(s.roomState.practica && s.roomAction==='Dejar el billar')
    s.jump()
    s.recover()
    assert.equal(s.roomState.practica.fase,'apuntar')
    assert.ok(s.visit(districtEntry('Centro','Piripi'),false) && !s.room && !s.roomState)
  })
}
