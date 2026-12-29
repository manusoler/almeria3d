import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira',fin='PuertaChurreria'
const visita=k=>districtEntry(barrio,k)
export function checkAbril(check,city,plan){
  const titulo=plan+' · Plaza 3 de Abril · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=real?['DarsenasAbril','PinzonAbril','RondaAbril']:['ArtesAbril']
  vistas.push('PlazaAbril',fin,'ChurrosAbril')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoAbril',metros:real?101:75,
    cruces:real?[]:['Calle de Artés de Arcos'],fin,vistas})

  check(titulo+'Desde el pasaje se puede llegar a la terraza y volver a Gregorio Marañón',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visita('Pasaje'),false))
    const tramos=real?['RondaAbril',fin,'PlazaAbril','PinzonAbril','HermanosPinzon']:
      ['ArtesAbril',fin,'PlazaAbril']
    for(const k of [...tramos,'ParesMaranon']){
      s.target(visita(k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),zona.get(k).access)<.17,k)
    }
  })

  check(titulo+'El escaparate conserva el número 2 y los apoyos del desayuno están en la terraza',()=>{
    const t=city.frontage.find(v=>v.title==='La Churrería' && v.street==='Plaza 3 de Abril')
    assert.ok(t?.modelo && t.number==='2')
    const puerta=zona.get(fin)
    assert.equal(savedPremise(city,{p:t.wall,name:t.title})?.premise,t)
    for(const nombre of ['La Churrería','Plaza 3 de Abril 2','Churrería 3 de Abril']){
      const entrada=addressEntry(city,nombre,t.face)
      assert.ok(entrada?.access && distance(entrada.access,puerta.access)<.02,nombre)
    }
    const {seat,access}=zona.get('ChurrosAbril')
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'ChurrosAbril')))
    advance(s,4.111)
    assert.ok(seat.cafe.churro && s.walker.bench?.seat===seat)
    assert.ok(Math.abs(walkLevel(city,seat.x,seat.z)-seat.y)<.01)
    assert.ok(Math.abs(walkLevel(city,...access)-seat.y)<.081)
    assert.ok(s.interact())
    advance(s,4)
    assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328))
    if(real){
      const nivel=v=>walkLevel(city,...offset(t.wall,1.294,v,Math.atan2(t.dz,t.dx)))
      for(const v of [5.068,5.391,5.774])assert.ok(Math.abs(nivel(v+.314)-nivel(v)-.116)<.021)
    }
  })
}
