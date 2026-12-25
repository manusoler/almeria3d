import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { places } from '../src/almeria.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'

function comprobarPaso(city,puntos){
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],n=Math.ceil(distance(a,b)/.147)
    let nivel=walkLevel(city,...a)
    for(let j=1;j<=n;j++){
      const q=along(a,b,j/n),y=walkLevel(city,...q)
      assert.equal(city.collision(...q,.328),null,'Paso ocupado en '+q)
      assert.ok(Math.abs(y-nivel)<.22,'Salto al pisar '+q)
      nivel=y
    }
  }
}

export function checkIntermodal(check,city,world,plan){
  const a=-.324,origen=[765.54,510.99],k=city.survey?1:.674
  const esquina=city.survey?origen:offset(origen,10.63,11.172,a)
  const punto=([u,v])=>offset(esquina,k*u,k*v,a)
  const vistas=['Intermodal','Taquillas','Darsenas','PatioIntermodal']
  check(plan+' · El vestíbulo de la Intermodal conserva sus pasajes y la fila de taxis',()=>{
    const fila=city.taxiRanks.find(t=>distance(t.p,[715.21,577])<1)
    assert.equal(fila.cars.length,3)
    for(const c of fila.cars)assert.equal(city.buildingAt(c.x,c.z,1.1),null)
    const sim=new Simulation(city)
    for(const variant of ['Reloj','Anden']){
      const lugar={...places[8],variant}
      assert.ok(sim.visit(lugar,false))
      assert.ok(distance(at(sim.player),sim.resolve(lugar).access)<.02)
    }
    if(!city.survey)return
    const b=city.buildings.find(o=>o.name==='Estación Intermodal')
    assert.ok(b.modelo)
    assert.ok([...b.facades.values()].flat().some(t=>t.title==='Café Estación'))
    for(const {a,b:q} of b.passages){
      const n=Math.ceil(distance(a,q)*4)
      for(let i=0;i<=n;i++){
        const [x,z]=along(a,q,i/n)
        assert.equal(city.buildingAt(x,z,.36),null)
      }
    }
    const paradas=city.streetProps.filter(o=>{
      if(o.type!=='busStop')return false
      const [x,z]=offset([0,0],o.x-esquina[0],o.z-esquina[1],-a)
      return x>0 && x<90 && z>0 && z<45
    })
    assert.equal(paradas.length,26)
    for(const o of paradas)assert.equal(city.buildingAt(o.x,o.z,.672),null)
  })

  check(plan+' · Las vistas de la Intermodal permiten GPS, coche y partida guardada',()=>{
    const sim=new Simulation(city)
    for(const key of vistas){
      const opcion=districtEntry('Oliveros',key),v=sim.resolve(opcion)
      assert.equal(v.key,key)
      assert.ok(sim.visit(opcion,false))
      assert.ok(distance(at(sim.player),v.access)<.02)
      assert.ok(!city.net.surface(...v.access,.313,true))
      const partida=restorable(snapshot(sim),city.map)
      const paseo=footAccess(city,v)||accessWalk(city,v)
      assert.ok(paseo && distance(paseo.points.at(-1),v.access)<.02)
      comprobarPaso(city,paseo.points)
      const desde=paseo.points[Math.floor((paseo.points.length-1)/2)]
      const ruta=sim.routeTo(v,desde)
      assert.ok(ruta && distance(ruta.points.at(-1),v.access)<.1)
      assert.ok(sim.visit(opcion,true))
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw))
      sim.resumeFrom(partida)
      assert.ok(!sim.drive && distance(at(sim.player),v.access)<.052)
    }
  })

  check(plan+' · De la plaza a las taquillas, los andenes y las dársenas a pie',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('Oliveros','Taquillas'),false))
    const camino=[[-38.16,1.31],[-14.856,1.31],[-14.856,-8.16],[-14.856,1.31],[-14.933,25.062],
      [-15.41,48.69],[-15.302,58.344],[-15.41,48.69],[-14.933,25.062],[3.425,25.062],
      [3.425,3.236],[18.793,3.236],[18.793,2.213]].map(punto)
    comprobarPaso(city,camino)
    sim.placeWalker(...camino[0],heading(camino[0],camino[1]))
    sim.resetCamera()
    follow(sim,camino)
    follow(sim,camino.reverse())
    for(const uv of [[23.657,11.584],[14.229,29.641],[42.115,46.866],[-3.8,12.41],[5.989,17.029]])
      assert.ok(city.collision(...punto(uv),.268))
    for(const uv of [[3.48,4.84],[3.49,25.08],[35.72,54.412]]){
      const q=punto(uv),y=walkLevel(city,...q)
      const bajo=city.belowCeiling(...q,Infinity,y)-y
      assert.ok(bajo>3.64 && bajo<5.68)
    }
  })

  if(city.survey)check(plan+' · Se puede bajar de las cinco líneas de la parada 292 junto a la Intermodal',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    const plaza=boardingPlaces(city).find(v=>v.platform.ref===292)
    assert.ok(plaza)
    const stop=plaza.platform
    assert.deepEqual(stop.departures.map(d=>d.line).sort((a,b)=>a-b),[1,2,19,30,31])
    for(const departure of stop.departures){
      assert.ok(sim.visit({...plaza,departure},false))
      const vehicle=sim.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(sim,{stop,departure,vehicle}))
      assert.ok(leavePassenger(sim))
      const q=at(sim.player)
      assert.ok(distance(q,plaza.p)<8 && !city.collision(...q,.36))
      for(const modo of [0,1,2]){
        sim.view=modo
        const camara=sim.viewpoint(.1)
        const [x,y,z]=camara.eye
        assert.ok(y>walkLevel(city,...q)+.88)
        assert.equal(city.buildingAt(x,z,.21),null)
        assert.notEqual(city.objectAt(x,z,.176)?.type,'busStop')
        if(modo!==2)assert.ok(!camara.hideActor,'L'+departure.line+' · vista '+modo)
      }
    }
  })
}
