import assert from 'node:assert/strict'
import { distance } from '../src/math.js'
import { addressEntry } from '../src/map-fronts.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Loma',vistas=['Villablanca','CostaLuz','Marbe','PortalLuz']

export function checkMarbe(check,city,plan){
  const titulo=plan+' · Villablanca · '
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMarbe',metros:222,fin:'Marbe',vistas,
    cruces:['Calle Costa de la Luz','']})
  check(titulo+'El 92 de Costa de la Luz lleva a Marbe y el 94 a su propio portal',()=>{
    const s=new Simulation(city)
    const puntos=city.frontage.filter(t=>t.street==='Calle Costa de la Luz')
    const marbe=puntos.find(t=>t.number==='92'),portal=puntos.find(t=>t.number==='94')
    assert.ok(marbe && portal && marbe.id!==portal.id && portal.kind==='door')
    assert.ok(distance(marbe.wall,[1895.893,-1600.91])<2)
    assert.ok(distance(portal.wall,[1895.212,-1594.713])<2)
    assert.ok(distance(marbe.wall,portal.wall)>4)
    for(const texto of ['Marbe','Academia de Ingles Marbe Villablanca','Costa de la Luz 92']){
      assert.ok(s.visit(addressEntry(city,texto,[0,0]),false),texto)
      assert.ok(distance(at(s.player),marbe.arrival.access)<.13,texto)
    }
    const otra=addressEntry(city,'Academia de Inglés Marbe',[0,0])
    assert.equal(otra.name,'Academia de Inglés Marbe')
    assert.notEqual(otra.premise?.id,marbe.id)
    s.target(addressEntry(city,'Costa de la Luz 94',at(s.player)))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),portal.arrival.access)<.16)
  })
}
