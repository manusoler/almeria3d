import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { at, Simulation } from '../src/simulation.js'
import { districtRooms } from '../src/rooms.js'
import { districtEntry } from '../src/rincones.js'
import { restorable, snapshot } from '../src/partida.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.psychedelic
export function checkFutbolin(check,city,plan){
  const titulo=plan+' · Futbolín de Séneca · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las damas',()=>{
      assert.ok(!city.rooms?.has(id) && activityEntry(new Simulation(city),'Damas'))
    })
    return
  }
  check(titulo+'De la puerta al lateral de la mesa y de vuelta a Séneca',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','PuertaRock'),false) && s.doorway===r)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[-.19,-1.521],[1.421,1.116],[.431,1.813],[0,-4.5]])
      assert.ok(r.blocked(...p(x,z)))
    follow(s,[p(-.717,.374),p(-1.521,-.47),p(-1.524,-1.977)])
    assert.equal(s.roomAction,'Jugar al futbolín')
    assert.ok(s.interact() && s.roomState.practica)
    const origen=at(s.player)
    s.jump()
    advance(s,.292,{right:1})
    assert.equal(s.roomState.practica.azules,1)
    assert.deepEqual(at(s.player),origen)
    const v=s.currentView(0,1.78,720)
    s.changeCamera()
    assert.ok(s.roomState.practica.side && v.eye[1]<s.currentView(0,.542,768).eye[1])
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && q.doorway===r)
    assert.ok(s.interact() && !s.roomState.practica)
    follow(s,[p(-1.524,-.467),p(-.741,.382),p(-.294,4.271)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
  })
  check(titulo+'La visita admite tanto la puerta como la partida directa',()=>{
    const s=new Simulation(city)
    for(const key of ['sala-'+id,'Futbolin']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.equal(!!s.roomState.practica,key==='Futbolin')
    }
    assert.ok(s.visit(districtEntry('Centro','Futbolin'),false))
    assert.ok(s.roomState.practica && s.roomAction==='Dejar el futbolín')
  })
}
