import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkGabinete(check,city,plan){
  const titulo=plan+' · Neuroeducamos · ',id=districtRooms.neuro
  const r=city.rooms.get(id)
  if(!city.survey){
    check(titulo+'El plano sin el portal del Paseo omite la oficina',()=>{
      assert.ok(!r && !activityEntry(new Simulation(city),'CastilloMesa'))
    })
    return
  }
  check(titulo+'Desde el directorio y desde el número 27 se entra en la misma sala de espera',()=>{
    for(const dir of ['Neuroeducamos','Psicología infantil','Paseo de Almería 27']){
      const s=new Simulation(city)
      const puerta=addressEntry(city,dir,[62,77])
      assert.ok(r && s.visit(puerta,false) && s.doorway===r)
      const coche=at(s.car)
      assert.ok(s.interact() && s.room===r && s.exitDoor===0 && !s.roomAction)
      assert.ok(r.blocked(...r.point(.243,1.392)) && r.blocked(...r.point(2.276,-1.978)))
      assert.ok(r.blocked(...r.point(-1.159,-2.047)))
      assert.ok(r.blocked(...r.point(.8,.783)) && !r.blocked(...r.point(-1.681,.783)))
      const p=(u,v)=>r.point(u,v)
      const paso=[p(-1.711,3.223),p(-1.711,1.529),p(-1.691,.033),p(-1.399,-.974)]
      follow(s,paso)
      assert.match(s.roomAction,/1 de 6/)
      const recarga=new Simulation(city)
      recarga.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!recarga.room && recarga.doorway===r)
      assert.ok(recarga.interact() && recarga.room===r)
      const vuelta=[p(-1.282,-.065),p(.431,-.065),p(.766,-1.847),p(.645,-3.529)]
      follow(s,vuelta)
      assert.ok(!s.roomAction && s.exitDoor==null)
      follow(s,[...vuelta.slice(0,-1).reverse(),...paso.slice(0,-1).reverse(),p(0,3.963)])
      assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
      assert.ok(distance(at(s.car),coche)<.02 && distance(at(s.walker),puerta.access)<1.132)
    }
    const s=new Simulation(city)
    assert.ok(s.visit(addressEntry(city,'Mango',[61,72]),false) && !s.doorway)
  })
  check(titulo+'El castillo se monta por piezas y se puede desmontar sin salir de la consulta',()=>{
    const s=new Simulation(city)
    const entrada=activityEntry(s,'sala-'+id)
    assert.ok(entrada && beginActivity(s,entrada) && s.room===r && s.exitDoor===0)
    const a=activityEntry(s,'CastilloMesa')
    assert.ok(a && beginActivity(s,a) && s.room===r)
    assert.equal(s.roomState.puestas,0)
    for(let i=1;i<=6;i++){
      assert.ok(s.interact())
      advance(s,.27)
      assert.ok(s.interact())
      assert.equal(s.roomState.puestas,i)
      assert.match(s.roomAction,/Colocando/)
      const c=s.viewpoint(1/60,.51)
      assert.ok(c.hideActor && c.inside && [...c.eye,...c.target,c.fov].every(Number.isFinite))
      advance(s,.468)
    }
    assert.equal(s.roomAction,'Desmontar el castillo')
    assert.ok(s.interact() && !s.roomState.detalle && !s.roomState.puestas)
    assert.ok(s.interact() && s.roomState.puestas===1)
    assert.ok(beginActivity(s,a) && !s.roomState.puestas && !s.roomState.detalle)
  })
}
