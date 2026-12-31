import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { districtRooms } from '../src/rooms.js'
import { districtEntry } from '../src/rincones.js'
import { restorable, snapshot } from '../src/partida.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.brutus
export function checkBrutus(check,city,plan){
  const titulo=plan+' · Del pub de Brutus al karaoke · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      assert.ok(!city.rooms?.has(id) && activityEntry(new Simulation(city),'PaseoEsclavas'))
    })
    return
  }
  check(titulo+'Desde el coche se entra por el lado de la heladería',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Centro','EntradaBrutus'),true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===city.rooms.get(id))
  })
  check(titulo+'Del diez de Conde Ofalia a la planta del micro y de vuelta por los escalones',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','EntradaBrutus'),false) && s.doorway===r)
    const fuera=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[.512,-4.742],[1.087,1.281],[-.642,-3.775]])assert.ok(r.blocked(...p(x,z)))
    assert.equal(r.action(s.roomState,-.517,-2.974,0),undefined)
    const escalera=[p(2.066,4.212),p(2.013,3.126)]
    for(let i=0;i<18;i++)escalera.push(p(2.036,2.88-(i+.63)*.32))
    escalera.push(p(2.036,-3.413),p(.729,-3.375),p(.137,-2.964),p(-.496,-2.946))
    follow(s,escalera)
    assert.ok(Math.abs(r.deck-3.24)<.01)
    assert.equal(s.roomAction,'Cantar en Brutus')
    assert.ok(s.interact() && s.roomState.practica)
    const origen=at(s.player),practica=s.roomState.practica
    assert.ok(practica.espera)
    s.jump()
    advance(s,2.01,{forward:1})
    s.jump()
    assert.equal(practica.aciertos,1)
    advance(s,.5)
    s.jump()
    assert.equal(practica.aciertos,2)
    assert.deepEqual(at(s.player),origen)
    const cam=s.currentView(0,1.78,720)
    s.changeCamera()
    assert.ok(practica.side && cam.eye[1]<s.currentView(0,.542,768).eye[1])
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && q.doorway===r)
    assert.ok(s.interact() && !s.roomState.practica)
    follow(s,[...escalera.slice(0,-1).reverse(),p(1.257,5.871)])
    assert.ok(Math.abs(r.deck)<.01)
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(fuera,at(s.player))<.32)
  })
  check(titulo+'Del Burro Triste al karaoke y regreso a los pubs de Trajano',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Centro','BurroTriste'),false))
    s.target(districtEntry('Centro','EntradaBrutus'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===city.rooms.get(id))
    for(const key of ['sala-'+id,'BarraBrutus','SalaKaraoke','Karaoke']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.equal(!!s.roomState.practica,key==='Karaoke',key)
    }
    assert.ok(s.visit(districtEntry('Centro','Karaoke'),false))
    assert.ok(s.roomState.practica && s.roomAction==='Dejar el micrófono')
    s.jump()
    advance(s,2.31)
    s.recover()
    assert.ok(s.roomState.practica.espera)
    assert.ok(s.visit(districtEntry('Centro','Carmela'),false) && !s.room && !s.roomState)
  })
}
