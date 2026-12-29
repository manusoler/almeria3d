import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { sobreZocalo } from '../src/fincas.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Los Molinos',vista=k=>districtEntry(barrio,k)
const inicio='LaAbadia',puerta='PubAbadia',mesa='CafeAbadia',lateral='Instincion'

export function checkAbadia(check,city,plan){
  const titulo=plan+' · La Abadía · ',zona=city.vistasBarrio.get(barrio)

  check(titulo+'El buscador y el destino guardado antes de ampliar el chaflán llevan al mismo pub',()=>{
    const t=city.frontage.find(v=>v.title==='La Abadía')
    assert.ok(t && t.r-t.l>10)
    assert.equal(t.number,'28')
    assert.equal(t.street,'Calle Instinción')
    for(const texto of ['Pub La Abadia','Cafetería La Abadía','La Abadía','La Abadía Instinción 28']){
      const r=addressEntry(city,texto,[0,0])
      assert.ok(r?.access && distance(r.access,zona.get(puerta).access)<.01,texto)
    }
    const p=city.survey?[2005.419,-375.582]:t.wall
    assert.equal(savedPremise(city,{p,name:t.title})?.premise,t)
  })

  check(titulo+'De la calle a los toldos y de la puerta a la mesa sin invadir la calzada',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(vista(lateral),false))
    for(const key of [puerta,inicio,mesa,puerta,lateral]){
      s.target(vista(key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),zona.get(key).access)<.17,key)
    }
    const {seat,access}=zona.get(mesa)
    assert.ok(Math.abs(walkLevel(city,...access)-seat.y)<.047)
    assert.ok(beginActivity(s,activityEntry(s,mesa)))
    advance(s,3.83)
    assert.ok(s.walker.bench?.seat===seat && seat.cafe)
    assert.ok(s.interact())
    advance(s,3.74)
    assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328))
  })

  check(titulo+'El coche se queda en la calle y el GPS continúa entre las mesas',()=>{
    for(const key of [lateral,inicio,puerta,mesa]){
      const s=new Simulation(city)
      assert.ok(s.visit(vista(key),true) && s.drive,key)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),key)
      advance(s,.4)
      s.interact()
      advance(s,1.8)
      assert.ok(!s.drive && s.route?.guidedWalk,key)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.walker),zona.get(key).access)<.17,key)
    }
  })

  if(city.survey)check(titulo+'Instinción 28 y 30 abren las dos puertas de viviendas, separadas del pub',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(vista(puerta),false))
    for(const n of [30,28]){
      const r=addressEntry(city,'Instincion '+n,at(s.walker))
      assert.equal(r.premise.kind,'door')
      assert.equal(r.premise.number,String(n))
      assert.ok(distance(r.access,r.premise.wall)<3.05)
      s.target(r)
      assert.ok(s.route?.guidedWalk)
      const {points}=s.route
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),r.access)<.17)
    }
  })

  check(titulo+'Viviendas retranqueadas sobre el ladrillo y barandillas sólidas a ambos lados',()=>{
    const t=city.frontage.find(v=>v.title==='La Abadía')
    const b=city.blocks.cell(...t.wall).find(t=>t.plinth && t.modelo)
    const [alto]=sobreZocalo(city,b)
    assert.ok(alto?.modelo && b.height===alto.minHeight && alto.levels===4)
    for(const v of [b,alto]){
      const a=new Mesh(),l=new Mesh()
      drawBuilding(a,v,city,true)
      drawBuilding(l,v,city,false)
      assert.ok(a.count>l.count && l.count>0)
      for(const m of [a,l])for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)
        assert.ok(Number.isFinite(m.floats[i*7+j]))
    }
    const p=(u,v)=>offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
    if(!city.survey)for(const [tipo,x,z] of [['sign',-4.913,4.984],['lamp',4.752,5.128]]){
      const punto=p(x,z)
      const poste=city.features.cell(...punto).find(o=>o.type===tipo && distance(at(o),punto)<.01)
      assert.ok(poste && city.obstacles.cell(...punto).includes(poste),tipo)
    }
    for(const s of [-1,1]){
      const d=city.survey?s<0?4.887:5.262:4.217
      assert.ok(city.collision(...p(s*2.886,d),.198))
    }
    paso(city,p(.262,1.576),p(.262,city.survey?6.044:4.927),true)
  })
}
