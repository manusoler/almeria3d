import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { weigh } from '../src/balanza.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { followPark } from '../src/paseo-vega.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira'
export function checkNaranjito(check,city,plan){
  const titulo=plan+' · Altamira y Naranjito · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const cruces=real?['Calle Altamira','Calle Doctor Giménez Canga-Argüelles']:
    ['Calle de Altamira','Calle de Tirso de Molina']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoNaranjito',metros:real?38.68:55.16,
    fin:'BalanzaAltamira',cruces,vistas:['Naranjito','Altamira40','BalanzaAltamira']})

  check(titulo+'El portal lateral y el escaparate comunican con la peluquería y con la balanza',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'Medrano'),false))
    const tienda=addressEntry(city,'Frutería Naranjito',[0,0])
    assert.equal(tienda?.premise.title,'Naranjito')
    assert.deepEqual(tienda.access,zona.get('Naranjito').access)
    for(const k of ['Altamira40','Naranjito','BalanzaAltamira']){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),zona.get(k).access)<.18,k)
    }
    assert.equal(s.nearbyScale,zona.get('BalanzaAltamira').scale)
    if(!real)return
    for(const t of city.frontage.filter(t=>[1005,2142].includes(t.id))){
      assert.equal(savedPremise(city,{name:t.anterior.nombre,p:t.anterior.p})?.premise,t)
    }
  })

  check(titulo+'Cada puesto conserva su salida y se puede volver al Mesón con tres pedidos',()=>{
    const s=new Simulation(city),balanza=activityEntry(s,'BalanzaAltamira')
    assert.ok(balanza && beginActivity(s,balanza))
    const {scale}=zona.get('BalanzaAltamira')
    assert.equal(s.weighing?.scale,scale)
    assert.ok(city.scales.includes(scale))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.weighing && t.nearbyScale===scale)
    assert.ok(t.interact() && !followPark(t))
    for(const pedido of ['01','012','001122']){
      for(const tipo of pedido)weigh(t.weighing,'fruit'+tipo)
      weigh(t.weighing,'weigh')
    }
    assert.ok(t.weighing.finished && followPark(t))
    assert.ok(!t.weighing && t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(distance(at(t.player),zona.get('EsquinaMeson').access)<.17)
    assert.ok(beginActivity(t,activityEntry(t,'BalanzaAngeles')))
    assert.equal(t.weighing.scale,city.abastosAngeles.scale)
    assert.equal(t.weighing.index,0)
  })
}
