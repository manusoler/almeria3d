import assert from 'node:assert/strict'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkCasaRua(check,city,plan){
  if(!city.survey)return
  const titulo=plan+' · Miguel Rúa, 38 · '
  const separacion=s=>Math.hypot(s.filiberto.x-s.walker.x,s.filiberto.z-s.walker.z)
  check(titulo+'La fachada tiene su portal y las dos vistas llegan a pie y en coche',()=>{
    const b=city.buildingAt(850,-672)
    assert.ok(b?.frentesCentro?.some(f=>typeof f==='function') && b.facades?.size===1)
    for(const key of ['Rua38','PlacaRua']){
      const v=city.vistasBarrio.get('Barrio Alto').get(key),s=new Simulation(city)
      assert.ok(v?.carAccess && v.streetWalk,key)
      assert.ok(s.visit(districtEntry('Barrio Alto',key),false) && !s.drive,key)
      assert.ok(s.visit(districtEntry('Barrio Alto',key),true) && s.drive && !s.filiberto,key)
    }
  })
  check(titulo+'El vecino sale del portal, va pegado al caminante por toda la calle y se queda en la esquina',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Barrio Alto','Rua38'),false) && !s.filiberto)
    advance(s,.1)
    assert.ok(s.filiberto && Math.hypot(s.filiberto.x-city.rua.puerta[0],s.filiberto.z-city.rua.puerta[1])<1)
    advance(s,4)
    assert.ok(separacion(s)<.75)
    for(const tramo of [[[846.5,-700],[851,-727]],[[846.5,-690],[843,-662]],[[839.5,-650]]]){
      follow(s,tramo)
      assert.ok(separacion(s)<1.5 && Number.isFinite(s.filiberto.y+s.filiberto.phase))
    }
    follow(s,[[815,-651]])
    assert.ok(s.filiberto.speed===0 && separacion(s)>8)
    const quieto=[s.filiberto.x,s.filiberto.z]
    follow(s,[[828,-650.5]])
    assert.deepEqual([s.filiberto.x,s.filiberto.z],quieto)
    follow(s,[[790,-654]])
    assert.equal(s.filiberto,null)
    assert.ok(at(s.player)[0]<791)
  })
}
