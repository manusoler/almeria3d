import assert from 'node:assert/strict'
import { distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Plaza de Toros'

export function checkIldefonso(check,city,plan){
  const titulo=plan+' · San Ildefonso de Toledo · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio),fin='SanIldefonso'
  const vistas=['HaciaMercedes','PortonMercedes','CelosiaAcosta','TorreIldefonso',fin]
  if(real)vistas.push('AcostaSilencio')
  const cruces=real?['Avenida de Vilches','Calle Beata Soledad Torres Acosta']:['']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoIldefonso',metros:real?180:77,cruces,fin,vistas})

  check(titulo+'El portón y la entrada quedan en fachadas distintas y el campanario tiene su propio volumen',()=>{
    const a=zona.get('PortonMercedes'),b=zona.get(fin),t=zona.get('TorreIldefonso')
    assert.ok(distance(a.face,b.face)>13)
    for(const v of [a,b,t])assert.ok(city.collision(...v.face,.18))
    const iglesia=city.buildingAt(...t.face,.13)
    assert.ok(iglesia?.modelo && iglesia.height>18)
    const piezas=real?city.buildings.filter(b=>b.name==='Iglesia de San Ildefonso de Toledo'):[iglesia]
    assert.equal(piezas.length,real?4:1)
    for(const b of piezas)for(const cerca of [false,true]){
      const m=new Mesh()
      assert.ok(b.modelo(m,b,city,cerca) && m.n>16)
      for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*(STRIDE/4)+j]))
    }
  })

  check(titulo+'La vista del campanario se enlaza con la avenida por los dos accesos de la iglesia',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,real?'HaciaToros':'ArcosVilches'),false))
    for(const key of ['PortonMercedes',fin,'TorreIldefonso',...(real?['AcostaSilencio','CasasVilches']:[]),'HaciaMercedes']){
      const destino=districtEntry(barrio,key)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),zona.get(key).access)<.18,key)
    }
  })

  if(!real)return
  check(titulo+'Las Mercedes sigue peatonal y los dos frentes rodados conservan su sentido',()=>{
    for(const [name,w,lanes] of [['Calle Acosta',4.19,1],['Calle Enrique Granados',5.19,2]]){
      const calles=city.net.edges.filter(e=>e.road.name===name && e.road.width===w)
      assert.equal(calles.length,lanes===1?6:3)
      assert.ok(calles.every(e=>e.road.oneway && e.road.lanes===lanes && !e.road.foot))
    }
    const mercedes=city.net.edges.filter(e=>e.road.name==='Calle Nuestra Señora de las Mercedes')
    assert.ok(mercedes.length && mercedes.every(e=>e.road.foot))
  })
}
