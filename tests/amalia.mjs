import assert from 'node:assert/strict'
import { activityEntry, activityMatches, beginActivity, starterPlans } from '../src/actividades.js'
import { vaso } from '../src/americano.js'
import { addressEntry, directory } from '../src/map-fronts.js'
import { posture } from '../src/marcha.js'
import { along, distance, mul, offset, point, pose } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { terms } from '../src/search.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { paso } from './aceras-centro.mjs'

const gap=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])))

export function checkAmalia(check,city,plan){
  const titulo=plan+' · Kiosco Amalia · '
  const vista=city.vistasBarrio.get('Centro').get('Amalia')
  check(titulo+'El buscador, el tutorial y Qué hacer llegan a la terraza de Purchena',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'Americano')
    assert.equal(item.category,'cafe')
    assert.ok(item.seat.cafe.americano && !item.seat.cafe.churro)
    const list=starterPlans(sim)
    for(const query of ['Tomar un americano','Kiosco Amalia','Kiosko Amalia','Quiosco Amalia','Puerta de Purchena']){
      const matches=activityMatches(list,terms(query),'cafe',vista.face)
      assert.ok(matches.some(a=>a.activity===item.activity),query)
    }
    const here=at(sim.player)
    for(const nombre of ['Kiosco','Kiosko','Quiosco']){
      const lugar=addressEntry(city,nombre+' Amalia',here)
      assert.deepEqual(lugar.access,vista.access)
      assert.ok(sim.visit(lugar,false) && !sim.walker.bench)
      assert.ok(sim.nearbyBench?.seat.cafe?.americano && sim.interact())
      assert.ok(sim.walker.bench?.seat.cafe.americano)
    }
    assert.equal(addressEntry(city,'Americano',here)?.corner,'Americano')
    assert.ok(beginActivity(sim,item))
    assert.ok(sim.walker.bench?.seat===item.seat)
    if(!city.survey)return
    assert.equal(addressEntry(city,'Pensión Americano',here)?.name,'Pensión Americano')
    const fichas=directory(city).filter(t=>t.name==='Quiosco Amalia')
    assert.equal(fichas.length,1)
    assert.ok(distance(fichas[0].p,vista.face)<2.1)
    const b=city.buildingAt(...vista.face)
    assert.ok(b.modelled && b.facades.get(3).includes(fichas[0].premise))
  })

  check(titulo+'Los veladores dejan paso hacia los Refugios y por el carril bici',()=>{
    const q=(u,v)=>offset(vista.face,u,v,city.survey?-.201:-.186)
    assert.ok(city.collision(...q(0,0),.32))
    for(const v of [-2.61,2.71])paso(city,q(-8,v),q(8,v),true)
    for(const u of [-3.07,3.06])paso(city,q(u,-3.129),q(u,3.151),true)
    if(!city.survey)return
    const carril=city.net.edges.filter(e=>e.road.name==='Calle de las Tiendas' &&
      e.road.cycle?.[1] && distance(e.a,vista.face)<14)
    assert.ok(carril.length>=2)
    for(const e of carril)for(const d of [0,.67,-.67]){
      const n=Math.ceil(e.len/.13)
      for(let i=0;i<=n;i++){
        const p=offset(along(e.a,e.b,i/n),e.road.width/2+1.414+d,0,e.yaw)
        assert.ok(!city.collision(...p,d?.365:.49),'Carril bici en '+p)
      }
    }
    for(const e of city.net.edges)if(e.road.name==='plaza Manuel Pérez García')paso(city,e.a,e.b)
  })

  check(titulo+'Las cuatro sillas permiten beber, dejar el vaso a medio sorbo y volver de pie',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const chairs=city.cafeSeats.filter(seat=>seat.cafe.americano)
    assert.equal(chairs.length,4)
    let ref
    for(const [i,seat] of chairs.entries()){
      const {stand,cup}=seat.cafe,frame=pose(seat.x,seat.y,seat.z,seat.yaw)
      const hz=[20,30,60,120][i]
      const tick=t=>{for(let k=0;k<Math.round(hz*t);k++)s.update(1/hz)}
      const actor=()=>{
        const p=benchActor(s.walker)
        return sitPosture(posture(p,s.time),p,s.time)
      }
      assert.ok(s.travel(...stand,false))
      assert.ok(s.nearbyBench?.seat===seat && s.interact())
      tick(3)
      assert.ok(gap(mul(frame,actor().cup),cup)<.0001)
      tick(3.4)
      const sip=actor(),right=sip.hands[1]
      assert.ok(sip.americano && !sip.churro && right.shape==='glass')
      assert.ok(sip.cup[13]>1 && sip.cup[5]<.88)
      assert.ok(gap(point(sip.cup,vaso.agarre),right.pos)<.0001)
      assert.ok(gap(point(right.grip,[0,0,0]),right.pos)<.0001)
      ref??=sip.cup
      assert.ok(gap(ref,sip.cup)<.001)
      const back=new Simulation(city)
      back.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!back.walker.bench && back.nearbyBench?.seat===seat)
      assert.ok(!city.collision(...at(back.walker),.34))
      assert.ok(s.interact())
      tick(.6)
      assert.ok(s.walker.bench?.cafe && gap(mul(frame,actor().cup),cup)<.06)
      tick(2)
      assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.01)
      assert.ok(s.nearbyBench?.seat===seat)
    }
  })
}
