import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { indicacionVial } from '../src/autoescuela.js'
import { stopChoices } from '../src/choices.js'
import { distance, nearest } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'

export function checkAutoescuela(check,city,plan){
  check(plan+' · Educación vial en patinete, dos detenciones antes de la línea y fin sobre la meta',()=>{
    const {stops,ancho,vuelta}=city.parqueTrafico
    assert.deepEqual(vuelta.points.at(-1),vuelta.points[0])
    assert.equal(vuelta.paradas.length,2)
    assert.ok(vuelta.total>(city.survey?170:85))
    let anterior
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city,{traffic:hz===60?new Traffic(city):null})
      const item=activityEntry(sim,'Autoescuela')
      assert.ok(item.start.practica && beginActivity(sim,item))
      const {lane}=sim.scooter,p=lane.practica
      assert.match(indicacionVial(lane),/^Stop 1/)
      let ticks=0
      const avanzar=(input,n=1)=>{
        for(let i=0;i<n;i++){
          sim.update(1/hz,input)
          assert.ok(++ticks<85*hz,'Se agota el tiempo de la vuelta')
          assert.equal(sim.scooter.lane,lane)
          const {x,z}=sim.player
          assert.ok(nearest(x,z,lane.points[lane.cursor],lane.points[lane.cursor+1]).d<.19)
          assert.ok(sim.scooter.speed>=0 && sim.scooter.speed<3.01)
        }
      }
      for(let j=0;j<2;j++){
        while(!p.aviso)avanzar({forward:1})
        avanzar({forward:1},hz)
        assert.equal(sim.scooter.speed,0)
        assert.equal(p.pasos,j)
        assert.ok(Math.abs(distance(at(sim.player),stops[j])-Math.hypot(ancho*.25,.921))<.035)
        assert.equal(indicacionVial(lane),'Mantén el freno')
        const freno=j?{forward:-1}:{brake:true}
        avanzar(freno,hz*.5)
        assert.match(indicacionVial(lane),/^Freno/)
        avanzar({})
        assert.equal(p.tiempo,0)
        avanzar(freno,hz*.8-1)
        assert.equal(p.pasos,j)
        avanzar(freno,1)
        assert.equal(p.pasos,j+1)
      }
      assert.match(indicacionVial(lane),/^Meta/)
      while(!lane.end)avanzar({forward:1})
      avanzar({forward:1},hz)
      assert.equal(sim.scooter.speed,0)
      assert.equal(indicacionVial(lane),'Vuelta completada')
      assert.ok(distance(at(sim.player),item.access)<.093)
      assert.ok(!anterior || Math.abs(ticks/hz-anterior)<.34)
      anterior=ticks/hz
      sim.interact()
      assert.ok(!sim.rider && sim.nearbySchool)
    }
  })
  check(plan+' · Practicar al llegar por la acera, soltar la dirección y abandonar el circuito',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.travel(...city.parqueTrafico.access,false))
    assert.ok(sim.nearbySchool)
    assert.deepEqual(stopChoices(sim),[])
    const coche=at(sim.car)
    assert.ok(sim.interact())
    assert.ok(sim.scooter.lane.practica)
    sim.update(1/30,{right:.74})
    assert.ok(!sim.scooter.lane)
    sim.interact()
    assert.ok(sim.nearbySchool && sim.interact())
    sim.switchAssist()
    assert.ok(!sim.scooter.lane)
    assert.deepEqual(at(sim.car),coche)
  })
}
