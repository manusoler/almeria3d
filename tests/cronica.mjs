import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { Agenda, claveAgenda, diaAlmeria } from '../src/agenda.js'
import { places } from '../src/almeria.js'
import { accesoColombine } from '../src/carmen-plan.js'
import { stopChoices } from '../src/choices.js'
import { Cronica, claveCronica, titulares } from '../src/cronica.js'
import { Diaria } from '../src/diaria.js'
import { guardarFicha, leerAlbum } from '../src/gente.js'
import { along, distance, heading, nearest, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { toggleHelm } from '../src/travesia.js'

const memoria=()=>({getItem(k){return this[k]??null},setItem(k,v){this[k]=v}})
const dia=diaAlmeria(Date.UTC(2026,11,28,12))
function partida(city,store,guardada,trafico=false){
  const sim=new Simulation(city,trafico?{traffic:new Traffic(city)}:{})
  if(guardada)sim.resumeFrom(restorable(guardada,city.map))
  const diaria=new Diaria(new Agenda(dia,store))
  diaria.vincular(sim)
  const c=new Cronica(diaria,()=>{},{localStorage:store})
  c.vincular(sim)
  return c
}

function paso(c,fps=30,teclas={}){
  c.sim.update(1/fps,teclas)
  c.diaria.actualizar()
  c.actualizar()
}

function andar(c,fps,puntos=c.sim.route.points.slice(1)){
  const s=c.sim
  for(const p of puntos){
    const limite=(distance(at(s.walker),p)+5)*fps
    for(let i=0;distance(at(s.walker),p)>.23;i++){
      assert.ok(i<limite,'Paso bloqueado en '+p)
      const d=distance(at(s.walker),p)
      s.camera.yaw=heading(at(s.walker),p)
      paso(c,fps,{forward:d<.82?.69:1,run:d>1.82})
    }
  }
  for(let i=0;i<fps*.36;i++)paso(c,fps)
}

function zarpar(c){
  assert.equal(c.sim.nearbyHarbour?.index,0)
  assert.deepEqual(stopChoices(c.sim),[])
  assert.ok(c.sim.interact())
  paso(c)
  assert.equal(c.etapa,3)
  assert.ok(toggleHelm(c.sim.voyage))
}

export function checkCronica(check,city,plano){
  const nombre=plano+' · Crónica del Zapillo · '
  check(nombre+'las fichas directas coinciden con el mapa sin construir el catálogo al retomar',()=>{
    const store=memoria()
    store[claveCronica]=JSON.stringify({paso:1,activa:true,revision:1})
    const c=partida(city,store),s=c.sim
    assert.ok(c.activa && !c.diaria.planes)
    const planes=activities(s)
    for(const plan of planes){
      if(plan.start.person || plan.activity.endsWith('-Travesia'))
        assert.deepEqual(activityEntry(s,plan.activity),plan)
    }
    for(const tramo of c.tramos.slice(1)){
      const plan=planes.find(item=>item.activity===tramo.activity)
      assert.ok(plan)
      assert.deepEqual({...tramo,parkWalk:plan.parkWalk},plan)
    }
  })

  check(nombre+'playa, ficha, pasarela y ocho puertas con el mismo tiempo a 15, 30 y 60 fps',()=>{
    const tiempos=[]
    for(const fps of [15,30,60]){
      const store=memoria(),c=partida(city,store),s=c.sim
      assert.equal(c.tramos,null)
      assert.ok(c.iniciar(true))
      assert.equal(c.etapa,0)
      for(let i=0;i<fps*.4;i++)paso(c,fps)
      assert.ok(s.found.has(4))
      assert.equal(c.etapa,1)
      assert.equal(s.goal.activity,'Colombine')
      assert.ok(s.route.guidedWalk)
      assert.ok(!snapshot(s).gps)
      assert.ok(!c.recortar(titulares[0]))
      c.leerFicha()
      assert.equal(c.etapa,1)
      andar(c,fps)
      assert.equal(s.nearbyEncounter.person.key,'Colombine')
      assert.deepEqual(stopChoices(s),[])
      assert.ok(s.interact())
      c.leerFicha()
      assert.equal(c.etapa,2)
      assert.ok(guardarFicha(new Set(),s.reading.person,store))
      s.reading=null
      assert.equal(s.goal.activity,'El Zapillo-Travesia')
      assert.ok(s.route.guidedWalk)
      andar(c,fps)
      zarpar(c)
      const t=s.voyage
      for(let i=0;i<140*fps && !t.finish;i++)paso(c,fps)
      assert.ok(t.finish && t.cronica)
      assert.equal(t.index,9)
      assert.equal(c.datos.mejor,t.time)
      assert.match(c.objetivo.texto,/Elegir titular/)
      tiempos.push(t.time)
      assert.ok(!c.activa)
      const otra=partida(city,store,snapshot(s))
      assert.equal(otra.datos.titular,null)
      assert.ok(c.recortar(titulares[0]))
      assert.ok(!otra.recortar(titulares[1]))
      const premio=store[claveCronica]
      assert.ok(s.interact())
      paso(c)
      const vuelta=partida(city,store,snapshot(s))
      assert.ok(!vuelta.activa && !vuelta.sim.goal)
      assert.equal(vuelta.datos.titular,titulares[0])
      assert.equal(vuelta.datos.mejor,t.time)
      assert.ok(!vuelta.recortar(titulares[1]))
      assert.equal(store[claveCronica],premio)
      assert.ok(leerAlbum(new Set(),store).has('Colombine'))
      assert.equal(store[claveAgenda],undefined)
    }
    assert.ok(Math.max(...tiempos)-Math.min(...tiempos)<.01)
  })

  check(nombre+'al cerrar en la acera se retoma la ruta y a bordo se vuelve al embarcadero',()=>{
    const store=memoria(),c=partida(city,store)
    assert.ok(c.iniciar(true))
    paso(c)
    andar(c,30,c.sim.route.points.slice(1,3))
    const otra=partida(city,store,snapshot(c.sim))
    assert.equal(otra.etapa,1)
    assert.ok(otra.sim.route.guidedWalk)
    assert.ok(Math.abs(otra.sim.route.total-c.sim.remaining)<.5)
    andar(otra,30)
    assert.ok(otra.sim.interact())
    otra.leerFicha()
    otra.sim.reading=null
    andar(otra,30)
    zarpar(otra)
    for(let i=0;i<60;i++)paso(otra)
    const vuelta=partida(city,store,snapshot(otra.sim))
    assert.equal(vuelta.etapa,2)
    assert.ok(!vuelta.sim.voyage)
    assert.equal(vuelta.datos.mejor,null)
    zarpar(vuelta)
    assert.ok(vuelta.sim.interact())
    paso(vuelta)
    assert.equal(vuelta.etapa,2)
    assert.equal(vuelta.datos.mejor,null)
    vuelta.dejar(true)
    assert.ok(!vuelta.sim.goal && !vuelta.sim.planHere)
    assert.ok(!partida(city,store).activa)
  })

  check(nombre+'al cambiar de plano junto al retrato se llega a pie a la ficha o al muelle',()=>{
    const origen=accesoColombine(!city.survey)
    for(const etapa of [1,2]){
      const store=memoria(),c=partida(city,store),s=c.sim
      assert.ok(s.travel(...origen,false))
      assert.ok(distance(at(s.walker),origen)<.01)
      assert.ok(c.guardar({paso:etapa,activa:true}))
      const previo=store[claveCronica]
      c.vincular(s)
      assert.equal(c.etapa,etapa)
      assert.equal(s.goal,s.destinoCronica)
      assert.ok(s.route.guidedWalk)
      assert.equal(store[claveCronica],previo)
      andar(c,30)
      if(etapa===1)assert.equal(s.nearbyEncounter.person.key,'Colombine')
      else zarpar(c)
    }
  })

  check(nombre+'el vecino del reloj invita por la tarde durante el saludo, sin seguir al jugador',()=>{
    const c=partida(city,memoria()),s=c.sim
    const a=s.neighbours.cast.find(a=>a.entry.invitacion==='zapillo')
    const visita=()=>s.visit({p:along(a.entry.p,a.entry.toward,.33),face:a.entry.p},false)
    assert.ok(visita())
    s.hour=15.99
    paso(c)
    assert.equal(s.neighbours.contact,a)
    assert.ok(!c.invitacion)
    s.hour=16
    assert.ok(c.invitacion)
    s.hour=20
    assert.ok(!c.invitacion)
    s.hour=19.99
    c.diaria.agenda.sugerencias=false
    assert.ok(!c.invitacion)
    c.diaria.agenda.sugerencias=true
    for(let i=0;i<30*10;i++)paso(c)
    assert.ok(!c.invitacion && !c.activa && !s.goal)
    assert.ok(s.neighbours.greet(s,true))
    assert.ok(c.invitacion)
    c.vista=s.neighbours.message
    assert.ok(!c.invitacion)
    assert.ok(s.visit(places[30],false))
    paso(c)
    assert.ok(!c.invitacion)
    assert.ok(visita())
    paso(c)
    assert.ok(c.invitacion)
    assert.ok(c.iniciar(false))
    assert.ok(!c.invitacion && s.route)
    assert.equal(s.goal.name,places[4].name)
    if(city.survey){
      for(const r of [.72,2,3.47,4.78])for(let i=0;i<16;i++){
        const salida=offset(a.entry.p,r,0,i*Math.PI/8)
        const ruta=s.walkingRoute(salida,s.goal)
        assert.ok(ruta?.guidedWalk)
        for(let j=1;j<ruta.points.length;j++){
          assert.ok(nearest(...a.entry.p,ruta.points[j-1],ruta.points[j]).d>.646)
        }
      }
    }
    andar(c,30)
    assert.ok(s.found.has(4))
    assert.equal(s.goal.activity,'Colombine')
    andar(c,30)
    assert.equal(s.nearbyEncounter.person.key,'Colombine')
    s.target(places[15])
    const destino=s.goal
    c.dejar(true)
    assert.equal(s.goal,destino)
    assert.equal(snapshot(s).gps.place,15)
  })

  check(nombre+'una vuelta en sentido inverso o más lenta conserva el recorte y la mejor marca',()=>{
    const store=memoria()
    store[claveCronica]=JSON.stringify({paso:2,activa:true,mejor:110,titular:titulares[1],revision:12})
    const c=partida(city,store),s=c.sim
    const [origen,destino]=city.litoral.harbours
    for(const muelle of [destino,origen]){
      assert.ok(s.visit({p:muelle.access,face:muelle.face},false))
      assert.equal(s.nearbyHarbour,muelle)
      assert.ok(s.interact())
      paso(c)
      assert.equal(c.etapa,muelle===origen?3:2)
      assert.ok(toggleHelm(s.voyage))
      for(let i=0;i<4200 && !s.voyage.finish;i++)paso(c)
      assert.ok(s.voyage.finish && s.voyage.time>110)
      assert.equal(c.activa,muelle!==origen)
      assert.equal(c.datos.titular,titulares[1])
      assert.equal(c.datos.mejor,110)
      assert.ok(!c.recortar(titulares[0]))
      assert.ok(s.interact())
      paso(c)
    }
    assert.ok(c.fin>110)
    assert.match(c.objetivo.texto,/Ver recorte/)
    c.cerrar()
    assert.ok(!c.objetivo)
  })

  check(nombre+'un enlace a otro lugar conserva la visita y deja el tramo pendiente',()=>{
    const store=memoria(),c=partida(city,store)
    assert.ok(c.iniciar(true))
    paso(c)
    const estado=store[claveCronica]
    const visita=new Simulation(city)
    assert.ok(visita.visit(places[30],false))
    const punto=at(visita.walker)
    c.diaria.vincular(visita,false)
    c.vincular(visita,false)
    paso(c)
    assert.deepEqual(at(visita.walker),punto)
    assert.ok(!visita.goal && !c.activa && c.empezada)
    assert.equal(store[claveCronica],estado)
    assert.ok(c.iniciar(false))
    assert.equal(visita.goal.activity,'Colombine')
    assert.deepEqual(at(visita.walker),punto)
  })

  check(nombre+'el patinete y el tren no pierden el tramo ni sustituyen el GPS del pasajero',()=>{
    const store=memoria(),c=partida(city,store,null,true),s=c.sim
    s.traffic.enabled=false
    assert.ok(c.iniciar(true))
    paso(c)
    assert.equal(c.etapa,1)
    assert.ok(s.toggleScooter())
    paso(c)
    assert.ok(s.scooter)
    assert.equal(c.etapa,1)
    assert.ok(s.toggleScooter())
    assert.ok(beginActivity(s,c.diaria.catalogo.get('TrenTuristico')))
    assert.ok(s.passenger.train)
    paso(c)
    assert.ok(!c.admiteGPS && !c.iniciar(false))
    assert.ok(s.passenger.train)
    assert.ok(s.interact())
    paso(c)
    assert.equal(s.goal.activity,'Colombine')
    assert.ok(s.route && !s.passenger)
    assert.equal(c.etapa,1)
    assert.ok(!snapshot(s).gps)
    assert.equal(partida(city,store,snapshot(s)).sim.goal.activity,'Colombine')
  })

  check(nombre+'se puede aparcar y seguir a pie con el mismo destino',()=>{
    const c=partida(city,memoria()),s=c.sim
    assert.ok(c.iniciar(true))
    paso(c)
    assert.ok(s.visit(places[30],true))
    assert.ok(s.drive && c.iniciar(false))
    assert.equal(s.goal.activity,'Colombine')
    s.interact()
    for(let i=0;i<60;i++)paso(c)
    assert.ok(!s.drive && !s.transfer)
    assert.equal(c.etapa,1)
    assert.equal(s.goal.activity,'Colombine')
    assert.ok(s.route && !snapshot(s).gps)
  })

  check(nombre+'la misión de la faluca y la crónica se alternan sin mezclar los dos GPS ni los premios',()=>{
    const c=partida(city,memoria()),s=c.sim,d=c.diaria
    assert.ok(c.iniciar(true))
    paso(c)
    s.reading=s.city.encuentros.find(e=>e.person.key!=='Colombine')
    c.leerFicha()
    s.reading=null
    assert.equal(c.etapa,1)
    if(d.mision.id!=='faluca')assert.ok(d.elegir('faluca'))
    assert.ok(d.iniciar(false))
    paso(c)
    assert.ok(d.activa && !c.activa)
    assert.equal(s.goal,s.destinoDiario)
    assert.equal(s.goal.activity,'El Zapillo-Travesia')
    assert.ok(c.iniciar(false))
    assert.ok(c.activa && !d.activa)
    assert.equal(s.goal.activity,'Colombine')
    d.sincronizar(d.hoy.dia+1)
    paso(c)
    assert.equal(s.goal,s.destinoCronica)
    assert.equal(c.etapa,1)
    assert.ok(!c.datos.mejor && !d.agenda.postales.size)
  })

  if(city.survey)check(nombre+'el GPS espera a que el viajero baje del autobús y del taxi',()=>{
    const store=memoria(),c=partida(city,store,null,true),s=c.sim
    assert.ok(c.iniciar(true))
    paso(c)
    for(const taxi of [false,true]){
      assert.ok(s.visit(places[taxi?75:73],false))
      const coche=at(s.car)
      if(taxi){
        assert.equal(s.interact(),'taxi')
        assert.ok(s.bookTaxi(places[9]))
      }else{
        s.interact()
        for(let i=0;i<114;i++)paso(c)
        s.interact()
        assert.ok(s.passenger.called)
      }
      const viaje=s.passenger.route,destino=s.goal
      if(taxi)assert.equal(destino.id,9)
      paso(c)
      assert.ok(!c.admiteGPS && !c.iniciar(false))
      assert.equal(s.passenger.route,viaje)
      assert.equal(s.goal,destino)
      const recarga=partida(city,{...store},snapshot(s))
      assert.ok(recarga.activa && !recarga.sim.passenger && !recarga.sim.drive)
      assert.equal(recarga.etapa,1)
      if(taxi){
        // El destino pedido al taxista se guarda para poder llegar a
        // pie. La crónica se retoma con una pulsación en «Ruta GPS».
        assert.equal(recarga.sim.goal.id,9)
        assert.ok(recarga.iniciar(false))
      }
      assert.equal(recarga.sim.goal.activity,'Colombine')
      for(let i=0;i<2700 && s.passenger;i++)paso(c,24,{brake:true})
      assert.ok(!s.passenger && !s.drive)
      assert.deepEqual(at(s.car),coche)
      assert.equal(c.etapa,1)
      assert.equal(s.goal.activity,'Colombine')
      assert.ok(s.route && !snapshot(s).gps)
    }
  })
}
