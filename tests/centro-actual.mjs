import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { places } from '../src/almeria.js'
import { bikeStations } from '../src/bicicleta.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { orbera, rambla } from '../src/ejes-centro.js'
import { altoRambla, ejeJuegos, juegosRambla } from '../src/ejes-rambla.js'
import { footAccess } from '../src/enlaces-pie.js'
import { roadMesh } from '../src/ground.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, heading, inside, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { AirCamera, airStart, roofLevel } from '../src/panoramas.js'
import { restorable, snapshot } from '../src/partida.js'
import { isPaseo, nivelPaseo, sobrePlataforma } from '../src/paseo.js'
import { parkingPoints } from '../src/patinetes.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { checkAcerasCentro, paso } from './aceras-centro.mjs'

const comunes=[
  ['Centro','CompaniaMaria Orbera Apolo EMMA FuentePurchena Amalia TenorIribarne Diputacion NavarroRodrigo ReyesCatolicos Educador Banesto Ficus Hacienda CasinoCultural FuenteCircular'],
  ['Altamira','LaSalle'],['Oliveros','CeliaVinas Jesuitinas Telamones Prevision Pakyta']
]
const incluidas=[
  ['Centro','Obelisco SantosZarate MercadoOrbera AguilarCampoo NaveMercado CirculoMercantil Canillo JuanLeal'],
  ['Centro','MendezNunez SanNicolas TaxiOrbera TaxiTamayo RelojPaseo CasaSindical CasaNavarro28 Almericentro CasaLangle GranAvenida'],
  ['Altamira','FuenteSalle CentenarioSalle PlazaRambla Artero Concordia PabellonSalle'],
  ['Barrio Alto','CascadaLateral'],
  ['Oliveros','CeliaRambla MiradorRambla Gamberro FuenteJesutina CaridadUniversal HermanosMachado PlazaVillaespesa Aplauso'],
  ['Las Almadrabillas','CascadaVelas Pueblos']]

export function checkCentroActual(check,city,world,plan){
  check(plan+' · Centro a pie desde Purchena hasta la Circular, con cinco fuentes enrasadas',()=>{
    const edges=city.net.names.get('Paseo de Almería').edges
    const paseo=edges.filter(e=>e.paseo)
    assert.ok(paseo.reduce((d,e)=>d+e.len,0)>650)
    for(const e of paseo){
      assert.ok(isPaseo(e.road) && e.road.foot && !city.parking.has(e.id))
      for(const u of [-1.37,0,1.37])paso(city,offset(e.a,u,0,e.yaw),offset(e.b,u,0,e.yaw))
    }
    if(city.survey){
      const ramal=edges.find(e=>e.a[1]>530)
      assert.ok(ramal && !ramal.road.foot && !isPaseo(ramal.road))
    }
    const fuentes=city.fountains.filter(({x,z})=>x>0 && x<105 && z> -185 && z<527)
    assert.equal(fuentes.length,5)
    for(const {x,z} of fuentes){
      assert.ok(walkLevel(city,x,z)>city.land.base(x,z))
      paso(city,[x,z-1.42],[x,z+1.42])
    }
  })

  check(plan+' · Reyes Católicos se recorre a pie en ambos sentidos y conserva el tramo de tráfico',()=>{
    const calle=city.net.names.get(city.survey?'Calle Reyes Católicos':'Calle de Reyes Católicos')
    const paseo=calle.edges.filter(e=>e.plataforma)
    assert.ok(paseo.reduce((d,e)=>d+e.len,0)>192)
    const calzada=calle.edges.find(e=>!e.road.foot)
    const fin=paseo.at(-1).b
    assert.ok(calzada && calzada.len>90 && (fin===calzada.a || fin===calzada.b))
    for(const e of paseo){
      assert.ok(e.reyes && e.road.foot && !city.parking.has(e.id))
      for(const u of [-1.141,0,1.141])paso(city,offset(e.a,u,0,e.yaw),offset(e.b,u,0,e.yaw))
      const p=along(e.a,e.b,.5)
      assert.ok(sobrePlataforma(e,...p))
      assert.ok(Math.abs(walkLevel(city,...p)-city.land.base(...p)-nivelPaseo)<.001)
    }
    const sim=new Simulation(city),puntos=[paseo[0].a,...paseo.map(e=>e.b)]
    for(const ruta of [puntos,puntos.slice().reverse()]){
      sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
      follow(sim,ruta.slice(1))
    }
  })

  check(plan+' · Centro y Rambla conservan la llegada en la acera, la cámara y la partida',()=>{
    const sim=new Simulation(city)
    for(const [barrio,keys] of city.survey?comunes.concat(incluidas):comunes){
      for(const key of keys.split(' ')){
        const vista=city.vistasBarrio.get(barrio)?.get(key)
        assert.ok(vista,key)
        const item=districtEntry(barrio,key)
        assert.ok(sim.visit(item,false),key)
        assert.ok(!city.net.surface(...vista.access,.33,true),key)
        const ojo=sim.viewpoint(.01).eye
        assert.ok(distance(vista.access,[ojo[0],ojo[2]])>2.546,key)
        const destino=sim.resolve(item),ruta=footAccess(city,destino)||accessWalk(city,destino)
        assert.ok(ruta && distance(ruta.points.at(-1),vista.access)<.02,key)
        const guardado=restorable(snapshot(sim),city.map)
        assert.ok(guardado && sim.visit(item,true),key)
        assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),key)
        sim.resumeFrom(guardado)
        assert.ok(!sim.drive && distance(at(sim.player),vista.access)<.052,key)
      }
    }
  })

  check(plan+' · Centro y Rambla distinguen los colegios de sus quioscos al buscar por nombre',()=>{
    for(const [key,nombres] of [
      ['CompaniaMaria',['Compañía de María','Colegio de la Compañía de María']],
      ['LaSalle',['La Salle','Colegio La Salle']],
      ['CeliaVinas',['Celia Viñas','Instituto Celia Viñas']],
      ['Jesuitinas',['Jesuitinas','Jesutina','Stella Maris','Colegio Stella Maris']]
    ])for(const nombre of nombres)assert.equal(addressEntry(city,nombre,[249,342])?.key,key,nombre)
    if(city.survey){
      assert.equal(addressEntry(city,'Prensa Stella Maris',[248,344]).name,'Quiosco de prensa')
      assert.equal(addressEntry(city,'Kiosco La Salle',[410,86]).name,'Quiosco Carmen Palenzuela')
      assert.equal(addressEntry(city,'Quiosco La Salle',[410,86]).name,'Quiosco Carmen Palenzuela')
      assert.equal(addressEntry(city,'Recarga bonobús La Salle',[410,86]).name,'Quiosco de Surbús')
    }
  })

  check(plan+' · Centro y Rambla encuadran los colegios desde el aire sin cambiar de acera al bajar',()=>{
    const sim=new Simulation(city)
    for(const [barrio,key,punto] of [
      ['Centro','CompaniaMaria',[301.443,-16.065]],['Altamira','LaSalle',[462.995,90.345]],
      ['Oliveros','CeliaVinas',[260.892,225.344]],['Oliveros','Jesuitinas',[311.437,362.939]]
    ]){
      const entrada=sim.resolve(districtEntry(barrio,key))
      const antes=snapshot(sim)
      const camara=new AirCamera(city,airStart(sim,entrada),sim.hour)
      const {eye,target}=camara.viewpoint()
      assert.equal(!!entrada.panorama,!!city.survey,key)
      assert.ok(distance([target[0],target[2]],city.survey?punto:entrada.access)<.15,key)
      assert.ok(eye[1]>roofLevel(city,eye[0],eye[2]))
      camara.orbit=true
      camara.step(.2,{})
      assert.equal(camara.moved,false)
      assert.deepEqual(snapshot(sim),antes)
      assert.ok(sim.visit(entrada,false) && distance(entrada.access,at(sim.player))<.05,key)
    }
  })

  check(plan+' · Centro y Rambla conservan las cuatro fachadas escolares y los límites de las fincas al cambiar de detalle',()=>{
    const escuelas=city.survey?[[295.35,-9.72],[439.42,55.52],[259.74,229.11],[281,359.3]]:
      [[272.15,-123.04],[402.21,69.21],[193.93,213.03],[253.32,330.18]]
    for(const [x,z] of escuelas){
      const b=city.blocks.cell(x,z).find(t=>!t.minHeight && Math.hypot(t.cx-x,t.cz-z)<.27)
      assert.ok(b?.modelo,[x,z].join())
    }
    const m=new Mesh()
    for(const b of city.buildings){
      if(!b.frentesCentro && !(b.modelo && b.cx> -35 && b.cx<585 && b.cz> -452 && b.cz<515))continue
      for(const detalle of [false,true]){
        m.clear()
        // Verificar que en cada nivel se dibuja el alzado asignado.
        // Una oficina puede tener, además, un modelo público por defecto.
        const pendientes=new Set()
        const frentesCentro=b.frentesCentro?.map((dibuja,k)=>{
          if(typeof dibuja!=='function')return dibuja
          pendientes.add(k)
          return datos=>{
            pendientes.delete(datos.i)
            dibuja(datos)
          }
        })
        drawBuilding(m,frentesCentro?{...b,frentesCentro}:b,city,detalle)
        assert.equal(pendientes.size,0,'Fachadas omitidas en '+[b.cx,b.cz]+', lados '+[...pendientes])
        assert.ok(m.n && m.count && m.data().indices.every(i=>i<m.n))
        // Dejar margen para aleros y cuerpos volados. Detectar también
        // piezas con dimensiones erróneas aunque sus vértices sean finitos.
        const a=m.floats,y=city.land.base(...(b.datum||[b.cx,b.cz]))
        for(let i=0;i<m.n*7;i+=7){
          if(!Number.isFinite(a[i]+a[i+1]+a[i+2]+a[i+5]+a[i+6]) ||
            a[i+1]<y-24 || a[i+1]>y+b.height+45 ||
            a[i]<b.x0-8 || a[i]>b.x1+8 || a[i+2]<b.z0-8 || a[i+2]>b.z1+8)
            assert.fail('Vértice fuera de la finca en '+[b.cx,b.cz])
        }
      }
    }
    assert.ok(city.buildings.filter(b=>b.frentesCentro).length>100)
  })

  check(plan+' · Centro y Rambla abren el zaguán de la Diputación y conservan la calle ante los miradores',()=>{
    const b=city.buildings.find(o=>o.palacio)
    assert.ok(b?.modelo)
    if(city.survey){
      const t=city.buildings.find(o=>o.datum?.[0]===b.cx && o.datum[1]===b.cz)
      assert.ok(t?.modelo && t.minHeight===b.height && t.holes?.length)
    }
    const f=frente(b.palacio.perfil,2),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    paso(city,p(-f.w*.5,1.353),p(f.w*.5,1.353))
    const sim=new Simulation(city)
    for(const u of [0,.632,-.632]){
      const calle=p(u,2.489),cancela=p(u,-3.527)
      paso(city,calle,cancela)
      assert.ok(city.buildingAt(...p(u,-4.271)))
      assert.ok(walkLevel(city,...cancela)>walkLevel(city,...calle)+1.2)
      sim.placeWalker(...calle,heading(calle,cancela))
      follow(sim,[cancela,calle])
    }
  })

  check(plan+' · Centro y Rambla conectan la escalera de la EMMA con la rampa bajo el teclado',()=>{
    const b=city.buildings.find(o=>o.escuela)
    assert.ok(b?.modelo)
    const {p,s,y}=b.escuela,sim=new Simulation(city)
    const suelo=(x,d)=>walkLevel(city,...p(x,d))
    for(let i=0;i<6;i++)assert.ok(Math.abs(suelo(.15,.193+i*.393)-y-(i+1)*.153*s)<.012)
    const techo=city.belowCeiling(...p(6.43,2.638),y+9,suelo(6.43,2.638))
    assert.ok(techo>suelo(6.43,2.638)+1.721 && techo<y+4.22)
    assert.ok(city.collision(...p(5.049,1.127),.2))
    assert.ok(city.collision(...p(9.328,.137),.2))
    assert.ok(suelo(11.856,8.05)<suelo(11.856,4.114)-.39)
    const ruta=[p(-.648,-2.564),p(-.648,5.451),p(-.648,2.646),p(11.856,2.646),
      p(11.856,9.554),p(14.891,9.554),p(14.891,-1.824)]
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
    sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
  })

  check(plan+' · El jardín del Museo Doña Pakyta tiene acceso por la rampa, la escalera y el portón posterior',()=>{
    const sim=new Simulation(city)
    const f=city.buildings.find(o=>o.montoya && !o.minHeight).montoya
    const p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    const inicio=city.vistasBarrio.get('Oliveros').get('Pakyta').access
    const portal=p(-4.021,-2.861)
    assert.ok(walkLevel(city,...portal)>walkLevel(city,...inicio)+.25)
    paso(city,p(-16,11.917),p(10.612,12.107))
    for(const ruta of [
      [inicio,p(-14.673,11.512),p(-14.673,1.12),p(-4.021,1.107),portal],
      [inicio,p(-12.978,11.542),p(-12.968,4.971),p(-4.021,4.994),portal],
      [p(0,-33.95),p(0,-12.297)],
      [p(7.448,-31.424),p(7.448,-30.01),p(0,-30.01),p(0,-12.297)]
    ]){
      for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i])
      sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
      follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
    }
  })

  if(!city.survey)return
  check(plan+' · Centro y Rambla apoyan las ocho pistas escolares y sus porterías sobre los patios',()=>{
    // Centros, orientaciones y longitudes de las pistas en la ortofoto,
    // por el orden Compañía de María, La Salle, Celia Viñas y Stella Maris.
    for(const [x,z,giro,largo] of [
      [264.448,-35.338,.631,28],[364.84,-30.019,.685,30.196],[378.219,-20.24,.685,30.196],
      [445.987,103.218,2.067,37.628],[260.183,188.605,1.676,27.761],
      [330.851,359.898,2.059,37.772],[317.427,388.636,2.059,35.312],[300.592,405.775,2.059,25.818]
    ]){
      const p=v=>offset([x,z],0,v,giro),y=walkLevel(city,x,z)
      assert.ok(Math.abs(y-city.land.base(x,z)-.04)<.001)
      paso(city,p(-largo*.5),p(largo*.5))
      for(const s of [-1,1]){
        assert.equal(walkLevel(city,...p(s*8)),y)
        assert.ok(city.buildingAt(...p(s*(largo*.5+1.303)))?.monument)
      }
    }
  })

  check(plan+' · Centro y Rambla conectan las aulas del Stella Maris con el patio y conservan la calle del gimnasio',()=>{
    const sim=new Simulation(city),aulas=contorno(city.buildingAt(281,359.3))
    const f=frente(aulas,16),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    const g=frente(aulas,10),salida=d=>offset([g.x,g.z],1.823,d,g.yaw)
    const patio=salida(5.18),puerta=salida(.448)
    assert.ok(Math.abs(walkLevel(city,...puerta)-city.land.base(f.x,f.z))<.01)
    assert.ok(walkLevel(city,...puerta)>walkLevel(city,...patio)+1)
    paso(city,patio,puerta,true)
    paso(city,p(-20,-21),p(17,-21),true)
    sim.placeWalker(...patio,heading(patio,puerta))
    follow(sim,[puerta,patio])
    for(const pos of [[-24.46,-18.439],[-6.183,-35.738],[28.793,-69.726],[34.481,-69.726]])
      assert.ok(city.buildingAt(...p(...pos))?.monument,pos.join())
    const gym=city.buildingAt(350.9,419.5)
    const arriba=city.buildings.find(o=>o.datum?.[0]===gym.cx && o.datum[1]===gym.cz)
    assert.ok(gym.plinth && arriba.modelo && arriba.minHeight===gym.height)
    assert.ok(arriba.height>8 && arriba.height<9 && city.buildingAt(322,430.1).height<4)
    const calle=frente(contorno(gym),2)
    const acera=s=>offset([calle.x,calle.z],s*(calle.w/2-.01),1.176,calle.yaw)
    paso(city,acera(-1),acera(1),true)
    sim.placeWalker(...acera(-1),calle.yaw+Math.PI/2)
    follow(sim,[acera(1),acera(-1)])
  })

  check(plan+' · Oliveros enlaza la tapia de las Jesuitinas con las escaleras y la rampa de Hermanos Machado',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([372.58,385.91],u,v,1.42399735)
    const f=frente(contorno(city.buildingAt(359.76,437.73)),0)
    const d=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    const sede=addressEntry(city,'Hermanos Machado 27',p(-8,5))
    assert.equal(sede.key,'HermanosMachado')
    assert.equal(addressEntry(city,'Diputación Hermanos Machado',sede.access).key,sede.key)
    assert.equal(addressEntry(city,'Diputación',sede.access).key,'Diputacion')
    assert.ok(city.buildingAt(...p(0,8.85),.19)?.monument)
    const plazas=city.net.names.get('Calle General Moscardó').edges.find(e=>e.dz>0).reservas
    assert.ok(plazas.some(b=>b.depth>4.5 && b.end-b.start>26))
    const y=walkLevel(city,...d(1,4.38))
    for(let i=0;i<6;i++)assert.ok(Math.abs(walkLevel(city,...d(1,3.605-i*.322))-y-(i+1)*.157)<.014)
    assert.ok(city.collision(...d(0,2.447),.17))
    assert.ok(city.belowCeiling(...d(1.11,1.317),y+9,y+1)<y+4.416)
    const ruta=[p(-34,5.174),p(-13,5.298),p(.2,6.316),p(13.199,8.79),p(17.71,9.316),
      p(47.17,9.127),p(58,8.773),p(63.955,8.793),sede.access,d(1.11,4.873),d(1.11,.963),d(9.281,.963)]
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
    paso(city,d(-8.144,4.878),d(7.514,4.878),true)
    sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
  })

  check(plan+' · Centro y Rambla unen las aceras de Eguilior y Javier Sanz por fuera de la verja',()=>{
    const a=[250.457,168.742],b=[244.736,172.363]
    paso(city,a,b,true)
    for(const p of [a,along(a,b,.5),b]){
      assert.ok(Math.abs(walkLevel(city,...p)-city.land.base(...p)-.046)<.001,p.join())
    }
  })

  check(plan+' · Centro y Rambla rodean el chaflán de La Salle entre Surbús y la parada de Gregorio Marañón',()=>{
    const p=(u,v)=>offset([435.05,53.155],u,v,2.052772)
    const camino=[p(6,1.775),p(45.72,1.775),p(54.64,-6.837),p(54.64,-65.532)]
    for(let i=1;i<camino.length;i++){
      const a=camino[i-1],b=camino[i]
      paso(city,a,b,true)
      for(let j=0;j<=60;j++){
        const q=along(a,b,j/60)
        assert.ok(walkLevel(city,...q)-city.land.base(...q)>.037,q.join())
      }
    }
    const sim=new Simulation(city)
    sim.placeWalker(...camino[0],heading(camino[0],camino[1]))
    follow(sim,[...camino.slice(1),...camino.slice(0,-1).reverse()])
    for(const sitio of [p(24.79,-.245),p(49.117,-3.824),p(53.42,-36.8)]){
      assert.ok(city.buildingAt(...sitio,.15)?.monument)
    }
    assert.ok(city.buildingAt(419.63,86.44)?.modelo)
  })

  check(plan+' · Centro y Rambla enlazan las aulas de La Salle con la pista y sitúan las canastas en las bandas',()=>{
    const p=(u,v)=>offset([435.05,53.155],u,v,2.052772)
    const pista=(u,v)=>p(...offset([39.29,-32.897],u,v,.014))
    for(const s of [-1,1]){
      for(const v of [-9.435,9.435]){
        assert.ok(city.buildingAt(...pista(s*13.06,v),.116)?.monument)
        paso(city,pista(0,v),pista(s*12.138,v))
      }
      const fondo=city.buildingAt(...pista(0,s*20.117),.032)
      assert.ok(fondo?.monument && Math.abs(fondo.height-2.127)<.01)
    }
    const entrada=p(24.62,-1.12),arriba=p(24.62,-44.12),pie=p(24.62,-50.34)
    paso(city,entrada,arriba)
    paso(city,arriba,pie)
    assert.ok(walkLevel(city,...arriba)-walkLevel(city,...pie)>1.57)
    const sim=new Simulation(city)
    sim.placeWalker(...entrada,heading(entrada,pie))
    follow(sim,[pie,entrada])
  })

  check(plan+' · Centro y Rambla dejan abiertos los patios escolares a ambas distancias',()=>{
    const m=new Mesh()
    // Proyectar también las tejas, galerías y aristas. La huella por sí
    // sola no detecta un faldón que tape el patio al verlo desde arriba.
    const punto=i=>[m.floats[i*7],m.floats[i*7+2]]
    const cubre=(x,z)=>{
      for(let j=0;j<m.count;j+=3){
        const a=m.indices[j],b=m.indices[j+1],c=m.indices[j+2]
        if(inside(x,z,[punto(a),punto(b),punto(c)]))return true
      }
      return false
    }
    for(const [x,z,patios] of [
      [298.06,-14.82,[[282.47,-13.83],[301.84,.33]]],
      [478.56,95.1,[[457.62,66.09],[484.21,80]]],
      [238.8,235.6,[[256.41,220.18],[252.08,240.36]]],
      [277.13,357.18,[[291.63,368.15]]]
    ]){
      const b=city.buildingAt(x,z)
      assert.ok(b?.modelo,[x,z].join())
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(cubre(x,z))
        for(const patio of patios){
          assert.ok(!city.buildingAt(...patio,.37),patio.join())
          assert.ok(!cubre(...patio),patio.join())
        }
      }
    }
  })

  check(plan+' · Reyes Católicos deja paso entre el banco, los bolardos y el umbral de San Nicolás',()=>{
    const b=city.blocks.cell(116.88,287.58).find(t=>t.name==='Iglesia de San Nicolás')
    const f=frente(contorno(b),3),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
    const objeto=(u,v)=>city.streetProps.find(t=>distance(at(t),p(u,v))<.095)
    assert.equal(objeto(3.39,1.97)?.finish?.family,'reyes')
    assert.equal(objeto(-4.92,1.95)?.copa,'bola')
    for(const [u,v] of [[-1.79,2.13],[1.59,2.08]])assert.ok(city.collision(...p(u,v),.133))
    const puerta=p(0,.468),calzada=p(0,4.611)
    paso(city,p(-10,1.02),p(10,1.02))
    paso(city,calzada,puerta)
    assert.ok(walkLevel(city,...puerta)>walkLevel(city,...p(0,1.02))+.118)
    const sim=new Simulation(city)
    sim.placeWalker(...calzada,heading(calzada,puerta))
    follow(sim,[puerta,calzada])
  })

  check(plan+' · Centro y Rambla mantienen los escaparates a la altura de la acera en las cuestas',()=>{
    const m=new Mesh(),materiales=[M.showcase,M.grocers,M.workshops,M.services]
    // Los desniveles de Tamayo, Gerona y el Paseo dejaban estos
    // paños sin vitrinas, incluso en la vista más cercana.
    for(const [x,z,i] of [[-17.48,374.51,6],[-1.9,456.18,0],[97.95,254.46,10],
      [387.75,-2.92,0],[409.31,-149.46,2],[104.5,313.06,5]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 && !t.minHeight)
      const f=frente(contorno(b),i)
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        const alturas=[]
        for(let k=0;k<m.n;k++){
          if(!materiales.includes(m.bytes[k*STRIDE+15]))continue
          const [u,y,v]=m.floats.subarray(k*7,k*7+3)
          const [a,d]=offset([0,0],u-f.x,v-f.z,-f.yaw)
          if(Math.abs(a)<f.w/2 && d>0 && d<.24)alturas.push(y-city.land.base(u,v))
        }
        assert.ok(alturas.length>=8 && Math.min(...alturas)<.28 && Math.max(...alturas)>2,[x,z].join())
      }
    }
  })

  check(plan+' · Centro y Rambla enlazan los escaparates del Paseo con la acera y la dirección de cada local',()=>{
    const sim=new Simulation(city)
    for(const [nombre,numero] of [['Plaza Suizos',4],['Pepco',5],['PrimaPrix',7],['HO Paseo de Almería',9],
      ['Primor',9],['Soloptical',11],['El Ganso',17],['Carrefour Market',18],['Scalpers',19],
      ['Joyería León',20],['Óptica Universitaria',21],['Druni',22],['Cosentino City',23],['Mango',27],
      ['Adolfo Domínguez',29],['Calzedonia',31],['Intimissimi',31],['Popeyes',33],['Benedetum',73]]){
      const entrada=addressEntry(city,nombre,[52,45]),t=entrada?.premise
      assert.equal(t?.title,nombre)
      assert.equal(t.number,String(numero))
      assert.equal(t.street,'Paseo de Almería')
      assert.equal(city.frontage[t.id],t)
      assert.ok(city.buildingAt(...t.wall,.045) && !city.collision(...entrada.access,.334),nombre)
      assert.ok(sim.visit(entrada,false) && distance(at(sim.player),entrada.access)<.054,nombre)
      assert.ok(accessWalk(city,entrada),nombre)
    }
    assert.equal(addressEntry(city,'Stradivarius',[99,405]).name,'Benedetum')
    assert.equal(addressEntry(city,'Antigua Joyería Miras',[43,0]).name,'El Ganso')
  })

  check(plan+' · Centro y Rambla cierran las dos parcelas sin tapar las aceras del Paseo y Navarro Rodrigo',()=>{
    const m=new Mesh(),esquina=city.buildingAt(61,38),obra=city.buildingAt(4,6)
    assert.equal(obra.type,'construction')
    assert.equal(esquina.facades.get(0)[0].title,'Cosentino City')
    for(const [b,i] of [[esquina,0],[esquina,1],[obra,0],[obra,2]]){
      const f=frente(contorno(b),i),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
      const d=f.w/2-.157
      paso(city,p(-d,1.108),p(d,1.108),true)
      assert.ok(city.collision(...p(0,.1),.333))
      for(const detalle of [false,true]){
        m.clear()
        drawBuilding(m,b,city,detalle)
        // La valla metálica coincide con el tope de obra en ambas calles.
        // En el número 23 el vidrio debe llegar a la línea del escaparate.
        let frenteVisible=0
        const material=b===obra?M.metal:M.glass
        for(let j=0;j<m.count;j+=3){
          if(m.bytes[m.indices[j]*STRIDE+15]!==material)continue
          const centro=k=>(m.floats[m.indices[j]*7+k]+m.floats[m.indices[j+1]*7+k]+m.floats[m.indices[j+2]*7+k])/3
          const x=centro(0),y=centro(1),z=centro(2)
          const [u,v]=offset([0,0],x-f.x,z-f.z,-f.yaw)
          if(Math.abs(u)<d && v>0 && v<.4 && y<city.land.base(x,z)+3.7)frenteVisible++
        }
        assert.ok(frenteVisible>=2,[b.type,i,detalle].join())
      }
    }
  })

  check(plan+' · Centro y Rambla enlazan las dos oficinas de General Tamayo y el reloj del Paseo',()=>{
    const busca=n=>addressEntry(city,'Paseo de Almería '+n,[80,334])
    const banco=busca(65),caja=busca(69)
    assert.equal(banco.name,'Banco Santander')
    assert.equal(caja.name,'Unicaja Banco')
    for(const {access,premise:t} of [banco,caja]){
      const frente=offset(t.wall,0,.68,Math.atan2(t.dz,t.dx))
      paso(city,access,frente)
      assert.ok(city.buildingAt(...t.wall,.08))
    }
    const {wall,dx,dz}=banco.premise,p=(u,v)=>offset(wall,u,v,Math.atan2(dz,dx))
    const sim=new Simulation(city)
    const ruta=[p(0,.676),p(0,4.17),p(13.875,4.17),[95.029,337.828]]
    paso(city,p(-10.49,4.118),p(10.667,4.118))
    sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
    const esquina=city.vistasBarrio.get('Centro').get('RelojPaseo').face
    const agujas=world.hands.filter(t=>distance(at(t),esquina)<.5)
    assert.equal(agujas.length,2)
    assert.notEqual(agujas[0].minute,agujas[1].minute)
    assert.ok(agujas.every(h=>h.y>city.land.base(...esquina)+24))
  })

  check(plan+' · Los taxis de Orberá y General Tamayo salen de la fila y llegan a la Rambla',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.quality=0
    for(const key of ['TaxiOrbera','TaxiTamayo']){
      assert.ok(sim.visit(districtEntry('Centro',key),false))
      const rango=city.taxiRanks.find(r=>distance(r.p,at(sim.player))<8)
      assert.ok(rango?.post && rango.cars.length===2,key)
      assert.equal(sim.interact(),'taxi',key)
      const taxi=sim.taxiRank
      assert.equal(taxi,rango.cars[0])
      const junto=offset(at(taxi),key==='TaxiOrbera'?3.996:2.017,-5.326,taxi.yaw)
      paso(city,junto,offset(junto,0,13.787,taxi.yaw))
      assert.ok(sim.bookTaxi(places[5]))
      const fin=sim.passenger.route.points.at(-1),v=sim.passenger.vehicle
      let salio=false
      for(let i=0;i<2400 && sim.passenger;i++){
        sim.update(1/24,{brake:true})
        if(v.odometer>11 && v.odometer<16){
          assert.ok(v.y-city.land.base(v.x,v.z)<.061)
          salio=true
        }
      }
      assert.ok(salio && !sim.passenger && !taxi.departed,key)
      assert.ok(distance(at(sim.player),fin)<15)
    }
  })

  check(plan+' · Gerona y Obispo Orberá conservan un paso libre junto a las motos',()=>{
    const motos=city.streetProps.filter(p=>p.type==='moto')
    for(const [calle,d] of [['Calle Gerona',6.144],['Calle Rambla Obispo Orberá',8.881]]){
      const e=city.net.names.get(calle).edges.find(e=>e.reservas?.some(b=>b.motos))
      const b=city.parking.get(e.id).find(b=>b.motos)
      assert.ok(!e.road.foot && b.start>=0 && b.end<=e.len)
      const punto=(x,y)=>offset(e.a,b.s*x,-y,e.yaw)
      paso(city,punto(d,b.start),punto(d,b.end))
      const centro=punto((e.road.width+b.depth)/2,(b.start+b.end)/2)
      const fila=motos.filter(o=>distance(centro,at(o))<(b.end-b.start)/2)
      assert.ok(fila.length>5 && fila.length<b.motos)
      for(const o of fila){
        assert.ok(!city.net.surface(o.x,o.z,.953,true))
        assert.ok(city.collision(o.x,o.z,.237))
        assert.ok(Math.abs(walkLevel(city,o.x,o.z)-o.y)<.045)
      }
    }
  })

  check(plan+' · Centro y Rambla comunican las cuatro puertas del mercado y su anillo peatonal',()=>{
    const sim=new Simulation(city),plaza=sim.resolve(places[14])
    const h=city.halls.find(o=>o.name==='Mercado Central')
    assert.ok(h.w>35 && h.d>19 && h.sin<0 && h.cos>.99)
    const p=(u,v)=>offset([h.x,h.z],u,v,Math.atan2(h.sin,h.cos))
    assert.ok(distance(plaza.access,p(-48.378,-2.537))<.1)
    const llegada=footAccess(city,plaza)
    assert.deepEqual(llegada.points.at(-1),plaza.access)
    paso(city,llegada.points[0],plaza.access)
    const anillo=city.net.edges.filter(e=>e.ulpiano)
    assert.equal(anillo.length,7)
    for(const e of anillo)paso(city,e.a,e.b)
    for(const ruta of [
      [p(-92,.231),plaza.access,p(0,0),p(42.59,0)],
      [p(-.476,-48.258),p(0,0),p(-1.322,32.62)]
    ]){
      for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i],true)
      sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
      follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))
    }
    for(const [x,z] of [[0,0],[-26,0],[24,0],[0,17],[0,-17]])
      assert.equal(walkLevel(city,...p(x,z)),h.y+h.floor)
    for(const s of [-1,1]){
      for(const x of [-21,16])assert.ok(city.buildingAt(...p(x,s*19.331)))
      for(const z of [-8,10])assert.ok(city.buildingAt(...p(34.15*s,z),1))
    }
  })

  check(plan+' · Centro y Rambla apoyan los aparcabicis de Purchena y las Velas en las losas de las plazas',()=>{
    const sim=new Simulation(city)
    for(const [x,z,n,calle] of [[5.93,-161.07,4,'Puerta de Purchena'],[84.55,593.55,6,'Avenida Reina Regente']]){
      const cerca=p=>distance([x,z],p)<3.6
      const soportes=city.streetProps.filter(o=>o.type==='bikeStand' && cerca(at(o)))
      assert.equal(soportes.length,n,calle)
      for(const o of soportes){
        assert.equal(o.y,city.stepAt(o.x,o.z))
        assert.ok(!city.net.surface(o.x,o.z,.316))
      }
      for(const lista of [bikeStations(city),parkingPoints(city)]){
        const parada=lista.find(t=>cerca(t.face))
        assert.equal(parada.street,calle)
        assert.ok(city.stepAt(...parada.access)!=null && !city.net.surface(...parada.access,.328,true))
        assert.ok(sim.visit(parada,false) && sim.interact())
        if(parada.dock!=null)assert.equal(sim.scooter?.dock,parada.dock)
        else assert.equal(sim.bike?.home,parada.bikeId)
        sim.recover()
      }
    }
  })

  check(plan+' · Centro y Rambla recuperan el préstamo por su soporte al restaurar las dos filas',()=>{
    const sim=new Simulation(city)
    const parada=bikeStations(city).find(t=>distance(t.face,[84.55,593.55])<3)
    assert.ok(sim.visit(parada,false) && sim.interact())
    for(let i=0;i<64;i++)sim.update(1/30,{forward:1})
    const archivo=snapshot(sim)
    const reabrir=(home,x,z)=>{
      const s=new Simulation(city)
      s.resumeFrom(restorable({...archivo,bike:{home,x,z,lights:false}},city.map))
      return s
    }
    // Los dos primeros préstamos usaban el mismo índice en dos
    // ediciones del mapa. La posición distingue las distintas filas.
    for(const [id,x,z,a,b] of [[116,83.913,594.663,83.913,594.663],
      [116,180.638,-61.789,182.636,-61.001],[117,182.489,-63.933,180.339,-62.657],
      [377,545.36,-295.003,546.169,-294.728],[435,59.645,-28.738,59.645,-28.738]]){
      const s=reabrir(id,x,z)
      assert.ok(s.bike && !s.bike.lights && s.bike.speed===0)
      assert.ok(distance(at(city.bicycles[s.bike.home]),[a,b])<.1)
      assert.ok(distance(at(s.player),at(sim.player))<.035)
    }
    assert.ok(!reabrir(116,80,500).bike)
  })

  check(plan+' · Centro y Rambla conservan el portal y el aparcabicis de Aguilar de Campoo',()=>{
    const joya=addressEntry(city,'Joyería Regente',[46,-36]).premise
    const portal=addressEntry(city,'Aguilar de Campoo 1',[57,-36])
    assert.equal(joya.number,'15')
    assert.equal(portal.premise.kind,'door')
    assert.equal(portal.premise.number,'1')
    assert.ok(typeof joya.modelo==='function' && typeof portal.premise.modelo==='function')
    assert.equal(city.buildingAt(...joya.wall,.04),city.buildingAt(...portal.premise.wall,.04))
    for(const nombre of ['Sfera','Sephora']){
      const local=addressEntry(city,nombre,[43,-14]).premise
      assert.equal(local.street,'Paseo de Almería')
      assert.equal(local.number,'17')
      assert.equal(typeof local.modelo,'function')
      assert.ok(local.dz>.97 && local.wall[0]<46)
    }
    const fila=city.streetProps.filter(o=>o.type==='bikeStand' && distance(at(o),[60.38,-29.3])<2)
    assert.equal(fila.length,3)
    for(const o of fila)assert.equal(o.y,walkLevel(city,o.x,o.z))
    const sim=new Simulation(city)
    assert.ok(sim.visit(portal,false))
    assert.ok(distance(at(sim.player),portal.access)<.054)
  })

  check(plan+' · Juan Leal deja paso desde la taberna hasta el pasillo del Mercado Central',()=>{
    const t=addressEntry(city,'El Quinto Toro',[126,22]).premise
    assert.equal(t.street,'Calle Juan Leal')
    assert.equal(t.number,'6')
    assert.equal(typeof t.modelo,'function')
    assert.equal(t.toneles.length,2)
    assert.ok(city.net.names.get(t.street).edges.every(e=>e.road.enlosado))
    const sim=new Simulation(city),inicio=city.vistasBarrio.get('Centro').get('JuanLeal').access
    const {x,z}=city.halls.find(h=>h.name==='Mercado Central')
    const ruta=[inicio,[121.68,-8.603],[124.62,-11.694],[x,z]]
    for(let i=1;i<ruta.length;i++)paso(city,ruta[i-1],ruta[i])
    sim.placeWalker(...inicio,heading(inicio,ruta[1]))
    follow(sim,ruta.slice(1).concat(ruta.slice(0,-1).reverse()))

    // Enfrente de la taberna, el paso se estrecha entre las mesas y
    // el bordillo a medida que se baja hacia Navarro Rodrigo.
    const palacio=city.buildings.find(o=>o.palacio).palacio
    const f=frente(palacio.perfil,0)
    const a=offset([f.x,f.z],-12.219,2.464,f.yaw),b=offset([f.x,f.z],19.953,1.427,f.yaw)
    paso(city,a,b,true)
    sim.placeWalker(...a,heading(a,b))
    follow(sim,[b,a])
  })

  check(plan+' · Centro y Rambla conservan la posición de cada comercio al recortar los chaflanes',()=>{
    for(const b of city.buildings)if(b.palacio || b.frentesCentro){
      for(const [i,fila] of b.facades||[]){
        const {x,z,w,yaw}=frente(contorno(b),i)
        let fin=0
        for(const t of fila){
          const centro=offset([x,z],(t.l+t.r-w)/2,0,yaw)
          assert.ok(t.l>=fin && t.r<=w+.001 && t.r>t.l,t.title)
          assert.ok(distance(t.wall,centro)<.001,t.title)
          assert.equal(city.frontage[t.id],t)
          fin=t.r
        }
      }
    }
    const busca=nombre=>addressEntry(city,nombre,[127,232])
    const banco=busca('Banco Sabadell'),tienda=busca('Javier Cañizares · Ceremonia')
    assert.equal(banco.premise.street,'Calle Rueda López')
    assert.equal(banco.premise.number,'8')
    assert.equal(tienda.premise.number,'29')
    assert.equal(busca('Protocolo Novios').premise,tienda.premise)
    for(const t of [banco,tienda]){
      assert.equal(typeof t.premise.modelo,'function')
      assert.ok(!city.collision(...t.access,.332))
    }
    assert.ok(city.net.names.get('Calle Rueda López').edges.some(e=>e.rueda && !e.road.foot))
    for(const name of ['Zaragoza','Minero','Padre Santaella','Méndez Núñez']){
      const bordes=city.net.names.get('Calle '+name).edges.filter(e=>e.bocacalleReyes)
      assert.ok(bordes.length && bordes.every(e=>e.road.foot && e.anden>=4),name)
    }
  })

  check(plan+' · Reyes Católicos mantiene las dos aceras comerciales del cruce con Zaragoza',()=>{
    const tiendas=city.frontage.filter(t=>t.street==='Calle Reyes Católicos')
    const nombres=['Coosy','Lola Casademunt','Koko a nails','Quality Hogar','Rool Polo Club','Halcón Viajes','Tíbora']
    const acera=nombres.map((nombre,i)=>{
      const {premise:t,access}=addressEntry(city,nombre,[136.42,78.84])
      assert.equal(tiendas.filter(p=>p.title===nombre).length,1)
      assert.equal(t.number,i===6?'15':i===5?'16':'12',nombre)
      assert.equal(t,city.frontage[t.id])
      assert.equal(typeof t.modelo,'function')
      assert.ok(!city.collision(...access,.316),nombre)
      return t
    })
    const puerta=tiendas.find(t=>t.kind==='door' && t.number==='12')
    assert.equal(typeof puerta.modelo,'function')
    assert.ok(acera[3].r<puerta.l && acera[4].l>puerta.r)
    assert.ok(acera.slice(0,-1).every(t=>t.dz<-.97) && acera.at(-1).dz>.97)
    const b=city.buildings.find(o=>o.name==='Iglesia de San Nicolás' && o.modelo)
    const f=frente(contorno(b),3),p=d=>offset([f.x,f.z],0,d,f.yaw)
    paso(city,p(.387),p(1.923))
    assert.ok(walkLevel(city,...p(.387))>walkLevel(city,...p(.987))+.099)
  })

  check(plan+' · Reyes Católicos conserva el directorio, el chaflán y el umbral del número 28',()=>{
    const busca=nombre=>addressEntry(city,nombre,[144,151])
    const bodega=busca('Bodega Reyes Católicos')
    assert.equal(bodega.premise.number,'28')
    assert.equal(busca('La Tahona').premise,bodega.premise)
    const tienda=busca('Tuctuc')
    assert.ok(Math.abs(tienda.premise.dx)>.45 && Math.abs(tienda.premise.dz)>.45)
    const libreria=busca('Librería Picasso')
    assert.equal(libreria.premise.number,'18')
    const moda=busca('Spagnolo'),cafe=busca('Chamberí')
    // Dos comercios comparten el 25. Desde el cruce se llega primero
    // al café, desde el escaparate de moda a Spagnolo.
    assert.equal(cafe.premise,busca('Reyes Católicos 25').premise)
    for(const entrada of [moda,cafe]){
      assert.equal(entrada.premise.number,'25')
      assert.equal(entrada.premise,addressEntry(city,'Reyes Católicos 25',entrada.premise.wall).premise)
    }
    const entrada=city.frontage.find(t=>t.street==='Calle Reyes Católicos' && t.kind==='door' && t.number==='28')
    for(const t of [tienda.premise,libreria.premise,moda.premise,cafe.premise,bodega.premise,entrada,busca('Bingo Reyes Católicos').premise]){
      assert.equal(typeof t.modelo,'function')
      assert.equal(city.frontage[t.id],t)
      const punto=v=>offset(t.wall,0,v,Math.atan2(t.dz,t.dx))
      assert.ok(city.buildingAt(...punto(-.13)))
      paso(city,punto(.433),punto(1.614))
    }
  })

  check(plan+' · La salida de la Diputación llega a González Garbín sin atravesar el Paseo',()=>{
    const vuelta=city.net.route([156.18,36.16],[226.2,-92.96],true)
    assert.ok(vuelta && !vuelta.approach)
    assert.ok(vuelta.edges.every(e=>!e.road.foot && !isPaseo(e.road)))
    for(const nombre of ['Calle García Alix','Calle Juan Lirola']){
      const salida=vuelta.edges.filter(e=>e.road.name===nombre)
      assert.ok(salida.length && salida.every(e=>e.road.private && e.road.oneway && e.road.enlosado))
    }
    assert.ok(city.net.names.get('Calle Juan Lirola').edges.some(e=>e.road.foot))
  })

  check(plan+' · Centro y Rambla mantienen los escaparates asociados a sus locales y el paso por delante',()=>{
    for(const [nombre,calle] of [['Cajamar','Puerta de Purchena'],['La Dulce Alianza','Paseo de Almería'],
      ['Parrilla Pasaje','Calle Rueda López']]){
      const local=city.frontage.find(t=>t.title===nombre && t.street===calle)
      assert.equal(typeof local?.modelo,'function',nombre)
      const frente=u=>offset(local.wall,u,1.76,Math.atan2(local.dz,local.dx))
      const fin=(local.r-local.l)*.5
      paso(city,frente(-fin),frente(fin))
    }
    const fila=city.streetProps.filter(t=>t.poda && t.copa==='ficus' && t.x<110)
    const luces=fila.filter(t=>t.garland)
    assert.ok(luces.length>64 && Math.abs(2*luces.length-fila.length)<=2)
  })

  check(plan+' · Centro y Rambla conservan un itinerario continuo ante los cuatro colegios y las paradas',()=>{
    const sim=new Simulation(city)
    for(const [x,z,i,j,desde,hasta,v] of [
      [295.35,-9.72,3,3,-52.095,52.98,1.663],
      [439.42,55.52,6,0,-59.13,52.4,2.77],
      [259.74,229.11,4,4,-29,29,1.121],
      [281,359.3,16,16,-89.5,37.31,2.13]
    ]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.26)
      const p=contorno(b),f=frente([p[i],p[(j+1)%p.length]],0)
      const [a,c]=[desde,hasta].map(u=>offset([f.x,f.z],u,v,f.yaw))
      paso(city,a,c)
      sim.placeWalker(...a,heading(a,c))
      follow(sim,[c,a])
    }
  })

  check(plan+' · Centro y Rambla sitúan los quioscos junto a los colegios y fuera de la calzada',()=>{
    const sim=new Simulation(city)
    for(const [nombre,x,z] of [['Pipas calientes',391.71,48.51],['ONCE La Salle',407.49,91.97],
      ['Recarga bonobús',412.68,82.3],['Prensa Stella Maris',248.98,342.6]]){
      const local=addressEntry(city,nombre,[x,z]),t=local.premise
      assert.equal(t.street,'Avenida Federico García Lorca')
      assert.ok(city.buildingAt(...t.wall,.05)?.modelo && distance(t.wall,[x,z])<1.17,nombre)
      assert.ok(!city.collision(...local.access,.34) && !city.net.surface(...local.access,.334,true))
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06)
      assert.ok(sim.visit(local,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    }
    paso(city,rambla(1.47,368),rambla(1.47,401))
  })

  check(plan+' · Centro y Rambla conectan las aceras de López Neyra y del 80 con el paso de Canga Argüelles',()=>{
    const sim=new Simulation(city)
    const camino=[rambla(69.52,-25.72),rambla(30.61,-25.72),rambla(30.61,-69.52),rambla(69.52,-69.52)]
    for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i],true)
    sim.placeWalker(...camino[0],heading(camino[0],camino[1]))
    follow(sim,[...camino.slice(1),...camino.slice(0,-1).reverse()])
    const {e,t}=city.net.nearest(...rambla(30.61,-76.08),{drive:true,radius:1})
    assert.equal(e.road.name,'Calle Doctor Giménez Canga-Argüelles')
    assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.1))
    const otra=rambla(30.61,-84.97)
    paso(city,camino[2],otra)
    sim.placeWalker(...camino[2],heading(camino[2],otra))
    follow(sim,[otra,camino[2]])
    for(const [u,v] of [[37.56,-40.29],[41.73,-44.45]]){
      paso(city,rambla(30.61,v),rambla(u,v),true)
      const p=rambla(u,v)
      assert.ok(walkLevel(city,...p)>city.land.base(...p)+.036)
    }
    for(const [nombre,numero,u,v] of [['Tristán Peluqueros','1',38.76,-26.81],
      ['Centro Inmobiliaria','1',54.32,-26.97],['Flame','80',38.39,-39.8],
      ['Calle Profesor López Neyra 1','1',49.27,-26.92],['Avenida Federico García Lorca 80','80',42.69,-43.98],
      ['Calle Doctor Giménez Canga-Argüelles 2','2',51.54,-67.7]]){
      const p=rambla(u,v),local=addressEntry(city,nombre,p)
      assert.equal(local?.premise?.number,numero,nombre)
      assert.ok(local.premise.modelo && distance(local.premise.wall,p)<.15,nombre)
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06,nombre)
      assert.ok(sim.visit(local,true) && !carCollision(city,sim.car.x,sim.car.z,sim.car.yaw),nombre)
    }
  })

  check(plan+' · Centro y Rambla apoyan los miradores de López Neyra y retranquean el ático de la antigua Sevillana',()=>{
    const apoyo=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15)
    const b=apoyo(483,-4.76),alto=apoyo(499.7,-28.7)
    for(const [x,z] of [[470.01,-13.03],[489.11,3.17],[476.98,-3.14],[468.95,-7.33],[482.55,-4.31]]){
      const t=apoyo(x,z)
      assert.deepEqual(t.datum,[b.cx,b.cz])
      assert.ok(t.minHeight===b.height && t.levels===4 && t.frentesCentro.some(f=>typeof f==='function'))
    }
    const atico=city.buildings.find(t=>t.datum?.[0]===alto.cx && t.datum[1]===alto.cz)
    assert.ok(alto.plinth && alto.levels===6 && atico.levels===2)
    assert.equal(atico.minHeight,alto.height)
    assert.ok(inside(...rambla(35,-62),alto.points) && !inside(...rambla(35,-62),atico.points))
    assert.ok(inside(...rambla(38,-62),atico.points))
  })

  checkAcerasCentro(check,city,plan)

  check(plan+' · Centro y Rambla dejan paso a ambos lados de los juegos y entre las pérgolas y la cascada',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset(juegosRambla,ejeJuegos(v)+u,v,juegosRambla[2])
    const q=(u,v)=>offset(altoRambla,u,v,altoRambla[2])
    for(const v of [-25.85,13.45,36.16,60.826])paso(city,p(-7,v),p(7,v),true)
    const vias=[-7,7].map(u=>Array.from({length:17},(_,j)=>p(u,-40+7.25*j)))
    vias.push([q(11.4,57),q(13.7,22.94)],[q(13.78,8),q(11.35,-14)],[q(16.826,-15.86),q(16.554,-27.9)])
    for(const via of vias){
      for(let j=1;j<via.length;j++)paso(city,via[j-1],via[j],true)
      sim.placeWalker(...via[0],heading(via[0],via[1]))
      follow(sim,via.slice(1).concat(via.slice(0,-1).reverse()))
    }
    for(const punto of [q(19,-16),q(21.3,-50),q(7,-84),q(-.62,72.11),
      offset(juegosRambla,-6.25,67.684,juegosRambla[2])])assert.ok(city.collision(...punto,.33))
  })

  check(plan+' · Centro y Rambla dejan la acera de los pares de Orberá libre hasta Navarro Rodrigo',()=>{
    const sim=new Simulation(city)
    const a=orbera(198,8.429),c=orbera(289.226,8.429)
    paso(city,a,c)
    paso(city,orbera(213,9.724),orbera(283,9.724))
    for(const [numero,u] of [['24',218],['26',233.88],['28',251.61],['30',268.71]]){
      const portal=city.frontage.find(t=>t.street==='Calle Rambla Obispo Orberá' && t.number===numero && t.kind==='door')
      assert.ok(portal && distance(portal.wall,orbera(u,10.43))<.108,numero)
      const p=orbera(u,9.762)
      assert.ok(walkLevel(city,...p)>city.land.base(...p)+.082)
      paso(city,orbera(u,6.6),p)
    }
    for(const [nombre,numero] of [['Deportes Blanes','26'],['Calzados EVA','30'],['Navarro Rodrigo 25','25']]){
      const tienda=addressEntry(city,nombre,c)
      assert.equal(tienda.premise.number,numero)
      assert.ok(!city.collision(...tienda.access,.336))
      assert.ok(city.buildingAt(...tienda.premise.wall,.037))
    }
    sim.placeWalker(...a,heading(a,c))
    follow(sim,[c,a])
  })

  check(plan+' · Centro y Rambla abren los quioscos por el lado peatonal de Orberá',()=>{
    const sim=new Simulation(city)
    for(const [nombre,u] of [['Troyano',63.387],['Quiosco Flores de Boda',157.877],['Las Llaves',209.694],['Tararí',307.896]]){
      const local=addressEntry(city,nombre,orbera(u,5)),t=local.premise
      assert.equal(t.street,'Calle Rambla Obispo Orberá')
      assert.ok(city.buildingAt(...t.wall,.05)?.type==='kiosk')
      const p=(u,v)=>offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
      paso(city,p(-3,1.136),p(3,1.136))
      assert.ok(sim.visit(local,false) && distance(at(sim.player),local.access)<.06)
      assert.ok(!city.net.surface(...local.access,.34,true))
      if(nombre==='Troyano'){
        const agujas=world.hands.filter(t=>distance(at(t),p(0,.204))<.035)
        assert.equal(agujas.length,2)
        assert.notEqual(agujas[0].minute,agujas[1].minute)
      }
    }
    paso(city,orbera(18.5,8.35),orbera(94,8.35))
    paso(city,orbera(300,8.67),orbera(333,8.67))
  })

  check(plan+' · Centro y Rambla separan las bocacalles peatonales y los tres cruces enrasados del Paseo',()=>{
    const sim=new Simulation(city)
    const paseo=city.net.names.get('Paseo de Almería').edges.filter(e=>e.paseo)
    for(const p of [[39.56,51.29],[41.2,64.27]]){
      const e=city.net.nearest(...p,{drive:true,radius:20})
      assert.ok(e && e.d>15)
      paso(city,p,e.e.b)
    }
    const cruces=paseo.map(e=>e.from).filter(n=>n.edges.filter(e=>!e.road.foot).length===2)
    assert.deepEqual(cruces.map(n=>n.p),[[60.74,219.13],[76.37,341.21],[86.29,421.73]])
    for(const n of cruces){
      const p=n.p
      assert.ok(sim.travel(...p,true))
      const rasante=city.land.base(...p)+nivelPaseo
      assert.ok(Math.abs(sim.car.y-rasante)<.014)
      const m=new Mesh()
      roadMesh(city,n.edges.filter(e=>!e.road.foot).map(e=>({e,start:0,end:e.len})),true,m)
      const a=m.floats
      for(let i=0;i<m.n*7;i+=7){
        const x=a[i],z=a[i+2]
        if(paseo.some(e=>sobrePlataforma(e,x,z,-.2)))assert.ok(a[i+1]<city.land.base(x,z)+nivelPaseo+.02)
      }
    }
    for(const e of paseo){
      assert.ok(sim.travel(...e.a,false))
      assert.ok(!paseo.some(q=>sobrePlataforma(q,sim.car.x,sim.car.z,2.4)))
    }
  })

  check(plan+' · Centro y Rambla permiten subir al Celia Viñas por Javier Sanz y volver por la rampa',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([238.49,228.015],u,v,1.67560503)
    const camino=[p(0,3.911),p(0,1.563),p(3.706,1.563),p(3.706,.733),p(12.418,.733)]
    for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i])
    assert.ok(walkLevel(city,...camino[1])>walkLevel(city,...camino[0])+.51)
    const acera=[p(-66.5,1.476),p(-13.572,1.476),p(-11.594,3.913),p(12.273,3.913),p(14.035,1.396),p(29.248,1.396)]
    for(let i=1;i<acera.length;i++)paso(city,acera[i-1],acera[i],true)
    for(const ruta of [camino,acera]){
      for(const puntos of [ruta,ruta.slice().reverse()]){
        sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
        follow(sim,puntos.slice(1))
      }
    }
  })

  check(plan+' · Centro y Rambla enlazan las losas de la Circular con Previsión sin cubrir Gerona',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([77.35,502.18],u,v,-.813715715)
    const camino=[p(0,4.181),p(0,1.116),p(5.128,1.116)]
    paso(city,p(-4.75,3.911),p(7,3.911))
    for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i])
    assert.ok(walkLevel(city,...camino[1])>walkLevel(city,...camino[0])+.51)
    for(const ruta of [camino,camino.slice().reverse()]){
      sim.placeWalker(...ruta[0],heading(ruta[0],ruta[1]))
      follow(sim,ruta.slice(1))
    }
    const e=city.net.names.get('Calle Gerona').edges.find(e=>e.a[0]>86)
    const borde=e.road.width/2-.16
    for(const u of [-borde,0,borde])for(let i=.13;i<e.len;i+=.306){
      const q=offset(e.a,u,-i,e.yaw)
      assert.ok(walkLevel(city,...q)<city.land.base(...q)+.04)
    }
  })

  check(plan+' · Centro y Rambla dejan libres las entradas de Purchena y las sillas de las terrazas',()=>{
    const sim=new Simulation(city)
    const punto=city.entrances.get(2).access
    paso(city,punto,[15,-150])
    paso(city,city.vistasBarrio.get('Centro').get('Canillo').access,[15,-150])
    paso(city,[9.25,-177.58],[41.4,-152.196])
    paso(city,[118.56,-60.94],[155.88,-65.33])
    paso(city,[26.4,-138.11],[34.28,-145.127])
    paso(city,[34.28,-145.127],[45.66,-143.558])
    for(const [x,z,radio,n] of [[31,-143,18,6],[9,-126,6,2],[73,-139,18,6],[57,322,18,6],[129,189,25,10],[277,277,11,6],
      [552,-376,15,8],[481,-177,13,6],[132,15,13,6],[192.3,278.2,6,4],[202.3,285.2,4,2],[230,275,7,4],[...rambla(30.56,138.3),7,4],[462.8,456.3,8,6]]){
      const mesas=city.cafeSeats.filter(t=>Math.hypot(t.x-x,t.z-z)<radio)
      assert.equal(mesas.length,n)
      for(const asiento of mesas){
        const {stand}=asiento.cafe
        assert.ok(!city.collision(...stand,.346))
        assert.ok(Math.abs(walkLevel(city,...stand)-asiento.y)<.105)
        sim.placeWalker(...stand,asiento.yaw)
        assert.equal(sim.nearbyBench?.seat,asiento)
        assert.ok(sim.interact())
        for(let i=0;i<60;i++)sim.update(1/30)
        assert.equal(sim.walker.bench?.seat,asiento)
        sim.resumeFrom(restorable(snapshot(sim),city.map))
        assert.ok(!sim.walker.bench && distance(stand,at(sim.player))<.023)
      }
    }
  })

  check(plan+' · Centro y Rambla conservan la terraza del Círculo y los dos accesos al teatro',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([60.345,321.59],u,v,-1.68636574525)
    for(const u of [-9.292,-8.106,-7.007,7.014,8.106,9.238])paso(city,p(u,1.161),p(u,-3.546))
    const a=p(-8.106,1.365),b=p(-8.106,-3.54),c=p(8.106,-3.54),d=p(8.106,1.365)
    paso(city,b,c)
    paso(city,a,d)
    sim.placeWalker(...a,heading(a,b))
    follow(sim,[b,c,d])
    const teatro=city.rooms.get(districtRooms.theatre)
    assert.equal(teatro.doors.length,2)
    for(const [x,z,,giro] of teatro.doors){
      assert.ok(!city.collision(x,z,.353))
      sim.placeWalker(x,z,giro)
      assert.equal(sim.doorway,teatro)
      assert.ok(sim.interact() && sim.room===teatro)
      assert.ok(sim.interact() && !sim.room && !city.collision(...at(sim.player),.353))
    }
  })

  check(plan+' · Centro y Rambla permiten rodear las fuentes y bajar del mirador por las dos escaleras y la rampa',()=>{
    const sim=new Simulation(city)
    for(const p of [[418.69,11.16],[205.55,408.58]])assert.ok(city.collision(...p,.33))
    assert.ok(city.collision(397.97,31.97,.33))
    for(const u of [-3.23,3.23])paso(city,rambla(u,24),rambla(u,81))
    for(const u of [-26,-26.44])paso(city,rambla(u,-155),rambla(u,59))
    for(const u of [-2.273,-.622,1.889])paso(city,rambla(u,108.2),rambla(u,216.91),true)
    for(const v of [122.63,162.148,201.286])paso(city,rambla(-10.507,v),rambla(9.685,v),true)
    for(const u of [.683,1.914])paso(city,rambla(u,309.04),rambla(u,327))
    for(const u of [-7,7])paso(city,rambla(u,448),rambla(u,486))
    for(const u of [-7.49,-4.5,6.909]){
      const a=rambla(u,245),b=rambla(u,317)
      paso(city,a,b)
      assert.ok(walkLevel(city,...a)>walkLevel(city,...b)+2)
      sim.placeWalker(...a,heading(a,b))
      follow(sim,[b,a])
    }
  })

  check(plan+' · Centro y Rambla dejan los pasos junto al obelisco y entre las cascadas de las Velas',()=>{
    const p=(u,v)=>offset([106.34,593.48],u,v,Math.atan(.514))
    for(const v of [0,47,63,73,96,115])assert.ok(city.collision(...p(0,v),.33))
    for(const s of [-1,1]){
      paso(city,p(s*6.912,-38),p(s*6.912,39))
      paso(city,p(s*13.39,40),p(s*13.39,71))
      paso(city,p(s*11.225,105),p(s*11.225,126))
    }
    paso(city,p(-13.39,68.488),p(13.39,68.488))
    paso(city,p(-17.25,102.331),p(17.25,102.331))
    paso(city,p(9.81,92.64),p(15.06,94.89))
    paso(city,p(34.56,-36.002),p(34.56,44.683))
    paso(city,p(-18.733,-17.638),p(-21.872,5.642))
    paso(city,p(-21.872,5.642),p(-23.515,60.361))
  })
}
