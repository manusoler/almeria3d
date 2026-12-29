import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira'
const vistas=['AceraMeson','EsquinaMeson','ElBrasero','CafeBrasero','Medrano']
export function checkMeson(check,city,plan){
  const titulo=plan+' · Altamira y el Mesón · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const cruces=[real?'Calle Doctor Giménez Canga-Argüelles':'Calle de Tirso de Molina']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMeson',metros:real?31.54:33.58,cruces,fin:'Medrano',vistas})

  check(titulo+'El bar, la mesa y la peluquería dejan libre el paso hasta la esquina',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'CafeBrasero')))
    advance(s,4.1)
    assert.ok(s.walker.bench?.seat===zona.get('CafeBrasero').seat)
    assert.ok(s.interact())
    advance(s,3.8)
    for(const k of ['Medrano','EsquinaMeson','ElBrasero','CafeBrasero']){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),zona.get(k).access)<.178,k)
    }
  })

  check(titulo+'Una sola ficha del 35, incluso al recuperar el destino de la antigua peluquería',()=>{
    const buscar=q=>addressEntry(city,q,[0,0])
    const bar=buscar('El Brasero de Juan'),salon=buscar('Medrano Peluqueros')
    assert.ok(bar?.premise && salon?.premise)
    assert.equal(buscar('El Mesón').premise,bar.premise)
    assert.equal(salon.premise.number,'35')
    assert.equal(city.frontage.filter(t=>t.title==='Medrano Peluqueros').length,1)
    assert.deepEqual(bar.access,zona.get('ElBrasero').access)
    assert.deepEqual(salon.access,zona.get('Medrano').access)
    if(real)assert.equal(savedPremise(city,{p:[575.167,24.665],name:salon.name}).premise,salon.premise)
    const b=city.blocks.cell(...salon.premise.wall).find(b=>b.modelo && !b.minHeight)
    assert.ok(b)
    const a=new Mesh(),l=new Mesh()
    drawBuilding(a,b,city,true)
    drawBuilding(l,b,city,false)
    assert.ok(a.count>l.count && l.count>0)
    for(const m of [a,l])for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)
      assert.ok(Number.isFinite(m.floats[i*7+j]))
  })
}
