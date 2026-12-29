import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry } from '../src/map-fronts.js'
import { Mesh } from '../src/mesh.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Cortijo Grande',fin='MarquesinaFamilias'
const vistas=['AdolfoMarsillach','PortalArgentinita','PizzaLopez','ConchaMar','PuertaCine',fin]
const lugar=k=>districtEntry(barrio,k)

export function checkArgentinita(check,city,plan){
  const titulo=plan+' · Del parque a Argentinita · '
  const cruces=city.survey?['','Calle Argentinita']:[]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoArgentinita',metros:city.survey?371:85,cruces,fin,vistas})

  check(titulo+'Desde el columpio se sale hacia los comercios y se vuelve por la terraza',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(lugar('ColumpioFamilias'),false))
    advance(s,2.284)
    assert.ok(s.walker.bench?.seat.swing)
    s.interact()
    advance(s,4.14)
    for(const k of ['ConchaMar','AdolfoMarsillach','PizzaLopez',fin,'PizzaLopez','ColumpioFamilias']){
      const destino=lugar(k),p=s.resolve(destino)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,k)
      if(city.survey && (k===fin || k==='PizzaLopez' && distance(at(s.player),s.resolve(lugar(fin)).access)<.3)){
        assert.ok(s.route.total<91,s.route.total+' m')
        assert.ok(s.route.points.some(q=>distance(q,[1807.03,1041.71])<1.6),'Paso sur de Argentinita')
      }
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),p.access)<.17 && !s.goal,k)
    }
  })

  check(titulo+'Los edificios reducen el detalle a distancia y conservan sus bajos',()=>{
    const b=city.survey?[[1824.905,999.3],[1861.31,994.05],[1839.8,1076.6],[1835.1,1038.9]]:
      [[1871.768,1083.002],[1889.872,1087.672],[1905.7,1110.022],[1887.508,1106.037]]
    const m=new Mesh()
    for(const [x,z] of b){
      const bloque=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15)
      assert.ok(bloque?.modelo,[x,z].join())
      m.clear()
      drawBuilding(m,bloque,city,false)
      const lejos=m.n
      m.clear()
      drawBuilding(m,bloque,city,true)
      assert.ok(lejos>0 && m.n>lejos,[x,z].join())
    }
    const zona=city.vistasBarrio.get(barrio)
    assert.ok(zona.get(fin).seat.cafe)
    if(!city.survey)return
    const pizza=addressEntry(city,'Pizza López',[1822,1044])
    assert.equal(pizza.premise.id,306)
    assert.ok(distance(pizza.premise.wall,zona.get('PizzaLopez').face)<.01)
    for(const [id,title] of [[62,'Panes Y Caprichos'],[63,'La Pedanía'],[64,'Q Café']]){
      assert.equal(city.frontage[id].title,title)
      assert.equal(city.frontage[id].street,'Calle Adolfo Marsillac')
    }
  })
}
