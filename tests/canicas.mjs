import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { señalCanicas } from '../src/canicas.js'
import { stopChoices } from '../src/choices.js'
import { distance } from '../src/math.js'
import { dibujarCanicas } from '../src/mesa-canicas.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const barrio='San Luis'
export function checkCanicas(check,city,plan){
  const titulo=plan+' · Canicas de San Luis · '
  check(titulo+'El cajón no corta el paseo y se puede dejar la partida en cualquier fase',()=>{
    const s=new Simulation(city),v=city.vistasBarrio.get(barrio).get('Canicas')
    const {x,z}=city.canicas
    assert.ok(city.collision(x,z,.37) && !city.collision(...v.access,.44))
    assert.ok(s.visit(districtEntry(barrio,city.survey?'BancoMulian':'Mirlo33'),false))
    s.target(districtEntry(barrio,v.key))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.nearbyMarbles && !stopChoices(s).length)
    assert.ok(s.interact() && s.camera.canicas)
    advance(s,.3,{right:1})
    assert.ok(!s.camera.canicas)
    const a=activityEntry(s,'Canicas')
    assert.ok(a && beginActivity(s,a) && s.interact())
    advance(s,.91)
    s.interact()
    const guardada=new Simulation(city)
    guardada.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!guardada.camera.canicas && guardada.nearbyMarbles)
    advance(s,.93)
    assert.ok(s.interact() && s.camera.canicas.fase==='rodando')
    assert.ok(s.visit(districtEntry(barrio,'Mirlo33'),false))
    assert.ok(!s.nearbyMarbles && !s.camera.canicas)
    assert.equal(señalCanicas(s),'Jugar a las canicas')
  })
  check(titulo+'Dibujar dos veces el mismo instante mantiene la canica en su sitio',()=>{
    const s=new Simulation(city),a=activityEntry(s,'Canicas')
    assert.ok(beginActivity(s,a) && s.nearbyMarbles)
    const world={city,piezasCanicas:[1,2,3]},dibujar=c=>{
      const list=[]
      dibujarCanicas(world,list,c)
      return list
    }
    assert.ok(s.interact())
    advance(s,.91)
    const pose=aspect=>s.viewpoint(1/30,aspect,680)
    assert.equal(dibujar(pose(.5)).length,2)
    s.interact()
    advance(s,.93)
    for(const aspect of [.46,1,1.7,2.1]){
      const c=pose(aspect),m=dibujar(c)
      assert.ok(c.hideActor && c.canicas && c.fov>0 && c.fov<Math.PI)
      assert.ok(distance([c.target[0],c.target[2]],[city.canicas.x,city.canicas.z])<.001)
      assert.deepEqual(m,dibujar(c))
      assert.equal(m.length,3)
      assert.ok(m.every(v=>v.model.every(Number.isFinite)))
    }
    s.interact()
    advance(s,2.2)
    assert.equal(dibujar(pose(1)).length,1)
    assert.equal(s.camera.canicas.tantos,1)
    const p=at(s.player)
    advance(s,5)
    assert.ok(!s.camera.canicas && distance(at(s.player),p)<.06)
    assert.equal(dibujar({eye:[0,0,0]}).length,0)
  })
}
