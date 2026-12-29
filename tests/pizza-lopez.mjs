import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const vista=k=>districtEntry('Cortijo Grande',k)

export function checkPizza(check,city,plan){
  const titulo=plan+' · Pizzería de Argentinita · ',id=districtRooms.pizza
  const r=city.rooms.get(id),p=(u,v)=>r.point(u,v)
  check(titulo+'Desde el parque y desde el coche se puede entrar y volver al mismo portal',()=>{
    const s=new Simulation(city),lugar=vista('PizzaLopez')
    const puerta=s.resolve(lugar).access
    for(const key of ['sala-'+id,'PizzaMitades']){
      const plan=activityEntry(s,key),ruta=s.routeTo(plan)
      assert.ok(distance(puerta,plan.p)<.01 && distance(ruta.points.at(-1),puerta)<.01,key)
    }
    if(city.survey){
      const local=addressEntry(city,'Pizza López',[1822,1044])
      assert.ok(distance(local.access,s.resolve(lugar).access)<.01)
      assert.ok(s.visit(local,false) && s.doorway===r)
    }
    assert.ok(s.visit(vista('PuertaCine'),false))
    s.target(lugar)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r && s.exitDoor===0)
    follow(s,[p(-.947,.891)])
    assert.equal(s.roomAction,'Primera mitad de huerta')
    assert.ok(s.interact())
    const partida=restorable(snapshot(s),city.map)
    assert.ok(r.blocked(...p(.1,-.517)) && r.blocked(...p(-2.256,.732)))
    follow(s,[p(...r.entry)])
    assert.ok(s.interact() && !s.room && s.doorway===r)
    s.resumeFrom(partida)
    assert.ok(!s.room && s.doorway===r)
    assert.ok(!city.collision(...at(s.player),.381) && !city.net.surface(...at(s.player),.34,true))
    const a=activityEntry(s,'sala-'+id)
    assert.ok(beginActivity(s,a,true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r && s.interact() && s.room===r && s.roomState.primera===null)
  })

  check(titulo+'Se pueden combinar las dos mitades o pedir dos iguales, recogerlas y repetir',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'PizzaMitades')))
    for(const a of [0,1])for(const b of [0,1]){
      follow(s,[p(a?.96:-.96,.991)])
      assert.ok(s.interact() && s.roomState.primera===a)
      follow(s,[p(b?.96:-.96,.991)])
      assert.ok(s.interact() && s.roomState.segunda===b)
      advance(s,.4)
      const t=s.roomState.t
      for(const aspecto of [16/9,9/16,1]){
        const cam=s.viewpoint(1/30,aspecto)
        assert.ok(cam.hideActor && cam.room===r && cam.eye.every(Number.isFinite))
        assert.equal(cam.roomState.t,t)
      }
      advance(s,1.55)
      assert.equal(s.roomAction,'Recoger la pizza')
      assert.ok(s.interact())
      advance(s,1.83)
      assert.deepEqual(s.roomState,r.start())
    }
    assert.ok(s.visit(vista('PizzaMitades'),false))
    assert.equal(s.roomAction,'Primera mitad de huerta')
  })

  check(titulo+'La bandeja llega antes de que pueda cerrarse y la recogida dura lo mismo a distintas frecuencias',()=>{
    for(const hz of [24,60,120]){
      const s=new Simulation(city)
      assert.ok(beginActivity(s,activityEntry(s,'PizzaMitades')))
      assert.ok(s.interact() && s.interact())
      const avanzar=segundos=>{
        for(let i=0;i<Math.round(hz*segundos);i++)s.update(1/hz,{})
      }
      avanzar(1.75)
      assert.equal(s.roomAction,'Ver el pedido')
      assert.ok(s.interact() && s.roomState.recogida<0)
      avanzar(.25)
      assert.equal(s.roomAction,'Recoger la pizza')
      assert.ok(s.interact())
      avanzar(.5)
      assert.ok(Math.abs(s.roomState.recogida-.5)<.001)
      assert.ok(s.interact() && s.roomState.recogida>0)
      avanzar(1.25)
      assert.deepEqual(s.roomState,r.start())
    }
  })
}
