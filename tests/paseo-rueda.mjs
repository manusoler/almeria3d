import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { paso } from './aceras-centro.mjs'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoRueda',calle='Calle Rueda López'
const vistas=['MiniBar','SanCristobal19','Pulperia','RuedaReyes']

export function checkRueda(check,city,plan){
  const titulo=plan+' · Rueda López desde el Indalo · '
  if(!city.survey){
    check(titulo+'El plano aproximado conserva el paseo de prensa',()=>{
      const s=new Simulation(city)
      assert.ok(!activityEntry(s,ruta) && activityEntry(s,'PaseoPrensa'))
      assert.ok(!vistas.some(k=>city.vistasBarrio.get(barrio)?.has(k)))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:144,cruces:['Calle Javier Sanz'],fin:'RuedaReyes',vistas})
  const comercios=city.frontage.filter(t=>t.street===calle && [13,15,17,19,21].includes(+t.number))
  check(titulo+'Se conservan los comercios guardados y se llega por el mismo lado de los bolardos',()=>{
    assert.equal(comercios.length,17)
    assert.equal(comercios.filter(t=>t.anterior).length,11)
    assert.equal(comercios.filter(t=>t.kind==='door').length,5)
    for(const t of comercios){
      const p=t.arrival?.access,n=t.title||t.number
      assert.ok(p && !city.net.surface(...p,.345,true) && !city.collision(...p,.364),n)
      assert.ok(distance(p,t.face)<1.55 && t.arrival.streetWalk,n)
      const {points}=t.arrival.streetWalk
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      if(!t.anterior)continue
      const d=savedPremise(city,{p:t.anterior.p,name:t.anterior.nombre})
      assert.ok(d && distance(d.access,p)<.01,n)
    }
  })
  check(titulo+'Desde el puesto de Fernández hasta el mostrador del Mini Bar y el portal del Colegio',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry('Oliveros','QuioscoFernandez'),false))
    assert.ok(activityEntry(s,'PaseoPrensa'))
    for(const [nombre,v] of [['Minibar','MiniBar'],['Redoble'],['Colegio de Administradores de Fincas','SanCristobal19'],
      ['La Pulpería','Pulperia'],['Andarín']]){
      const t=addressEntry(city,nombre,at(s.walker))
      assert.ok(t?.access,nombre)
      if(v)assert.ok(distance(t.access,city.vistasBarrio.get(barrio).get(v).access)<.01,nombre)
      s.target(t)
      assert.ok(s.route?.guidedWalk,nombre)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.access)<.17,nombre)
    }
  })
  check(titulo+'Las cinco fachadas mantienen los rótulos y simplifican los escaparates a distancia',()=>{
    for(const n of ['Andarín','Confecciones Galés','La Pulpería','Edison','Mini Bar']){
      const t=comercios.find(t=>t.title===n)
      const b=city.blocks.cell(...t.wall).find(b=>[...b.facades?.values()||[]].some(ts=>ts.includes(t)))
      let lejos
      for(const detalle of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count/3<24000,n)
        const materiales=new Set()
        for(let i=0;i<m.n;i++){
          const j=i*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[j]+f[j+1]+f[j+2]))
          materiales.add(m.bytes[i*STRIDE+15])
        }
        assert.ok(materiales.has(M.decal),n)
        if(detalle)assert.ok(m.count>lejos,n)
        else lejos=m.count
      }
    }
  })
}
