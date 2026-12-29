import assert from 'node:assert/strict'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro'
export function checkEsclavas(check,city,plan){
  const titulo=plan+' · San Pedro Viejo · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio),fin='PuertaEsclavas'
  const vistas=['DesdeSanPedro','CalleEsclavas','Esclavas',fin]
  const cruces=real?['Calle Ricardos']:['Calle Trajano','Calle de la Estación']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoEsclavas',metros:real?170:186,cruces,fin,vistas})

  check(titulo+'El Sagrado Corazón de Jesús conserva su propia entrada y se distingue de la iglesia de la plaza',()=>{
    for(const texto of ['San Pedro Viejo','Las Esclavas','Iglesia del Sagrado Corazón de Jesús'])
      assert.equal(addressEntry(city,texto,[0,0])?.key,'Esclavas',texto)
    assert.equal(addressEntry(city,'Parroquia San Pedro',[0,0])?.key,'SanPedro')
    const frente=zona.get('Esclavas'),b=city.buildingAt(...frente.face,.273)
    assert.ok(distance(frente.face,zona.get('SanPedro').face)>100)
    assert.ok(b?.modelo && b.height>12)
    for(const cerca of [false,true]){
      const m=new Mesh()
      assert.ok(b.modelo(m,b,city,cerca) && m.n>16)
      for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*(STRIDE/4)+j]))
    }
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'SanPedro'),false))
    for(const key of ['Esclavas',fin,'SanPedro']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),zona.get(key).access)<.18,key)
    }
  })
}
