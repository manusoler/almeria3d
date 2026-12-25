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

const visitas=[['San Luis','SanIndalecio'],['La Loma','Lectura'],['La Loma','Villablanca'],
  ['Regiones Devastadas','CasasRegiones'],['Regiones Devastadas','CentroIsidro']]
const incluidas=[['San Luis','Almanzora'],['San Luis','Gonzaga']]

export function checkInteriorNorte(check,city,world,plan){
  check(plan+' · Los rincones de San Luis, La Loma y Regiones conservan su acera y barrio en coche',()=>{
    const sim=new Simulation(city)
    for(const [barrio,key] of city.survey?visitas.concat(incluidas):visitas){
      const punto=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(punto,key)
      const visita=districtEntry(barrio,key)
      assert.ok(sim.visit(visita,false),key)
      assert.ok(distance(at(sim.player),punto.access)<.012,key)
      assert.ok(!city.collision(...punto.access,.351),key)
      assert.ok(!city.net.surface(...punto.access,.313,true),key)
      assert.ok(sim.visit(visita,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.equal(district(x,z),barrio,key)
    }
  })
  if(!city.survey)check(plan+' · El GPS cruza el pasaje hasta los juegos de Villablanca',()=>{
    const sim=new Simulation(city)
    const parque=sim.resolve(districtEntry('La Loma','Villablanca'))
    assert.ok(parque.streetWalk)
    assert.ok(sim.visit(parque,false))
    follow(sim,parque.streetWalk.points.slice(0,-1).reverse())
    const ruta=sim.routeTo(parque)
    assert.ok(ruta && distance(ruta.points.at(-1),parque.access)<.01)
    follow(sim,ruta.points)
  })
  check(plan+' · Se puede sentar y levantar en los dos lados de la mesa y en la pendiente de Alhadra',()=>{
    const sim=new Simulation(city)
    const puntos=city.survey?[[1944.62,-908.05],[1951.02,-904.28],[1938.05,-896.12],
      [1344,-1143.87],[1347.72,-1144.89]]:[[1965.83,-903.82],[1973.26,-903.82],[1966.58,-890.21]]
    for(const [x,z] of puntos){
      const asiento=city.streetProps.find(o=>o.type==='bench' && Math.hypot(o.x-x,o.z-z)<.017)
      assert.ok(asiento,[x,z].join())
      const pie=offset([asiento.x,asiento.z],0,-.854,asiento.yaw)
      sim.travel(...pie,false)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,asiento)
      assert.ok(sitDown(sim,oferta))
      advance(sim,1.87)
      assert.equal(sim.walker.bench.seat,asiento)
      rise(sim.walker)
      advance(sim,1.31)
      assert.ok(!sim.walker.bench)
      assert.ok(distance(at(sim.player),pie)<.022)
    }
  })
  check(plan+' · Las fachadas de San Luis y Regiones conservan la huella al volver a generar su malla',()=>{
    const puntos=city.survey?[[1311.86,-695.85],[1259.03,-819.32],[1202.19,-496.52],[1203.57,-553]]:[[1186.69,-540.17]]
    for(const [x,z] of puntos){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.021 && t.modelo)
      assert.ok(b,[x,z].join())
      const antes=structuredClone(b.points)
      const vertices=[]
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>0 && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        vertices.push(m.n)
      }
      assert.ok(vertices[0]<vertices[1])
      assert.deepEqual(b.points,antes)
    }
  })
}
