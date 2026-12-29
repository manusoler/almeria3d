import assert from 'node:assert/strict'
import { dibujarBoda, lluviaBurlo } from '../src/boda-burlo.js'
import { distance, offset, pose } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { People } from '../src/people.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Regiones Devastadas'
export function checkBoda(check,city,plan){
  const titulo=plan+' · San Isidro Labrador · '
  check(titulo+'El campanario queda a la izquierda y el paso del atrio sigue libre',()=>{
    const {centro,torre,giro,actores}=city.bodaBurlo
    const [u]=offset([0,0],torre[0]-centro[0],torre[1]-centro[1],-giro)
    assert.ok(u< -13 && u> -21)
    if(city.survey)assert.ok(distance(torre,[1164.3,-483.95])<.6)
    assert.ok(city.collision(...torre,.33) && !city.net.surface(...torre,.36,true))
    const visitas=city.vistasBarrio.get(barrio)
    assert.deepEqual(visitas.get('TorreBurlo').face,torre)
    assert.ok(distance(visitas.get('BodaBurlo').face,centro)<.45)
    assert.equal(actores.length,6)
    for(const {x,z} of actores)assert.ok(city.collision(x,z,.124) && !city.net.surface(x,z,.18,true))
    paso(city,visitas.get('BodaBurlo').access,centro,true)
    paso(city,visitas.get('AtrioBurlo').access,centro,true)
    if(!city.survey)paso(city,[1179,-477],[1178,-481.82])
  })
  check(titulo+'Se puede llegar desde la torre, guardar junto a la boda y volver a la plaza',()=>{
    let s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'TorreBurlo'),false))
    for(const key of ['BodaBurlo','BancoBurlo']){
      const destino=districtEntry(barrio,key)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(distance(at(t.player),s.resolve(destino).access)<.18,key)
      s=t
    }
  })
  check(titulo+'El arroz parte de la mano, sube sobre los novios y cae por gravedad',()=>{
    const p=city.bodaBurlo.actores.find(a=>a.tipo==='invitado')
    const m=pose(0,0,0)
    const granos=t=>lluviaBurlo(p,m,[0,-2],t)
    assert.equal(granos(-.01).length,0)
    const a=granos(0)[0],b=granos(.4)[0],c=granos(.8)[0]
    assert.ok(a[13]>1.45 && b[13]>2.21 && c[13]<b[13] && b[14]<a[14])
    assert.ok(Math.abs((a[13]-2*b[13]+c[13])/.16+9.81)<.001)
    assert.equal(granos(1.37).length,0)
  })
  check(titulo+'La segunda cámara repite la escena sin adelantarla ni subir más mallas',()=>{
    let n=0
    const gente=new People({upload:m=>{n++;return m}},true)
    const figuras=gente.build()
    while(gente.rigs.length<10)figuras.next()
    const {centro:[x,z]}=city.bodaBurlo
    const toma=(dx,t)=>{
      const items=[],eye=gente.eye=[x+dx,city.land.base(x,z)+1.6,z+3]
      dibujarBoda(items,gente,city,{eye},t)
      for(const {mesh,model} of items)assert.ok(mesh && model.every(Number.isFinite))
      return items.filter(o=>o.mesh===gente.trajesBoda?.arroz).map(o=>o.model)
    }
    assert.equal(toma(100,0).length,0)
    assert.ok(!gente.trajesBoda)
    const a=toma(0,0),b=toma(0,.27),subidas=n
    assert.ok(a.length>0 && b.length>0)
    assert.notDeepEqual(a[0],b[0])
    assert.deepEqual(toma(2,0),a)
    assert.equal(n,subidas)
  })
}
