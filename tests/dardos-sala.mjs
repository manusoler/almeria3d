import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { districtRooms } from '../src/rooms.js'
import { districtEntry } from '../src/rincones.js'
import { restorable, snapshot } from '../src/partida.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.porron
export function checkPorron(check,city,plan){
  const titulo=plan+' · Dardos del Porrón · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las actividades de la plaza',()=>{
      assert.ok(!city.rooms?.has(id) && activityEntry(new Simulation(city),'PaseoClasica'))
    })
    return
  }
  check(titulo+'Del luminoso a la raya y vuelta a Real por los taburetes',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','PuertaPorron'),false) && s.doorway===r)
    const fuera=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[-.872,-3.718],[1.624,1.186],[.711,1.193],[-1.941,2.266],[-2.709,.532]])
      assert.ok(r.blocked(...p(x,z)))
    const camino=[p(.146,2.528),p(-.138,.837),p(-.872,-1.261)]
    follow(s,camino)
    assert.equal(s.roomAction,'Jugar a los dardos')
    assert.ok(s.interact() && s.roomState.practica)
    const origen=at(s.player),practica=s.roomState.practica
    advance(s,.91,{forward:1})
    s.jump()
    assert.equal(practica.fase,'altura')
    advance(s,.91,{right:1})
    s.jump()
    assert.equal(practica.fase,'vuelo')
    advance(s,.346)
    assert.equal(practica.total,50)
    assert.deepEqual(at(s.player),origen)
    const v=s.currentView(0,1.78,720)
    s.changeCamera()
    assert.ok(practica.side && v.eye[1]<s.currentView(0,.542,768).eye[1])
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && q.doorway===r)
    assert.ok(s.interact() && !s.roomState.practica)
    follow(s,[camino[1],camino[0],p(.167,3.456)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(fuera,at(s.player))<.32)
  })
  check(titulo+'Se puede llegar a la puerta andando desde Masnou o ir a la diana',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Centro','Demode'),false))
    s.target(districtEntry('Centro','PuertaPorron'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===city.rooms.get(id))
    for(const key of ['sala-'+id,'Dardos']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.equal(!!s.roomState.practica,key==='Dardos')
    }
    assert.ok(s.visit(districtEntry('Centro','Dardos'),false))
    assert.ok(s.roomState.practica && s.roomAction==='Dejar los dardos')
  })
}
