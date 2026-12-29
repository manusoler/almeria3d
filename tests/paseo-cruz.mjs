import assert from 'node:assert/strict'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='LaCupula'
const vista=k=>districtEntry(barrio,k)

export function checkCruz(check,city,plan){
  const titulo=plan+' · Desde Cruz hasta el 41 de Granada · ',zona=city.vistasBarrio.get(barrio)
  const vistas=['CruzGranada','PortalCruz','VenturaGranada','ParesGranada',fin]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoCruz',metros:city.survey?75:61,
    cruces:[],fin,vistas})

  check(titulo+'Desde el Bonillo se sube por los impares y se vuelve por las tiendas de los pares',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(vista('Bonillo'),false))
    for(const k of ['PortalCruz',fin,'ParesGranada','Bonillo','Nacar']){
      s.target(vista(k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),zona.get(k).access)<.17 && !s.goal,k)
    }
  })

  check(titulo+'El plano y la búsqueda apuntan al local del 41 y se mantiene el destino anterior al recuperar',()=>{
    const local=addressEntry(city,'La Cúpula',[162,-353]),sitio=zona.get(fin)
    assert.ok(local && distance(local.access,sitio.access)<.01)
    const t=city.frontage.find(t=>t.title==='La Cúpula')
    assert.ok(t && t.number==='41' && t.kind==='cafe')
    assert.ok(t.arrival.access===sitio.access)
    if(!city.survey)return
    assert.ok(!city.frontage.some(t=>t.title==='Working' && distance(t.wall,sitio.access)<15))
    const antes=savedPremise(city,{name:'Working',p:t.anterior.p})
    assert.ok(antes?.premise===t && distance(antes.access,sitio.access)<.01)
    assert.ok(city.frontage.some(t=>t.title==='Fotografía D. Ventura'))
    assert.ok(city.frontage.some(t=>t.title==='Capitol'))
    const finca=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.1)
    const bajo=finca(146.43,-348.21),alto=finca(149.16,-343.08)
    assert.ok(bajo.modelo && alto.modelo && bajo.plinth)
    assert.equal(bajo.height,alto.minHeight)
  })
}
