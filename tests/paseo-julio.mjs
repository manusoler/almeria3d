import assert from 'node:assert/strict'
import { distance } from '../src/math.js'
import { addressEntry } from '../src/map-fronts.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',vistas=['SantaRita','PoliciaJulio','QuioscoJulio','CafeJulio']

export function checkJulio(check,city,plan){
  const titulo=plan+' · Alcalde Muñoz · '
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoJulio',metros:340,fin:'QuioscoJulio',vistas,
    cruces:['Calle San Leonardo']})
  check(titulo+'El cuartel y el quiosco tienen llegadas distintas y se puede ir a pie de uno a otro',()=>{
    const s=new Simulation(city)
    const tiendas=city.frontage.filter(t=>t.title?.includes('18 de Julio'))
    const policia=tiendas.find(t=>t.street==='Calle Alcalde Muñoz')
    const kiosco=tiendas.find(t=>t.street==='Plaza de la Concordia')
    assert.ok(policia && kiosco && policia.id!==kiosco.id)
    assert.equal(city.buildingAt(...policia.wall,.134)?.type,'public')
    assert.equal(city.buildingAt(...kiosco.wall,.134)?.type,'kiosk')
    assert.ok(policia.nombres.includes('Comisaría del 18 de Julio'))
    assert.ok(s.visit(addressEntry(city,'Comisaría del 18 de Julio',[0,0]),false))
    assert.ok(distance(at(s.player),policia.arrival.access)<.13)
    s.target(addressEntry(city,'Kiosco 18 de Julio',at(s.player)))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),kiosco.arrival.access)<.17)
  })
}
