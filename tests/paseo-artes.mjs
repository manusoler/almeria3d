import assert from 'node:assert/strict'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { distance, offset } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { districtEntry } from '../src/rincones.js'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Oliveros',vistas=['AndenArtes','GaleriaVicario','IslaArtes','Fanzine','ArtesUno','ArtesOcho','VueltaVicario']
export function checkArtes(check,city,plan){
  const titulo=plan+' · Artés de Arcos · ',calle='Calle José Artés de Arcos'
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoArtes',metros:257,fin:'VueltaVicario',vistas,
    cruces:['Calle Isla de Mallorca',calle,'Calle Ingeniero López Rodríguez']})
  paseoCapital(check,city,titulo+'Hacia Ronda · ',{barrio,ruta:'PaseoArtesRonda',metros:362,fin:'RegresoArtes',
    vistas:['HaciaRonda','ArtesOnce','PacoArtes','FerreteriaJama','RondaArtes','Iceberg','ChiclesArtes','RegresoArtes'],
    cruces:['Calle Canónigo Molina Alonso','Calle Doctor Aráez Pacheco',calle]})
  check(titulo+'El soportal del 1 permite girar a Isla de Mallorca bajo la misma torre',()=>{
    const tiendas=city.frontage.filter(t=>t.street===calle && t.number==='1')
    assert.deepEqual(tiendas.map(t=>t.title).sort(),['','Dilo','Fanzine','Labra Telecom'])
    const discos=tiendas.find(t=>t.title==='Fanzine')
    const b=city.buildingAt(...discos.wall,.14)
    assert.ok(b?.plinth && contorno(b).length===5)
    const {x,z,yaw,w}=frente(contorno(b),3)
    const p=(u,v)=>offset([x,z],u,v,yaw)
    paso(city,p(-w/2+.786,1.52),p(w/2+1.623,1.52))
    paso(city,p(w/2+1.623,1.52),p(w/2+1.623,-5.447))
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'IslaArtes'),false))
    s.target(districtEntry(barrio,'Fanzine'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),discos.arrival.access)<.172)
  })
  check(titulo+'La parada 293 permite bajar del autobús y entrar andando a los soportales',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const lugar=boardingPlaces(city).find(v=>v.platform.ref===293)
    const stop=lugar.platform,departure=stop.departures[0]
    assert.ok(s.visit({...lugar,departure},false))
    const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
    assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
    const tienda=districtEntry(barrio,'Fanzine')
    s.target(tienda)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),s.resolve(tienda).access)<.172)
  })
  check(titulo+'Los locales se buscan por rótulo y número de puerta',()=>{
    const s=new Simulation(city)
    for(const [key,nombres] of [
      ['Iceberg',['Cafetería Iceberg','Artés de Arcos 30']],
      ['PacoArtes',['Bar Don Paco','José Artés de Arcos 17','José Artés de Arcos 19']],
      ['FerreteriaJama',['Dulces Utensilios','Ferretería JAMA','Artés de Arcos 20']]
    ])for(const nombre of nombres){
      const v=s.resolve(districtEntry(barrio,key))
      assert.ok(s.visit(addressEntry(city,nombre,[0,0]),false),nombre)
      assert.ok(distance(at(s.player),v.access)<.17,nombre)
    }
  })
  check(titulo+'El GPS recupera la puerta nueva al cargar destinos anteriores a los soportales',()=>{
    for(const name of ['Fanzine','Dilo','Labra Telecom','Iceberg','Don Paco','Jama']){
      const local=city.frontage.find(t=>t.title===name && t.street===calle)
      assert.ok(local?.anterior && local.arrival,name)
      const antes=savedPremise(city,{name,p:local.anterior.p})
      assert.equal(antes?.premise.id,local.id,name)
      assert.ok(distance(antes.access,local.arrival.access)<.01,name)
    }
  })
  check(titulo+'La máquina del Iceberg mueve su propia manivela y mantiene la otra en Méndez Núñez',()=>{
    const s=new Simulation(city)
    for(const key of ['ChiclesArtes','Chicles']){
      assert.ok(beginActivity(s,activityEntry(s,key)))
      const m=s.nearbyGumballs
      assert.ok(m && city.collision(m.x,m.z,.18))
      assert.equal(m===city.chicles,key==='Chicles')
      assert.ok(s.interact())
      advance(s,.3)
      assert.ok(s.chicle.maquina===m)
      const cam=s.viewpoint(1/30,.57,750)
      assert.ok(cam.hideActor && distance([cam.eye[0],cam.eye[2]],[m.x,m.z])<1.871)
      advance(s,.166,{right:1})
      assert.ok(!s.camera.chicles)
    }
  })
}
