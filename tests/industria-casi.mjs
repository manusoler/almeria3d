import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { enCasi } from '../src/industria-casi.js'
import { distance, heading } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { SURFACE } from '../src/terrain.js'
import { follow } from './a-pie.mjs'

export function checkIndustriaCasi(check,city,world,plan){
  const vista=city.vistasBarrio.get('La Cañada')?.get('CASI')
  if(!city.survey){
    check(plan+' · El plano aproximado conserva los usos originales en la carretera de Níjar',()=>{
      assert.equal(vista,undefined)
    })
    return
  }
  check(plan+' · El patio de Partidores mantiene libres los accesos a la cooperativa',()=>{
    assert.ok(vista)
    assert.ok(!city.collision(...vista.access,.46))
    const yaw=heading(enCasi(3,7),enCasi(99,7))
    for(let i=3;i<99;i+=4){
      const p=enCasi(i,7)
      assert.equal(city.land.type(...p),SURFACE.parking)
      assert.ok(!carCollision(city,...p,yaw))
      const q=enCasi(i,1.25),base=city.land.base(...q)
      const techo=city.belowCeiling(...q,Infinity,base)
      assert.ok(techo-base>3.1 && techo-base<5.4)
    }
    const sim=new Simulation(city)
    const barrio=districtEntry('La Cañada'),destino=districtEntry('La Cañada','CASI')
    assert.ok(sim.visit(barrio,true))
    assert.ok(sim.routeTo(sim.resolve(destino)))
    assert.ok(sim.visit(destino,true))
    assert.ok(sim.routeTo(sim.resolve(barrio)))
    assert.ok(!carCollision(city,...at(sim.car),sim.car.yaw))
    assert.ok(sim.visit(destino,false))
    assert.ok(distance(at(sim.player),vista.access)<.02)
    const estado=restorable(snapshot(sim),city.map)
    assert.ok(estado)
    follow(sim,[enCasi(110.5,17.6),enCasi(110.5,10.81),enCasi(110.5,14.7),
      enCasi(92,14.7),enCasi(92,1.36),enCasi(51,1.36),enCasi(51,53.27)])
    sim.resumeFrom(estado)
    assert.ok(distance(at(sim.player),vista.access)<.051)
  })

  check(plan+' · La nave y el volumen ochavado de CASI conservan su perfil en los dos niveles de detalle',()=>{
    const b=city.buildingAt(...enCasi(110,9))
    assert.equal(b?.name,'Cooperativa Agrícola San Isidro')
    assert.ok(b.alero<b.height)
    assert.equal(city.buildingAt(...enCasi(110,10.8)),null)
    const m=new Mesh()
    let anterior=0
    for(const detalle of [false,true]){
      m.clear()
      drawBuilding(m,b,city,detalle)
      assert.ok(m.count>anterior && m.count<12000)
      anterior=m.count
      let pico=-Infinity
      for(let j=0;j<m.n;j++){
        const [x,y,z,,,u,v]=m.floats.subarray(j*7,j*7+7)
        assert.ok(Number.isFinite(x+y+z+u+v))
        if(y>city.land.base(b.cx,b.cz)+b.height+.61)assert.equal(city.buildingAt(x,z,.35),b)
        pico=Math.max(pico,y)
      }
      assert.ok(Math.abs(pico-city.land.base(...b.points[2])-13.86)<.58)
    }
  })
}
