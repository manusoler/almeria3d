import assert from 'node:assert/strict'
import { district } from '../src/almeria.js'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { along, distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, rise, sitDown } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

export function checkNorteUrbano(check,city,world,plan){
  check(plan+' · Los accesos de El Santo, Las Cruces y El Eucalipto dejan el coche en el barrio y llegan a pie',()=>{
    const sim=new Simulation(city)
    const visitas=[['Torrecárdenas','Europa'],['Torrecárdenas','Eucalipto'],
      ['La Hoya','ElSanto'],['Plaza de Toros','LasCruces']]
    if(city.survey)visitas.push(['La Hoya','PatioMoreda'],['Plaza de Toros','Prim'])
    for(const [barrio,key] of visitas){
      const vista=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(vista,key)
      const entrada=districtEntry(barrio,key)
      assert.ok(sim.visit(entrada,false),key)
      assert.ok(distance(at(sim.player),vista.access)<.012,key)
      assert.ok(!city.collision(...vista.access,.35),key)
      assert.ok(!city.net.surface(...vista.access,.313,true),key)
      const final=accessWalk(city,sim.resolve(entrada))?.points
      assert.ok(final && distance(final.at(-1),vista.access)<.012,key)
      for(let j=1;j<final.length;j++){
        const a=final[j-1],b=final[j],n=Math.ceil(distance(a,b)/.094)
        for(let i=0;i<=n;i++)assert.ok(!city.collision(...along(a,b,i/n),.331),key)
      }
      if(!city.survey && key==='LasCruces'){
        // El coche debe dejar libre la boca del pasaje de la calle Granada.
        follow(sim,final.slice(0,-1).reverse())
        follow(sim,final.slice(1))
      }
      assert.ok(sim.visit(entrada,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.equal(district(x,z),barrio,key)
    }
  })
  check(plan+' · Se suben los peldaños del Santo y se puede regresar desde la cruz',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('La Hoya','ElSanto'),false))
    const [x,z,i]=city.survey?[-338.75,-327.88,2]:[-328.54,-345.04,1]
    const casa=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.027)
    const f=frente(contorno(casa),i),p=v=>offset([f.x,f.z],.776,v,f.yaw)
    const inicio=at(sim.player),base=city.land.base(f.x,f.z)+(city.survey?0:.219)
    follow(sim,[p(2.653),p(.517)])
    for(let j=0;j<4;j++)assert.ok(Math.abs(walkLevel(city,...p(.517+j*.327))-base-.593+.169*j)<.005)
    for(let t=.411;t<1.6;t+=.011)assert.ok(walkLevel(city,...p(t))>base+.08)
    follow(sim,[p(2.653),inicio])
  })
  if(city.survey)check(plan+' · El callejón de Moreda permite pasar entre las seis casas y volver a la calle',()=>{
    const sim=new Simulation(city)
    const p=z=>offset([-251.609,-315.676],0,z,.266)
    assert.ok(sim.visit(districtEntry('La Hoya','PatioMoreda'),false))
    const inicio=at(sim.player)
    follow(sim,[p(14.848),inicio,p(-1.111)])
    assert.ok(!city.collision(...p(6.277),.553))
    assert.ok(!city.collision(...p(13.371),.51))
  })
  check(plan+' · Se cruza el patio del Europa y se puede descansar a la sombra',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('Torrecárdenas','Europa'),false))
    const origen=city.survey?[1849.7,-2211.3,.871]:[1846.35,-2205.125,-.144]
    const p=(u,v)=>offset(origen,u,v,origen[2])
    follow(sim,[p(0,8.278),p(13.436,8.278)])
    if(city.survey)follow(sim,[p(20.335,8.174),p(20.138,-16.981),p(13.399,-16.981),
      p(13.124,-3.913),p(-22.641,-3.924),p(-22.689,7.982)])
    const lugares=city.survey?[p(-16.037,15.627),p(-11.341,15.627)]:
      [p(-6.998,16.581),p(-2.302,16.581),offset([130.457,-425.143],5.915,5.47,-1.472)]
    for(const lugar of lugares){
      const asiento=city.streetProps.find(o=>o.type==='bench' && distance([o.x,o.z],lugar)<.025)
      assert.ok(asiento)
      const pie=offset(lugar,0,-.854,asiento.yaw)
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
  check(plan+' · Las aulas, las portadas y el patio conservan sus huellas al cambiar de detalle',()=>{
    const sitios=city.survey?[[1849.7,-2211.3],[1846.6,-2230.9],[1855,-2220.8],[1863,-2211.4],[1834.6,-2235.6],
      [1867,-2185.3],[1956.23,-2068.37],[113.86,-448],[144.36,-377.22],[154.44,-387.32],[155.16,-367.10],
      [-338.75,-327.88],[-255.17,-313.19],[-249.35,-311.76],[-256.78,-307.18],[-251.17,-306.17],
      [-258.18,-301.29],[-253.07,-300.09]]:
      [[1837.06,-2209.46],[1853.4,-2213.98],[1948.32,-2074.37],[-328.54,-345.04],[123.36,-425.67]]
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
