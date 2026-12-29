import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Regiones Devastadas',fin='OficinaMerced'
const visita=k=>districtEntry(barrio,k)
export function checkMerced(check,city,plan){
  const titulo=plan+' · Desde la pista hasta La Merced, 1 · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=['MercedParque','BalconesMerced','PatiosMerced','EsquinaMerced',fin]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMerced',metros:real?153:208,
    cruces:real?['Calle Cárcel Vieja']:[''],fin,vistas})

  check(titulo+'El antiguo INEM y la oficina de empleo comparten puerta y pasamanos',()=>{
    const sitio=zona.get(fin)
    for(const texto of ['INEM','SEPE','SAE','Antiguo INEM','La Merced 1','SAE Periferia']){
      const r=addressEntry(city,texto,[0,0])
      assert.ok(r?.access && distance(sitio.access,r.access)<.01,texto)
    }
    const t=city.frontage.find(t=>t.title==='Oficina de Empleo Almería Periferia')
    const guardada=savedPremise(city,{name:t.title,p:t.wall})
    assert.equal(guardada?.premise,t)
    assert.equal(t.number,'1')
    const a=heading(sitio.access,sitio.face)
    for(const s of [-1,1])assert.ok(city.collision(...offset(sitio.access,s*1.41,1.31,a),.23))
    paso(city,sitio.access,offset(sitio.access,0,3.54,a))
    assert.ok(Math.abs(walkLevel(city,...sitio.access)-city.land.base(...sitio.access)-.061)<.001)
  })

  check(titulo+'La ruta enlaza con el mercado y el atrio sin atravesar los bloques ni la pista',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visita(fin),false))
    for(const k of ['ParqueTrafico','AtrioBurlo','PatioRegiones','BalconesMerced',fin]){
      s.target(visita(k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),zona.get(k).access)<.17,k)
    }
  })

  check(titulo+'Las viviendas conservan el patio y se apoyan en la altura de sus bajos',()=>{
    const f=(x,z)=>city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
    const bloques=real?[f(1406.695,-500.58),f(1406.64,-500.71),f(1406.9,-452.4),f(1405.3,-452.61)]:
      [f(1321.784,-515.086),f(1330.344,-488.591),f(1319.279,-474.154),f(1337.003,-458.342)]
    if(real){
      paso(city,[1390.61,-429.64],[1390.61,-435])
      assert.ok(city.collision(1390.61,-436.1,.333))
      for(const i of [0,2])assert.equal(bloques[i].height,bloques[i+1].minHeight)
      for(const z of [-491,-459])assert.ok(!city.buildingAt(1404,z,.33))
    }
    for(const b of bloques){
      assert.ok(b?.modelo)
      const a=new Mesh(),l=new Mesh()
      drawBuilding(a,b,city,true)
      drawBuilding(l,b,city,false)
      assert.ok(a.count>l.count && l.count>0)
      for(const m of [a,l])for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)
        assert.ok(Number.isFinite(m.floats[i*7+j]))
    }
  })
}
