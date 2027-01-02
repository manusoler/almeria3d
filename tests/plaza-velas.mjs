import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const vistas=[
  ['Oliveros','TomateVelas','Tomate de Almería'],
  ['Las Almadrabillas','MiradorVelas','Mirador de las Velas'],
  ['Las Almadrabillas','CascadaVelas','Cascada de la plaza de las Velas'],
  ['Las Almadrabillas','Pueblos','Fuente de los 103 pueblos'],
  ['Las Almadrabillas','MonolitoPueblos','Monolito de los 102 pueblos'],
  ['Las Almadrabillas','IndaloPueblos','Indalo y Sol de Villalán'],
  ['Puerto de Almería','PuertaLevante','Muelle de Levante'],
  ['Puerto de Almería','AutoridadPortuaria','Autoridad Portuaria de Almería'],
  ['Puerto de Almería','Capitania','Capitanía Marítima'],
  ['Puerto de Almería','PretilLevante','Morro de Levante'],
  ['Puerto de Almería','PortalCapitania','Escalera de Capitanía']
]

function comprobar(city,puntos){
  for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i])
}

export function checkVelas(check,city,world,plan){
  check(plan+' · Las Velas y el muelle de Levante se buscan por nombre y se enlazan a pie por las pasarelas',()=>{
    const sim=new Simulation(city),plaza=sim.resolve(places[16]),destinos=[plaza]
    for(const [barrio,k,nombre] of vistas){
      const hallado=addressEntry(city,nombre,plaza.access)
      assert.equal(hallado?.corner,k,nombre)
      assert.equal(hallado.name,barrio)
      const item=districtEntry(barrio,k),destino=sim.resolve(item)
      assert.ok(sim.visit(item,false) && distance(at(sim.player),destino.access)<.02,k)
      assert.ok(!city.net.surface(...destino.access,.334,true),k)
      const ojo=sim.viewpoint(.01).eye
      assert.ok(distance(destino.access,[ojo[0],ojo[2]])>2.546,k)
      assert.ok(sim.visit(item,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),k)
      const acceso=footAccess(city,destino)
      assert.ok(acceso && distance(acceso.points.at(-1),destino.access)<.01,k)
      comprobar(city,acceso.points)
      destinos.push(destino)
    }
    if(city.survey)destinos.push(sim.resolve(districtEntry('Oliveros','CaridadUniversal')))
    // Probar también el regreso desde el recinto portuario y las dos
    // orillas de las fuentes. El GPS no debe cortar una esquina del agua.
    for(const origen of destinos)for(const destino of destinos){
      if(origen===destino)continue
      const ruta=sim.planRoute(destino,origen.access,false)
      assert.ok(ruta?.guidedWalk)
      assert.ok(distance(ruta.points[0],origen.access)<.02)
      assert.ok(distance(ruta.points.at(-1),destino.access)<.02)
      comprobar(city,ruta.points)
    }
  })

  check(plan+' · Desde las Velas se recupera el GPS y se llega andando hasta la nueva sede del puerto',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[16],false))
    sim.target(districtEntry('Puerto de Almería','AutoridadPortuaria'))
    const estado=snapshot(sim)
    assert.deepEqual(estado.gps,{district:'Puerto de Almería',corner:'AutoridadPortuaria'})
    const restaurada=new Simulation(city)
    restaurada.resumeFrom(restorable(estado,city.map))
    assert.ok(restaurada.route?.guidedWalk)
    const llegada=restaurada.goal.access
    follow(restaurada,restaurada.route.points.slice(1))
    assert.ok(distance(at(restaurada.player),llegada)<.18)
    const p=(u,v)=>offset([-48.4,788.1],u,v,2.16)
    const asta=city.survey?p(-78.019,26.848):p(-69.611,26.651)
    assert.ok(city.collision(...asta,.33))
    const b=city.buildingAt(-48.4,788.1)
    assert.equal(typeof b?.modelo,'function')
    for(const detalle of [false,true]){
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      assert.ok(m.count && m.data().indices.every(i=>i<m.n))
      const a=m.floats
      for(let i=0;i<7*m.n;i+=7)assert.ok(Number.isFinite(a[i]+a[i+1]+a[i+2]+a[i+5]+a[i+6]))
    }
  })

  check(plan+' · Los 103 surtidores de las Velas y las dos cascadas mantienen separadas las láminas de agua',()=>{
    const centros=city.survey?[[106.34,593.48],[53.92,695.94]]:[[79.749,634.989]]
    const surtidores=[]
    for(const p of centros)for(const l of world.landmarks){
      if(!l.plan || distance(p,[l.x,l.z])>.01)continue
      const m=l.plan.build(),a=m.floats,indices=m.data().indices
      assert.ok(m.count && indices.every(i=>i<m.n))
      const orden=new Set(),material=i=>m.bytes[i*STRIDE+15]
      for(let i=0;i<m.n;i++){
        const k=i*7
        assert.ok(Number.isFinite(a[k]+a[k+1]+a[k+2]+a[k+5]+a[k+6]))
        if(material(i)===M.fountain)orden.add(a[k+5])
      }
      if(orden.size)surtidores.push(orden.size)
      // Ningún triángulo de la caída debe saltar a otra columna de
      // espuma, a la hoja superior o al muro de la presa al animarse.
      for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
        const u=indices[i+k],v=indices[i+(k+1)%3]
        if(material(u)!==M.jet)continue
        assert.equal(material(v),M.jet)
        const x=7*u,y=7*v
        assert.ok(Math.hypot(a[x]-a[y],a[x+1]-a[y+1],a[x+2]-a[y+2])<1)
      }
    }
    assert.deepEqual(surtidores,city.survey?[31,103]:[103])
  })

  if(!city.survey)return
  check(plan+' · Las Velas dejan dos escaleras de catorce peldaños al canal de los 103 pueblos',()=>{
    const p=(u,v)=>offset([53.92,695.94],u,v,Math.atan(.514)),sim=new Simulation(city)
    for(const s of [-1,1]){
      const u=s*11.04,inicio=p(u,2.043),fin=p(u,11.38)
      let y=walkLevel(city,...p(u,4.291))
      assert.ok(Math.abs(y-walkLevel(city,...p(u,4.25)))<.03)
      for(let i=1;i<=14;i++){
        const nivel=walkLevel(city,...p(u,4.291+6.57*i/14))
        assert.ok(y-nivel>.078 && y-nivel<.18)
        y=nivel
      }
      assert.ok(Math.abs(y-walkLevel(city,...p(u,10.891)))<.03)
      paso(city,inicio,fin,true)
      sim.placeWalker(...inicio,0)
      follow(sim,[fin,inicio])
    }
    for(const punto of [[-11.259,15.292],[-8.171,23.364],[0,24],[9.901,-5.612],[0,30.112]])
      assert.ok(city.collision(...p(...punto),.331))
  })
}
