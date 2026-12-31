import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoQueseria',fin='YoSinTi'
const vistas=['MiradorAscuas','FrenteAscuas','Ascuas','PasoQueseria','RamalesTorres',fin,'CartaQuesos','BarrilQueseria']

export function checkQueseria(check,city,plan){
  const titulo=plan+' · Del farol de la brasería a la tabla de quesos · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:22,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El Ajolí guardado lleva al 7 y la brasería al 6',()=>{
    for(const [k,n,nombres] of [
      ['Ascuas','6',['A Dos Ascuas','Padre Alfonso Torres 6']],
      [fin,'7',['Padre Alfonso Torres 7','Quesería Yo Sin Ti','Qué sería yo sin ti','El Ajolí']]
    ])for(const nombre of nombres){
      const t=addressEntry(city,nombre,[0,0])?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
      assert.ok(t.modelo && t.number===n)
    }
    const antes=savedPremise(city,{p:[-29.09,87.713],name:'El Ajolí'})
    assert.equal(antes?.access,grupo.get(fin).access)
    assert.ok(city.collision(...p(52.795,8.483),.08))
    assert.ok(!city.collision(...p(51.882,8.577),.369))
  })
  check(titulo+'De la tabla a la terraza de enfrente, pasando por el cruce en ambos sentidos',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of ['BarrilQueseria','CasaPadilla',fin,'Entrefinos','Ascuas','Silva']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
