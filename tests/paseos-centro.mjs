import assert from 'node:assert/strict'
import { activityEntry, beginActivity, starterPlans } from '../src/actividades.js'
import { rambla } from '../src/ejes-centro.js'
import { carCollision } from '../src/driving.js'
import { along, distance, nearest } from '../src/math.js'
import { nextTurn } from '../src/network.js'
import { restorable, snapshot } from '../src/partida.js'
import { fuentesPaseo } from '../src/plazas-paseo.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation, at } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkPaseosCentro(check,city,plan){
  const real=city.survey
  check(plan+' · Al reabrir al volante en el Paseo se conserva el último punto sin convertirlo en aparcamiento',()=>{
    // El primer punto del plano incluido corresponde a una interrupción
    // real del proceso de prueba tras salir de Puerta de Purchena.
    const edges=city.net.names.get('Paseo de Almería').edges.filter(e=>e.paseo)
    const s=new Simulation(city)
    let checks=0
    for(const z of [-29.31,64,-114,-77,14,56,94]){
      const e=edges.find(e=>e.a[1]<=z && e.b[1]>=z)
      if(!e)continue
      const x=real && !checks?29.4:e.a[0]+(z-e.a[1])*e.dx/e.dz
      if(city.net.surface(x,z,.6,true) || carCollision(city,x,z,e.yaw))continue
      if(real && !checks)assert.equal(z,-29.31)
      Object.assign(s.car,{x,z,yaw:e.yaw,speed:14})
      s.drive=true
      s.view=1
      s.distanceDriven=124
      const saved=snapshot(s)
      const back=new Simulation(city)
      back.resumeFrom(restorable(saved,city.map))
      assert.ok(back.drive && distance(at(back.car),[x,z])<.01)
      assert.equal(back.view,1)
      assert.equal(back.distanceDriven,124)
      assert.equal(back.car.speed,0)
      assert.ok(!carCollision(city,...at(back.car),back.car.yaw))
      // Si iba a pie se conserva la regla de buscar una calle para el coche.
      saved.drive=false
      back.resumeFrom(restorable(saved,city.map))
      assert.ok(!back.drive && distance(at(back.car),[x,z])>1)
      checks++
    }
    assert.ok(checks>=2)
  })
  for(const [key,inicio,fin] of [
    ['PaseoAlmeria',real?'Canillo':'FuentePurchena','FuenteCircular'],
    ['PaseoReyes','Diputacion',real?'SanNicolas':'ReyesCatolicos'],
    ['PaseoColegios','Orbera','Jesuitinas'],
    ['PaseoFama','PaseoFama','EstrellasCervantes'],
    ...(real?[['PaseoClaustro','PabloCazard','VirgenMar'],['PaseoTiendas','Amalia','Coloraos'],
      ['PaseoCatedral','Episcopal','JardinesMar'],['PaseoHoya','Hercules','AlbercaAlta']]:[]),
    ['PaseoJavierSanz','CompaniaMaria','CeliaVinas']
  ])check(plan+' · Paseos del centro · '+key+' admite ida, vuelta y reanudación a mitad del GPS',()=>{
    const sim=new Simulation(city),item=activityEntry(sim,key)
    assert.equal(item.category,'walk')
    assert.equal(item.start.corner,inicio)
    assert.equal(item.goal.corner,fin)
    assert.ok(beginActivity(sim,item))
    assert.ok(!sim.drive && sim.route.guidedWalk)
    const {points,total}=sim.route
    assert.ok(distance(points[0],item.p)<.04 && distance(points.at(-1),item.goal.access)<.04)
    if(key==='PaseoAlmeria'){
      assert.ok(starterPlans(sim).some(a=>a.activity===key))
      for(const fuente of fuentesPaseo(city).slice(real?0:1))assert.ok(points.some(p=>distance(p,fuente)<.1))
      assert.ok(total>690 && total<730)
    }else if(key==='PaseoReyes'){
      assert.ok(total>(real?230:170))
      if(real){
        // Al cruzar Rueda López, el resto del paseo hasta San Nicolás
        // discurre por la acera, incluso al doblar junto al cajero.
        const i=points.findIndex(([,z])=>z>233)
        assert.ok(i>0 && i<points.length-2)
        for(let j=i+1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      }
    }else if(key==='PaseoFama'){
      assert.ok(Math.abs(total-(real?142:122))<1)
      for(const {face,key} of city.estrellas.values())
        assert.ok(points.some((p,i)=>i && nearest(...face,points[i-1],p).d<.04),key)
    }else if(key==='PaseoClaustro'){
      const patio=city.vistasBarrio.get('Centro').get('Claustro')
      assert.ok(total>70 && total<80)
      for(const q of [patio.pasoCazard.a,patio.pasoCazard.b,patio.access,patio.streetWalk.points[1]])
        assert.ok(points.some(p=>distance(p,q)<.04))
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
    }else if(key==='PaseoHoya'){
      assert.ok(Math.abs(total-399)<1)
      const hoya=city.vistasBarrio.get('La Hoya')
      for(const k of ['BalconHoya','Explanada','Partidor'])
        assert.ok(points.some(p=>distance(p,hoya.get(k).access)<.01))
      assert.ok(points.some(p=>distance(p,city.entrances.get(29).access)<.01))
      assert.ok(sim.route.edges.some(e=>e.road.name==='Calle Viña'))
      assert.ok(!sim.route.edges.some(e=>e.road.private))
    }else if(key==='PaseoCatedral'){
      assert.ok(Math.abs(total-364.75)<.24)
      const casco=city.vistasBarrio.get('Casco histórico')
      for(const q of [city.entrances.get(3),casco.get('SolPortocarrero'),casco.get('Bendicho'),casco.get('Espronceda')])
        assert.ok(points.some(p=>distance(p,q.access)<.01))
      // Al dejar el jardín se cruza hacia la acera de Murillo para
      // girar a Cisneros. En Real y Martínez Almagro hay pasos pintados.
      const cruces=[[-253.83,232.64],[-227.91,248.94],[-222.64,251.71],[-165.43,293.37],[-118.07,312.42]]
      let anterior=-1
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],n=Math.ceil(distance(a,b)/.119)
        for(let i=0;i<=n;i++){
          const p=along(a,b,i/n)
          if(!city.net.surface(...p,.334,true))continue
          const k=cruces.findIndex(c=>distance(c,p)<3.454)
          assert.ok(k>=0 && (k===anterior || k===anterior+1),'Cruce fuera del paso en '+p)
          anterior=k
        }
      }
      assert.equal(anterior,cruces.length-1)
      for(const c of cruces.slice(-2)){
        assert.ok(city.map.crossings.some(p=>distance(p,c)<.01))
        assert.ok(points.some((p,i)=>i && nearest(...c,points[i-1],p).d<.8))
      }
    }else if(key==='PaseoTiendas'){
      const vistas=city.vistasBarrio.get('Centro')
      const refugios=vistas.get('Refugios'),flores=vistas.get('PlazaFlores')
      assert.ok(Math.abs(total-415)<1)
      for(const p of [refugios.access,...vistas.get('Santiago').arcos,flores.access,[-256.66,-28.33]])
        assert.ok(points.some(q=>distance(p,q)<.05))
      // Se cruza ante Siloy, la boca de Lectoral Sirvent y Jovellanos.
      // El último tramo hasta la escalera va por la acera de las Claras.
      const cruces=[[-102.28,-106.56],[-196.6,-64.62],[-220.02,-54.09]]
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j]
        if(!cruces.some(p=>nearest(...p,a,b).d<1.12))paso(city,a,b,true)
      }
    }else if(key==='PaseoColegios'){
      assert.ok(Math.abs(total-(real?1066:955))<1)
      const pasa=(zona,k)=>points.some(p=>distance(p,city.vistasBarrio.get(zona).get(k).access)<.04)
      assert.ok(pasa('Altamira','LaSalle'))
      if(real){
        assert.ok(pasa('Altamira','CentenarioSalle') && pasa('Altamira','FuenteSalle') && pasa('Oliveros','CeliaRambla'))
        // Después de cruzar San Leonardo, solo se pisa calzada en los
        // tres pasos de la Rambla, Orberá y la avenida de la Estación.
        const cruces=[rambla(-19.35,87.38),rambla(5.11,102.58),rambla(1.39,221.6)]
        for(let i=3;i<points.length-1;i++){
          const a=points[i],b=points[i+1]
          if(cruces.length && nearest(...cruces[0],a,b).d<.65)cruces.shift()
          else paso(city,a,b,true)
        }
        assert.equal(cruces.length,0)
        // Al salir de La Salle se gira dos veces para tomar el paso
        // de Orberá. Son giros distintos, separados por unos siete metros.
        const giro=u=>sim.route.turns.find(t=>distance(points[t.index],rambla(u,88.084))<.1)
        assert.ok(giro(12.437)?.angle>1.5 && giro(5.626)?.angle< -1.5)
      }
    }else{
      assert.ok(Math.abs(total-(real?244:392))<1)
      const aviso=nextTurn(sim.route)
      assert.ok(aviso.name.includes('Javier Sanz'))
      assert.equal(aviso.action,real?'Gira a la derecha':'Gira a la izquierda')
      assert.ok(Math.abs(aviso.distance-(real?40:70))<2)
      if(real)for(let i=2;i<points.length;i++)paso(city,points[i-1],points[i],true)
    }
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    const mitad=Math.floor(points.length/2)
    follow(sim,points.slice(1,mitad+1))
    const partida=new Simulation(city)
    partida.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(partida.route?.guidedWalk && partida.route.total<total)
    assert.equal(partida.goal.corner,fin)
    follow(partida,partida.route.points.slice(1))
    assert.ok(distance(at(partida.player),item.goal.access)<.16 && !partida.goal)
    partida.target(districtEntry(item.start.name,inicio))
    assert.ok(partida.route.guidedWalk && Math.abs(partida.route.total-total)<.32)
    if(key==='PaseoJavierSanz'){
      const aviso=nextTurn(partida.route)
      assert.ok(aviso.name.includes('Orberá'))
      assert.equal(aviso.action,real?'Gira a la izquierda':'Gira a la derecha')
    }
    follow(partida,partida.route.points.slice(1))
    assert.ok(distance(at(partida.player),item.p)<.16 && !partida.goal)
  })

  if(real)check(plan+' · Paseos del centro · Al aparcar en Mariana el GPS lleva hasta los Coloraos',()=>{
    const sim=new Simulation(city),fin=districtEntry('Centro','Coloraos')
    assert.ok(sim.visit(fin,true) && sim.drive)
    advance(sim,.35)
    assert.ok(Math.abs(sim.walkPreview.total-99)<1)
    sim.interact()
    advance(sim,1.58)
    const copia=new Simulation(city)
    copia.resumeFrom(restorable(snapshot(sim),city.map))
    assert.ok(!copia.drive && copia.goal.corner==='Coloraos' && copia.route.total<103)
    follow(copia,copia.route.points.slice(1))
    advance(copia,.32)
    assert.ok(!copia.goal && distance(at(copia.player),city.vistasBarrio.get('Centro').get('Coloraos').access)<.18)
  })
}
