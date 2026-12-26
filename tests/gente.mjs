import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { activities,activityMatches,beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { stopChoices } from '../src/choices.js'
import { figuraFerial } from '../src/figura-ferial.js'
import { gente,retrato,siguiente } from '../src/gente.js'
import { along,distance,heading,offset } from '../src/math.js'
import { M,STRIDE } from '../src/mesh.js'
import { restorable,snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { terms } from '../src/search.js'
import { at,Simulation } from '../src/simulation.js'
import { advance,follow } from './a-pie.mjs'

const cerca=(a,b)=>assert.ok(distance(a,b)<.16,a+' → '+b)

export function checkGente(check,city,plan){
  const titulo=plan+' · Gente de Almería · '
  check(titulo+'las siete fichas se abren a pie sin activar sonidos ni mover el coche',()=>{
    const avisos=[],sim=new Simulation(city,{event:n=>avisos.push(n)})
    const planes=activities(sim),lista=activityMatches(planes,[],'people',at(sim.player))
    assert.deepEqual(lista.map(a=>a.activity),gente.map(p=>p.key))
    assert.equal(city.encuentros.length,lista.length)
    for(const [text,key] of [['maquinas','Cantante'],['profesora','CeliaVinas'],['colombine','Colombine'],
      ['arquitecto','Langle'],['Jairán','Jayran'],['presidente','Salmeron'],['guitarrero','AntonioTorres']]){
      assert.equal(activityMatches(planes,terms(text),'people',at(sim.player))[0]?.activity,key)
    }
    for(const item of lista){
      const spot=item.start
      assert.equal(spot.person.key,item.activity)
      assert.ok(city.collision(...spot.panel,.1))
      assert.ok(beginActivity(sim,item))
      assert.equal(sim.reading,spot)
      assert.ok(!sim.drive)
      cerca(at(sim.walker),spot.access)
      const before=snapshot(sim)
      sim.reading=null
      assert.equal(stopChoices(sim).length,0)
      assert.equal(sim.nearbyEncounter,spot)
      avisos.length=0
      assert.ok(sim.interact(),item.name)
      assert.equal(sim.reading,spot)
      assert.deepEqual(avisos,[])
      assert.deepEqual(snapshot(sim),before)
      sim.walker.y+=5
      assert.ok(!sim.nearbyEncounter)
      sim.drive=true
      sim.walker.y-=5
      assert.ok(!sim.nearbyEncounter)
      sim.drive=false
      assert.ok(sim.travel(...spot.access,false))
      assert.ok(!sim.reading)
    }
  })

  check(titulo+'el GPS de la siguiente pista sale del retrato y se recupera con la partida',()=>{
    const sim=new Simulation(city),lista=activities(sim).filter(p=>p.category==='people')
    for(const {start:spot} of lista){
      assert.ok(sim.visit(spot,false))
      sim.reading=null
      const next=siguiente(city.encuentros,new Set([spot.person.key]),spot.access)
      for(const item of lista){
        if(item.start===spot)continue
        const route=sim.routeTo(item)
        assert.ok(route,item.name)
        cerca(route.points[0],spot.access)
        cerca(route.points.at(-1),item.p)
      }
      const destino=lista.find(item=>item.start===next)
      sim.target(destino)
      const partida=snapshot(sim),otra=new Simulation(city)
      assert.equal(partida.gps.activity,destino.activity)
      otra.resumeFrom(restorable(partida,city.map))
      assert.equal(otra.goal.start,next)
      assert.ok(!otra.reading)
      cerca(otra.route.points[0],at(otra.walker))
      cerca(otra.route.points.at(-1),next.access)
      const walk=accessWalk(city,destino)
      if(!walk)continue
      otra.car.x=-920
      otra.car.z=500
      const [a,b]=walk.points
      otra.placeWalker(...a,heading(a,b))
      follow(otra,walk.points.slice(1))
      assert.ok(!otra.goal)
      assert.equal(otra.nearbyPlan.start,next)
      assert.ok(otra.interact())
      assert.equal(otra.reading,next)
    }
  })

  check(titulo+'el acceso al ferial, la peana y la lámina comparten la salida bajo el arco',()=>{
    const sim=new Simulation(city)
    const singer=city.encuentros.find(s=>s.person.key==='Cantante')
    const pista=city.pistaFerial
    const p=(u,v)=>offset(pista,u,v,pista[2])
    const plan=activities(sim).find(a=>a.activity==='Colombine')
    const concierto=city.vistasBarrio.get('La Goleta').get('Conciertos')
    const puerta=p(0,54.2)
    const entrada=concierto.streetWalk.points[0]
    const camino=city.survey?[along(entrada,puerta,.5)]:[p(110,79.75),p(0,66)]
    for(const q of [...camino,puerta,p(0,53)]){
      assert.ok(city.stepAt(...q)!=null,'El pavimento llega hasta debajo del arco')
      assert.ok(!city.collision(...q,.33))
    }
    assert.ok(city.collision(...singer.figura,.17))
    assert.ok(sim.visit(singer,false))
    assert.equal(sim.hour,singer.hour)
    for(const site of [concierto,singer]){
      const points=site.streetWalk.points
      assert.ok(points.some(q=>distance(q,puerta)<.1))
      sim.placeWalker(...points[0],pista[2])
      follow(sim,points.slice(1))
      cerca(at(sim.player),site.access)
    }
    for(const pos of [singer.panel,singer.figura]){
      sim.reading=null
      const q=offset(pos,0,1.08,singer.yaw)
      sim.placeWalker(...q,singer.yaw)
      assert.ok(!city.collision(...q,.33))
      assert.equal(sim.nearbyEncounter,singer)
      assert.ok(sim.interact())
      assert.equal(sim.reading,singer)
      const route=sim.routeTo(plan)
      cerca(route.points[0],q)
      const i=route.points.findIndex(v=>distance(v,puerta)<.1)
      assert.ok(i>0)
      follow(sim,route.points.slice(1,i+1))
      cerca(at(sim.walker),puerta)
    }
    sim.placeWalker(...p(-2.14,-28.315),pista[2])
    assert.ok(!sim.nearbyEncounter)
  })

  check(titulo+'el GPS en coche conserva los siete destinos al aparcar y al recuperar la partida',()=>{
    const sim=new Simulation(city)
    const lista=activities(sim).filter(p=>p.start.person)
    const conciertos=sim.resolve(districtEntry('La Goleta','Conciertos'))
    const pista=city.pistaFerial,puerta=offset(pista,0,54.2,pista[2])
    const recuperar=previa=>{
      const otra=new Simulation(city)
      otra.resumeFrom(restorable(snapshot(previa),city.map))
      return otra
    }
    for(const item of [...lista,conciertos]){
      const key=item.activity||item.corner
      const ferial=item===conciertos || key==='Cantante'
      assert.ok(sim.visit(places[47],true))
      sim.target(item)
      assert.ok(sim.route?.drive && !sim.route.approach,key)
      assert.equal(sim.parkingPreview(item,sim.route),null,key)
      assert.ok(sim.route.edges.every(e=>!e.road.foot && !e.road.private),key)
      const fin=sim.route.points.at(-1)
      if(item.carAccess){
        const calle=city.net.nearest(...item.carAccess,{drive:true})
        assert.ok(calle.d<.3,key)
        cerca(fin,at(calle))
      }
      assert.ok(sim.visit(item,true),key)
      const prevista=sim.parkingPreview(item,sim.routeTo(item))
      assert.ok(prevista && !prevista.drive,key)
      cerca(prevista.parkedAt,at(sim.car))
      if(item.activity)sim.target(item)
      assert.equal(sim.walkPreview?.total,prevista.total,key)
      assert.ok(distance(at(sim.car),fin)<3,key)
      assert.ok(sim.routeTo(sim.resolve(places[47]))?.total>0,key)
      advance(sim,.3)
      const aparcado=recuperar(sim)
      assert.ok(aparcado.walkPreview,key)
      advance(aparcado,.3)
      for(const conductor of [sim,aparcado]){
        assert.ok(conductor.drive && conductor.lastMetres,key)
        assert.ok(conductor.remaining<4,key)
        const previa=conductor.walkPreview
        assert.ok(previa && !previa.drive && previa.total>0,key)
        assert.ok(Math.abs(prevista.total-previa.total)<.15,key)
        cerca(previa.points.at(-1),item.access)
        if(ferial){
          assert.ok(previa.points.some(q=>distance(q,puerta)<.1),key)
          assert.ok(previa.total<(city.survey?107:276),key)
        }
      }
      aparcado.interact()
      advance(aparcado,1.51)
      assert.ok(!aparcado.drive && !aparcado.walkPreview && aparcado.goal,key)
      const andando=recuperar(aparcado)
      const ruta=andando.route
      assert.equal(andando.goal.activity||andando.goal.corner,key)
      cerca(ruta.points.at(-1),item.access)
      if(ferial)assert.ok(ruta.points.some(q=>distance(q,puerta)<.1))
      follow(andando,ruta.points.slice(1))
      advance(andando,.3)
      assert.ok(!andando.goal,key)
      cerca(at(andando.walker),item.access)
      if(item.activity){
        assert.ok(andando.interact(),key)
        assert.equal(andando.reading,item.start)
      }
    }
  })

  check(titulo+'los tres pasos de primera fila llegan a los pies del escenario y permiten volver',()=>{
    const sim=new Simulation(city)
    const pista=city.pistaFerial
    const p=(u,v)=>offset(pista,u,v,pista[2])
    assert.ok(sim.visit(city.vistasBarrio.get('La Goleta').get('Conciertos'),false))
    for(const x of [-15.44,0,15.44]){
      const inicio=p(x,-23.53),final=p(x,-31.25)
      sim.placeWalker(...inicio,pista[2])
      follow(sim,[final,inicio])
      cerca(at(sim.walker),inicio)
      assert.ok(city.collision(...p(x,-35),.33))
    }
    for(const x of [-12,-4,4,12])assert.ok(city.collision(...p(x,-27.244),.33))
  })

  check(titulo+'la figura fija conserva el rostro, la mano y el micrófono al reconstruir la malla',()=>{
    const base=Object.create(city)
    base.solid=()=>{}
    let m
    const pos=figuraFerial({city:base,attachLandmark(x,z,shape){m=shape.finish(.43).build()}},city.pistaFerial)
    cerca(pos,city.encuentros.find(s=>s.person.key==='Cantante').figura)
    const [u,v,r,b]=retrato(0)
    const floats=m.floats
    let rostro=0,mano=0,micro=0
    for(let i=0;i<m.n;i++){
      const j=i*STRIDE,k=j/4
      for(const n of [0,1,2,5,6])assert.ok(Number.isFinite(floats[k+n]))
      const kind=m.bytes[j+15]
      if(kind===M.efigie){
        assert.ok(floats[k+5]>=u && floats[k+5]<=r && floats[k+6]>=v && floats[k+6]<=b)
        rostro++
      }
      const alto=floats[k+1]-city.land.base(...pos)
      if(alto>1.5 && distance([floats[k],floats[k+2]],pos)>.55)mano++
      if(alto>1.38 && kind===M.metal)micro++
    }
    assert.ok(mano>30 && micro>30 && rostro>50)
    assert.ok(m.indices.subarray(0,m.count).every(index=>index<m.n))
  })
}
