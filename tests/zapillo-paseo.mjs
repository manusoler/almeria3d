import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { alongBeach, localBeach } from '../src/carmen-plan.js'
import { carCollision } from '../src/driving.js'
import { directory, shopAccess } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { accesses } from '../src/paseo-mar.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

const p=localBeach,q=alongBeach,zapillo='El Zapillo'

function libre(city,a,b,r=.368,acera=false){
  const n=Math.ceil(distance(a,b)/.19)
  let y=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const pt=along(a,b,i/n)
    assert.ok(!city.collision(...pt,r) && !city.land.water(...pt),'Paso ocupado en '+pt)
    if(acera)assert.ok(!city.net.surface(...pt,.33,true),'El paseo entra en la calzada en '+pt)
    const nivel=walkLevel(city,...pt)
    assert.ok(Math.abs(nivel-y)<.249,'Cambio de rasante en '+pt)
    y=nivel
  }
}

function acercarse(sim,destino){
  const {city}=sim,ruta=accessWalk(city,destino)
  assert.ok(ruta && distance(ruta.points.at(-1),destino.access)<.02,destino.name)
  const {points}=ruta
  for(let i=1;i<points.length;i++)libre(city,points[i-1],points[i],.342)
  assert.ok(sim.travel(...points[0],false))
  follow(sim,points.slice(1))
  assert.ok(distance(at(sim.player),destino.access)<.175)
  follow(sim,points.slice().reverse().slice(1))
}

export function paseoZapillo(check,city,plan){
  const titulo=plan+' · El Zapillo · '
  for(const [clave,metros,barrio,inicio,fin] of [
    ['PaseoZapillo',city.survey?309:356,zapillo,'TresTorres','BanoPalmeral'],
    ['PaseoAuditorio',city.survey?81:82,'Nueva Almería','ColumnataPadilla','PuertasPadilla']
  ])check(titulo+clave+' se puede reanudar y desandar sin abandonar la acera',()=>{
    const s=new Simulation(city),a=activityEntry(s,clave)
    assert.ok(a?.category==='walk' && beginActivity(s,a))
    const {points,total}=s.route
    assert.ok(s.route.guidedWalk && Math.round(total)===metros)
    for(let i=1;i<points.length;i++)libre(city,points[i-1],points[i],.35,clave==='PaseoZapillo')
    follow(s,points.slice(1,Math.floor(points.length/2)+1))
    s.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(s.route?.guidedWalk && s.route.total<total && s.goal.corner===fin)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),a.goal.access)<.18)
    if(fin==='PuertasPadilla'){
      assert.ok(s.doorway?.id===15 && s.interact() && s.room?.id===15)
      assert.ok(s.interact() && !s.room)
    }
    s.target(districtEntry(barrio,inicio))
    assert.ok(s.route?.guidedWalk && Math.abs(s.route.total-total)<(fin==='PuertasPadilla'?5:.2))
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),a.p)<.18)
  })
  check(titulo+'Desde el coche se puede llegar a la terraza, a la sombra y a la marquesina',()=>{
    const s=new Simulation(city)
    const paseo=['TresTorres','TerrazaSantaClara','BanoPalmeral','PasarelaBano']
    if(city.survey)paseo.push('IslaCristina','Playmar')
    for(const [barrio,vistas] of [[zapillo,paseo],['Nueva Almería',['ColumnataPadilla','PuertasPadilla']]]){
      for(const k of vistas){
        const lugar=districtEntry(barrio,k),destino=s.resolve(lugar)
        assert.ok(s.visit(lugar,true) && s.drive && s.goal?.corner===k && s.walkPreview?.total<110,k)
        assert.ok(!carCollision(city,s.car.x,s.car.z,s.car.yaw))
        assert.ok(distance(s.walkPreview.points.at(-1),destino.access)<.02)
        s.interact()
        advance(s,1.66)
        assert.ok(!s.drive && s.route)
        follow(s,s.route.points.slice(1))
        assert.ok(!s.goal && distance(at(s.player),destino.access)<.18,k)
        if(k==='TerrazaSantaClara')assert.equal(s.nearbyBench?.seat,destino.seat)
      }
    }
    s.visit(places[15],true)
    s.target(activityEntry(s,'sala-15'))
    assert.ok(s.walkPreview?.total<51)
    s.interact()
    advance(s,1.66)
    follow(s,s.route.points.slice(1))
    assert.ok(s.interact() && s.room?.id===15)
  })
  check(titulo+'Desde la arena y la terraza se sale al paseo y se puede recuperar la partida',()=>{
    const sim=new Simulation(city)
    for(const key of ['TresTorres','TerrazaSantaClara']){
      const lugar=districtEntry(zapillo,key),destino=sim.resolve(lugar)
      assert.equal(destino.key,key)
      acercarse(sim,destino)
      assert.ok(sim.visit(lugar,false))
      advance(sim,2.1)
      if(key==='TerrazaSantaClara'){
        assert.ok(destino.seat?.cafe && sim.walker.bench?.seat===destino.seat)
        assert.ok(distance(at(sim.walker),destino.access)<.02)
      }else assert.ok(!sim.walker.bench)
      const reanuda=new Simulation(city)
      reanuda.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!reanuda.walker.bench && !city.collision(...at(reanuda.player),.34))
      if(destino.seat){
        assert.ok(reanuda.nearbyBench?.seat===destino.seat)
        assert.ok(sim.interact())
        advance(sim,3.8)
        assert.ok(!sim.walker.bench && distance(at(sim.walker),destino.access)<.02)
      }
      assert.ok(sim.visit(lugar,true) && sim.drive)
      assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    }
    const sillas=city.cafeSeats.filter(o=>distance(at(o),p(city.survey?-146:-181,-10))<29)
    assert.equal(sillas.length,city.survey?6:2)
    for(const seat of sillas){
      assert.ok(sim.travel(...seat.cafe.stand,false))
      assert.equal(sim.nearbyBench?.seat,seat)
      assert.ok(Math.abs(sim.walker.y-seat.y)<.184)
    }
  })
  check(titulo+'Santa Clara · Desde los dos lados de la playa se llega a la mesa y se vuelve sin saltar el muro',()=>{
    const sim=new Simulation(city),lugar=districtEntry(zapillo,'TerrazaSantaClara')
    const destino=sim.resolve(lugar),u=city.survey?-146.641:-180.972
    const mesas=city.tables.filter(m=>distance(at(m),destino.access)<4 && m.residents.some(p=>p.seat?.turno))
    assert.equal(mesas.length,2)
    for(const mesa of mesas){
      assert.deepEqual(mesa.residents.map(p=>p.seat.turno),[-1,1])
    }
    for(const [du,dv] of [[-48,8],[48,8],[-48,city.survey?2:4],[48,-4]]){
      const inicio=q(u+du,dv)
      assert.ok(sim.travel(...inicio,false))
      assert.ok(distance(inicio,at(sim.player))<.01)
      sim.target(lugar)
      const {points,total}=sim.route
      assert.ok(distance(points[0],inicio)<.01)
      assert.ok(distance(points.at(-1),destino.access)<.01 && total<90)
      for(let j=1;j<points.length;j++)libre(city,points[j-1],points[j],.346)
      follow(sim,points.slice(1))
      assert.equal(sim.nearbyBench?.seat,destino.seat)
      assert.ok(sim.interact())
      advance(sim,2.4)
      assert.equal(sim.walker.bench?.seat,destino.seat)
      sim.interact()
      advance(sim,3.8)
      assert.ok(!sim.walker.bench)
      follow(sim,points.slice(0,-1).reverse())
      assert.ok(distance(at(sim.player),inicio)<.18)
    }
  })
  check(titulo+'Los cinco accesos del Auditorio siguen abiertos desde la plaza',()=>{
    const sim=new Simulation(city),room=city.rooms.get(15)
    for(const [x,z] of room.doors){
      const [u]=room.local(x,z)
      libre(city,room.point(u,34.2),[x,z])
      assert.ok(sim.travel(x,z,false) && sim.doorway?.id===15)
    }
  })
  if(!city.survey)return
  check(titulo+'Cada farola de cuatro brazos alumbra el paseo desde el foco que mira al mar',()=>{
    const postes=[...city.features.near(...p(0,0),1200)].filter(a=>a.height===8.923 && a.radius===.183)
    for(const u of [-160,-96,0,32])assert.ok(postes.some(a=>distance(at(a),q(u))<6),u)
    const [x0,z0]=p(0,0),[x1,z1]=p(0,1.417)
    for(const a of postes){
      const luces=[...city.fixtures.near(a.x,a.z,2)].filter(([x,y,z])=>distance([x,z],at(a))<2)
      assert.equal(luces.length,1,at(a).join())
      const [x,y,z,potencia]=luces[0]
      assert.ok(distance([x,z],[a.x+x1-x0,a.z+z1-z0])<.001)
      assert.ok(Math.abs(y-city.land.base(a.x,a.z)-8.422)<.001 && potencia>0)
    }
  })
  check(titulo+'Las Tres Torres comparten base sin perder las heladerías ni los portales de Playmar',()=>{
    const sim=new Simulation(city)
    const torres=city.buildings.filter(b=>b.minHeight && [-166.084,-144.478,-122.846]
      .some(u=>distance([b.cx,b.cz],p(u,-23.31))<1.135))
    const playmar=city.buildings.filter(b=>/^Playmar (Poniente|Levante|Centro)$/.test(b.name))
    assert.equal(torres.length,33)
    const base=city.buildings.find(b=>Math.hypot(b.cx-1365.3,b.cz-1597.96)<.31 && b.plinth)
    assert.ok(base)
    const escaleras=city.buildings.filter(b=>b.datum?.[0]===base.cx && b.datum[1]===base.cz)
    assert.equal(escaleras.length,3)
    for(const caja of escaleras){
      assert.ok(caja.modelo)
      assert.equal(caja.minHeight,base.height)
      assert.equal(caja.levels,12)
    }
    assert.equal(playmar.length,3)
    const inicial=[city.buildings.length,city.cafeSeats.length,city.streetProps.length]
    for(const b of [...torres,...playmar]){
      assert.ok(b.modelo,b.name)
      for(const detalle of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>256 && m.n<18000,b.name+' '+m.n)
      }
    }
    assert.deepEqual([city.buildings.length,city.cafeSeats.length,city.streetProps.length],inicial)
    const tiendas=directory(city)
    for(const nombre of ['Santa Clara Playa-bar','Tentazione','Dayma']){
      const fichas=tiendas.filter(t=>t.name===nombre && distance(t.p,p(-144,-18))<35)
      assert.equal(fichas.length,1,nombre)
      assert.ok(fichas[0].premise.modelo)
      acercarse(sim,shopAccess(city,fichas[0]))
    }
    for(const numero of ['16','26']){
      const portal=tiendas.find(t=>t.door && t.premise.street==='Calle Costa del Sol' && t.premise.number===numero)
      assert.ok(portal?.premise.modelo,numero)
      assert.ok(sim.visit(shopAccess(city,portal),false))
      assert.ok(!city.collision(...at(sim.walker),.34))
    }
  })
  check(titulo+'Isla Cristina, el murete, las pasarelas y los aseos del punto de baño dejan paso',()=>{
    libre(city,p(-178.01,-37.4),p(-177.61,-2.16))
    libre(city,p(-172.74,-12.43),p(-117.14,-12.43))
    const camino=[-344,-316.4,-46.2,17.9,85.4,146.2,193.3,231.2,302.2,370]
    for(const d of [.55,1.77])for(let i=1;i<camino.length;i++)
      libre(city,q(camino[i-1],d),q(camino[i],d),.36)
    for(const u of accesses.filter(u=>u>=-344.67 && u<=358)){
      libre(city,q(u,.8),q(u,11.22))
      assert.ok(city.stepAt(...q(u,6.45))!=null)
      assert.ok(city.stepAt(...q(u,11.08))!=null)
    }
    for(const x of [-.709,0,.709])libre(city,q(115.68+x,2),q(115.68+x,26.8))
    const sim=new Simulation(city)
    assert.ok(sim.travel(...q(115.68,.74),false))
    follow(sim,[q(115.68,27.3),q(115.68,.74)])
  })
}
