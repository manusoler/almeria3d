import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Casco histórico',ir=key=>districtEntry(barrio,key)
const vistas=['PuertaCastillo','Homenaje','PatioArmas','SiloCastillo','TorrePolvora','ArcosPolvora','NoriaCastillo','AdarveNoria']

export function checkCastillo(check,city,plan){
  const titulo=plan+' · Castillo cristiano · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const [x,z,a]=real?[-816.883,-164.382,.233]:[-784,-134,.131]
  const p=(u,v)=>offset([x,z],u,v,a)
  check(titulo+'El paso desde la Vela lleva al patio, la Pólvora y la Noria sin cruzar la muralla',()=>{
    for(const k of vistas){
      const v=zona.get(k)
      if(!real && k==='PuertaCastillo'){
        const n=city.net.nearest(...v.access,{walk:true,radius:.05})
        assert.equal(n?.e.road.name,'Acceso a la Alcazaba')
      }else{
        assert.ok(v?.streetWalk,k)
        const {points}=v.streetWalk
        for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
        assert.deepEqual(points.at(-1),v.access)
      }
      const s=new Simulation(city)
      assert.ok(s.visit(ir(k),true) && s.drive,k)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),k)
      assert.ok(distance(v.access,at(s.car))>75,k)
      if(k==='AdarveNoria'){
        advance(s,.4)
        s.interact()
        advance(s,1.8)
        assert.ok(!s.drive && s.route)
        follow(s,s.route.points.slice(1))
        assert.ok(distance(v.access,at(s.walker))<.17)
      }
    }
  })

  check(titulo+'De la puerta al mirador y vuelta, también al guardar a mitad de camino',()=>{
    const s=new Simulation(city),lugar=activityEntry(s,'PaseoCastillo')
    assert.ok(lugar && beginActivity(s,lugar) && s.route?.guidedWalk)
    const {points,total}=s.route
    assert.ok(total>108 && total<201,String(total))
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
    const mitad=points.findIndex(q=>distance(q,zona.get('ArcosPolvora').access)<.09)
    assert.ok(mitad>0)
    follow(s,points.slice(1,mitad+1))
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.equal(t.goal?.corner,'AdarveNoria')
    assert.ok(t.route?.guidedWalk)
    follow(t,t.route.points.slice(1))
    assert.ok(!t.goal && distance(at(t.player),points.at(-1))<.17)
    for(const k of ['ArcosPolvora','SiloCastillo','PatioArmas','Homenaje','PuertaCastillo']){
      t.target(ir(k))
      assert.ok(t.route?.guidedWalk,k)
      follow(t,t.route.points.slice(1))
      assert.ok(!t.goal && distance(at(t.player),zona.get(k).access)<.17,k)
    }
  })

  check(titulo+'La cámara cabe entre los arcos y el fondo de la galería de la Pólvora',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(ir('ArcosPolvora'),false))
    for(const aspecto of [16/9,9/16]){
      const {eye:[x,y,z]}=s.viewpoint(.3,aspecto)
      assert.ok(distance([x,z],at(s.walker))<1.9)
      assert.ok(!city.buildingAt(x,z,.1,y-city.land.height(x,z)))
    }
  })

  check(titulo+'Las puertas, el brocal, la reja del silo y la escalera se pueden distinguir al caminar',()=>{
    const [u,v]=real?[10.126,13.808]:[19.67,15.981]
    paso(city,p(u-6,v),p(u+6,v))
    for(const d of [-3.6,3.6])assert.ok(city.collision(...p(u+.69,v+d),.281))
    const brocal=real?p(-16.117,12.198):p(-11.729,12.46)
    assert.equal(city.collision(...brocal,.24),'prop')
    const silo=real?p(-26.561,17.891):p(-29.237,18.733)
    assert.ok(!city.collision(...silo,.36))
    const eje=real?p(-24.92,5.017):p(-35.164,5.84)
    const cota=x=>walkLevel(city,...offset(eje,x,.927,a-.387))
    const base=cota(4.643)
    for(let i=0;i<28;i++)assert.ok(Math.abs(cota(4.206-(i+.5)*.327)-base-(i+1)*4.578/28)<.009)
    assert.ok(Math.abs(cota(-7)-base-4.578)<.009)
    const s=new Simulation(city)
    assert.ok(s.visit(ir('AdarveNoria'),false))
    advance(s,.76)
    assert.ok(distance(at(s.walker),zona.get('AdarveNoria').access)<.07)
  })
}
