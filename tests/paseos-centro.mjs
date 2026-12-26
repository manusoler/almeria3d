import assert from 'node:assert/strict'
import { activityEntry, beginActivity, starterPlans } from '../src/actividades.js'
import { rambla } from '../src/ejes-centro.js'
import { distance, nearest } from '../src/math.js'
import { nextTurn } from '../src/network.js'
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
    ['PaseoReyes','Diputacion',real?'SanNicolas':'ReyesCatolicos'],
    ['PaseoColegios','Orbera','Jesuitinas'],
    ['PaseoJavierSanz','CompaniaMaria','CeliaVinas']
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
    }else if(key==='PaseoReyes'){
      assert.ok(total>(real?230:170))
      if(real){
        // Al cruzar Rueda López, el resto del paseo hasta San Nicolás
        // discurre por la acera, incluso al doblar junto al cajero.
        const i=points.findIndex(([,z])=>z>233)
        assert.ok(i>0 && i<points.length-2)
        for(let j=i+1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      }
    }else if(key==='PaseoColegios'){
      assert.ok(Math.abs(total-(real?1066:955))<1)
      const pasa=(zona,k)=>points.some(p=>distance(p,city.vistasBarrio.get(zona).get(k).access)<.04)
      assert.ok(pasa('Altamira','LaSalle'))
      if(real){
        assert.ok(pasa('Altamira','CentenarioSalle') && pasa('Altamira','FuenteSalle') && pasa('Oliveros','CeliaRambla'))
        // Después de cruzar San Leonardo, solo se pisa calzada en los
        // tres pasos de la Rambla, Orberá y la avenida de la Estación.
        const cruces=[rambla(-19.35,87.38),rambla(5.11,102.58),rambla(1.39,221.6)]
        for(let i=3;i<points.length-1;i++){
          const a=points[i],b=points[i+1]
          if(cruces.length && nearest(...cruces[0],a,b).d<.65)cruces.shift()
          else paso(city,a,b,true)
        }
        assert.equal(cruces.length,0)
        // Al salir de La Salle se gira dos veces para tomar el paso
        // de Orberá. Son giros distintos, separados por unos siete metros.
        const giro=u=>sim.route.turns.find(t=>distance(points[t.index],rambla(u,88.084))<.1)
        assert.ok(giro(12.437)?.angle>1.5 && giro(5.626)?.angle< -1.5)
      }
    }else{
      assert.ok(Math.abs(total-(real?244:392))<1)
      const aviso=nextTurn(sim.route)
      assert.ok(aviso.name.includes('Javier Sanz'))
      assert.equal(aviso.action,real?'Gira a la derecha':'Gira a la izquierda')
      assert.ok(Math.abs(aviso.distance-(real?40:70))<2)
      if(real)for(let i=2;i<points.length;i++)paso(city,points[i-1],points[i],true)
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
    if(key==='PaseoJavierSanz'){
      const aviso=nextTurn(partida.route)
      assert.ok(aviso.name.includes('Orberá'))
      assert.equal(aviso.action,real?'Gira a la izquierda':'Gira a la derecha')
    }
    follow(partida,partida.route.points.slice(1))
    assert.ok(distance(at(partida.player),item.p)<.16 && !partida.goal)
  })
}
