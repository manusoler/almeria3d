import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { bodySpec } from '../src/body-spec.js'
import { drawBuilding } from '../src/buildings.js'
import { busContact } from '../src/bus-control.js'
import { carCollision } from '../src/driving.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { drivingLane, laneCount } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const plaza=(u,v)=>offset([98,-231],u,v,-.486)

function llegada(sim,entrada){
  assert.ok(sim.visit(entrada,true) && !carCollision(sim.city,...at(sim.car),sim.car.yaw),entrada.description)
  assert.ok(sim.visit(entrada,false) && distance(at(sim.player),entrada.access)<.06,entrada.description)
}

function vuelta(sim,p,acera=true){
  for(let i=1;i<p.length;i++)paso(sim.city,p[i-1],p[i],acera)
  sim.placeWalker(...p[0],heading(p[0],p[1]))
  follow(sim,p.slice(1).concat(p.slice(0,-1).reverse()))
}

export function checkSebastian(check,city,world,plan){
  const titulo=plan+' · San Sebastián · '
  const vista=key=>city.vistasBarrio.get('Centro').get(key)
  const templo=()=>city.survey?city.buildingAt(141.65,-238.94,.035):city.buildingAt(135.28,-241.4,.035)

  check(titulo+'El reloj mira a la plaza y el campanario asoma incluso a distancia',()=>{
    const b=templo(),f=frente(contorno(b),0),s=f.w/21.88
    const centro=offset([f.x,f.z],-7.287*s,.223*s,f.yaw)
    const par=world.hands.filter(h=>distance(at(h),centro)<.05)
    assert.equal(par.length,2)
    assert.notEqual(par[0].minute,par[1].minute)
    const y=city.land.base(b.cx,b.cz)
    assert.ok(Math.abs(par[0].y-y-17.092*s)<.024)
    for(const detalle of [false,true]){
      const m=new Mesh()
      b.modelo(m,b,city,detalle)
      let tope=0
      for(let i=0;i<m.n;i++)tope=Math.max(tope,m.floats[i*7+1])
      assert.ok(tope>y+29*s && tope<y+32*s)
    }
    llegada(new Simulation(city),vista('Sebastian'))
  })

  if(!city.survey)return
  check(titulo+'El GPS entra por el paso adaptado y bordea el parterre para llegar a La Espera y a la iglesia',()=>{
    const sim=new Simulation(city)
    for(const [key,nombres] of [
      ['Sebastian',['San Sebastián','Plaza de San Sebastián','Triunfo de la Inmaculada']],
      ['Espera',['La Espera','Javier Huecas']]
    ]){
      for(const nombre of nombres)assert.equal(addressEntry(city,nombre,[108,-227])?.key,key,nombre)
      const e=vista(key),ruta=accessWalk(city,e)
      assert.ok(ruta && distance(ruta.points[0],[114.625,-217.927])<.09)
      assert.ok(distance(ruta.points.at(-1),e.access)<.03)
      vuelta(sim,ruta.points,false)
      llegada(sim,e)
    }
    for(const p of [plaza(-9.132,3.093),plaza(5.264,2.819)])assert.ok(city.collision(...p,.219))
  })

  check(titulo+'Se puede subir por los dos extremos del banco, cruzar al atrio y recorrer el flanco de Murcia',()=>{
    const sim=new Simulation(city)
    const p=contorno(templo()),f=frente(p,0),h=frente(p,7)
    const puerta=v=>offset([f.x,f.z],0,v,f.yaw)
    const nivel=q=>city.stepAt(...q)-city.land.base(...q)
    for(const [v,y] of [[-.338,.134],[-1.865,.214],[-2.262,.288],[-4.41,.362]]){
      assert.ok(Math.abs(nivel(plaza(3,v))-y)<.013)
    }
    assert.ok(Math.abs(nivel(puerta(.485))-.201)<.013)
    assert.ok(Math.abs(nivel(puerta(1.025))-.115)<.013)
    vuelta(sim,[plaza(-7.996,1.052),plaza(11.733,1.052)])
    for(const u of [-8.782,11.064])vuelta(sim,[plaza(u,-5.52),plaza(u,1.01)])
    vuelta(sim,[plaza(-6.631,-5.666),plaza(13.587,-5.666)])
    vuelta(sim,[vista('Sebastian').access,puerta(.556)],false)
    vuelta(sim,[puerta(6.11),puerta(.485)],false)
    vuelta(sim,[.396,41.35].map(u=>offset(p[7],u,.955,h.yaw)))
  })

  check(titulo+'Se puede descansar en todo el banco corrido y en la terraza de Barea',()=>{
    const sim=new Simulation(city)
    const t=addressEntry(city,'Café Bar Barea',[97,-223]).premise
    assert.equal(t.street,'Calle Granada')
    assert.equal(t.number,'2')
    const rampa=(x,z)=>offset(t.wall,x,z,Math.atan2(t.dz,t.dx))
    const acceso=rampa(-6.25,.693),rellano=rampa(.133,.693)
    // La calle desciende hacia la puerta. Comprobar la altura de la
    // rampa respecto al suelo en sus dos extremos.
    const sobreAcera=p=>city.stepAt(...p)-city.land.base(...p)
    assert.ok(sobreAcera(rellano)>sobreAcera(acceso)+.3)
    assert.ok(city.stepAt(...rellano)>city.stepAt(...acceso)+.1)
    vuelta(sim,[acceso,rellano,rampa(.133,3.233)])
    const asientos=city.streetProps.filter(({x,z,type,cafe})=>x>61 && x<113 && z> -241 && z< -224 && (cafe || type==='bench'))
    assert.equal(asientos.filter(a=>a.cafe).length,6)
    assert.equal(asientos.filter(a=>a.type==='bench').length,7)
    for(const asiento of asientos){
      const p=asiento.cafe?.stand||offset(at(asiento),0,-.856,asiento.yaw)
      assert.ok(Math.abs(walkLevel(city,...p)-asiento.y)<.105)
      sim.placeWalker(...p,asiento.yaw)
      assert.equal(sim.nearbyBench?.seat,asiento)
      assert.ok(sim.interact())
      advance(sim,2)
      assert.equal(sim.walker.bench?.seat,asiento)
      const pie=sim.walker.bench.stand
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(pie,at(sim.player))<.023)
    }
  })

  check(titulo+'Los portales de la posada y los comercios de las dos aceras conservan sus direcciones',()=>{
    const sim=new Simulation(city),desde=[91,-225]
    const entrada=addressEntry(city,'Posada de los Arcos',desde).premise
    const p=contorno(city.buildingAt(...entrada.wall,.043))
    const esquina=[6,7].flatMap(i=>{
      const f=frente(p,i)
      return [.185,f.w-.185].map(u=>offset(p[i],u,.525,f.yaw))
    })
    vuelta(sim,esquina)
    const sitios=[['Bar Barea',2],['Portal Plaza San Sebastián 1',1],['Sagredo',4],['Banco Santander San Sebastián 2',2],
      ['Portal Plaza de San Sebastián 2',2],['Portal Murcia 1',1],['Portal Murcia 2',2],['Portal Murcia 7',7],
      ['Portal Plaza de San Sebastián 4',4],['Portal González Garbín 2',2],['Cenvet',5],['Edades Almería',5],
      ['Portal Plaza de San Sebastián 5',5],['Portal Plaza de San Sebastián 6',6],['Portal Plaza de San Sebastián 7',7],
      ['Modas J. González',7],['Koopera',8],['NUA Medicina Estética',9],['Portal Plaza de San Sebastián 9',9],
      ['Como en Casa',10],['Portal Plaza San Sebastián 10',10],['Portal Alcalde Muñoz 2',2],['Portal Alcalde Muñoz 4',4]]
    for(const [nombre,numero] of sitios){
      const e=addressEntry(city,nombre,desde),t=e?.premise
      assert.equal(t?.number,String(numero),nombre)
      assert.equal(city.frontage[t.id],t)
      const b=city.buildingAt(...t.wall,.057)
      assert.ok((b?.modelo || b?.frentesCentro && t.modelo) && [...b.facades.values()].some(f=>f.includes(t)),nombre)
      paso(city,offset(t.wall,0,.512,Math.atan2(t.dz,t.dx)),e.access,true)
      const ruta=accessWalk(city,e)
      assert.ok(ruta && distance(ruta.points.at(-1),e.access)<.02,nombre)
      for(let i=1;i<ruta.points.length;i++)paso(city,ruta.points[i-1],ruta.points[i])
      llegada(sim,e)
    }
  })

  check(titulo+'Se distinguen los balcones de la posada y los miradores de Murcia y Alcalde Muñoz a distancia',()=>{
    for(const nombre of ['Bar Barea','Posada de los Arcos','Portal Murcia 1','Portal Alcalde Muñoz 2','Koopera','Como en Casa']){
      const t=addressEntry(city,nombre,[92,-222]).premise
      const b=city.buildingAt(...t.wall,.057)
      const carga=[false,true].map(detalle=>{
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        let cristales=0,rejas=0
        for(let i=0;i<m.n;i++){
          const k=i*7,mat=m.bytes[i*STRIDE+15]
          assert.ok(Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]),nombre)
          if(mat===M.window)cristales++
          if(mat===M.rail)rejas++
        }
        assert.ok(cristales>=24,nombre)
        if(nombre!=='Portal Alcalde Muñoz 2')assert.ok(rejas>=24,nombre)
        return m.count
      })
      assert.ok(carga[0]<carga[1],nombre)
    }
  })

  check(titulo+'Los sentidos de la plaza permiten cruzar con la furgoneta, el microbús y la bicicleta',()=>{
    const van=bodySpec(7),vias=city.net.edges.filter(e=>e.road.sebastian)
    // La bajada de Granada conserva los dos carriles entre
    // Hermanos Oliveros y Menguez. Después se une al carril del hotel.
    const tramo=vias.find(e=>e.road.name==='Calle Granada' && distance(e.a,[258.36,-465.51])<.08)
    assert.ok(tramo && distance(tramo.b,[229.59,-425.5])<.08)
    const salida=vias.find(e=>e.road.name==='Calle Menguez')
    assert.ok(salida && distance(salida.a,tramo.b)<.08 && distance(salida.b,[216.38,-441.98])<.08)
    assert.equal(laneCount(salida.road),1)
    assert.equal(new Set(vias.map(e=>e.road)).size,11)
    assert.ok(vias.some(e=>e.ciclocalle && e.crossings?.length))
    for(const e of vias){
      assert.ok(e.road.oneway,e.road.name)
      if(e===tramo){
        assert.equal(e.road.width,5.312)
        assert.equal(laneCount(e.road),2)
      }else assert.ok(e.road.width<3.8,e.road.name)
      assert.equal(e.ciclocalle,!!e.road.cycle?.[1])
      const n=Math.ceil(e.len/.39)
      for(let i=0;i<=n;i++){
        if(e===tramo){
          const p=offset(along(e.a,e.b,i/n),drivingLane(e.road,true),0,e.yaw)
          assert.ok(!carCollision(city,...p,e.yaw,null,van),'Furgoneta a la derecha, '+p)
          assert.ok(!busContact(city,null,{x:p[0],z:p[1],yaw:e.yaw,bus:true,line:1}),'Microbús a la derecha, '+p)
        }
        const [x,z]=offset(along(e.a,e.b,i/n),drivingLane(e.road),0,e.yaw)
        assert.ok(!carCollision(city,x,z,e.yaw,null,van),e.road.name)
        assert.ok(!busContact(city,null,{x,z,yaw:e.yaw,bus:true,line:1}),e.road.name)
        if(e.ciclocalle)assert.ok(!city.collision(x,z,.418),e.road.name)
      }
      // Los tramos más cortos del atrio comparten esquina con los
      // arranques de Murcia y Alcalde Muñoz. Verificar el giro completo.
      const curva=e.to.p,inicio=along(curva,e.a,Math.min(.997,6.31/e.len))
      for(const f of e.to.edges){
        if(f===e || f.road.foot || f.road.oneway && f.from!==e.to)continue
        const fin=along(curva,f.from===e.to?f.b:f.a,Math.min(.997,6.31/f.len))
        for(let i=0;i<=24;i++){
          const t=i/24,a=along(inicio,curva,t),b=along(curva,fin,t)
          assert.ok(!carCollision(city,...along(a,b,t),heading(a,b),null,van),e.road.name+' → '+f.road.name)
        }
      }
    }
  })
}
