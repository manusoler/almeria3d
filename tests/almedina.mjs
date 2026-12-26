import assert from 'node:assert/strict'
import { along, distance, heading, offset } from '../src/math.js'
import { walkLevel } from '../src/suelo.js'
import { at, Simulation } from '../src/simulation.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { addressEntry } from '../src/map-fronts.js'
import { drawBuilding } from '../src/buildings.js'
import { Mesh } from '../src/mesh.js'

export function checkAlmedina(check,city,plan,paseo){
  if(!city.land.ascent)return
  const zona=plan+' · Almedina · '
  check(zona+'los peldaños de Descanso y Clarín quedan por encima de la calle en toda la anchura útil',()=>{
    const descanso=(u,v)=>offset([-544.65,18.88],u,v,-.308)
    const a=[-637.59,48.54],b=[-636.09,22.28],giro=heading(a,b)
    for(const [inicio,fin,lateral,total] of [[descanso(0,7),descanso(0,-8),.995,24],[a,b,.457,40]]){
      const yaw=heading(inicio,fin)
      for(const lado of [-lateral,0,lateral]){
        const l=offset(inicio,lado,0,yaw),r=offset(fin,lado,0,yaw)
        paseo(city,l,r,.174)
        let n=0,h
        for(let i=0;i<=673;i++){
          const p=along(l,r,i/673),t=city.stepAt(...p)
          if(t==null)continue
          if(h!=null && t>h+.121)n++
          assert.ok(city.land.base(...p)-.052<t,p.join())
          h=t
        }
        assert.equal(n,total)
      }
    }
    paseo(city,[-544.33,30.21],descanso(0,5.808))
    paseo(city,descanso(0,-5),[-548.43,7.02])
    paseo(city,offset(a,0,-1,giro),b)
  })
  check(zona+'las cuatro vistas y los tres locales conservan el paso desde el callejero',()=>{
    const sim=new Simulation(city)
    const llegada=(v,k)=>{
      const puntos=v.streetWalk?.points
      assert.ok(puntos,k)
      assert.deepEqual(puntos.at(-1),v.access)
      for(let i=1;i<puntos.length;i++)paseo(city,puntos[i-1],puntos[i])
      assert.ok(v.carAccess && !city.collision(...v.carAccess,.92),k)
    }
    for(const key of ['Descanso','Clarin','Jazmines','Baraka']){
      const v=city.vistasBarrio.get('Casco histórico').get(key)
      llegada(v,key)
      assert.ok(sim.visit(districtEntry('Casco histórico',key),false))
      assert.ok(distance(at(sim.player),v.access)<.03)
    }
    for(const name of ['Mirador de La Alcazaba','Almedina Baraka','Almedina Teashop']){
      const local=addressEntry(city,name,[-544,24])
      assert.equal(local.premise.title,name)
      llegada(local,name)
    }
  })
  check(zona+'los portales de Molino Cepero y la carpintería siguen en sus parcelas en ambos niveles de detalle',()=>{
    const casas=city.buildings.filter(b=>b.almedina)
    assert.ok(casas.length>=67)
    for(const numero of ['15','24','26','28','30']){
      const {premise}=addressEntry(city,'Calle Molino Cepero '+numero,[-457,33])
      const casa=casas.find(b=>b.facades && [...b.facades.values()].some(list=>list.includes(premise)))
      assert.ok(casa,numero)
      assert.ok([...casa.almedina.frentes.values()].some(f=>f.huecos.some(h=>h.puerta && h.numero===numero)),numero)
    }
    const n=city.streetProps.length,m=new Mesh()
    for(const b of [...casas,...city.buildings.filter(b=>b.teteria!=null)]){
      for(const detalle of [true,false]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>48)
        for(let i=0;i<m.n;i++){
          const k=i*7
          if(!Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))assert.fail('Vértice sin posición en '+[b.cx,b.cz])
        }
      }
    }
    assert.equal(city.streetProps.length,n)
  })
  check(zona+'se puede tomar asiento en el Mirador y recuperar la partida junto a la mesa',()=>{
    const sillas=city.cafeSeats.filter(o=>Math.hypot(o.x+546,o.z-23)<4)
    assert.equal(sillas.length,2)
    const sim=new Simulation(city)
    for(const asiento of sillas){
      const {stand}=asiento.cafe
      assert.ok(Math.abs(walkLevel(city,...stand)-asiento.y)<.01)
      const giro=-.308
      const centro=offset([-544.65,18.88],0,.945,giro)
      const entrada=offset(centro,-2.222,0,giro)
      paseo(city,centro,entrada)
      paseo(city,entrada,stand)
      sim.placeWalker(...stand,asiento.yaw)
      assert.equal(sim.nearbyBench?.seat,asiento)
      assert.ok(sim.interact())
      for(let i=0;i<60;i++)sim.update(1/30)
      assert.equal(sim.walker.bench?.seat,asiento)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(stand,at(sim.player))<.023)
    }
  })
}
