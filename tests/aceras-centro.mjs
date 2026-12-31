import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { altoRambla } from '../src/ejes-rambla.js'
import { orbera, rambla } from '../src/ejes-centro.js'
import { sobreZocalo } from '../src/fincas.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { drivingLane } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { availableBench } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

export function paso(city,a,b,acera=false){
  const n=Math.ceil(distance(a,b)/.135)
  let anterior=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const p=along(a,b,i/n),y=walkLevel(city,...p)
    if(city.collision(...p,.328))assert.fail('Obstáculo en '+p)
    if(acera && city.net.surface(...p,.334,true))assert.fail('El itinerario invade la calzada en '+p)
    if(!(Math.abs(y-anterior)<.204))assert.fail('Cambio de rasante en '+p)
    anterior=y
  }
}

function idaYVuelta(city,sim,a,b){
  paso(city,a,b,true)
  sim.placeWalker(...a,heading(a,b))
  follow(sim,[b,a])
}

function destinos(city,sim,desde,locales){
  for(const [nombre,numero] of locales){
    const local=addressEntry(city,nombre,desde)
    assert.equal(local?.premise?.number,numero,nombre)
    assert.ok(!city.collision(...local.access,.34) && !city.net.surface(...local.access,.334,true),nombre)
    assert.ok(sim.visit(local,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),nombre)
    assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06,nombre)
  }
}

function bordear(city,sim,desde,nombre,lados,separacion=.836){
  const local=addressEntry(city,nombre,desde).premise
  const b=city.buildingAt(...local.wall,.08)
  const ruta=lados.flatMap(i=>{
    const {x,z,w,yaw}=frente(contorno(b),i)
    return [-1,1].map(s=>offset([x,z],s*(w*.5-.053),separacion,yaw))
  })
  for(let j=1;j<ruta.length;j++)paso(city,ruta[j-1],ruta[j],true)
  sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
  follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
  return b
}

export function checkAcerasCentro(check,city,plan){
  check(plan+' · Los siete escaparates del Paseo entre Tous y Plaza Suizos se alcanzan a pie desde las dos esquinas',()=>{
    const sim=new Simulation(city),desde=[13,-97]
    const locales=[['Tous','4'],['Bijou Brigitte','6'],['Cafetería Coimbra','4'],
      ['Farmacia Almudena Martín','4'],['Vinh Nail','4'],['Júlia','4'],['Plaza Suizos','4']]
    destinos(city,sim,desde,locales)
    const b=bordear(city,sim,desde,'Plaza Suizos',[26,27,28,29],.931)
    const fila=b.facades.get(28),p=contorno(b),{yaw,w}=frente(p,28)
    assert.deepEqual(fila.map(t=>t.title),locales.map(q=>q[0]))
    assert.ok(b.plinth && !b.passages && !b.clearance)
    assert.equal(addressEntry(city,'Julia',desde).premise,fila[5])
    for(const [i,t] of fila.entries()){
      const entrada=addressEntry(city,t.title,desde)
      assert.equal(city.frontage[t.id],t)
      assert.equal(entrada.premise,t)
      assert.equal(typeof t.modelo,'function')
      assert.ok(t.l>(fila[i-1]?.r||0) && t.r<w && t.r-t.l>1.8)
      assert.ok(distance(t.wall,offset(p[28],t.u,0,yaw))<.01)
      paso(city,entrada.access,offset(t.wall,0,.7,yaw),true)
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),entrada.access)<.01,t.title)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    idaYVuelta(city,sim,offset(p[28],0,2.569,yaw),offset(p[28],w,2.569,yaw))
  })

  check(plan+' · Las vitrinas de Plaza Suizos giran hacia Tenor Iribarne y los umbrales siguen la pendiente',()=>{
    const t=addressEntry(city,'Plaza Suizos',[13,-97]).premise
    const b=city.buildingAt(...t.wall,.08),m=new Mesh(),p=contorno(b)
    const alto=sobreZocalo(city,b).find(q=>q.frentesCentro?.[4])
    assert.equal(alto?.minHeight,b.height)
    const lateral=frente(p,29),{yaw}=frente(p,28)
    for(const detalle of [false,true]){
      m.clear()
      drawBuilding(m,b,city,detalle)
      const umbrales=b.facades.get(28).flatMap(t=>[t.l,t.r].map(u=>offset(p[28],u,0,yaw)))
      let calzado=false
      for(let i=0;i<m.n;i++){
        const mat=m.bytes[STRIDE*i+15]
        if(mat!==M.marble && mat!==M.leather)continue
        const [x,y,z]=m.floats.subarray(7*i,7*i+3)
        if(mat===M.marble){
          const j=umbrales.findIndex(q=>distance([x,z],q)<.093)
          if(j<0)continue
          const h=y-walkLevel(city,...umbrales[j])
          if(h>.014 && h<.098)umbrales.splice(j,1)
        }else{
          const [u,v]=offset([0,0],x-lateral.x,z-lateral.z,-lateral.yaw)
          if(Math.abs(u)>lateral.w/2 || Math.abs(v)>1)continue
          const h=y-city.land.base(x,z)
          assert.ok(h>.23 && h<1.46)
          calzado=true
        }
      }
      assert.deepEqual(umbrales,[])
      if(detalle)assert.ok(calzado)
    }
  })

  check(plan+' · Los veladores de Coimbra permiten sentarse y reanudar en la acera del Paseo',()=>{
    const sim=new Simulation(city),cafe=addressEntry(city,'Coimbra',[13,-97]).premise
    const asientos=city.cafeSeats.filter(t=>distance(at(t),cafe.wall)<7)
    assert.equal(asientos.length,4)
    for(const seat of asientos){
      const {stand}=seat.cafe
      assert.ok(!city.collision(...stand,.346) && !city.net.surface(...stand,.334,true))
      assert.ok(Math.abs(walkLevel(city,...stand)-seat.y)<.105)
      sim.placeWalker(...stand,seat.yaw)
      assert.equal(availableBench(sim)?.seat,seat)
      assert.ok(sim.interact())
      advance(sim,2)
      assert.equal(sim.walker.bench?.seat,seat)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(stand,at(sim.player))<.023)
    }
  })

  check(plan+' · Santiago deja cruzar bajo los tres arcos y recorrer las dos aceras hasta Tenor Iribarne',()=>{
    const sim=new Simulation(city),desde=[-124.16,-128.03],parroquia=city.buildings.find(b=>b.porticoSantiago)
    for(const texto of ['Iglesia de Santiago','Santiago Apóstol','Calle de las Tiendas'])
      assert.equal(addressEntry(city,texto,desde)?.key,'Santiago')
    const {x,z,yaw}=parroquia.porticoSantiago,q=(u,v)=>offset([x,z],u,v,yaw)
    idaYVuelta(city,sim,q(-5,-1.882),q(4.5,-1.882))
    idaYVuelta(city,sim,q(0,.761),q(0,-1.882))
    idaYVuelta(city,sim,[-91.317,-163.83],[-121.637,-133.669])
    idaYVuelta(city,sim,[-126.278,-126.051],[-144.637,-108.834])
    paso(city,[-144.637,-108.834],[-147.35,-106.27])
    paso(city,[-147.35,-106.27],[-158.502,-116.337])
    for(const e of city.net.edges){
      const tiendas=distance(e.a,desde)<.1 && distance(e.b,[-94.53,-157.28])<.1
      if(!tiendas && !e.road.santiago)continue
      if(e.road.cycle?.[1])assert.ok(e.ciclocalle)
      for(let j=0;j<=40;j++)assert.ok(!carCollision(city,...along(e.a,e.b,j/40),e.yaw))
      if(tiendas || e.len>16)for(const lado of [-1,1]){
        const p=t=>offset(along(e.a,e.b,t),(e.road.width/2+.366)*lado,0,e.yaw)
        idaYVuelta(city,sim,p(.15),p(.91))
      }
    }
    destinos(city,sim,desde,[['Juguettos','2'],['Amorino','8'],['Chambao','8'],['Zapatero Benavente','3'],
      ['Calle de las Tiendas 12','12'],['El Chaflán','13'],['Modas Mena','15'],['Azabache Arte Floral','18'],['La Tiendecilla','23']])
    assert.equal(addressEntry(city,'El Chaflán',desde)?.premise.kind,'door')
  })

  check(plan+' · Los Aljibes de Jayrán permiten visitar las tres naves y pasar por encima desde Tenor Iribarne',()=>{
    const sim=new Simulation(city),r=city.rooms.get(districtRooms.jayran),desde=[-91.42,-154.271]
    const q=(u,v)=>r.point(u,v)
    idaYVuelta(city,sim,desde,[-68.26,-131.96])
    idaYVuelta(city,sim,q(5.347,5.864),q(5.347,-4.718))
    idaYVuelta(city,sim,q(4.912,3.546),q(7.546,3.546))
    assert.ok(!sim.room && walkLevel(city,...q(5.347,3.546))>r.y+r.h)
    destinos(city,sim,desde,[['Torreluz Senior','15'],['Crisol Almería','15'],['Restaurante Valentín','19'],
      ['Pena El Taranto','20'],['Peña Flamenca El Taranto','20']])
    for(const nombre of ['Aljibes de Jayrán','Aljibes árabes de Jairán','Peña El Taranto','Tenor Iribarne 20']){
      const ficha=addressEntry(city,nombre,desde)
      assert.ok(sim.visit(ficha,false) && sim.doorway===r,nombre)
      assert.ok(sim.interact() && sim.room===r && r.deck>1,nombre)
      if(nombre!=='Peña El Taranto'){
        assert.ok(sim.interact() && !sim.room)
        continue
      }
      const coche=at(sim.car),pasos=[q(3.482,2.12),q(0,2.12),q(0,.12),q(-4.138,.12)]
      follow(sim,[...pasos,q(-4.138,-4.839)])
      assert.equal(r.deck,0)
      const partida=restorable(snapshot(sim),city.map)
      follow(sim,[...pasos.reverse(),q(3.482,6.826)])
      assert.ok(r.deck>1.3 && sim.exitDoor===0 && sim.interact() && !sim.room)
      assert.ok(!city.collision(...at(sim.player),.346))
      assert.deepEqual(at(sim.car),coche)
      sim.resumeFrom(partida)
      assert.ok(!sim.room && sim.doorway===r && !city.collision(...at(sim.player),.346))
    }
  })

  check(plan+' · El tablao de la Peña El Taranto tiene acceso directo y GPS desde Tiendas',()=>{
    const visita=key=>districtEntry('Centro',key),sala=city.rooms.get(districtRooms.jayran)
    for(const key of ['AljibesJayran','Tablao']){
      const sim=new Simulation(city)
      assert.ok(sim.visit(visita(key),false))
      if(key==='Tablao'){
        const [u,v]=sala.arrivals.Tablao
        assert.equal(sim.room,sala)
        assert.ok(distance(at(sim.player),sala.point(u,v))<.04)
      }else assert.equal(sim.doorway,sala)
      assert.ok(sim.visit(visita(key),true) && sim.drive)
      assert.equal(sim.goal.corner,'AljibesJayran')
      const meta=activityEntry(sim,key==='Tablao'?key:'sala-1009')
      assert.equal(meta.carAccess,sala.carAccess)
      sim.target(meta)
      advance(sim,.32)
      assert.ok(sim.walkPreview.total>25 && sim.walkPreview.total<32)
      sim.interact()
      advance(sim,1.56)
      const copia=new Simulation(city)
      copia.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!copia.drive && copia.goal?.activity===meta.activity)
      const ruta=copia.route.points
      for(let j=1;j<ruta.length;j++)paso(city,ruta[j-1],ruta[j])
      follow(copia,ruta.slice(1))
      advance(copia,.32)
      assert.ok(!copia.goal && copia.doorway===sala)
      assert.ok(copia.interact() && copia.room===sala)
      const [x,z]=sala.arrivals.Tablao
      assert.equal(distance(at(copia.player),sala.point(x,z))<.1,key==='Tablao')
    }
  })

  function aparcarFlores(sim,key){
    const vista=districtEntry('Centro',key),fin=sim.resolve(vista)
    assert.equal(fin.key,key)
    assert.ok(!city.net.surface(...fin.access,.334,true))
    assert.ok(sim.visit(vista,true) && sim.drive && sim.walkPreview?.total<25)
    advance(sim,.4)
    sim.interact()
    advance(sim,1.71)
    assert.ok(!sim.drive && sim.route)
    follow(sim,sim.route.points.slice(1))
    assert.ok(distance(at(sim.player),fin.access)<.3)
  }

  check(plan+' · La marquesina y los balcones de la plaza de las Flores se alcanzan por Azara y Siloy',()=>{
    for(const key of ['MarquesinaTorreluz','BalconesRoche'])aparcarFlores(new Simulation(city),key)
  })

  check(plan+' · Desde el coche hasta el café de la plaza de las Flores',()=>{
    const sim=new Simulation(city),cafe=activityEntry(sim,'CafeFlores')
    assert.equal(cafe.category,'cafe')
    assert.ok(beginActivity(sim,cafe))
    advance(sim,2)
    assert.equal(sim.walker.bench?.seat,cafe.seat)
    aparcarFlores(sim,'CafeFlores')
    assert.ok(sim.interact())
    advance(sim,2)
    assert.equal(sim.walker.bench?.seat,cafe.seat)
    sim.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!sim.walker.bench && sim.nearbyBench?.seat===cafe.seat)
  })

  check(plan+' · La plaza de las Flores comunica los alojamientos y las doce sillas de la taberna',()=>{
    const sim=new Simulation(city),desde=[-104,-85]
    const plaza=addressEntry(city,'Plaza de las Flores',desde)
    assert.equal(plaza?.key,'PlazaFlores')
    assert.ok(sim.visit(plaza,false))
    const ruta=accessWalk(city,plaza).points
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i])
    destinos(city,sim,desde,[['Casa de Facundo Roche','1'],['Stanley & de Marco','1'],['AC Almería','5'],
      ['Exe Almería Centro','5'],['Apartamentos Torreluz','6'],['Torreluz Centro','8'],
      ['Hotel Nuevo Torreluz','10'],['Taberna Torreluz','11']])
    const p=(u,v)=>offset([-118.915,-86.8],u,v,-1.031898895)
    idaYVuelta(city,sim,p(-8.144,2.185),p(22.478,2.185))
    idaYVuelta(city,sim,p(-1.831,2.721),p(-1.831,14.119))
    idaYVuelta(city,sim,p(2.222,21.955),p(21.817,20.248))
    const sillas=city.cafeSeats.filter(t=>distance(at(t),[-111,-91])<10)
    assert.equal(sillas.length,12)
    for(const asiento of sillas){
      const {stand}=asiento.cafe
      assert.ok(!city.collision(...stand,.346) && !city.net.surface(...stand,.334,true))
      assert.ok(Math.abs(walkLevel(city,...stand)-asiento.y)<.105)
      sim.placeWalker(...stand,asiento.yaw)
      assert.ok(sim.nearbyBench?.seat===asiento && sim.interact())
      advance(sim,2)
      assert.ok(sim.walker.bench?.seat===asiento)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(stand,at(sim.player))<.023)
    }
  })

  const oliveros=(u,v)=>offset([372.58,385.91],u,v,1.4141698)
  check(plan+' · Los soportales de Oliveros dejan libre General Moscardó y los accesos del Liceo y Waisen',()=>{
    const sim=new Simulation(city),p=oliveros,desde=p(31,-4)
    const accesos=[['Café bar Liceo','6'],['Hermanos Machado 29','29'],['Portal Doctor Antonio Villaespesa 4','4'],
      ['Portal Doctor Antonio Villaespesa 5','5']]
    destinos(city,sim,desde,accesos)
    for(const [nombre] of accesos){
      const entrada=addressEntry(city,nombre,desde)
      const t=entrada.premise,a=entrada.access,y=walkLevel(city,...a)
      assert.equal(city.frontage[t.id],t)
      assert.equal(typeof t.modelo,'function')
      const techo=city.belowCeiling(...a,100,y)-y
      assert.ok(techo>2.8 && techo<4,nombre)
      assert.ok(sim.visit(entrada,false))
      const {eye,hideActor}=sim.viewpoint(.01)
      assert.ok(!hideActor && distance(a,[eye[0],eye[2]])>3,nombre)
      for(let j=1;j<24;j++)assert.ok(!city.buildingAt(...along(a,[eye[0],eye[2]],j/24),.176,1.33),nombre)
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),a)<.01)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    for(const nombre of ['Liceo','Farmacia Waisen']){
      const b=bordear(city,sim,desde,nombre,[0,1,2,3,0],1.26)
      assert.ok(!b.passages && !b.clearance && b.plinth && b.height>3.9)
    }
    for(let i=3;i<61;i+=.3)assert.ok(!city.buildingAt(...p(i,-2.899),.116,5.46))
    idaYVuelta(city,sim,p(5.782,-5.151),p(55.565,-5.151))
    idaYVuelta(city,sim,p(5.782,-22.022),p(55.565,-22.022))
  })

  check(plan+' · Los portales de Artés de Arcos se comunican con la plaza por ambos lados de los pilares',()=>{
    const sim=new Simulation(city),p=oliveros,desde=p(30.461,-7.535)
    const accesos=['1','2','3'].map(n=>['Portal Doctor Antonio Villaespesa '+n,n])
    accesos.push(['Banco Santander Artés Arcos 8','8'])
    destinos(city,sim,desde,accesos)
    const b=bordear(city,sim,desde,accesos[0][0],[0,1,2,3,0],1.26)
    assert.ok(b.plinth && !b.passages && !b.clearance)
    const viviendas=city.blocks.cell(b.cx,b.cz).find(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
    assert.equal(viviendas.holes.length,3)
    for(const [nombre,n] of accesos){
      const t=addressEntry(city,nombre,desde)
      assert.equal(city.buildingAt(...t.premise.wall,.08),b)
      assert.ok(sim.visit(t,false))
      const {eye,hideActor}=sim.viewpoint(.01)
      assert.ok(!hideActor && distance(t.access,[eye[0],eye[2]])>3,nombre)
      paso(city,t.access,t.face.map((v,i)=>v+(t.access[i]-v)*.36),true)
      const r=accessWalk(city,t)
      assert.ok(r && distance(r.points.at(-1),t.access)<.01)
      if(n==='2'){
        assert.ok(distance(r.points[0],p(30.461,0))<.2 && distance(r.points[0],t.carAccess)>4)
        assert.ok(r.points.some(a=>distance(a,p(30.461,-27.229))<2.5))
      }
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    for(const v of [-31.51,-35.62,-52.013,-54.977])idaYVuelta(city,sim,p(7.405,v),p(55.587,v))
    const {x,z,w,yaw}=frente(contorno(b),2)
    const columna=offset([x,z],(w+4.876)/30,3.064,yaw)
    assert.ok(city.collision(...columna,.2))
  })

  check(plan+' · La acera de Artés enlaza Ingeniero López Rodríguez con la Carrera de los Picos',()=>{
    const sim=new Simulation(city),desde=oliveros(-6,-56)
    const locales=[['Portal José Artés de Arcos 4','4'],['Peluquería Maes','2'],['Mercería Lilas','12'],
      ['Portal Carrera de los Picos 12','12'],['Dos-D Fotógrafos','12'],['Portal Carrera de los Picos 10','10'],
      ['Donnabella','10'],['Nati Torres','6'],['Portal Carrera de los Picos 6','6']]
    destinos(city,sim,desde,locales)
    const b=bordear(city,sim,desde,'Mercería Lilas',[6,7,0,1,2,3],.973)
    for(const [nombre] of locales){
      const entrada=addressEntry(city,nombre,desde),{premise:t,access}=entrada
      assert.equal(city.frontage[t.id],t)
      assert.equal(city.buildingAt(...t.wall,.08),b)
      assert.equal(typeof t.modelo,'function')
      const p=offset(t.wall,0,.574,Math.atan2(t.dz,t.dx))
      paso(city,access,p,true)
      assert.equal(city.stepAt(...access),walkLevel(city,...access))
      assert.ok(city.stepAt(...p)>city.land.base(...p))
      assert.ok(sim.visit(entrada,false))
      const {eye,hideActor}=sim.viewpoint(.01)
      assert.ok(!hideActor && distance(access,[eye[0],eye[2]])>3,nombre)
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),access)<.01)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    const altos=city.buildings.filter(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
    assert.deepEqual(altos.map(t=>t.levels).sort((a,b)=>a-b),[4,5,6,8,9,10,10])
    assert.ok(altos.every(t=>t.minHeight===b.height && t.frentesCentro.some(f=>typeof f==='function')))
  })

  check(plan+' · Pasitos conserva una sola ficha junto al portal 10 de Reyes Católicos',()=>{
    const sim=new Simulation(city),desde=[133,65]
    destinos(city,sim,desde,[['Pasitos','10'],['Portal Reyes Católicos 10','10'],['Rool Polo Club','12'],['Coosy','12']])
    const t=addressEntry(city,'Calzados Pasitos',desde).premise
    const puerta=addressEntry(city,'Portal Reyes Católicos 10',desde).premise
    assert.equal(t.street,'Calle Reyes Católicos')
    assert.equal(city.frontage[t.id],t)
    assert.deepEqual(city.frontage.filter(q=>/pasitos/i.test(q.title)),[t])
    const fila=city.buildingAt(...t.wall,.08).facades.get(7)
    assert.deepEqual(fila.slice(-2),[puerta,t])
    assert.ok(fila.every((q,i)=>typeof q.modelo==='function' && (!i || q.l>=fila[i-1].r)))
    const giro=Math.atan2(t.dz,t.dx)
    idaYVuelta(city,sim,offset(t.wall,-8.78,.944,giro),offset(t.wall,.796,.944,giro))
  })

  const vicario=(u,v)=>oliveros(72+u,-76+v)
  check(plan+' · El Aplauso sustituye el aparcamiento del Vicario y se conserva la partida de quien iba en coche',()=>{
    const sim=new Simulation(city),p=vicario
    const plaza=addressEntry(city,'El Aplauso',p(0,0))
    assert.equal(plaza.key,'Aplauso')
    assert.equal(addressEntry(city,'Monumento a los sanitarios',p(0,0)).key,plaza.key)
    const via=city.net.names.get('Plaza Vicario Andrés Pérez Molina').edges
    assert.equal(via.length,6)
    for(const e of via){
      assert.ok(e.road.foot && !e.road.oneway)
      paso(city,e.a,e.b)
    }
    assert.ok(sim.visit(plaza,true))
    const partida=snapshot(sim)
    const [x,z]=p(.733,-5.171)
    Object.assign(partida.car,{x,z})
    sim.resumeFrom(restorable(partida,city.map))
    assert.ok(sim.drive && !carCollision(city,...at(sim.car),sim.car.yaw))
    assert.equal(city.net.nearest(...at(sim.car),{drive:true,radius:3}).e.road.name,'Calle José Artés de Arcos')
    assert.ok(sim.visit(plaza,false))
    const ruta=[p(7.93,10.94),...via.slice(0,-1).map(e=>e.b),p(-8.978,10.94)]
    sim.placeWalker(...ruta[0],heading(...ruta.slice(0,2)))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
    idaYVuelta(city,sim,p(-43.17,4.91),p(-12.56,4.91))
    idaYVuelta(city,sim,p(-10.6,7.344),p(14.5,7.344))
  })

  check(plan+' · Las manos de mármol, el quiosco y los dos frentes del Vicario tienen llegada a pie',()=>{
    const sim=new Simulation(city),p=vicario,desde=p(0,0)
    const locales=[['ONCE Plaza del Vicario',''],['Edificio Isla de Córcega','2'],['El Homenaje','2']]
    destinos(city,sim,desde,locales)
    for(const nombre of ['El Aplauso','Frutería José Artés Arcos','María C Artés Arcos',...locales.map(q=>q[0])]){
      const t=addressEntry(city,nombre,desde)
      assert.ok(sim.visit(t,false),nombre)
      const r=accessWalk(city,t)
      assert.ok(r && distance(r.points.at(-1),t.access)<.01,nombre)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    for(const [u,nombre] of [[.5,'Edificio Isla de Córcega'],[10.89,'La Alacena Castellana'],[18,'El Homenaje']]){
      assert.equal(addressEntry(city,'Plaza Vicario Andrés Pérez Molina 2',p(u,-11.67)).premise.title,nombre)
    }
  })

  check(plan+' · Los dos bancos corridos del Vicario dejan mirar al jardín y volver a la acera',()=>{
    const sim=new Simulation(city)
    for(const u of [-5.478,-3.499,2.93,4.909]){
      const banco=vicario(u,10.286),q=vicario(u,9.34)
      sim.placeWalker(...q,heading(q,banco))
      const seat=availableBench(sim)?.seat
      assert.equal(seat?.finish.family,'oliveros')
      assert.ok(distance(at(seat),banco)<.05)
      sim.interact()
      advance(sim,1.5)
      assert.equal(sim.walker.bench?.seat,seat)
      sim.interact()
      advance(sim,1.5)
      assert.ok(!sim.walker.bench && availableBench(sim)?.seat===seat)
    }
  })

  check(plan+' · La Alacena Castellana se encuentra en el bajo del 2 de la plaza del Vicario',()=>{
    const sim=new Simulation(city),desde=oliveros(82,-85)
    const consultas=[['La Alacena Castellana','2'],['Plaza Vicario Andrés Pérez Molina 2','2']]
    destinos(city,sim,desde,consultas)
    const [tienda,numero]=consultas.map(([nombre])=>addressEntry(city,nombre,desde))
    assert.equal(tienda.premise,numero.premise)
    assert.equal(city.frontage.filter(t=>t.title==='La Alacena Castellana').length,1)
    assert.ok(distance(tienda.premise.wall,oliveros(82.89,-89.32))<.1)
    const r=accessWalk(city,tienda)
    assert.ok(r && distance(r.points.at(-1),tienda.access)<.01)
    sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
    follow(sim,r.points.slice(1))
  })

  check(plan+' · La cámara recorre los arcos de Oliveros sin saltar de columna en columna',()=>{
    const sim=new Simulation(city),p=oliveros
    for(const aspect of [1.777,.463])for(const s of [-1,1]){
      const a=p(s<0?55.551:5.908,-5.27),b=p(s<0?5.908:55.551,-5.27),yaw=heading(a,b)
      sim.placeWalker(...a,yaw)
      for(let i=0;i<334 && distance(at(sim.player),b)>.385;i++){
        sim.camera.yaw=yaw
        sim.update(1/30,{forward:1,run:true})
        const {eye,hideActor}=sim.viewpoint(1/30,aspect)
        assert.ok(!hideActor && distance(at(sim.player),[eye[0],eye[2]])>2.2,i+' · '+aspect)
      }
      assert.ok(distance(at(sim.player),b)<.419)
    }
  })

  check(plan+' · Oliveros permite descansar a ambos lados de la plaza Doctor Antonio Villaespesa',()=>{
    const sim=new Simulation(city),p=oliveros
    const plaza=addressEntry(city,'Plaza Doctor Antonio Villaespesa',p(45,-25))
    assert.equal(plaza.key,'PlazaVillaespesa')
    for(const s of [-1,1]){
      idaYVuelta(city,sim,p(30.461+s*1.173,-5.24),p(30.461+s*1.173,-32.21))
      for(const v of [-11.919,-16.981]){
        const banco=p(30.461+s*2.561,v),q=p(30.461+s*1.521,v)
        sim.placeWalker(...q,heading(q,banco))
        const seat=availableBench(sim)?.seat
        assert.ok(seat && distance(at(seat),banco)<.05)
        sim.interact()
        advance(sim,1.5)
        assert.equal(sim.walker.bench?.seat,seat)
        sim.interact()
        advance(sim,1.5)
        assert.ok(!sim.walker.bench && availableBench(sim)?.seat===seat)
      }
    }
  })

  check(plan+' · Centro y Rambla suben por la rampa de Plaza García y bajan por los tres peldaños del 39',()=>{
    const sim=new Simulation(city),desde=[51,156]
    destinos(city,sim,desde,[['Popeyes','33'],['BBVA Paseo','37'],['Portal Paseo de Almería 37','37'],
      ['Portal Paseo de Almería 39','39'],['Farmacia Plaza García','39'],
      ['Portal Méndez Núñez 1','1'],['Óptica Médica','3']])
    const farmacia=addressEntry(city,'Farmacia Plaza',desde).premise
    const banco=addressEntry(city,'BBVA Paseo',desde).premise
    const giro=Math.atan2(farmacia.dz,farmacia.dx)
    const p=(u,v)=>offset(farmacia.wall,u,v,giro)
    const b=city.buildingAt(...farmacia.wall,.08)
    for(const t of [farmacia,banco]){
      assert.equal(city.frontage[t.id],t)
      assert.equal(city.buildingAt(...t.wall,.08),b)
      assert.equal(t.street,'Paseo de Almería')
      assert.equal(typeof t.modelo,'function')
      const frente=offset(t.wall,0,.469,giro)
      assert.equal(city.collision(...frente,.339),null)
      const suelo=city.stepAt(...frente)
      assert.ok(suelo>city.land.base(...frente) && city.belowCeiling(...frente,100,suelo)-suelo>2.161)
      assert.ok(city.belowCeiling(...frente,100,suelo)-suelo<3.05)
    }
    const ruta=[p(-1.177,3.8),p(-1.177,.412),p(.591,.412),p(.591,3.8)]
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
    sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
    const niveles=x=>Array.from({length:25},(_,i)=>walkLevel(city,...p(x,1.88-i*.053)))
    assert.equal(new Set(niveles(.591)).size,3)
    const alturas=niveles(-1.177)
    assert.ok(new Set(alturas).size>=18 && alturas.at(-1)-alturas[0]>.309)
    assert.equal(alturas.at(-1),niveles(.591).at(-1))
    assert.ok(city.collision(...p(-.556,1.315),.098))
    idaYVuelta(city,sim,offset(banco.wall,0,.49,giro),offset(banco.wall,0,4.674,giro))
    const altos=city.buildings.filter(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
    assert.deepEqual(altos.map(t=>t.levels).sort((a,b)=>a-b),[8,9,11])
    for(const t of altos)assert.equal(t.minHeight,b.height)
    const [a,c]=[p(-36,3.283),p(10,3.283)]
    idaYVuelta(city,sim,a,c)
    idaYVuelta(city,sim,c,p(10,-34))
  })

  check(plan+' · Centro y Rambla cruzan Gran Avenida en los dos sentidos y retoman la ruta desde el interior',()=>{
    const sim=new Simulation(city),desde=[124,231]
    const a=addressEntry(city,'Galerías Gran Avenida',desde)
    const b=addressEntry(city,'Portal Reyes Católicos 26',desde)
    const tienda=addressEntry(city,'Entrepitas',desde)
    assert.equal(tienda.key,'GranAvenida')
    assert.equal(a.premise.number,'43')
    assert.equal(b.premise.number,'26')
    const ancho=t=>t.premise.huecoGaleria.r-t.premise.huecoGaleria.l
    assert.ok(ancho(a)>2.8 && ancho(b)>ancho(a)+.21)
    const p=a.premise.wall,q=b.premise.wall,giro=heading(p,q)
    for(const d of [-.854,0,.854]){
      const inicio=offset(p,d,1.428,giro),fin=offset(q,d,-1.428,giro)
      idaYVuelta(city,sim,inicio,fin)
    }
    for(const [origen,destino] of [[a,b],[b,a],[tienda,a],[tienda,b]]){
      assert.ok(sim.visit(origen,false))
      const r=sim.routeTo(destino)
      assert.ok(r.guidedWalk && r.total<73 && r.total>27)
      assert.ok(r.edges.some(e=>e.road.name==='Galerías Gran Avenida'))
      follow(sim,r.points.slice(1))
      assert.ok(distance(at(sim.player),destino.access)<.2)
    }
    for(const t of [.22,.74]){
      const punto=along(p,q,t)
      sim.placeWalker(...punto,giro)
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida)
      sim.visit(a,false)
      sim.resumeFrom(partida)
      assert.ok(distance(at(sim.player),punto)<.05)
      assert.equal(sim.location.name,'Galerías Gran Avenida')
      const destino=t<.5?b:a,r=sim.routeTo(destino)
      assert.ok(r.guidedWalk && r.total<58)
      follow(sim,r.points.slice(1))
      assert.ok(distance(at(sim.player),destino.access)<.2)
    }
  })

  check(plan+' · Del 20 al 26 del Paseo se llega a los cuatro escaparates y se gira hacia el portal del Goya',()=>{
    const sim=new Simulation(city),desde=[36,35]
    const tiendas=[['Joyería León','20'],['Druni','22'],['Kutxabank','24'],['Joyería Canaima','26']]
    const portales=tiendas.slice(0,3).map(([,n])=>['Portal Paseo de Almería '+n,n])
    destinos(city,sim,desde,[...tiendas,...portales,['Edificio Goya','2']])
    const busca=nombre=>addressEntry(city,nombre,desde)
    // El árbol de Ricardos deja el paso exterior junto al bordillo.
    const goya=bordear(city,sim,desde,'Edificio Goya',[0,1,2],1.832)
    assert.equal(goya.name,'Edificio Goya')
    assert.equal(busca('Edificio Goya').premise.street,'Calle Ricardos')
    assert.equal(busca('CajaSur').premise,busca('Kutxabank').premise)
    assert.equal(busca('Antiguo Springfield').premise,busca(portales[0][0]).premise)
    const p=contorno(goya),a=frente(p,2).yaw
    idaYVuelta(city,sim,offset(p[2],.276,1.427,a),offset(p[3],36.329,1.427,a))
    for(const [i,[nombre]] of tiendas.entries()){
      const entrada=busca(nombre),t=entrada.premise
      const b=city.buildingAt(...t.wall,.054)
      assert.ok(distance([b.cx,b.cz],[[13.61,17.3],[11.65,29.73],[9.28,44.36],[17.78,50.45]][i])<.093)
      assert.equal(t,city.frontage[t.id])
      assert.equal(t.street,'Paseo de Almería')
      assert.equal(typeof t.modelo,'function')
      assert.ok(b.facades.get(i===3?2:0).includes(t))
      if(i<3)assert.ok(b.facades.get(0).includes(busca(portales[i][0]).premise))
      paso(city,entrada.access,offset(t.wall,0,.681,Math.atan2(t.dz,t.dx)),true)
      const ruta=accessWalk(city,entrada)
      assert.ok(ruta && distance(ruta.points.at(-1),entrada.access)<.01)
      sim.placeWalker(...ruta.points[0],heading(...ruta.points.slice(0,2)))
      follow(sim,ruta.points.slice(1))
    }
  })

  check(plan+' · Los umbrales de Ricardos y el Paseo siguen la cuesta y los ocho miradores del Goya conservan el chaflán',()=>{
    const m=new Mesh()
    for(const nombre of ['Joyería León','Druni','Kutxabank','Edificio Goya']){
      const t=addressEntry(city,nombre,[29,41]).premise,b=city.buildingAt(...t.wall,.054)
      const p=contorno(b),goya=b.name==='Edificio Goya',chaflan=frente(p,1)
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        const umbrales=[...b.facades].flatMap(([i,fila])=>fila.flatMap(t=>
          [t.l,t.r].map(u=>offset(p[i],u,.082,frente(p,i).yaw))))
        const alturas=new Set()
        for(let i=0;i<m.n;i++){
          const mat=m.bytes[i*STRIDE+15]
          if(mat!==M.marble && mat!==M.veranda)continue
          const [x,y,z]=m.floats.subarray(i*7,i*7+3)
          if(mat===M.marble){
            const j=umbrales.findIndex(q=>distance([x,z],q)<.013)
            if(j<0)continue
            const h=y-walkLevel(city,...umbrales[j])
            if(h>.024 && h<.072)umbrales.splice(j,1)
          }else if(goya){
            const [u,v]=offset([0,0],x-chaflan.x,z-chaflan.z,-chaflan.yaw)
            if(Math.abs(u)<.812 && v>2.428 && v<2.561)alturas.add(Math.round(100*y))
          }
        }
        assert.deepEqual(umbrales,[],nombre)
        if(goya)assert.equal(alturas.size,16)
      }
    }
  })

  check(plan+' · Centro y Rambla unen los impares del Paseo con las dos bocacalles junto a Gran Avenida',()=>{
    const sim=new Simulation(city),desde=[42,-82]
    destinos(city,sim,desde,[['Unidad de Carreteras','41'],['Galerías Gran Avenida','43'],
      ['Brao Complementos','45'],['Dewe','45'],['Portal Paseo de Almería 45','45'],
      ['Bankinter','47'],['Portal Paseo de Almería 47','47'],['Portal Paseo de Almería 49','49'],['Yves Rocher','49']])
    const b=bordear(city,sim,desde,'Bankinter',[9,0,1],1.471)
    const fila=b.facades.get(0)
    assert.deepEqual(fila.map(t=>t.title),['Unidad de Carreteras del Estado','Brao','Galerías Gran Avenida',
      'DeWe','','Bankinter','','','Yves Rocher'])
    for(const t of fila){
      assert.equal(t,city.frontage[t.id])
      assert.equal(t.street,'Paseo de Almería')
      assert.equal(typeof t.modelo,'function')
      const e=city.net.nearest(...t.carAccess,{drive:true,radius:.1}).e
      assert.equal(e.road.name,'Calle Rueda López')
      const nombre=t.title || 'Portal '+t.street+' '+t.number
      const local=addressEntry(city,nombre,desde)
      paso(city,offset(t.wall,0,.531,Math.atan2(t.dz,t.dx)),local.access,true)
    }
    const galeria=city.buildings.find(o=>o.datum?.[0]===b.cx && o.datum[1]===b.cz && o.frentesCentro?.[35])
    assert.ok(galeria?.frentesCentro[20])
    assert.equal(galeria.minHeight,b.height)
    assert.equal(galeria.levels,3)
  })

  check(plan+' · Centro y Rambla trasladan la librería y conservan los portales de los dos barrios',()=>{
    const sim=new Simulation(city),desde=[495,-446]
    destinos(city,sim,desde,[['Millenium Cómics','4'],['Librería Millennium','4'],['Portal Rueda López 4','4'],
      ['Portal Rueda López 6','6'],['General Óptica','51'],['Portal Paseo de Almería 51','51'],
      ['Vidal Peluqueros','99'],['Portal Murcia 99','99'],['Portal Murcia 101','101'],['Mini Market Murcia','']])
    const libros=addressEntry(city,'Millenium',desde).premise
    const portal=addressEntry(city,'Portal Murcia 99',desde).premise
    assert.equal(libros.street,'Calle Rueda López')
    assert.equal(city.frontage[libros.id],libros)
    assert.equal(portal.kind,'door')
    assert.ok(distance(libros.wall,portal.wall)>700)
    const flowers=city.frontage.filter(t=>/^flowers$/i.test(t.title))
    assert.equal(flowers.length,1)
    assert.ok(distance(flowers[0].wall,[218,258])<2)
    assert.ok(distance(flowers[0].wall,flowers[0].anterior.p)<.001)
    for(const [numero,x,z] of [['4',102.76,231.56],['6',111.68,233.61],['51',73.9,234.31]]){
      const calle=numero==='51'?'Paseo de Almería':'Rueda López'
      const puerta=addressEntry(city,'Portal '+calle+' '+numero,desde)
      const t=puerta.premise
      assert.equal(t.kind,'door')
      assert.ok(distance(t.wall,[x,z])<1.53)
      paso(city,offset(t.wall,0,.423,Math.atan2(t.dz,t.dx)),puerta.access,true)
      const e=city.net.nearest(...puerta.carAccess,{drive:true,radius:.1}).e
      assert.equal(e.road.name,'Calle Rueda López')
      assert.ok(e.rueda && e.road.oneway)
    }
  })

  check(plan+' · Centro y Rambla unen el 51 del Paseo con Reyes Católicos por los pares de Rueda López',()=>{
    const sim=new Simulation(city),desde=[69,230]
    const b=bordear(city,sim,desde,'Millenium Comics',[3,4,5,6],.79)
    const fila=b.facades.get(5)
    assert.deepEqual(fila.map(t=>t.number),['6','4','4'])
    assert.equal(b.facades.get(6)[0].title,'General Óptica')
    const pisos=city.buildings.filter(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
    assert.deepEqual(pisos.map(t=>t.levels).sort(),[2,2,4])
    for(const t of pisos)assert.equal(t.minHeight,b.height)
    const cruce=city.net.names.get('Calle Rueda López').edges.find(e=>e.rueda && e.a[0]<72)
    assert.ok(cruce.road.lanes===1 && cruce.road.width<3.5)
    for(let i=0;i<=100;i++){
      const p=along(cruce.a,cruce.b,i/100)
      assert.ok(!carCollision(city,...p,cruce.yaw))
    }
  })

  check(plan+' · Centro y Rambla distinguen la vivienda de Langle y los comercios del número 7',()=>{
    const sim=new Simulation(city),desde=[56,-39]
    const casa=addressEntry(city,'Casa de Guillermo Langle',desde)
    assert.equal(casa.key,'CasaLangle')
    assert.equal(addressEntry(city,'Casa Langle',desde).key,casa.key)
    assert.equal(addressEntry(city,'Casa de Pedro Plaza',casa.access).premise.street,'Calle Aguilar de Campoo')
    destinos(city,sim,desde,[['Parrilla Pasaje','1'],['Portal Rueda López 3','3'],['Sastrería Marín','5'],
      ['Portal Rueda López 5','5'],['Estanco 21','7'],['Rosa Clará','7'],
      ['Portal Rueda López 7','7'],['DROP Ceremonia','7']])
    const b=bordear(city,sim,desde,'Rosa Clará',[1,2,3],1.661)
    const fila=b.facades.get(1),drop=b.facades.get(2)[0]
    assert.deepEqual(fila.map(t=>t.title),['','Parrilla Pasaje','Marín','','Estanco 21','','Rosa Clará'])
    assert.equal(drop.title,'DROP ceremonia')
    assert.equal(city.frontage.filter(t=>t.title===drop.title).length,1)
    for(const t of fila.concat(drop)){
      assert.equal(t,city.frontage[t.id])
      assert.equal(t.street,'Calle Rueda López')
      assert.equal(typeof t.modelo,'function')
      const e=city.net.nearest(...t.arrival.carAccess,{drive:true,radius:.1}).e
      assert.equal(e.road.name,t.street)
      assert.ok(city.buildingAt(...offset(t.wall,0,-.061,Math.atan2(t.dz,t.dx))))
    }
    const planta=city.buildings.filter(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
    // La segunda pieza de dos plantas cierra el 41 por Méndez Núñez.
    assert.deepEqual(planta.map(t=>t.levels).sort(),[1,2,2,3,9,9,9])
    for(const t of planta)assert.equal(t.minHeight,b.height)
  })

  check(plan+' · Centro y Rambla permiten salir por Rueda López y volver por Tamayo sin circular en sentido contrario',()=>{
    const rueda='Calle Rueda López',rambla='Avenida Federico García Lorca'
    const cruce=(a,b)=>{
      const r=city.net.route(a,b,true)
      assert.ok(r && !r.approach)
      assert.ok(r.edges.every(e=>e.road.oneway && !e.road.foot))
      return [...new Set(r.edges.map(e=>e.road.name))]
    }
    assert.deepEqual(cruce([130,234.5],[251,282]),[rueda,rambla])
    assert.deepEqual(cruce([259.94,265.65],[232.21,221.06]),
      [rambla,'Calle General Tamayo','Calle Reyes Católicos',rueda,'Calle Javier Sanz'])
    const salida=city.net.names.get(rueda).edges.find(e=>e.road.salidaRambla)
    assert.ok(salida && salida.road.lanes===1 && salida.b[0]>salida.a[0])
    for(let i=0;i<=30;i++)assert.ok(!carCollision(city,...along(salida.a,salida.b,i/30),salida.yaw))
  })

  check(plan+' · Centro y Rambla mantienen ambas aceras a la altura de Fantasía Italiana y el Indalo del Celia',()=>{
    const sim=new Simulation(city),desde=[239,268]
    destinos(city,sim,desde,[['Heladería Fantasía Italiana','16'],['Floristería Flowers','21'],
      ['Portal Rueda López 16','16'],['Portal Javier Sanz 21','21']])
    const local=bordear(city,sim,desde,'Fantasía Italiana',[0,1,2],.711)
    assert.equal(typeof local.facades.get(1)[0].modelo,'function')
    bordear(city,sim,desde,'Floristería Flowers',[0,1,2],.698)
    const indalo=addressEntry(city,'Indalo de la Puerta de la Vega',desde)
    assert.equal(indalo.key,'IndaloCelia')
    assert.ok(city.buildingAt(...indalo.face,.1)?.monument)
    assert.ok(sim.visit(indalo,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    assert.ok(sim.visit(indalo,false) && distance(at(sim.player),indalo.access)<.06)
    const p=(u,v)=>offset([226.92,264.41],u,v,Math.atan2(14.49,25.7))
    for(const [a,b] of [[[6.67,-7.95],[21.21,-10.07]],[[21.29,-10.18],[24.68,-17.35]],
      [[3.62,3.98],[6.94,13.93]],[[6.94,13.93],[18.88,41.49]]])idaYVuelta(city,sim,p(...a),p(...b))
  })

  check(plan+' · Centro y Rambla permiten cruzar Almericentro por sus tres pasajes y entrar al patio de Casa Sevilla',()=>{
    const sim=new Simulation(city),desde=[185.84,287.46]
    destinos(city,sim,desde,[['Casa Sevilla','14'],['Julieta Novias','14'],['Oropel','2'],
      ['DROP','1'],['Mi Tienda','3'],['Harper & Neyer','5'],['Dada Complementos','']])
    const galeria=addressEntry(city,'Almericentro',desde)
    assert.equal(galeria.key,'Almericentro')
    const local=addressEntry(city,'Casa Sevilla',desde)
    assert.equal(local.premise.street,'Calle Rueda López')
    assert.equal(city.net.nearest(...local.carAccess,{drive:true}).e.road.name,local.premise.street)
    idaYVuelta(city,sim,desde,local.access)
    for(const puerta of [[195.53,257.24],[163.9,290.1],[190.21,324.34]]){
      const giro=heading(desde,puerta)
      for(const u of [-.863,0,.863]){
        const a=offset(desde,u,0,giro),b=offset(puerta,u,0,giro)
        idaYVuelta(city,sim,a,b)
      }
    }
    idaYVuelta(city,sim,desde,[204.76,286.79])
  })

  check(plan+' · Centro y Rambla permiten doblar las dos esquinas de Reyes Católicos junto a los escaparates',()=>{
    const sim=new Simulation(city),desde=[133,50]
    destinos(city,sim,desde,[
      ['Bolsos Carlos','12'],['DEA','8'],['Gocco','8'],['Bottega Verde','8'],
      ['Beths 9','9'],['Beths 40','40'],['Nieves Pérez','16']
    ])
    for(const [nombre,lados] of [['Bolsos Carlos',[5,0,1]],['Beths 9',[0,1,2]],['Nieves Pérez',[0]]]){
      bordear(city,sim,desde,nombre,lados)
    }
    const puerta=addressEntry(city,'DEA',desde).premise
    assert.ok(distance(puerta.wall,[128.02,51.49])<.514)
    const tiendas=city.buildingAt(...puerta.wall,.08).facades.get(5)
    assert.equal(tiendas[1],puerta)
    assert.ok(tiendas.every(t=>typeof t.modelo==='function' && city.frontage[t.id]===t))
  })

  check(plan+' · Centro y Rambla sitúan los impares de Reyes entre el banco y la copistería',()=>{
    const sim=new Simulation(city),desde=[120,233]
    const via=city.net.names.get('Calle Reyes Católicos').edges.find(e=>e.reyes && !e.road.foot)
    const p=(u,v)=>offset(via.b,u,v,via.yaw)
    const puertas=[['33',21.64],['35',39.65],['37',47.64],['39',55.88]]
    const nombre=n=>'Portal Reyes Católicos '+n
    destinos(city,sim,desde,puertas.map(([n])=>[nombre(n),n]))
    const b=bordear(city,sim,desde,nombre('33'),[5])
    for(const [n,v] of puertas){
      const t=addressEntry(city,nombre(n),desde).premise
      assert.equal(typeof t.modelo,'function')
      assert.equal(b.facades.get(5).find(r=>r.number===n),t)
      assert.ok(distance(t.wall,p(4.09,v))<.224)
    }
    const piso=(u,v,h)=>city.buildingAt(...p(u,v),0,h)?.levels
    assert.deepEqual([26,42,49,56,66,73,79].map(v=>piso(5,v,7)),[4,1,3,1,4,3,4])
    assert.deepEqual([42,49,56].map(v=>piso(5,v,12)),[undefined,3,undefined])
    assert.equal(piso(5,47,16),1)
    assert.equal(piso(5,66,21),1)
    destinos(city,sim,desde,[[nombre('43'),'43'],['Portal Marqués de Comillas 8','8'],['Javier Cañizares 6','6']])
    const estancia=addressEntry(city,nombre('43'),desde).premise
    const regreso=addressEntry(city,'Portal Marqués de Comillas 8',desde).premise
    assert.ok(estancia.modelo && estancia.modelo===regreso.modelo)
    assert.ok(distance(estancia.wall,regreso.wall)>24)
    assert.equal(b.facades.get(0)[0],regreso)
    assert.equal(b.facades.get(0)[1].title,'Javier Cañizares · Suits & Sport')
  })

  check(plan+' · Centro y Rambla permiten rodear el 45 de Reyes por las tres fachadas hasta Marqués de Comillas',()=>{
    const sim=new Simulation(city),desde=[134,320]
    const calle=city.net.names.get('Calle Reyes Católicos')
    const via=calle.edges.find(e=>e.reyes && !e.road.foot)
    const p=(u,v)=>offset(via.b,u,v,via.yaw)
    destinos(city,sim,desde,[['Copysur','45'],['Portal General Tamayo 8','8'],['Montepicaza','']])
    const b=bordear(city,sim,desde,'Copysur',[1,2,3])
    const t=addressEntry(city,'Reyes Católicos 45',desde).premise
    assert.equal(t.title,'Copysur')
    assert.equal(t,city.frontage[t.id])
    assert.equal(typeof t.modelo,'function')
    const ocho=addressEntry(city,'Foedus',desde).premise
    assert.equal(ocho,b.facades.get(2)[0])
    assert.ok(distance(ocho.wall,p(16.2,98.95))<.04)
    assert.equal(city.buildingAt(...p(6,84),0,17).levels,8)
    assert.equal(city.buildingAt(...p(6,96),0,17).levels,9)
    assert.ok(!city.buildingAt(...p(12,92),0,17))
    idaYVuelta(city,sim,p(3.48,76),p(3.34,99.708))
    idaYVuelta(city,sim,p(3.34,99.708),p(29.663,99.708))
  })

  check(plan+' · Centro y Rambla dejan Marqués de Comillas peatonal sólo entre Tamayo y Rueda López',()=>{
    const sim=new Simulation(city),nombre='Calle Marqués de Comillas'
    const [sur,a,b]=city.net.names.get(nombre).edges
    assert.ok(sur.road.oneway && !sur.road.foot && !sur.plataforma)
    assert.ok(a.from===sur.to && b.from===a.to)
    for(const e of [a,b])assert.ok(e.plataforma && e.road.foot && !e.road.oneway && !city.parking.has(e.id))
    const inicio=offset(a.a,0,-a.inicio,a.yaw),fin=offset(b.b,0,b.fin,b.yaw)
    for(const u of [-.559,0,.559]){
      idaYVuelta(city,sim,offset(inicio,u,0,a.yaw),offset(a.b,u,0,a.yaw))
      idaYVuelta(city,sim,offset(a.b,u,0,b.yaw),offset(fin,u,0,b.yaw))
    }
    const ruta=city.net.route(inicio,fin,true)
    assert.ok(ruta && ruta.edges.every(e=>!e.road.foot))
    // Los impares están más retirados del eje. Comprobar la cota
    // junto a los escaparates además de recorrer la banda central.
    for(const [local,i] of [['Portal Marqués de Comillas 3',0],['DROP',2]]){
      const finca=bordear(city,sim,inicio,local,[i])
      const {x,z,w,yaw}=frente(contorno(finca),i)
      for(let d=.214;d<w;d+=.295){
        const q=offset([x,z],d-w/2,.681,yaw)
        assert.ok(walkLevel(city,...q)>city.land.base(...q),local)
      }
    }
    for(const [numero,calle] of [['2','Calle Rueda López'],['6','Calle General Tamayo']]){
      const t=addressEntry(city,'Portal Marqués de Comillas '+numero,inicio)
      assert.equal(t.premise.number,numero)
      assert.equal(city.net.nearest(...t.carAccess,{drive:true}).e.road.name,calle)
      assert.ok(sim.visit(t,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
      assert.ok(sim.visit(t,false) && distance(at(sim.player),t.access)<.06)
    }
  })

  check(plan+' · Centro y Rambla dejan entrar desde Reyes Católicos hasta el portal de la ONCE',()=>{
    const sim=new Simulation(city),desde=[133,50]
    destinos(city,sim,desde,[['ONCE','11'],['Reyes Católicos 11','11']])
    const sede=addressEntry(city,'ONCE',desde).premise
    assert.equal(sede.title,'ONCE')
    const b=city.buildingAt(...sede.wall,.083)
    const puerta=b.facades.get(3)[0]
    assert.equal(puerta.number,'11')
    const f=frente(contorno(b),3),p=(u,v)=>offset(puerta.wall,u,v,f.yaw)
    for(const u of [-.745,0,.745])idaYVuelta(city,sim,p(u,6.03),p(u,.518))
    assert.ok(city.buildingAt(...p(0,-.153)))
    assert.equal(city.stepAt(...p(0,1.346)),b.umbralOnce)
    assert.ok(city.belowCeiling(...p(0,1.346),b.umbralOnce+7,b.umbralOnce)<b.umbralOnce+3)
    const altos=city.buildings.find(o=>o.datum?.[0]===b.cx && o.datum[1]===b.cz)
    assert.equal(altos.levels,4)
    assert.equal(altos.holes.length,2)
  })

  check(plan+' · Pablo Cazard enlaza Poeta Villaespesa, la cancela de la Escuela y la salida de los Refugios',()=>{
    const sim=new Simulation(city),desde=[-15.532,305.718],vista=addressEntry(city,'Plaza Pablo Cazard',desde)
    assert.equal(vista?.key,'PabloCazard')
    assert.equal(addressEntry(city,'Plaza de Pablo Cazard',desde)?.key,vista.key)
    assert.equal(addressEntry(city,'Pablo Cazard 1',desde)?.key,vista.key)
    const b=city.buildingAt(...vista.face,.136,5.57)
    assert.equal(b?.name,'Escuela de Arte y Superior de Diseño Carlos Pérez Siquier')
    const ruta=accessWalk(city,vista)
    assert.ok(ruta && distance(ruta.points.at(-1),vista.access)<.01)
    const andar=puntos=>{
      for(let j=1;j<puntos.length;j++)paso(city,puntos[j-1],puntos[j],true)
      sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
      follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
    }
    andar(ruta.points)
    // Se puede llegar por el paseo desde el Círculo o girar al
    // terminar la primera fila de estrellas junto a los ficus.
    const fama=city.vistasBarrio.get('Centro').get('PaseoFama').parkWalk.points
    for(const origen of [fama[0],fama.reduce((a,b)=>a[0]<b[0]?a:b)]){
      sim.placeWalker(...origen,0)
      sim.target(vista)
      assert.ok(distance(sim.route.points.at(-1),vista.access)<.01)
      andar(sim.route.points)
    }
    const salida=city.rooms.get(districtRooms.refugio).doors[1].slice(0,2),sur=[-18.954,346.286]
    andar([desde,[-16.752,327.636],vista.access,[-24.075,326.884],[-16.601,329.017],
      [-19.796,336.59],[-20.127,342.87],sur,[-19.061,349.084]])
    andar([sur,[-10.356,344.965],salida,[-3.234,344.579]])
    // Los dos zaguanes desembocan en el claustro. Conservar también
    // la ruta original que gira por General Tamayo junto al santuario.
    const patio=addressEntry(city,'Claustro',desde),este=b.pasoCazard
    andar([vista.access,este.a,este.b,[-40.371,323.5],[-46.527,324.226],patio.access])
    const puerta=b.passages.find(p=>p.a[0]<-65)
    andar([sur,[-27.976,346.882],[-30.043,348.169],[-68.781,336.986],[-71.125,335.152],puerta.a,puerta.b])
    // Mantener el suelo del umbral en el vano de Virgen del Mar.
    for(let i=0;i<20;i++){
      const p=along(puerta.a,puerta.b,i*.1/distance(puerta.a,puerta.b))
      assert.ok(Math.abs(walkLevel(city,...p)-city.land.base(...p))<.035)
    }
    for(const [nombre,key] of [['Escuela de Arte','EscuelaArte'],['Claustro','Claustro'],['Santuario de la Virgen del Mar','VirgenMar']]){
      const destino=addressEntry(city,nombre,desde)
      assert.equal(destino?.key,key,nombre)
      assert.ok(sim.visit(destino,false) && distance(at(sim.player),destino.access)<.06,key)
    }
  })

  check(plan+' · El enlosado de Pablo Cazard conserva las dos filas de bicis y permite sentarse en los cuatro bancos',()=>{
    const sim=new Simulation(city),dentro=(x,z)=>x> -30 && x< -5 && z>311 && z<346
    const filas=city.bikeStands.filter(s=>dentro(...s.points[0]))
    assert.deepEqual(filas.map(s=>s.points.length),[8,8])
    for(const s of filas)for(const p of s.points){
      assert.ok(city.stepAt(...p)!=null)
      assert.ok(Math.abs(walkLevel(city,...p)-city.land.base(...p))<.1)
    }
    const bancos=city.streetProps.filter(o=>o.type==='bench' && dentro(o.x,o.z))
    assert.equal(bancos.length,4)
    for(const banco of bancos){
      const p=offset([banco.x,banco.z],0,-1.13,banco.yaw)
      sim.placeWalker(...p,banco.yaw)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,banco)
      paso(city,p,oferta.stand,true)
    }
  })

  check(plan+' · Santo Domingo enlaza la portada principal y la lateral con el claustro y el colegio',()=>{
    const sim=new Simulation(city),desde=[-69.94,323.28],vista=nombre=>addressEntry(city,nombre,desde)
    for(const [nombre,key] of [['Santo Domingo','VirgenMar'],['Virgen del Mar','VirgenMar'],
      ['Plaza de la Virgen del Mar','JardinesMar'],['Padre Ballarín','JardinesMar'],['Monumento a la Madre','JardinesMar'],
      ['Colegio del Milagro','Milagro'],['Kiosco Virgen del Mar','Marimorena']]){
      const destino=vista(nombre)
      assert.equal(destino?.key,key,nombre)
      assert.ok(sim.visit(destino,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),nombre)
      assert.ok(sim.visit(destino,false) && distance(at(sim.player),destino.access)<.06,nombre)
      assert.ok(!city.net.surface(...destino.access,.334,true),nombre)
    }
    // Los destinos al oeste se alcanzan desde el paseo junto al
    // santuario sin recortar por la fuente ni cruzar los veladores.
    const salida=[-86.429,314.96]
    for(const nombre of ['Plaza de la Virgen del Mar','Colegio del Milagro','La Marimorena','Martínez Almagro 12']){
      const destino=vista(nombre)
      sim.placeWalker(...salida,0)
      sim.target(destino)
      const ruta=sim.route.points
      assert.ok(distance(ruta.at(-1),destino.access)<.02,nombre)
      follow(sim,ruta.slice(1))
    }
    const santo=vista('Santo Domingo'),b=city.buildingAt(...santo.face,.148,4)
    assert.equal(vista('Plaza Virgen del Mar 4')?.key,santo.key)
    assert.equal(b?.name,'Parroquia Virgen del Mar')
    idaYVuelta(city,sim,[-70.282,323.289],santo.access)
    for(const [i,x] of [[0,2.697],[36,0]]){
      const f=frente(contorno(b),i),p=v=>offset([f.x,f.z],x,v,f.yaw)
      idaYVuelta(city,sim,p(.667),p(i?4.256:8.238))
    }
    // El último tramo a pie de cada acceso a la plaza cruza la calzada.
    // Verificar el recorrido completo para que ninguna jardinera lo corte.
    const pasos=city.net.names.get('Plaza Virgen del Mar').edges.filter(e=>e.road.foot)
    assert.ok(pasos.length>=14)
    for(const e of pasos)paso(city,e.a,e.b)
    const colegio=vista('Colegio del Milagro')
    const entrada=city.buildingAt(...colegio.face,.148,4)
    assert.equal(entrada?.name,'Colegio Nuestra Señora del Milagro')
    const {x,z,w,yaw}=frente(contorno(entrada),28),p=u=>offset([x,z],u,1.116,yaw)
    idaYVuelta(city,sim,p(-w/2+.24),p(w/2-.24))
    idaYVuelta(city,sim,colegio.access,p(3.067))
  })

  check(plan+' · Los ocho bancos de Santo Domingo y las sillas de La Marimorena dejan paso a la fuente',()=>{
    const sim=new Simulation(city),centro=[-97.82,299.73],p=(u,v)=>offset(centro,u,v,.3626)
    const bancos=city.streetProps.filter(o=>o.type==='bench' && distance(at(o),centro)<32)
    assert.equal(bancos.length,8)
    for(const banco of bancos){
      const q=offset(at(banco),0,-1.13,banco.yaw)
      sim.placeWalker(...q,banco.yaw)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,banco)
      paso(city,q,oferta.stand,true)
    }
    idaYVuelta(city,sim,p(2.859,-38.19),p(2.859,-2.31))
    idaYVuelta(city,sim,p(0,2.4),p(0,8.85))
    const terraza=addressEntry(city,'La Marimorena',centro)
    assert.deepEqual(terraza.access,addressEntry(city,'Kiosco Virgen del Mar',centro).access)
    const sillas=city.cafeSeats.filter(o=>distance(at(o),centro)<14)
    assert.equal(sillas.length,8)
    for(const seat of sillas){
      const {stand}=seat.cafe
      const u=offset([0,0],stand[0]-centro[0],stand[1]-centro[1],-.3626)[0]
      paso(city,u>3?p(u,8.645):p(0,u>0?7.075:5.174),stand,true)
      sim.placeWalker(...stand,seat.yaw)
      assert.equal(availableBench(sim)?.seat,seat)
      sim.interact()
      advance(sim,3.2)
      assert.equal(sim.walker.bench?.seat,seat)
      assert.ok(sim.walker.bench.cafe)
      sim.interact()
      advance(sim,4.52)
      assert.ok(!sim.walker.bench)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(distance(at(sim.player),stand)<.16)
    }
  })

  check(plan+' · Las dos aceras comerciales de la Virgen del Mar comunican Séneca y Álvarez de Castro',()=>{
    const sim=new Simulation(city),desde=[-97.82,299.73],local=nombre=>addressEntry(city,nombre,desde).premise
    destinos(city,sim,desde,[['Álvarez de Castro 2','2'],['Antigua Papelería Santo Domingo','7'],
      ['Plaza Virgen del Mar 8','8'],['Farmacia Santo Domingo','9'],['Ferretería Virgen del Mar','1'],
      ['DivaS Centro Estético','11'],['Clínica Bellezone','11'],['Virgen del Mar 12','12'],
      ['Instaladora Virgen del Mar','13'],['Virgen del Mar 14','14'],['La Marimorena','']])
    assert.equal(local('Virgen del Mar 9'),local('Farmacia Santo Domingo'))
    assert.equal(local('BLLZN'),local('Clínica Bellezone'))
    assert.equal(local('Martínez Almagro 12'),local('Virgen del Mar 12'))
    assert.ok(distance(local('BLLZN').wall,local('DivaS Centro Estético').wall)>8)
    for(const [nombre,i] of [['Álvarez de Castro 2',3],['Álvarez de Castro 2',4],['Virgen del Mar 7',7],
      ['Virgen del Mar 8',13],['Farmacia Santo Domingo',11],['Gravina 1',2],['BLLZN',12],
      ['Virgen del Mar 12',9],['Virgen del Mar 13',19],['Virgen del Mar 14',11],['Virgen del Mar 14',12]]){
      const t=local(nombre),b=city.buildingAt(...t.wall,.08)
      assert.equal(city.frontage[t.id],t)
      assert.equal(typeof b.frentesCentro?.[i],'function',nombre)
      const {x,z,w,yaw}=frente(contorno(b),i),p=u=>offset([x,z],u,.746,yaw)
      idaYVuelta(city,sim,p(-w/2+.054),p(w/2-.054))
    }
    // El tramo sin volumen edificado conserva la fachada del número 10.
    const a=contorno(city.buildingAt(...local('Farmacia Santo Domingo').wall,.08))[12]
    const b=contorno(city.buildingAt(...local('Gravina 1').wall,.08))[2]
    assert.ok(city.collision(...along(a,b,.5),.33))
    const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    idaYVuelta(city,sim,offset(a,0,.891,giro),offset(b,0,.891,giro))
    for(const nombre of ['Calle Álvarez de Castro','Plaza Virgen del Mar','Calle Martínez Almagro','Calle Séneca','Calle Gravina']){
      for(const e of city.net.names.get(nombre).edges){
        if(e.road.foot || e.a[0]>0 || e.a[1]>425)continue
        for(const giro of e.road.oneway?[e.yaw]:[e.yaw,e.yaw+Math.PI])for(let i=0;i<=55;i++){
          const p=offset(along(e.a,e.b,i/55),drivingLane(e.road),0,giro)
          assert.ok(!carCollision(city,...p,giro),nombre+' '+p.join())
        }
      }
    }
  })

  check(plan+' · General Tamayo frente a Pablo Cazard deja ambas aceras, los dos pasos y los carriles de circulación',()=>{
    const sim=new Simulation(city),desde=[-12,341],locales=[['Instituto Andaluz de la Juventud','23'],['CABA Clínicas Dentales','25']]
    destinos(city,sim,desde,locales)
    for(const [j,[nombre,numero]] of locales.entries()){
      const local=addressEntry(city,nombre,desde),t=local.premise
      assert.equal(city.frontage[t.id],t)
      assert.equal(addressEntry(city,'General Tamayo '+numero,desde).premise,t)
      assert.equal(addressEntry(city,j?'CABA':'IAJ',[164,104]).premise,t)
      assert.equal(typeof t.modelo,'function')
      const b=city.buildingAt(...t.wall,.08),f=frente(contorno(b),j?4:6)
      const [a,c]=[-1,1].map(s=>offset([f.x,f.z],s*(f.w/2-.022),j?.823:.782,f.yaw))
      idaYVuelta(city,sim,a,c)
      paso(city,local.access,j?a:c,true)
    }
    for(const [a,b,nombre] of [[[-19.061,349.084],[-18.034,355.659],'Calle General Tamayo'],
      [[-24.652,359.612],[-31.824,357.018],'Calle Martínez Campos']]){
      paso(city,a,b)
      const {e,t}=city.net.nearest(...along(a,b,.5),{drive:true,radius:.33})
      assert.equal(e.road.name,nombre)
      assert.ok(e.crossings?.some(d=>Math.abs(t*e.len-d)<.33))
    }
    for(const e of city.net.names.get('Calle General Tamayo').edges){
      if(e.a[0]<-70 || e.b[0]>0)continue
      assert.ok(!e.road.foot && !e.road.oneway)
      for(const giro of [e.yaw,e.yaw+Math.PI])for(let i=0;i<=60;i++){
        const p=offset(along(e.a,e.b,i/60),drivingLane(e.road),0,giro)
        assert.ok(!carCollision(city,...p,giro),p.join())
      }
    }
  })

  check(plan+' · Méndez Núñez comunica las dos aceras comerciales del Educador con Reyes Católicos',()=>{
    const sim=new Simulation(city),desde=[144,151]
    const locales=[['Don Regalón','5'],['Autoescuela San Miguel','6'],['Punt Roma','7'],['Williot','8'],['Misako','8'],
      ['Viajes El Corte Inglés','9'],['Tuctuc','11'],['Gredecor','13'],
      ...['5','7','8','9','13'].map(n=>['Portal Méndez Núñez '+n,n]),['Chamberí Café','25'],['Spagnolo','25']]
    destinos(city,sim,desde,locales)
    const busca=n=>addressEntry(city,n,desde).premise
    for(const [nombre,numero] of locales){
      const local=addressEntry(city,nombre,desde),t=local.premise
      assert.equal(t,city.frontage[t.id])
      assert.equal(typeof t.modelo,'function')
      assert.equal(t.street,numero==='25'?'Calle Reyes Católicos':'Calle Méndez Núñez')
      const a=Math.atan2(t.dz,t.dx)
      assert.ok(city.buildingAt(...offset(t.wall,0,-.093,a)),nombre)
      paso(city,local.access,offset(t.wall,0,.512,a),true)
      const r=accessWalk(city,local)
      assert.ok(r && distance(r.points.at(-1),local.access)<.01,nombre)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    const ocho=busca('Edificio Concordia 8')
    assert.equal(ocho,busca('Portal Méndez Núñez 8'))
    assert.equal(busca('Quadro'),busca('Portal Méndez Núñez 5'))
    assert.equal(busca('Rizomas'),busca('Gredecor'))
    assert.equal(busca('Williot'),addressEntry(city,'Méndez Núñez 8',[105,158]).premise)
    const b=city.buildingAt(...ocho.wall,.091)
    assert.equal(b.name,'Edificio Concordia 8')
    assert.deepEqual(b.facades.get(3).map(t=>t.title),['Misako','','Williot'])
    assert.equal(sobreZocalo(city,b).length,1)
    for(const d of [-.658,.658]){
      idaYVuelta(city,sim,[64,162.64+d],[144,151.6+d])
      idaYVuelta(city,sim,[144,151.6+d],[167,149.11+d])
    }
  })

  check(plan+' · Chamberí deja libres los dos accesos del 25 y seis sillas a ambos lados de la esquina',()=>{
    const sim=new Simulation(city),cruce=[144,151]
    const entrada=addressEntry(city,'Chamberí Café',cruce)
    assert.equal(entrada.premise,addressEntry(city,'Cafetería Raíces',cruce).premise)
    const finca=city.buildingAt(...entrada.premise.wall,.07)
    assert.equal(finca,city.buildingAt(...addressEntry(city,'Spagnolo',cruce).premise.wall,.07))
    assert.ok(!finca.datum)
    const esquina=city.land.base(...contorno(finca)[0])
    assert.ok(Math.abs(city.land.base(finca.cx,finca.cz)+finca.height-esquina-9.194)<.001)
    const sillas=city.cafeSeats.filter(t=>distance(at(t),[151.64,155.48])<8.6)
    assert.equal(sillas.filter(t=>t.x>150).length,4)
    assert.equal(sillas.length,6)
    for(const seat of sillas){
      const {stand}=seat.cafe
      const calle=seat.x<150?[143.8,160.994]:[stand[0],151.22-(stand[0]-145)*.109]
      paso(city,calle,stand,true)
      sim.placeWalker(...calle,heading(calle,stand))
      follow(sim,[stand])
      advance(sim,.56)
      assert.equal(availableBench(sim)?.seat,seat)
      sim.interact()
      advance(sim,3.2)
      assert.equal(sim.walker.bench?.seat,seat)
      assert.ok(sim.walker.bench.cafe)
      sim.interact()
      advance(sim,4.52)
      assert.ok(!sim.walker.bench)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(distance(at(sim.player),stand)<.16)
      follow(sim,[calle])
    }
  })

  check(plan+' · Minero enlaza García Alix y Javier Sanz junto al café y las tiendas',()=>{
    const sim=new Simulation(city),desde=[199.155,111.763]
    const nombres=[['Cyrano Café','9'],['Picasso Comics','11'],['Discos Caverna','14'],['Fuentevictoria','8'],
      ['Portal García Alix 15','15'],...['1','5','7','8','9','10','11','12','14'].map(n=>['Portal Minero '+n,n])]
    destinos(city,sim,desde,nombres)
    for(const [nombre] of nombres){
      const t=addressEntry(city,nombre,desde),r=accessWalk(city,t)
      assert.equal(city.frontage[t.premise.id],t.premise)
      assert.equal(typeof t.premise.modelo,'function')
      assert.ok(r && distance(r.points.at(-1),t.access)<.01,nombre)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    const cafe=addressEntry(city,'Cafe Cyrano',desde),discos=addressEntry(city,'Discos Caverna',desde)
    assert.equal(cafe.premise,addressEntry(city,'Cyrano Café',desde).premise)
    assert.equal(city.net.nearest(...cafe.carAccess,{drive:true}).e.road.name,'Calle Javier Sanz')
    assert.ok(distance(discos.premise.wall,[227.66,115.405])<.17)
    assert.ok(distance(addressEntry(city,'Picasso Cómics',desde).premise.wall,[217.64,108.296])<.12)
    idaYVuelta(city,sim,[146.037,111.145],desde)
    idaYVuelta(city,sim,desde,[246.363,111.563])
    idaYVuelta(city,sim,[198.933,111.223],[195.929,92.715])
  })

  check(plan+' · El plan de café del Cyrano llega a la mesa por la puerta de Minero',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'CafeCyrano')
    assert.equal(item.category,'cafe')
    assert.equal(item.start.corner,'CafeCyrano')
    const entrada=addressEntry(city,'Café Cyrano',[200,110])
    assert.equal(entrada.premise.number,'9')
    assert.deepEqual(item.carAccess,entrada.carAccess)
    const r=accessWalk(city,item)
    assert.ok(r.points.some(p=>distance(p,[205.529,106.275])<.055))
    assert.ok(distance(r.points.at(-1),item.seat.cafe.stand)<.01)
    for(let i=1;i<r.points.length;i++)paso(city,r.points[i-1],r.points[i],true)
    sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
    follow(sim,r.points.slice(1))
    assert.ok(beginActivity(sim,item))
    assert.equal(sim.walker.bench?.seat,item.seat)
    advance(sim,3.8)
    sim.interact()
    advance(sim,4.52)
    assert.ok(!sim.walker.bench)
    follow(sim,r.points.slice(0,-1).reverse())
  })

  check(plan+' · Se puede entrar en el Cyrano desde Minero, sentarse y salir por la misma puerta',()=>{
    const sim=new Simulation(city),puerta=[205.529,108.435]
    const p=(u,v)=>offset(puerta,u,v,Math.atan2(-.56,49))
    for(const u of [-.372,0,.372])idaYVuelta(city,sim,p(u,2.683),p(u,-4.586))
    for(const u of [-1.984,2.067])assert.ok(city.collision(...p(u,0),.317))
    assert.ok(city.collision(201.858,105.461,.317))
    const cafe=addressEntry(city,'Cyrano',puerta)
    idaYVuelta(city,sim,cafe.access,p(0,2.722))
    const centro=p(0,-2.16),sillas=city.cafeSeats.filter(t=>distance(at(t),centro)<3)
    assert.equal(sillas.length,4)
    for(const seat of sillas){
      const calle=p(0,2.722)
      sim.placeWalker(...calle,heading(calle,centro))
      follow(sim,[centro,seat.cafe.stand])
      advance(sim,.56)
      assert.equal(availableBench(sim)?.seat,seat)
      sim.interact()
      advance(sim,3.2)
      assert.equal(sim.walker.bench?.seat,seat)
      assert.ok(sim.walker.bench.cafe)
      sim.interact()
      advance(sim,4.52)
      assert.ok(!sim.walker.bench)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(distance(at(sim.player),seat.cafe.stand)<.16)
      follow(sim,[centro,calle])
    }
  })

  check(plan+' · Centro y Rambla enlazan las dos aceras de Navarro Rodrigo y el vado de García Alix',()=>{
    const sim=new Simulation(city),desde=[194,28]
    destinos(city,sim,desde,[
      ['La Villa','18'],['Lucía 18','18'],['Antonio Martín','19'],['Valdivia','19'],
      ['Ay Lolita','19'],['Dolores Promesas','19'],['Baru','21'],['Capri','21'],
      ['Óptica Central','23'],['Torrefer II','23'],['García Alix 7','7'],['Navarro Rodrigo 23','23'],
      ['García Alix 9','9'],['Airun Tocados','9'],['La Esfera','22'],['Sophie','22'],
      ['Chevalier','22'],['Colour Point','22'],['Look and Find','22']
    ])
    const e=city.net.names.get('Calle Navarro Rodrigo').edges.find(e=>e.luzEnFachada)
    const q=(u,v)=>offset(e.b,u,v,Math.atan2(-e.dz,-e.dx))
    idaYVuelta(city,sim,q(4.1,3.15),q(84,3.15))
    idaYVuelta(city,sim,q(4.1,-3.15),q(55,-3.15))
    const optica=addressEntry(city,'Óptica Central',desde).premise
    const base=city.buildingAt(...optica.wall,.08)
    const altos=city.buildings.filter(t=>t.datum?.[0]===base.cx && t.datum[1]===base.cz)
    assert.deepEqual(altos.map(t=>t.levels),[5,8])
    const b=bordear(city,sim,desde,'García Alix 7',[4,5])
    const f=frente(contorno(b),2),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    for(const u of [-1.34,0,1.34])idaYVuelta(city,sim,p(u,5.45),p(u,.634))
    assert.ok(city.buildingAt(...p(0,-.153)))
    assert.equal(city.stepAt(...p(0,1.531)),b.umbralAlix)
    assert.ok(city.belowCeiling(...p(0,1.346),b.umbralAlix+7,b.umbralAlix)<b.umbralAlix+2)
    for(const [nombre,lados] of [['La Villa',[2,3]],['Capri',[0]],['Navarro Rodrigo 23',[0]],
      ['Óptica Central',[0]],['Navarro Rodrigo 22',[3]],['García Alix 9',[0,1]]])bordear(city,sim,desde,nombre,lados)
  })

  check(plan+' · Centro y Rambla ensanchan la acera del Apolo hasta San Leonardo',()=>{
    const sim=new Simulation(city),desde=orbera(191.93,-4.271)
    const b=city.buildingAt(...orbera(186.61,-10.98),.04)
    assert.equal(b.name,'Teatro Apolo')
    const f=frente(contorno(b),4)
    assert.ok(Math.abs(f.w-17.68)<.02)
    const bajo=orbera(194.8,-10.14),y=walkLevel(city,...bajo)
    const techo=city.belowCeiling(...bajo,y+7,y)
    assert.ok(techo>y+3 && techo<y+4)
    for(let i=180.11;i<240.26;i+=.219){
      assert.ok(city.buildingAt(...orbera(i,-11),.037))
      const p=orbera(i,-9.613)
      assert.ok(walkLevel(city,...p)>city.land.base(...p)+.068)
    }
    idaYVuelta(city,sim,desde,orbera(191.93,-9.614))
    idaYVuelta(city,sim,orbera(178.54,-9.527),orbera(240.26,-9.527))
    idaYVuelta(city,sim,orbera(181.73,-8.664),orbera(208.66,-8.664))
    destinos(city,sim,desde,[
      ['Portal Obispo Orberá 29','29'],['TwentyTwo','29'],['Portal Obispo Orberá 31','31'],['Confitería 31','31'],
      ['Portal Obispo Orberá 33','33'],['Confecciones Guillén','33']
    ])
    const puerta=addressEntry(city,'Portal Obispo Orberá 29',desde).premise
    assert.ok(distance(puerta.wall,orbera(200.74,-10.73))<.08)
  })

  check(plan+' · Centro y Rambla alinean los escaparates del 22 al 30 de Navarro Rodrigo hasta Orberá',()=>{
    const sim=new Simulation(city),desde=[241,25]
    destinos(city,sim,desde,[
      ['Portal Navarro Rodrigo 22','22'],['Portal Navarro Rodrigo 26','26'],['Portal Navarro Rodrigo 28','28'],
      ['San Patrick','26'],['Tempo','26'],['Óptica Almería','28'],['Alain Afflelou','30'],
      ['Milord','25'],['Portal Navarro Rodrigo 25','25'],['Lovely Shoes','25'],['ALGO Interiorismo','25']
    ])
    const e=city.net.names.get('Calle Navarro Rodrigo').edges.find(e=>e.luzEnFachada)
    const p=(u,v)=>offset(e.b,u,v,Math.atan2(-e.dz,-e.dx))
    for(let i=40;i<85.3;i+=.14){
      assert.ok(city.buildingAt(...p(i,7.53),.08),i.toFixed(2))
    }
    idaYVuelta(city,sim,p(41,3.239),p(84,3.239))
    idaYVuelta(city,sim,p(55,-3.15),p(70.532,-2.462))
    idaYVuelta(city,sim,p(58,-2.35),p(77.39,-2.35))
    const opticas=['Óptica Central','Óptica Almería','Alain Afflelou'].map(nombre=>{
      const t=addressEntry(city,nombre,desde).premise
      assert.equal(t.title,nombre)
      assert.equal(t.street,'Calle Navarro Rodrigo')
      assert.ok(t.modelo && city.frontage[t.id]===t)
      return city.buildingAt(...t.wall,.08)
    })
    assert.equal(new Set(opticas).size,3)
    assert.ok(opticas[1].umbralNavarro)
  })

  check(plan+' · Centro y Rambla suben los seis peldaños del 28 hasta la puerta y vuelven a la acera',()=>{
    const portal=addressEntry(city,'Portal Navarro Rodrigo 28',[254,21])
    assert.equal(portal.premise.kind,'door')
    const b=city.buildingAt(...portal.premise.wall,.07)
    const {x,z,yaw}=frente(contorno(b),4)
    const p=d=>offset([x,z],0,d,yaw)
    const sim=new Simulation(city)
    for(let i=0;i<6;i++){
      const escalon=p(2.297-i*.291)
      assert.ok(Math.abs(walkLevel(city,...escalon)-b.umbralNavarro-.145*(i+1))<.003)
    }
    const inicio=p(4.047),fin=p(.552)
    paso(city,inicio,fin,true)
    sim.placeWalker(...inicio,heading(inicio,fin))
    follow(sim,[fin])
    const pie=walkLevel(city,...at(sim.player))
    assert.ok(Math.abs(pie-b.umbralNavarro-.87)<.003)
    assert.ok(city.belowCeiling(...at(sim.player),pie+5,pie)<pie+3.03)
    follow(sim,[inicio])
  })

  check(plan+' · Centro y Rambla sitúan las vitrinas de Samfer entre dos portales de Murcia',()=>{
    const sim=new Simulation(city),desde=[495,-446],portal='Portal Calle Murcia '
    destinos(city,sim,desde,[[portal+'76','76'],[portal+'78','78'],[portal+'84','84'],
      ['Cajamar Murcia','86'],['Frutería Murcia','84'],['Farmacia Robles','84'],['Joyería Murcia','78']])
    for(const [numero,x,z] of [['76',455.78,-424.74],['78',469.83,-433.18],['84',492.84,-446.24]]){
      const item=addressEntry(city,portal+numero,desde),t=item.premise
      assert.equal(t.kind,'door')
      assert.ok(t.dx<-.81 && t.dz>.413 && city.frontage[t.id]===t)
      const yaw=Math.atan2(t.dz,t.dx)
      assert.ok(distance(t.wall,[x,z])<1.891)
      paso(city,offset(t.wall,0,.427,yaw),item.access,true)
      const e=city.net.nearest(...item.carAccess,{drive:true,radius:.1}).e
      assert.ok(e.ciclocalle && e.road.oneway)
    }
    const farmacia=addressEntry(city,'Farmacia Robles',desde).premise
    const joyas=addressEntry(city,'Joyería Murcia',desde).premise
    const a=city.buildingAt(...farmacia.wall,.08),b=city.buildingAt(...joyas.wall,.08)
    assert.notEqual(a,b)
    const losa=city.land.base(a.cx,a.cz)+a.height
    for(const bajo of [a,b]){
      const pisos=city.blocks.cell(bajo.cx,bajo.cz).find(t=>t.minHeight && t.cx===bajo.cx && t.cz===bajo.cz)
      assert.ok(Math.abs(city.land.base(bajo.cx,bajo.cz)+bajo.height-losa)<.001)
      assert.ok(!bajo.datum)
      assert.equal(pisos.minHeight,bajo.height)
      assert.deepEqual(pisos.datum,[bajo.cx,bajo.cz])
      assert.ok(bajo.levels===2 && pisos.levels===8)
      assert.ok(Math.abs(city.land.base(...pisos.datum)+pisos.height-losa-24.8)<.001)
    }
    for(const [x,z] of [[499.02,-436.59],[482.37,-431.08]]){
      const atico=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(!atico.datum && atico.levels===1)
      assert.ok(Math.abs(city.land.base(atico.cx,atico.cz)+atico.minHeight-losa-24.8)<.001)
    }
  })

  check(plan+' · Centro y Rambla dejan girar por Salitre a pie y en coche sin tocar Samfer ni San Miguel',()=>{
    const sim=new Simulation(city)
    const b=city.buildingAt(499.55,-437.99),p=contorno(b),a=frente(p,2).yaw
    const sitio=(u,v)=>offset(p[2],u,v,a)
    for(const lado of [
      [[.296,1.05],[43,1.05],[46.617,.549],[46.646,.029],[47.367,-8.746],[47.413,-9.538],[46.764,-9.812],[26.063,-16.112]],
      [[54.862,1.011],[50.077,.535],[50.064,-.018],[50.628,-8.178],[51.781,-12.075]]
    ]){
      const puntos=lado.map(t=>sitio(...t))
      for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],true)
      sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
      follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
    }
    const calzada=city.net.names.get('Calle Salitre').edges.filter(e=>!e.road.foot)
    assert.ok(calzada.length>2 && calzada.every(e=>!e.road.oneway && e.road.lanes===1))
    // Acercarse por el eje y redondear las esquinas en ambos sentidos.
    const nodos=[calzada[0].a,...calzada.map(e=>e.b)]
    const libre=(p,giro)=>{
      for(const ang of [giro,giro+Math.PI])assert.ok(!carCollision(city,...p,ang),p.join())
    }
    let ultimo=nodos[0]
    const recta=q=>{
      const n=Math.ceil(distance(ultimo,q)/.24)
      for(let i=0;i<n;i++)libre(along(ultimo,q,i/n),heading(ultimo,q))
      ultimo=q
    }
    for(let i=1;i<nodos.length-1;i++){
      const b=nodos[i],cerca=q=>along(b,q,Math.min(.5,3.463/distance(b,q)))
      const u=cerca(nodos[i-1]),v=cerca(nodos[i+1])
      recta(u)
      for(let j=0;j<=21;j++){
        const t=j/21,l=along(u,b,t),r=along(b,v,t)
        libre(along(l,r,t),heading(l,r))
      }
      ultimo=v
    }
    recta(nodos.at(-1))
  })

  check(plan+' · La Rambla distingue los dos accesos de Marmía, los estudios y los locales del 99 al 105',()=>{
    const sim=new Simulation(city),desde=[526,-317],busca=q=>addressEntry(city,q,desde)
    const nombres=[['Almerimóvil','99'],['Portal Federico García Lorca 101','101'],
      ['María Isabel Antolín','103'],['Edificio Marmía','105'],['Onda Cero','105'],
      ['Portal Alcalde Muñoz 59','59'],['Portal Alcalde Muñoz 57','57']]
    destinos(city,sim,desde,nombres)
    assert.equal(busca('Maybel').premise,busca('Mª Isabel Antolín').premise)
    assert.equal(busca('Portal Federico García Lorca 105').premise,busca('Marmía').premise)
    const t=busca('Onda Cero').premise,b=city.buildingAt(...t.wall,.08)
    const fila=b.facades.get(2)
    assert.equal(b.name,'Edificio Marmía')
    assert.deepEqual(fila.map(q=>q.kind),['door','studio','door','office'])
    assert.equal(fila[3],t)
    const plantaAlta=city.land.base(b.cx,b.cz)+b.height+4*3.1
    const atico=city.blocks.cell(b.cx,b.cz).find(q=>q.name===b.name && q.frentesCentro?.[12])
    assert.ok(!atico.datum && atico.levels===1)
    const suelo=city.land.base(atico.cx,atico.cz)
    assert.ok(Math.abs(suelo+atico.minHeight-plantaAlta)<.001)
    assert.ok(Math.abs(suelo+atico.height-plantaAlta-3.1)<.001)
    const p=contorno(atico)
    assert.ok(distance(p[12],contorno(b)[2])<.01)
    assert.ok(distance(p[12],p[13])>9 && distance(p[13],p[14])>2.7)
    for(const [i,[nombre]] of nombres.entries()){
      const entrada=busca(nombre),q=entrada.premise
      assert.equal(city.frontage[q.id],q)
      assert.equal(typeof q.modelo,'function')
      if(i<5){
        const vial=city.net.nearest(...entrada.carAccess,{drive:true,radius:.2})
        assert.ok(vial?.e.rambla && vial.e.dz>0)
        assert.ok(q.dz<-.99 && distance(entrada.carAccess,q.wall)<11.2)
      }
      const puerta=offset(q.wall,0,.62,Math.atan2(q.dz,q.dx))
      paso(city,entrada.access,puerta,true)
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),entrada.access)<.02,nombre)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1).concat([puerta]))
    }
    assert.ok(sim.visit(busca('Maybel'),false))
    const partida=restorable(snapshot(sim),city.map)
    sim.visit(busca('Almerimóvil'),true)
    sim.resumeFrom(partida)
    assert.ok(!sim.drive && distance(at(sim.player),busca('María Isabel Antolín').access)<.05)
  })

  check(plan+' · Los pasos de Berenguel y Alcalde Muñoz enlazan Marmía con Escorpio y el anfiteatro',()=>{
    const sim=new Simulation(city),p=(u,v)=>offset(altoRambla,u,v,altoRambla[2])
    const a=p(-25.768,23.619),b=p(-25.768,71.69)
    idaYVuelta(city,sim,a,b)
    idaYVuelta(city,sim,a,p(-46.81,26.169))
    idaYVuelta(city,sim,b,p(-42.896,71.036))
    bordear(city,sim,a,'Onda Cero',[2,3,4])
    bordear(city,sim,a,'Almerimóvil',[1,2])
    for(const [u,v,inicio,fin] of [[-25.763,19.178,a,p(-25.72,13.42)],[-25.814,78.988,b,p(-25.835,84.306)],
      [-18.539,71.912,b,p(-12.716,71.968)]]){
      const {e,t}=city.net.nearest(...p(u,v),{drive:true,radius:.23})
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.174))
      paso(city,inicio,fin)
      sim.placeWalker(...inicio,heading(inicio,fin))
      follow(sim,[fin,inicio])
    }
    for(const v of [29,39,47,55,62]){
      const {e}=city.net.nearest(...p(-18,v),{drive:true,radius:1})
      const plaza=city.parking.get(e.id)?.find(t=>t.s===1)
      assert.ok(plaza?.depth>2 && e.reservas.includes(plaza))
      assert.ok(e.walkEdge[1]>plaza.depth+1.2)
    }
  })

  check(plan+' · Los miradores de Marmía y el balcón curvo de Alcalde Muñoz descansan sobre sus respectivos bajos',()=>{
    const m=new Mesh()
    for(const [nombre,n,cuerpos] of [
      ['Marmía',4,[[515.24,-325.37],[524.39,-321.34],[522.73,-337.02]]],
      ['Almerimóvil',3,[[519.44,-302.63],[521.95,-294.66]]],
      ['Portal Alcalde Muñoz 57',1,[[511.63,-303.54],[509.37,-294.62]]]
    ]){
      const {premise}=addressEntry(city,nombre,[526,-317])
      const bajo=city.buildingAt(...premise.wall,.08)
      assert.ok(bajo.plinth && bajo.levels===1)
      for(const [x,z] of cuerpos){
        const t=city.blocks.cell(x,z).find(t=>t.minHeight && Math.hypot(t.cx-x,t.cz-z)<.1)
        assert.deepEqual(t.datum,[bajo.cx,bajo.cz])
        assert.equal(t.minHeight,bajo.height)
        assert.equal(t.levels,n)
        assert.ok(Math.abs(t.height-bajo.height-3.1*n)<.001)
        for(const detalle of [false,true]){
          m.clear()
          drawBuilding(m,t,city,detalle)
          assert.ok(m.count>120)
          if(x!==521.95)continue
          const base=city.land.base(...t.datum)+t.minHeight
          const petos=new Set()
          for(let k=0;k<m.n;k++)if(m.bytes[k*STRIDE+15]===M.buffBrick){
            const y=m.floats[k*7+1]-base+.002
            assert.ok(y%3.1<1.3)
            petos.add(Math.floor(y/3.1))
          }
          assert.deepEqual([...petos],[0,1,2])
        }
      }
    }
  })

  check(plan+' · Centro y Rambla distinguen los dos Escorpio y dejan el coche junto al portal correcto',()=>{
    const sim=new Simulation(city),desde=[523,-383]
    const puerta='Portal Federico García Lorca '
    destinos(city,sim,desde,[
      [puerta+'113','113'],[puerta+'115','115'],[puerta+'117','117'],[puerta+'119','119'],
      ['Edificio Escorpio I','117'],['Escorpio II','115'],['La Calle Rock Café','113'],['Dia 115','115'],
      ['Anfiteatro','117'],['El Chilecito','117'],['El Dorado Electric Tattoo','119'],['Lolita Nails','119']
    ])
    for(const [numero,x,z] of [['113',525.35,-362.68],['115',523.2,-382.86],
      ['117',518.72,-411.74],['119',514.56,-427.57]]){
      const item=addressEntry(city,puerta+numero,desde),t=item.premise
      assert.equal(t.street,'Avenida Federico García Lorca')
      assert.equal(t.kind,'door')
      assert.ok(t.dz<-.93 && t.modelo && city.frontage[t.id]===t)
      assert.ok(distance(t.wall,[x,z])<1.062,numero)
      assert.ok(distance(item.carAccess,t.wall)<13,numero)
      const vial=city.net.nearest(...item.carAccess,{drive:true,radius:.22})
      assert.ok(vial?.e.rambla && vial.e.dz>0)
      paso(city,offset(t.wall,0,.427,Math.atan2(t.dz,t.dx)),item.access,true)
    }
  })

  check(plan+' · Centro y Rambla enlazan Berenguel, Calar Alto y Salitre frente al anfiteatro',()=>{
    const p=(u,v)=>offset(altoRambla,u,v,altoRambla[2]),sim=new Simulation(city)
    const puntos=[[-40.9,-64.53],[-39.3,-57.62],[-34.51,-39],[-32.06,-29.8],[-28.28,-7.737],[-25.72,13.42]]
      .map(t=>p(...t))
    for(let i=1;i<puntos.length;i++)paso(city,puntos[i-1],puntos[i],true)
    sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
    follow(sim,puntos.slice(1).concat(puntos.slice(0,-1).reverse()))
    idaYVuelta(city,sim,p(-54.714,-52.708),p(-39.312,-55.837))
    idaYVuelta(city,sim,p(-69,-24.331),p(-33.44,-34.99))
    for(const name of ['Calle Salitre','Calle Calar Alto']){
      const e=city.net.names.get(name).edges.find(t=>t.anden)
      assert.ok(e?.road.foot && e.anden>4)
      for(const s of [-1,1]){
        const q=offset(along(e.a,e.b,.5),s*(e.anden-.26),0,e.yaw)
        assert.ok(walkLevel(city,...q)-city.land.base(...q)>-.055)
      }
    }
  })

  check(plan+' · Centro y Rambla alinean las nueve plantas de las dos torres de Escorpio',()=>{
    for(const [x,z,cuerpos] of [[507.64,-407.03,[[508.23,-407.44]]],
      [502.11,-379.74,[[502.39,-380.56],[524.35,-373.16],[523.09,-384.8],[522.2,-392.58],
        [513.67,-392.17],[504.55,-389.94],[494.99,-387.6],[491.74,-386.81]]]]){
      const b=city.blocks.cell(x,z).find(t=>t.plinth && Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.levels===1)
      for(const [u,v] of cuerpos){
        const t=city.blocks.cell(u,v).find(t=>t.minHeight && Math.hypot(t.cx-u,t.cz-v)<.1)
        assert.deepEqual(t.datum,[b.cx,b.cz])
        assert.equal(t.minHeight,b.height)
        assert.equal(t.levels,9)
        assert.ok(Math.abs(t.height-b.height-27.9)<.001)
        assert.ok(t.frentesCentro.some(f=>typeof f==='function'))
      }
    }
  })

  check(plan+' · Centro y Rambla enlazan Canga Argüelles con el edificio Trébol por la acera de los pares',()=>{
    const sim=new Simulation(city),desde=rambla(31,-107)
    const esquina=rambla(30.612,-81.58)
    idaYVuelta(city,sim,esquina,rambla(56,-81.58))
    idaYVuelta(city,sim,esquina,rambla(30.612,-151.976))
    const puerta='Portal Doctor Giménez Canga Argüelles '
    destinos(city,sim,desde,[
      [puerta+'1','1'],[puerta+'3','3'],['Viajes Frahemar','84'],['Ultramarinos La Rambla 86','86'],
      ['Portal Federico García Lorca 92','92'],['Portal Federico García Lorca 94','94'],
      ['Edificio Trébol','98'],['Priority Regalos','98']
    ])
    for(const [nombre,v] of [['Viajes Frahemar',-88.73],['Ultramarinos La Rambla 86',-105.26],
      ['Portal Federico García Lorca 92',-111.59],['Edificio Trébol',-143.1]]){
      const t=addressEntry(city,nombre,desde).premise
      assert.equal(t.street,'Avenida Federico García Lorca')
      assert.ok(t.modelo && city.frontage[t.id]===t)
      assert.ok(distance(t.wall,rambla(33.69,v))<.32,nombre)
    }
    bordear(city,sim,desde,'Viajes Frahemar',[1,2])
    for(const nombre of ['Oficinas del 94','Edificio Trébol'])bordear(city,sim,desde,nombre,[1])
  })

  check(plan+' · Centro y Rambla apoyan los cuerpos acristalados en las lonjas del 84 al 98',()=>{
    for(const [x,z,n,voladizos] of [
      [500.71,-61.21,7,[[500.25,-61.21]]],
      [518.56,-76.79,7,[[515.36,-77.63],[506.93,-83.61]]],
      [527.21,-93.99,6,[[518.55,-98.21]]],
      [526.89,-108.85,6,[[526.89,-108.85],[522.76,-113.85],[520.4,-109.34]]]
    ]){
      const b=city.blocks.cell(x,z).find(t=>t.plinth && Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.levels===1)
      for(const [u,v] of voladizos){
        const t=city.blocks.cell(u,v).find(t=>t.minHeight && Math.hypot(t.cx-u,t.cz-v)<.1)
        assert.deepEqual(t.datum,[b.cx,b.cz])
        assert.equal(t.minHeight,b.height)
        assert.equal(t.levels,n)
        assert.ok(t.frentesCentro.some(f=>typeof f==='function'))
      }
    }
  })

  check(plan+' · Centro y Rambla dejan paso bajo el mirador del 100 y giran a Poeta Paco Aquino',()=>{
    const sim=new Simulation(city),desde=rambla(31,-146)
    destinos(city,sim,desde,[['Rambla 100','100'],['Portal Federico García Lorca 100','100']])
    const b=bordear(city,sim,desde,'Rambla 100',[5,0])
    const t=addressEntry(city,'Rambla 100',desde).premise
    assert.ok(t.kind==='door' && distance(t.wall,rambla(33.69,-151.71))<.1)
    assert.ok(b.plinth && b.levels===1)
    const punto=rambla(32.62,-154)
    assert.ok(!city.buildingAt(...punto,.34))
    const sala=city.buildingAt(...punto,0,6)
    assert.equal(sala.levels,7)
    assert.equal(sala.minHeight,b.height)
    assert.ok(!city.buildingAt(...rambla(51.44,-141.93),0,8))
    for(const [u,n] of [[45,7],[56,6],[59,5]]){
      const planta=city.buildingAt(...rambla(u,-157.61),0,9)
      assert.equal(planta.levels,n)
      assert.deepEqual(planta.datum,[b.cx,b.cz])
      assert.ok(planta.frentesCentro.every(f=>typeof f==='function'))
    }
    const giro=rambla(32.62,-159.24)
    idaYVuelta(city,sim,desde,rambla(32.62,-149.21))
    idaYVuelta(city,sim,rambla(32.62,-149.21),giro)
    idaYVuelta(city,sim,giro,rambla(64,-159.24))
    idaYVuelta(city,sim,rambla(31,-171.91),rambla(64,-171.91))
  })

  check(plan+' · Centro y Rambla conservan los dos vuelos del 102 frente al 100',()=>{
    const sim=new Simulation(city),desde=rambla(31,-177)
    const portal='Portal Federico García Lorca 102',tres='Portal Poeta Paco Aquino 3'
    destinos(city,sim,desde,[[portal,'102'],[tres,'3']])
    const b=bordear(city,sim,desde,portal,[1,2])
    assert.ok(b.plinth && b.levels===1)
    for(const [u,v] of [[33.18,-178.32],[38,-173.55]]){
      const p=rambla(u,v)
      const t=city.buildingAt(...p,0,9)
      assert.equal(t.levels,7)
      assert.equal(t.minHeight,b.height)
      assert.deepEqual(t.datum,[b.cx,b.cz])
      assert.ok(!city.collision(...p,.322))
    }
    const c=bordear(city,sim,desde,tres,[4])
    assert.ok(c.plinth && c.facades.get(4)[0].modelo)
    const t=city.buildingAt(...rambla(53,-173.6),0,11)
    assert.deepEqual(t.datum,[c.cx,c.cz])
    assert.equal(t.levels,5)
  })

  check(plan+' · Centro y Rambla conectan los bajos de la Estación y Gregorio Marañón sin bajar a la calzada',()=>{
    const sim=new Simulation(city)
    destinos(city,sim,rambla(31,177),[
      ['HLA','50'],['Orange','50'],['Vintage 54','54'],['Escucha','54'],
      ['Adeslas','58'],['Carmen Palenzuela',''],['La Dulce Alianza','1']
    ])
    for(const u of [32.615,33.757])idaYVuelta(city,sim,rambla(u,109.906),rambla(u,213.752))
    for(const [u,v] of [[43,121],[50,132],[40,211],[54,212.78]]){
      const p=rambla(u,v)
      assert.ok(walkLevel(city,...p)>city.land.base(...p))
    }
  })

  check(plan+' · El chaflán de la Estación comunica el portal del 2 con la clínica y el 42 de la Rambla',()=>{
    const sim=new Simulation(city),desde=rambla(31,233)
    const busca=nombre=>addressEntry(city,nombre,desde)
    const dos='Portal Avenida de la Estación 2',cuatro='Portal Avenida de la Estación 4'
    const cafe='Cafetería Portocarrero',rambla42='Portal Federico García Lorca 42'
    destinos(city,sim,desde,[[dos,'2'],[cuatro,'4'],[rambla42,'42'],[cafe,'42'],['Phonika','2'],
      ['Vitaldent Estación','2'],['La Alacena de los Sánchez','2'],['Farmacia Estación 4','4']])
    const clinica=busca('Vitaldent')
    assert.equal(busca('Chester Café').premise,clinica.premise)
    assert.notEqual(busca('Vitaldent Mediterráneo').premise,clinica.premise)
    assert.equal(busca('Centro Interdisciplinar Háblame').premise,busca(dos).premise)
    assert.equal(busca('Automóvil Club').premise,busca(cafe).premise)
    assert.ok(distance(busca('Adesso').premise.wall,rambla(30.79,271.32))<.035)
    for(const [nombre,x,z] of [[dos,359.29,226.02],[cuatro,375.44,234.56],[rambla42,336.23,239.29]]){
      const entrada=busca(nombre),t=entrada.premise
      assert.equal(t.kind,'door')
      assert.ok(distance(t.wall,[x,z])<.37,nombre)
      const ruta=accessWalk(city,entrada)
      assert.ok(ruta && distance(ruta.points.at(-1),entrada.access)<.01)
      sim.placeWalker(...ruta.points[0],heading(...ruta.points.slice(0,2)))
      follow(sim,ruta.points.slice(1))
    }
    const b=bordear(city,sim,desde,'Vitaldent Estación',[9,10],1.191)
    const altos=city.buildings.filter(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz && t.frentesCentro)
    assert.ok(altos.some(t=>t.levels===9 && t.minHeight===b.height))
    assert.ok(altos.some(t=>t.levels===11 && t.minHeight===b.height && t.holes.length===4))
    idaYVuelta(city,sim,rambla(32.344,229.688),rambla(71.728,229.688))
    const fin=rambla(32.344,264.67),quiebro=rambla(29.33,264.67)
    idaYVuelta(city,sim,rambla(32.344,229.688),fin)
    idaYVuelta(city,sim,fin,quiebro)
    idaYVuelta(city,sim,quiebro,rambla(29.33,270.18))
    const sillas=city.cafeSeats.filter(t=>distance(at(t),rambla(29.834,246.595))<1.96)
    assert.equal(sillas.length,2)
    for(const silla of sillas){
      const {stand}=silla.cafe
      assert.ok(!city.collision(...stand,.346))
      sim.placeWalker(...stand,silla.yaw)
      assert.equal(sim.nearbyBench?.seat,silla)
      assert.ok(sim.interact())
      advance(sim,1.5)
      assert.equal(sim.walker.bench?.seat,silla)
      sim.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!sim.walker.bench && distance(stand,at(sim.player))<.023)
    }
    assert.ok(sim.visit(clinica,false))
    const partida=restorable(snapshot(sim),city.map)
    sim.visit(busca(cuatro),true)
    sim.resumeFrom(partida)
    assert.ok(!sim.drive && distance(at(sim.player),clinica.access)<.05)
  })

  check(plan+' · Centro y Rambla mantienen los portales del Goiânia, las dos esquinas de Valero Rivera y la parada del 47',()=>{
    const sim=new Simulation(city),desde=rambla(-26,139)
    destinos(city,sim,desde,[
      ['Edificio Goiania','55'],['Ibercaja','55'],['Viajes Ágora','49'],['Targobank','47'],
      ['CaixaBank 43','43'],['Cajamar 45','45'],['Avalon','9'],['ANPE','9'],
      ...['5','7','9','11'].map(n=>['Calle Valero Rivera '+n,n])
    ])
    assert.equal(addressEntry(city,'Targobank',desde).premise.title,'Edificio Concordia')
    const portal=addressEntry(city,'Edificio Goiania',desde).premise
    const base=city.buildingAt(...portal.wall,.07)
    const bloque=city.buildings.find(o=>o.datum?.[0]===base.cx && o.datum[1]===base.cz)
    assert.equal(bloque.holes.length,4)
    for(const patio of bloque.holes){
      const x=patio.reduce((s,p)=>s+p[0],0)/patio.length
      const z=patio.reduce((s,p)=>s+p[1],0)/patio.length
      assert.equal(city.buildingAt(x,z,0,9),null)
      assert.equal(city.buildingAt(x,z,0,32.4),null)
    }
    for(const u of [-25.822,-26.834])idaYVuelta(city,sim,rambla(u,110.445),rambla(u,139))
    for(const u of [-27.136,-26.37])idaYVuelta(city,sim,rambla(u,147),rambla(u,179))
    for(const v of [137.38,137.75])idaYVuelta(city,sim,rambla(-67,v),rambla(-29,v+2.422))
  })

  check(plan+' · Centro y Rambla dejan los portales del 57 al 83 y las dos aceras de Terriza a pie',()=>{
    const sim=new Simulation(city)
    destinos(city,sim,rambla(-25.647,-61),[
      ['Bibabuk','57'],['Al.Cioccolato','63'],['Aural','67'],['Abanca Almería','83'],
      ...['57','63','67','75','77','83'].map(n=>['Avenida Federico García Lorca '+n,n])
    ])
    for(const u of [-26.3,-25.13]){
      idaYVuelta(city,sim,rambla(u,-26.341),rambla(u,58.232))
      idaYVuelta(city,sim,rambla(u,-89.763),rambla(u,-36.943))
    }
    const e=city.net.names.get('Calle Terriza').edges[0]
    const p=(u,v)=>offset(e.a,u,v,e.yaw-Math.PI/2)
    for(const v of [-3.61,-2.83,2.961,3.215])idaYVuelta(city,sim,p(8,v),p(141.51,v))
    const casas=['35','37','39','41','43','45','47','49','51']
    destinos(city,sim,p(133,3),[...casas.map(n=>['Calle Terriza '+n,n]),['Sanare','20'],['San Leonardo 20','20']])
    const esquina=addressEntry(city,'Sanare',p(119,3)).premise
    assert.equal(esquina.street,'Calle San Leonardo')
    assert.equal(city.buildingAt(...esquina.wall,.08),city.buildingAt(...p(138,6)))
    for(const n of [39,41,43]){
      const portal=addressEntry(city,'Terriza '+n,p(95,3)).premise
      assert.equal(city.buildingAt(...portal.wall,.08).levels,2)
    }
  })

  check(plan+' · Centro y Rambla enlazan Orberá y Santos Zárate por las dos aceras sin bordillo de San Leonardo',()=>{
    const sim=new Simulation(city),desde=[235,-32]
    destinos(city,sim,desde,[
      ['TwentyTwo','29'],['Abuela Ili','31'],['Pastelería Virgen del Mar','31'],['Confecciones Guillén','33'],
      ['Casa de la Orden','4'],...['1','2','3','4'].map(n=>['San Leonardo '+n,n])
    ])
    const calle=city.net.names.get('Calle San Leonardo').edges
    const tramos=calle.filter(e=>e.sanLeonardo)
    assert.equal(tramos.length,4)
    for(const e of tramos){
      assert.ok(e.road.oneway && !e.road.foot && !city.parking.has(e.id))
      const p=(u,v)=>offset(e.a,u,v,e.yaw-Math.PI/2)
      for(const v of [-2.489,-2.624,-2.955,3.16,3.324,3.45])idaYVuelta(city,sim,p(5.72,v),p(e.len-5.72,v))
      for(const s of [-1,1])for(const d of [0,.071,.253,.428,.882]){
        const q=p(e.len*.5,s*(e.road.width*.5+d))
        assert.ok(Math.abs(walkLevel(city,...q)-city.land.base(...q)-.013)<1e-5)
      }
    }
    const ultima=calle[4],v=offset(ultima.a,15,-2.75,ultima.yaw-Math.PI/2)
    assert.ok(walkLevel(city,...v)-city.land.base(...v)>.08)
  })

  check(plan+' · San Leonardo reserva la banda del colegio a los bancos, las farolas y los naranjos',()=>{
    const sim=new Simulation(city)
    for(const e of city.net.names.get('Calle San Leonardo').edges.filter(e=>e.sanLeonardo)){
      const banda=(v,seleccion)=>city.streetProps.filter(o=>{
        if(!seleccion(o))return false
        const x=o.x-e.a[0],z=o.z-e.a[1],u=e.dx*x+e.dz*z
        return u>0 && u<e.len && Math.abs(z*e.dx-x*e.dz-v)<.01
      })
      assert.equal(banda(2.233,o=>o.type==='lamp' && o.finish?.family==='leonardo' && o.height===6).length,3)
      assert.equal(banda(2.437,o=>o.copa==='naranjo').length,2)
      const bancos=banda(2.331,o=>o.type==='bench')
      assert.equal(bancos.length,2)
      for(const seat of bancos){
        const q=offset(at(seat),0,-.934,seat.yaw)
        assert.ok(!city.net.surface(...q,.33,true))
        sim.placeWalker(...q,seat.yaw)
        assert.equal(availableBench(sim)?.seat,seat)
        sim.interact()
        advance(sim,1.5)
        assert.equal(sim.walker.bench?.seat,seat)
        sim.interact()
        advance(sim,1.5)
        assert.ok(!sim.walker.bench && availableBench(sim)?.seat===seat)
      }
    }
  })

  check(plan+' · Los impares de San Leonardo llevan de Guillén a la esquina del Centro Láser en Terriza',()=>{
    const sim=new Simulation(city),desde=[235,-32]
    const p=(u,v)=>offset([230.35,-18.58],u,v,-.947409)
    const locales=[['Confecciones Guillén','33',10.51,-20.19],['San Leonardo 1','1',27.43,-5.54],
      ['San Leonardo 3','3',33.92,-5.85],['Abakan','5',50.22,-5.66],['San Leonardo 11','11',95.62,-5.22],
      ['Portal San Leonardo 13','13',111.94,-5.04],['Centro Láser Almería','13',117.49,-4.98]]
    destinos(city,sim,desde,locales)
    for(const [nombre,n,u,v] of locales){
      const entrada=addressEntry(city,nombre,desde),t=entrada.premise
      assert.equal(city.frontage[t.id],t)
      assert.equal(typeof t.modelo,'function')
      assert.equal(t.street,n==='33'?'Calle Rambla Obispo Orberá':'Calle San Leonardo')
      assert.ok(distance(t.wall,p(u,v))<.055,nombre)
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),entrada.access)<.02,nombre)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
    }
    const b=bordear(city,sim,desde,'Portal San Leonardo 13',[0,1],.92)
    assert.equal(b.facades.get(0)[1],addressEntry(city,'Centro Láser Almería',desde).premise)
  })

  check(plan+' · Las dos aceras de González Garbín dejan paso entre San Leonardo y Juan Lirola',()=>{
    const sim=new Simulation(city),desde=[235,-32]
    const puertas=[['Portal González Garbín 32','32'],['Portal González Garbín 28','28']]
    destinos(city,sim,desde,puertas)
    const t=addressEntry(city,'Abakan',desde).premise,b=city.buildingAt(...t.wall,.08)
    const l=contorno(b),f=frente(l,14),q=(u,v)=>offset(l[14],u,v,f.yaw)
    assert.deepEqual(b.facades.get(14),puertas.map(([nombre])=>addressEntry(city,nombre,desde).premise))
    for(const d of [.736,1.26])idaYVuelta(city,sim,q(.172,d),q(f.w-.185,d))
    const [ancha,e]=city.net.names.get('Calle González Garbín').edges.slice(-2)
    assert.equal(ancha.to,e.from)
    assert.equal(ancha.road.width,6)
    assert.ok(e.road.oneway && e.road.width<3.5 && e.to.edges.some(r=>r.sanLeonardo))
    const p=(u,v)=>offset(e.a,u,v,e.yaw-Math.PI/2)
    for(const v of [-2.445,-2.881,2.4,2.731])idaYVuelta(city,sim,p(5.781,v),p(e.len-4.611,v))
    for(const u of [10.757,27.719,44.681]){
      const pos=q(u,1.362)
      assert.ok(city.fixtures.cell(...pos).some(([x,y,z])=>distance([x,z],pos)<.02 && y>walkLevel(city,x,z)+4))
    }
  })

  check(plan+' · El ambulatorio de San Leonardo y el portal del 7 se alcanzan por dos zaguanes distintos',()=>{
    const sim=new Simulation(city),desde=[266,-83]
    const nombres=['Centro de Salud Almería Centro','Portal San Leonardo 7']
    destinos(city,sim,desde,nombres.map(t=>[t,'7']))
    const entradas=nombres.map(t=>addressEntry(city,t,desde))
    assert.equal(addressEntry(city,'Ambulatorio San Leonardo',desde).premise,entradas[0].premise)
    assert.ok(distance(...entradas.map(t=>t.premise.wall))>4.8)
    for(const entrada of entradas){
      const t=entrada.premise
      assert.equal(city.frontage[t.id],t)
      assert.equal(t.street,'Calle San Leonardo')
      const r=accessWalk(city,entrada)
      assert.ok(r && distance(r.points.at(-1),entrada.access)<.02)
      sim.placeWalker(...r.points[0],heading(...r.points.slice(0,2)))
      follow(sim,r.points.slice(1))
      const p=v=>offset(t.wall,0,v,Math.atan2(t.dz,t.dx)),q=p(.564)
      idaYVuelta(city,sim,q,p(2.611))
      const y=walkLevel(city,...q),ojo=city.belowCeiling(...q,100,y)-y
      assert.ok(ojo>2.246 && ojo<2.389)
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida)
      sim.visit(entrada,false)
      sim.resumeFrom(partida)
      assert.ok(distance(at(sim.player),q)<.21)
    }
  })

  check(plan+' · El coche pasa por cada giro permitido de San Leonardo entre Orberá y Santos Zárate',()=>{
    const tramos=city.net.names.get('Calle San Leonardo').edges.filter(e=>e.sanLeonardo)
    let pasos=0
    for(const n of [tramos[0].from,...tramos.map(e=>e.to)]){
      const vias=n.edges.filter(e=>!e.road.foot)
      const entradas=vias.filter(e=>e.to===n || !e.road.oneway)
      const salidas=vias.filter(e=>e.from===n || !e.road.oneway)
      const cerca=e=>along(n.p,e.from===n?e.b:e.a,Math.min(.5,3.54/e.len))
      for(const a of entradas)for(const b of salidas){
        if(a===b || !(a.sanLeonardo || b.sanLeonardo))continue
        const u=cerca(a),v=cerca(b)
        for(let i=0;i<=30;i++){
          const t=i/30,l=along(u,n.p,t),r=along(n.p,v,t)
          assert.ok(!carCollision(city,...along(l,r,t),heading(l,r)),a.road.name+' → '+b.road.name)
        }
        pasos++
      }
    }
    assert.equal(pasos,10)
  })

  check(plan+' · Centro y Rambla dejan abiertos los patios altos de la Compañía de María',()=>{
    const p=(u,v)=>offset([422.92,-36.96],u,v,-2.53435)
    for(const q of [p(124,-60),p(131,-35),p(131,-20)]){
      assert.equal(city.buildingAt(...q,0,2.1)?.type,'school')
      assert.equal(city.buildingAt(...q,0,7.628),null)
      assert.equal(city.buildingAt(...q,0,16.98),null)
    }
    assert.equal(city.buildingAt(...p(131,-28),0,18.75)?.levels,2)
    for(const u of [72,82,91,99,111])assert.ok(city.collision(...p(u,-4.73),.19))
  })

  check(plan+' · Centro y Rambla conservan la vuelta de los escaparates a Javier Sanz y los peldaños de la Casa Sindical',()=>{
    const sim=new Simulation(city),desde=[239,146]
    destinos(city,sim,desde,[
      ['Alain Afflelou','30'],['Café Veracruz','34'],['Tramas','38'],['Barista38','38'],
      ['Luis Gázquez','2'],['XAXO','12'],['Hortensia','25'],['Mundo de las Chuches','23'],['Javier Sanz 14','14']
    ])
    assert.equal(addressEntry(city,'Luis Gázquez',desde).premise.street,'Calle Javier Sanz')
    assert.equal(city.frontage.filter(t=>t.title==='Luis Gázquez').length,1)
    const portal=addressEntry(city,'Javier Sanz 14',desde).premise
    const b=city.buildingAt(...portal.wall,.08),f=frente(contorno(b),11)
    assert.equal(b.levels,6)
    const p=(u,v)=>offset(portal.wall,u,v,f.yaw)
    for(const u of [-1,0,1]){
      const a=p(u,3.124),q=p(u,.514)
      assert.ok(walkLevel(city,...q)-walkLevel(city,...a)>.436)
      idaYVuelta(city,sim,a,q)
    }
    for(const v of [2.043,3.216])idaYVuelta(city,sim,p(-19,v),p(25,v))
    for(const [nombre,i] of [['Luis Gázquez',5],['XAXO',1]]){
      const t=addressEntry(city,nombre,desde).premise
      const {x,z,w,yaw}=frente(contorno(city.buildingAt(...t.wall,.08)),i)
      const acera=u=>offset([x,z],u*w,1.052,yaw)
      idaYVuelta(city,sim,acera(-.489),acera(.489))
    }
  })

  check(plan+' · Centro y Rambla unen las dos alas de Artero y separan los pares de Santos Zárate de la biblioteca',()=>{
    const sim=new Simulation(city)
    const b=city.buildings.find(b=>b.artero && !b.minHeight)
    const {x,z,yaw,puerta}=b.artero
    const p=(u,v)=>offset([x,z],u,v,yaw)
    assert.equal(city.buildingAt(...puerta,.1),b)
    const principio=offset(puerta,0,3.051,yaw),fin=offset(puerta,0,.574,yaw)
    paso(city,principio,fin,true)
    assert.equal(city.stepAt(...fin),b.artero.piso)
    sim.placeWalker(...principio,heading(principio,fin))
    follow(sim,[fin])
    assert.ok(sim.viewpoint(.01).eye[1]<city.land.base(b.cx,b.cz)+b.height)
    follow(sim,[principio])
    for(const u of [9,16,20]){
      const q=p(u,-4.322)
      const alto=city.buildingAt(...q,0,6)
      assert.ok(alto?.artero && alto.minHeight===b.height)
      assert.equal(city.buildingAt(...q,0,10),null)
    }
    // Balcón abierto en primera planta, con el vidrio en ángulo detrás.
    const esquina=p(23,-2.678)
    assert.equal(city.buildingAt(...esquina),b)
    assert.equal(city.buildingAt(...esquina,0,6),null)
    const cocina=addressEntry(city,'Cocinas Élite',puerta).premise
    const finca=city.buildingAt(...cocina.wall,.12)
    assert.ok(finca && finca!==b && cocina.number==='14')
    assert.equal(cocina.street,'Calle Santos Zárate')
    const f=frente(contorno(finca),3)
    const acera=(u,v)=>offset([f.x,f.z],u-f.w*.5,v,f.yaw)
    const portales=finca.facades.get(3).filter(t=>t.kind==='door')
    assert.deepEqual(portales.map(t=>t.number),['26','24','22','20','18','16','14'])
    for(const t of portales)paso(city,acera(t.u,.411),acera(t.u,1.623),true)
    for(const [a,c] of [[p(-38,1.143),p(32,1.143)],[acera(.264,1.31),acera(f.w-.22,1.31)]]){
      paso(city,a,c,true)
      sim.placeWalker(...a,heading(a,c))
      follow(sim,[c,a])
    }
    const kiosco=addressEntry(city,'K18J',puerta)
    assert.equal(kiosco.premise.title,'Kiosco 18 de Julio')
    assert.equal(kiosco.premise.street,'Plaza de la Concordia')
    assert.equal(kiosco.premise,addressEntry(city,'Quiosco 18 de Julio',puerta).premise)
    assert.ok(sim.visit(kiosco,false) && distance(at(sim.player),kiosco.access)<.06)
    const barra=p(35.331,-3.836)
    paso(city,kiosco.access,barra,true)
    follow(sim,[barra,kiosco.access])
    assert.ok(sim.visit(kiosco,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    paso(city,p(28.753,-15.473),p(28.753,1.308),true)
  })
}
