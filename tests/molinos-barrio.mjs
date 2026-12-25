import assert from 'node:assert/strict'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { ingenio } from '../src/molinos-plan.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, rise, sitDown } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

export function checkMolinosBarrio(check,city,world,plan){
  check(plan+' · Los Molinos y El Ingenio conservan su llegada a pie y en coche',()=>{
    const sim=new Simulation(city)
    const claves=['Magdalena','MunozSerrano','Chocillas','Beltraneja','PaseoIngenio']
    if(city.survey)claves.push('Fosforito')
    for(const key of claves){
      const barrio=key==='PaseoIngenio'?'El Puche':'Los Molinos'
      const punto=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(punto,key)
      const visita=districtEntry(barrio,key)
      assert.ok(sim.visit(visita,false),key)
      assert.ok(distance(at(sim.player),punto.access)<.012,key)
      assert.ok(!city.collision(...punto.access,.35),key)
      assert.ok(!city.net.surface(...punto.access,.313,true),key)
      assert.ok(sim.visit(visita,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.equal(district(x,z),barrio,key)
    }
  })
  check(plan+' · El jardín deja libre el arco del Ingenio y permite sentarse a la sombra',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset(ingenio,u,v,ingenio[2])
    sim.travel(...p(0,-23),false)
    follow(sim,[p(0,-1),p(0,18)])
    const puntos=[p(-16.686,-18.972),p(-10.012,-18.972)]
    if(city.survey)puntos.push(offset([2350,-1011],12.174-1.967,-2.148,.124))
    for(const pt of puntos){
      const asiento=city.streetProps.find(o=>o.type==='bench' && distance([o.x,o.z],pt)<.031)
      assert.ok(asiento,pt.join())
      const pie=offset(pt,0,-.854,asiento.yaw)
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
  check(plan+' · Los dos niveles de detalle respetan las parcelas de Los Molinos',()=>{
    const sitios=city.survey?[[2230.48,-746.28],[2161.67,-1133.47],[2164.01,-1135.45],
      [2188.06,-1269.43],[2145.6,-1309],[2576.4,-520.3],[2522.15,-545.52]]:
      [[2210.4,-755.3],[2225.02,-765.01],[2239.94,-774.13],[2168.15,-1311.1],[2549.32,-587.38]]
    for(const [x,z] of sitios){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.03 && t.modelo)
      assert.ok(b,[x,z].join())
      const puntos=structuredClone(b.points)
      let anterior=0
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>anterior && m.count%3===0,[x,z,m.n,anterior].join())
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        anterior=m.n
      }
      assert.deepEqual(b.points,puntos)
    }
  })
}
