import assert from 'node:assert/strict'
import { activityEntry, beginActivity, starterPlans } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { fuentesPaseo } from '../src/plazas-paseo.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkPaseosCentro(check,city,plan){
  const real=city.survey
  for(const [key,inicio,fin] of [
    ['PaseoAlmeria',real?'Canillo':'FuentePurchena','FuenteCircular'],
    ['PaseoReyes','Diputacion',real?'SanNicolas':'ReyesCatolicos']
  ])check(plan+' · Paseos del centro · '+key+' admite ida, vuelta y reanudación a mitad del GPS',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,key)
    assert.equal(item.category,'walk')
    assert.equal(item.start.corner,inicio)
    assert.equal(item.goal.corner,fin)
    assert.ok(beginActivity(sim,item))
    assert.ok(!sim.drive && sim.route.guidedWalk)
    const {points,total}=sim.route
    assert.ok(distance(points[0],item.p)<.04 && distance(points.at(-1),item.goal.access)<.04)
    if(key==='PaseoAlmeria'){
      assert.ok(starterPlans(sim).some(a=>a.activity===key))
      for(const fuente of fuentesPaseo(city).slice(real?0:1))assert.ok(points.some(p=>distance(p,fuente)<.1))
      assert.ok(total>690 && total<730)
    }else{
      assert.ok(total>(real?230:170))
      if(real){
        // Al cruzar Rueda López, el resto del paseo hasta San Nicolás
        // discurre por la acera, incluso al doblar junto al cajero.
        const i=points.findIndex(([,z])=>z>233)
        assert.ok(i>0 && i<points.length-2)
        for(let j=i+1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      }
    }
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    const mitad=Math.floor(points.length/2)
    follow(sim,points.slice(1,mitad+1))
    const partida=new Simulation(city)
    partida.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(partida.route?.guidedWalk && partida.route.total<total)
    assert.equal(partida.goal.corner,fin)
    follow(partida,partida.route.points.slice(1))
    assert.ok(distance(at(partida.player),item.goal.access)<.16 && !partida.goal)
    partida.target(districtEntry('Centro',inicio))
    assert.ok(partida.route.guidedWalk && Math.abs(partida.route.total-total)<.32)
    follow(partida,partida.route.points.slice(1))
    assert.ok(distance(at(partida.player),item.p)<.16 && !partida.goal)
  })
}
