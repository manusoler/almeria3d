import assert from 'node:assert/strict'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, rise, sitDown } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkDiezmoBarrio(check,city,world,plan){
  check(plan+' · Los rincones de El Diezmo conservan el acceso a pie y en coche',()=>{
    const sim=new Simulation(city)
    for(const key of ['SanGabriel','PlazaNinos','IndaloDiezmo','SierraValenzuela']){
      const vista=city.vistasBarrio.get('El Diezmo')?.get(key)
      assert.ok(vista,key)
      const entrada=districtEntry('El Diezmo',key)
      assert.ok(sim.visit(entrada,false),key)
      assert.ok(distance(at(sim.player),vista.access)<.012,key)
      assert.ok(!city.collision(...vista.access,.35),key)
      assert.ok(!city.net.surface(...vista.access,.313,true),key)
      assert.ok(sim.visit(entrada,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.equal(district(x,z),'El Diezmo',key)
    }
  })
  check(plan+' · Los senderos de las dos plazas de El Diezmo enlazan los juegos y los bancos',()=>{
    const sim=new Simulation(city)
    const plaza=city.survey?[1832.73,-536.79,.511]:[1834.28,-525.03,0]
    const p=(u,v)=>offset(plaza,u,v,plaza[2])
    const [x,z]=city.survey?[1556.18,-451.75]:[1585,-403]
    sim.travel(x,z-6.148,false)
    follow(sim,[[x,z+.917],[x,z+7.928]])
    sim.travel(...p(0,-7.788),false)
    follow(sim,[p(0,7.838)])
    if(city.survey){
      const paso=(u,v)=>offset([1611.92,-156.847],u,v,.057)
      for(let i=-4;i<=6;i++){
        assert.ok(city.collision(...paso(i*4.12,0),.21))
        assert.ok(!city.collision(...paso(i*4.12,3.412),.51))
      }
      sim.travel(...paso(-25,3.412),false)
      follow(sim,[paso(25,3.412)])
    }
    for(const sitio of [p(-5.3,-.48),p(-5.3,-3.789),[x+6.563,z+6.988]]){
      const asiento=city.streetProps.find(o=>o.type==='bench' && distance([o.x,o.z],sitio)<.024)
      assert.ok(asiento,sitio.join())
      const pie=offset(sitio,0,-.854,asiento.yaw)
      sim.travel(...pie,false)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,asiento)
      assert.ok(sitDown(sim,oferta))
      advance(sim,1.56)
      assert.equal(sim.walker.bench?.seat,asiento)
      rise(sim.walker)
      advance(sim,1.36)
      assert.ok(!sim.walker.bench && distance(at(sim.player),pie)<.022)
    }
  })
  check(plan+' · San Gabriel tiene dos canastas y conserva la huella de las aulas y las casas vecinas',()=>{
    const canastas=city.survey?[[1550.07,-531.41],[1550.07,-506.15]]:[[1561.67,-514.3],[1581.11,-520.1]]
    for(const punto of canastas){
      assert.ok(city.streetProps.some(o=>o.type==='wall' && distance(punto,[o.x,o.z])<.026))
      assert.ok(city.collision(...punto,.334))
    }
    const sitios=city.survey?[[1569.43,-503.56],[1562.68,-500.6],[1563.57,-539.29],[1563.57,-539.24],
      [1825,-547.9],[1839.2,-521.3],[1847.8,-534.9],[1853.1,-529.7],[1858.1,-527.3],[1847.1,-516]]:
      [[1576.05,-535.3],[1840.56,-492.8],[1858.03,-501.99],[1827.11,-504.95]]
    for(const [x,z] of sitios){
      const bloque=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.027 && b.modelo)
      assert.ok(bloque,[x,z].join())
      const huella=structuredClone(bloque.points)
      let anterior=0
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,bloque,city,detalle)
        assert.ok(m.n>anterior && m.count%3===0,[x,z,m.n,anterior].join())
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        anterior=m.n
      }
      assert.deepEqual(bloque.points,huella)
    }
  })
}
