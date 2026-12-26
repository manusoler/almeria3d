import assert from 'node:assert/strict'
import { destination, places } from '../src/almeria.js'
import { galleryEntry, otherViews } from '../src/arrivals.js'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { mallOrigin } from '../src/mall-plan.js'
import { along, angle, distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

function connected(route){
  assert.ok(route?.drive && !route.approach && route.total>0)
  assert.equal(route.points.length,route.edges.length+1)
  for(const [i,e] of route.edges.entries()){
    assert.ok(!e.road.foot && !e.road.private)
    if(e.road.oneway)assert.ok(Math.abs(angle(heading(route.points[i],route.points[i+1])-e.yaw))<.1)
  }
}

export function checkCarAccess(check,city,plan){
  check(plan+' · El GPS enlaza Padre Méndez con cada destino en coche en ambos sentidos',()=>{
    const sim=new Simulation(city)
    const avenue=places[47]
    for(const place of places){
      if(place===avenue)continue
      for(const [a,b] of [[avenue,place],[place,avenue]]){
        assert.ok(sim.visit(a,true),a.name)
        const route=sim.routeTo(sim.resolve(b))
        assert.ok(route?.drive && route.total>0,a.name+' → '+b.name)
      }
    }
  })

  check(plan+' · El GPS permite llegar y salir en coche del Mediterráneo y del tenis de Los Molinos',()=>{
    const sim=new Simulation(city)
    for(const id of [23,62]){
      const place=places[id],site=sim.resolve(place),home=places[47]
      assert.ok(sim.visit(home,true))
      sim.target(place)
      connected(sim.route)
      const end=sim.route.points.at(-1)
      assert.ok(distance(end,destination(site,true))<.1)
      sim.target(null)
      const views=otherViews(place,city,{enabled:true}).map(v=>v.place).filter(v=>!v.quickDrive)
      for(const v of [place,...views]){
        assert.ok(sim.visit(v,false))
        assert.ok(!sim.drive && distance(at(sim.car),end)<2.5)
        if(!sim.room)assert.ok(distance(at(sim.player),sim.resolve(v).access)<.1)
      }
      for(const {id:garage} of catalogue){
        sim.car.garage=garage
        assert.ok(sim.visit(place,true))
        const p=at(sim.car)
        assert.ok(distance(p,end)<2.5)
        assert.ok(!carCollision(city,...p,sim.car.yaw,null,roadBody(sim.car)))
        if(city.survey)assert.ok(distance(p,site.access)<18)
      }
      sim.target(home)
      connected(sim.route)
      assert.ok(distance(sim.route.points[0],at(sim.car))<2.5)
      sim.target(null)
    }
  })
  if(!city?.survey)return

  check(plan+' · En Orberá el coche tiene salida por San Leonardo y el GPS continúa por el paso del Apolo',()=>{
    const sim=new Simulation(city),origen=places[47]
    for(const key of ['Apolo','EMMA','MercadoOrbera']){
      const entrada=districtEntry('Centro',key),vista=sim.resolve(entrada)
      assert.ok(sim.visit(origen,true))
      const ida=sim.routeTo(vista)
      connected(ida)
      assert.ok(distance(ida.points.at(-1),vista.carAccess)<.1,key)
      const e=ida.edges.at(-1)
      assert.ok(e.orbera && e.road.oneway)
      assert.ok(e.to.edges.some(r=>r.from===e.to && r.road.name==='Calle San Leonardo' && !r.road.foot))
      for(const {id:garage} of catalogue){
        sim.car.garage=garage
        assert.ok(sim.visit(entrada,true),key)
        const p=at(sim.car),body=roadBody(sim.car)
        assert.ok(distance(p,e.b)>8 && distance(p,vista.carAccess)<2,key)
        assert.ok(!carCollision(city,...p,sim.car.yaw,null,body))
      }
      connected(sim.routeTo(sim.resolve(origen)))
      assert.equal(sim.goal?.corner,key)
      advance(sim,.3)
      assert.ok(sim.lastMetres && sim.goal)
      sim.interact()
      advance(sim,1.5)
      assert.ok(!sim.drive && sim.goal && sim.route?.guidedWalk,key)
      assert.ok(Math.abs(sim.route.total-vista.parkWalk.total)<3,key)
      assert.ok(sim.route.edges.some(t=>t.road.name==='Paso de peatones'))
      follow(sim,sim.route.points.slice(1))
      advance(sim,.3)
      assert.ok(!sim.goal && distance(at(sim.player),vista.access)<1,key)
    }
  })

  check(plan+' · En el Paseo y el Mercado se conserva el destino al bajar y se rodea el coche',()=>{
    const sim=new Simulation(city)
    for(const [id,street] of [[6,'Calle Reyes Católicos'],[14,'Calle González Garbín']]){
      const place=places[id],site=sim.resolve(place)
      for(const d of [0,-4,4]){
        assert.ok(sim.visit(place,true))
        if(d)assert.ok(sim.travel(...offset(at(sim.car),0,d,sim.car.yaw),true))
        assert.equal(sim.location.name,street)
        sim.target(place)
        advance(sim,.3)
        assert.ok(sim.lastMetres && sim.goal)
        sim.interact()
        advance(sim,1.5)
        assert.ok(!sim.drive && sim.goal && sim.route && !sim.route.drive)
        const {points,edges}=sim.route
        assert.equal(points.length,edges.length+1)
        follow(sim,points.slice(1))
        advance(sim,.3)
        assert.ok(!sim.goal && distance(at(sim.player),site.access)<1.9)
        if(id===6)assert.equal(sim.location.name,place.name)
      }
    }
  })

  check(plan+' · Solo se traslada el coche de una llegada antigua sin salida al recuperar un GPS',()=>{
    for(const [id,x,z,yaw,tour] of [[6,12.43,150.84,.077,15],[14,107.46,-104.92,-.944,1]]){
      const sim=new Simulation(city)
      const old={...snapshot(sim),drive:true,car:{x,z,yaw,lights:false},driven:428,view:2}
      const gps={place:47},access=sim.resolve(places[id]).carAccess
      for(const data of [old,{...old,gps,car:{...old.car,x:x+.01}},{...old,gps,car:{...old.car,yaw:yaw+.001}}]){
        assert.ok(!sim.resumeFrom(restorable(data,city.map)))
        assert.deepEqual(at(sim.car),at(data.car))
        assert.equal(sim.car.yaw,data.car.yaw)
        if(!data.gps){
          assert.ok(!sim.streetRecovery)
          continue
        }
        assert.deepEqual(sim.streetRecovery,access)
        sim.recover()
        assert.ok(!sim.streetRecovery && sim.route?.total>0 && !sim.car.lights)
        assert.ok(distance(at(sim.car),access)<.1)
        assert.deepEqual(snapshot(sim).gps,gps)
      }
      assert.ok(sim.resumeFrom(restorable({...old,gps},city.map)))
      assert.ok(sim.drive && !sim.car.lights && distance(at(sim.car),access)<.1)
      assert.equal(sim.view,2)
      assert.equal(sim.distanceDriven,428)
      assert.deepEqual(snapshot(sim).gps,gps)
      assert.ok(sim.route?.total>0)
      assert.ok(!sim.resumeFrom(restorable(snapshot(sim),city.map)))
      const saved=restorable({...old,gps:{tour,stop:1}},city.map)
      assert.ok(sim.resumeFrom(saved))
      assert.ok(sim.startTour(saved.tour.id,saved.tour.index))
      assert.equal(sim.goal.id,id)
      advance(sim,.3)
      assert.ok(sim.tour.index===2 && !sim.lastMetres && sim.route?.total>0)
    }
  })

  check(plan+' · La salida de Alcampo y el paso de Instinción conservan el GPS al reanudar',()=>{
    const sim=new Simulation(city),copy=new Simulation(city)
    const p=(u,v)=>offset(mallOrigin,u,v,mallOrigin[2])
    const home=places[47]
    const parking=galleryEntry(new URLSearchParams('lugar=23&vista=Parking'))
    assert.ok(sim.visit(parking,false) && sim.drive)
    assert.ok(distance(at(sim.car),p(28.63,136.708))<.03)
    sim.target(home)
    connected(sim.route)
    const turns=sim.route.turns.slice(0,2)
    assert.equal(turns.length,2)
    assert.ok(turns.every(t=>t.angle< -1.5 && t.name==='Salida de Alcampo'))
    // Un destino en el propio carril no obliga a dar la vuelta entera.
    // Al otro lado de la barrera se continúa directamente hacia la calle.
    const marker=p(28.63,108)
    const partial=sim.routeTo({p:marker})
    connected(partial)
    assert.ok(partial.total<29 && distance(partial.points.at(-1),marker)<.1)
    const outward=sim.routeTo(home,p(24.92,134.31))
    connected(outward)
    assert.ok(!outward.edges.some(e=>e.road.name==='Salida de Alcampo'))
    const resume=(list)=>{
      let before=Infinity
      for(const [a,b] of list){
        const yaw=heading(a,b)
        const n=Math.ceil(distance(a,b)/.25)
        for(let i=0;i<=n;i++){
          const q=along(a,b,i/n)
          assert.ok(!carCollision(city,...q,yaw,null,roadBody({garage:7})),String(q))
        }
        const [x,z]=along(a,b,.5)
        Object.assign(sim.car,{x,z,yaw})
        copy.resumeFrom(restorable(snapshot(sim),city.map))
        connected(copy.route)
        assert.ok(copy.drive && distance(at(copy.car),[x,z])<.01)
        assert.ok(distance(copy.route.points[0],[x,z])<.1)
        assert.ok(copy.route.total<before)
        before=copy.route.total
      }
    }
    const a=p(28.65,81.248),b=p(-27.768,81.248)
    resume([[at(sim.car),a],[a,b],[b,p(-27.768,132.15)]])
    // Partida anterior en el ramal de entrada junto a las pistas.
    assert.ok(sim.travel(2020.5,-500,true))
    connected(sim.route)
    assert.ok(sim.route.edges.some(e=>e.road.name==='Aparcamiento de Instinción'))
    resume([[[2018.62,-505.22],[2020.97,-520.11]]])
  })
}
