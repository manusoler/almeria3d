import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { ejeCapitania, portada } from '../src/capitania.js'
import { shorePoint } from '../src/coast.js'
import { carCollision } from '../src/driving.js'
import { explanadaAlmadrabillas } from '../src/memorial.js'
import { exportPlan, importPlan } from '../src/landmark-mesh.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { Occlusion } from '../src/occlusion.js'
import { restorable, snapshot } from '../src/partida.js'
import { ejeMaritima } from '../src/puerto-sur-estacion.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { at, newDriver, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { checkCable } from './cable.mjs'

const puerto='Puerto de Almería',parque='Las Almadrabillas'
const puntos=(eje,locales)=>locales.map(([u,v])=>offset(eje,u,v,eje[2]))

function idaYVuelta(sim,camino){
  sim.placeWalker(...camino[0],heading(camino[0],camino[1]))
  sim.resetCamera()
  follow(sim,[...camino,...camino.slice(0,-1).reverse()])
}

function comprobarMalla(m){
  assert.ok(m.count>0 && m.count<64000)
  for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+j]))
}

function conducir(sim,a,b,limite){
  assert.ok(sim.visit(districtEntry(puerto,'Ribera'),true))
  Object.assign(sim.car,newDriver(),{x:a[0],z:a[1],yaw:heading(a,b),speed:3.52})
  sim.fitCar()
  sim.view=1
  sim.resetCamera()
  let bajoTecho=0
  for(let i=0;i<600 && distance(at(sim.car),b)>.42;i++){
    sim.update(1/30,{forward:sim.car.speed<6?.67:0})
    assert.equal(sim.impact,0)
    if(i%4)continue
    const [x,y,z]=sim.viewpoint(1/30).eye
    if(sim.city.belowCeiling(x,z,Infinity,sim.car.y)<=limite){
      assert.ok(y<limite)
      bajoTecho++
    }
  }
  assert.ok(bajoTecho>8)
  assert.ok(distance(at(sim.car),b)<.43)
}

export function checkPuertoSur(check,city,world,plan){
  checkCable(check,city,world,plan)
  const eje=ejeMaritima(city)
  const tinglado=[-152.52,649.2,.605]
  const estanque=city.survey?[291.71,768.381,.468]:[286.66,766.79,.468]
  check(plan+' · Los rincones del puerto y Las Almadrabillas admiten guardado, visitas y GPS en coche',()=>{
    const sim=new Simulation(city)
    const nombres=[[puerto,'Maritima'],[puerto,'Galeria'],[puerto,'Tinglado'],
      [puerto,'Capitania'],[puerto,'PretilLevante'],[puerto,'PortalCapitania'],
      [parque,'Tolerancia'],[parque,'PlayaCable'],[parque,'PuertaCable'],[parque,'ParqueVictimas'],[parque,'Estanque']]
    if(city.survey)nombres.push([puerto,'Ribera'],[parque,'Piscina'],[parque,'Jover'])
    for(const [barrio,key] of nombres){
      const vista=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(vista,key)
      const entrada=districtEntry(barrio)
      const opcion=districtOptions(entrada,city).find(q=>q.place.corner===key)
      assert.equal(opcion?.name,vista.description)
      assert.ok(!city.collision(...vista.access,.436),key)
      assert.ok(!city.net.surface(...vista.access,.313,true),key)
      assert.ok(sim.visit(opcion.place,false),key)
      assert.ok(distance(at(sim.player),vista.access)<.012,key)
      assert.equal(sim.camera.pitch,vista.pitch)
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida,key)
      assert.ok(sim.visit(entrada,true),key)
      assert.ok(sim.routeTo(sim.resolve(opcion.place)),key)
      assert.ok(sim.visit(opcion.place,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      assert.ok(sim.routeTo(sim.resolve(entrada)),key)
      sim.resumeFrom(partida)
      assert.ok(!sim.drive && distance(at(sim.player),vista.access)<.051,key)
    }
  })

  check(plan+' · El Tinglado de Ribera I se atraviesa por el centro y desde los dos laterales',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(puerto,'Tinglado'),false))
    idaYVuelta(sim,puntos(tinglado,[[-55,0],[79,0]]))
    idaYVuelta(sim,puntos(tinglado,[[21,-16.9],[21,0],[-22,0],[-22,17.6]]))
    for(const j of [-1,1])assert.ok(city.collision(...offset(tinglado,0,8.64*j,tinglado[2]),.325))
  })

  check(plan+' · Se puede subir del vestíbulo a la galería de pasajeros y volver a la avenida',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(puerto,'Maritima'),false))
    const camino=puntos(eje,[[11.301,-21.767],[10.837,-7.743],[8.733,1.05],[-33.83,1.882],[-37.064,5.483],
      [-37.721,10.451],[-41.185,10.672],[-41.185,13.146],[-21.842,13.146],[-19.843,15.112]])
    const niveles=new Set()
    for(let x=-38.47;x< -25.86;x+=.089)niveles.add(city.stepAt(...offset(eje,x,13.146,eje[2])))
    assert.equal(niveles.size,34)
    const inicio=at(sim.player)
    follow(sim,camino)
    assert.ok(distance(at(sim.player),city.vistasBarrio.get(puerto).get('Galeria').access)<.18)
    assert.ok(walkLevel(city,...at(sim.player))>9)
    follow(sim,[...camino.reverse(),inicio])
    const vista=sim.resolve(districtEntry(puerto,'Galeria'))
    const {points}=accessWalk(city,vista)
    assert.ok(distance(points.at(-1),vista.access)<.02)
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.147)
      let y=walkLevel(city,...a)
      for(let j=1;j<=n;j++){
        const p=along(a,b,j/n),nivel=walkLevel(city,...p)
        assert.ok(Math.abs(y-nivel)<.22 && !city.collision(...p,.33))
        y=nivel
      }
    }
  })

  check(plan+' · Del morro al rellano de Capitanía, con reanudación a mitad de la escalera',()=>{
    const sim=new Simulation(city),e=ejeCapitania(city)
    const p=(u,v)=>offset(e,u,v,e[2]),q=(u,v=1.03)=>p(...portada(u,v))
    const morro=districtEntry(puerto,'Capitania'),portal=districtEntry(puerto,'PortalCapitania')
    assert.ok(sim.visit(morro,false))
    sim.target(portal)
    assert.ok(sim.route?.guidedWalk)
    const puntos=sim.route.points
    const alto=city.land.base(...e)+1.493
    const curva=puntos.filter(t=>Math.abs(city.stepAt(...t)-alto)<.001)
    const mirador=sim.resolve(districtEntry(puerto,'PretilLevante')).access
    assert.ok(curva.some(v=>distance(v,mirador)<.01))
    for(const cima of [curva[0],curva.at(-1)]){
      const i=puntos.indexOf(cima),pie=puntos[i+(cima===curva[0]?-1:1)]
      assert.ok(carCollision(city,...pie,heading(pie,cima)))
      const cotas=new Set()
      for(let j=0;j<=60;j++){
        const v=along(pie,cima,j/60)
        assert.ok(!city.collision(...v,.38))
        cotas.add(city.stepAt(...v))
      }
      assert.equal(cotas.size,10)
    }
    assert.ok(carCollision(city,...q(4.09),heading(q(4.09),q(10.13))))
    const escalones=new Set()
    for(let u=4.42;u<10.13;u+=.085){
      assert.ok(!city.collision(...q(u),.36))
      assert.ok(city.collision(...q(u,2.06),.36))
      escalones.add(city.stepAt(...q(u)))
    }
    assert.equal(escalones.size,19)
    follow(sim,[...sim.route.points.slice(1,-1),q(7.21)])
    const restaurada=new Simulation(city)
    restaurada.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(restaurada.route?.guidedWalk && restaurada.goal.corner==='PortalCapitania')
    assert.ok(Math.abs(restaurada.walker.y-sim.walker.y)<.2)
    follow(restaurada,restaurada.route.points.slice(1))
    assert.ok(distance(at(restaurada.player),sim.resolve(portal).access)<.16)
    assert.ok(Math.abs(restaurada.walker.y-city.land.base(...e)-3.22)<.015)
    follow(restaurada,[q(28.91),q(12.1),q(4.09)])
    assert.ok(city.collision(...q(29.63),.36))
    assert.ok(!city.collision(...p(2.61,-2.61),.38))
    assert.ok(city.collision(...p(1.51,5.44),.27))
    for(const bajo of [p(2.95,2.67),p(-69,6.1)])
      assert.ok(city.belowCeiling(...bajo,Infinity,city.land.base(...bajo))<4.2)
  })

  check(plan+' · La silueta y los detalles de la torre de Salvamento se pueden reconstruir por separado',()=>{
    const eje=ejeCapitania(city),p=(u,v)=>offset(eje,u,v,eje[2])
    assert.equal(shorePoint(city.land.shore,...p(-40,-10)).style,'breakwater')
    assert.equal(shorePoint(city.land.shore,...p(-40,46)).style,'wall')
    const torre=city.buildingAt(...p(-1,0)),oficinas=city.buildingAt(...p(-61,0))
    assert.ok(torre?.modelled && torre.height>50 && oficinas?.modelled && oficinas.height<11)
    assert.ok(!torre.datum && !oficinas.plinth)
    assert.equal(torre.minHeight,0)
    assert.equal(city.buildingAt(...p(-1,0),0,39),torre)
    const partes=world.landmarks.filter(l=>distance(eje,[l.x,l.z])<.01)
    assert.ok(partes.length>1)
    let cima=0
    for(const l of partes){
      assert.ok(l.plan && !l.plan.edits.length)
      const m=importPlan(structuredClone(exportPlan(l.plan))).build()
      comprobarMalla(m)
      assert.ok(m.data().indices.every(i=>i<m.n))
      if(l.distance>1200)for(let i=0;i<m.n;i++)cima=Math.max(cima,m.floats[i*7+1])
    }
    assert.ok(cima-city.land.base(...eje)>66)
  })

  check(plan+' · El jardín, el eje del monumento y el contorno del estanque dejan paso al peatón',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(parque,'ParqueVictimas'),false))
    const senda=city.survey?[[-25,12.5],[-19.567,10],[-12.36,8.034],[-4.779,3.669],[.949,2.573],[5.393,2.188],
      [8.674,3.279],[11.216,-1.26],[17.138,-7.453],[22.179,-10.709],[27.113,-14.741],[34.648,-17.451],
      [40.523,-25.13],[45.168,-33.259],[47.326,-43.529],[49.252,-51.546]]:
      [[22.85,-23.32],[27.113,-18.201],[34.648,-18.447],[40.523,-25.13],[45.168,-30.259]]
    idaYVuelta(sim,puntos([151,795,.52],senda))
    const plaza=locales=>puntos(explanadaAlmadrabillas,locales)
    idaYVuelta(sim,plaza([[-1.051,-15.05],[-1.051,-.32],[1.761,-.32],[1.761,7.94],
      [-3.78,7.94],[-3.78,-.32],[-1.051,-.32]]))
    idaYVuelta(sim,[[125,851],...plaza([[14.72,-4.078],[14.72,-.787],[-1.051,-.787]])])
    assert.ok(city.collision(estanque[0],estanque[1],.3))
    idaYVuelta(sim,puntos(estanque,[[10.348,10.659],[5.647,14.618],[-6.31,13.687],[-12.432,9.777]]))
  })

  check(plan+' · Las mallas diferidas de la estación y del paseo conservan coordenadas finitas',()=>{
    const centros=[eje,tinglado,[107,851],[151,795],estanque]
    if(city.survey)centros.push([415,901.3])
    for(const p of centros){
      const partes=world.landmarks.filter(l=>l.plan && distance(p,[l.x,l.z])<.01)
      assert.ok(partes.length,p.join())
      for(const l of partes)comprobarMalla(l.plan.build())
    }
  })

  if(!city.survey)return
  check(plan+' · Los dos cobertizos de Ribera II se cruzan en coche y a pie con la cámara por debajo de las vigas',()=>{
    const sim=new Simulation(city)
    for(const [x,z,a] of [[-632.94,421.17,.368],[-726.28,385.42,.359]]){
      const b=city.buildingAt(x,z,0,5.315)
      assert.ok(b?.minHeight>4.5)
      assert.ok(!city.buildingAt(x,z))
      assert.ok(city.collision(...offset([x,z],0,12.514,a),.307))
      const oclusion=new Occlusion(city.land)
      oclusion.start([x-51,5.5,z])
      oclusion.blockers([b])
      assert.ok(!oclusion.active)
      const medidas=[false,true].map(detalle=>{
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        comprobarMalla(m)
        return m.count
      })
      assert.ok(medidas[0]<medidas[1])
      const techo=city.land.base(x,z)+b.minHeight
      for(const coordenadas of [[[-32.356,9.441],[38,9.441]],[[8.75,16.811],[8.75,-15.705]]]){
        const camino=puntos([x,z,a],coordenadas)
        assert.ok(sim.visit(districtEntry(puerto,'Ribera'),false))
        idaYVuelta(sim,camino)
        conducir(sim,camino[0],camino[1],techo)
        conducir(sim,camino[1],camino[0],techo)
      }
    }
  })

  check(plan+' · Las tres sendas originales bajo las pasarelas de embarque llegan al extremo de los muelles',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(puerto,'Maritima'),false))
    for(const centro of puntos(eje,[[-52.59,15.17],[-1.21,17.34],[39.12,18.7]])){
      const senda=city.map.roads.find(r=>r.hw==='footway' && r.points.some(q=>distance(q,centro)<.08))
      assert.ok(senda)
      idaYVuelta(sim,senda.points)
    }
  })

  check(plan+' · Se rodea la piscina desde el paseo y se conserva la tienda en el centro deportivo',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry(parque,'Piscina'),false))
    const recorrido=puntos([415,901.3,.438],[[40.51,1.548],[31.11,.316],[28.794,13.879],[-27.234,13.789],
      [-27.239,-14.76],[27.147,-14.776],[28.81,13.363]])
    assert.ok(city.collision(415,901.3,.3))
    idaYVuelta(sim,recorrido)
    const b=city.buildingAt(389.22,875.99)
    assert.equal(typeof b.modelo,'function')
    assert.ok(b.facades.get(12).length)
    const medidas=[false,true].map(detalle=>{
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      comprobarMalla(m)
      return m.count
    })
    assert.ok(medidas[0]<medidas[1])
  })
}
