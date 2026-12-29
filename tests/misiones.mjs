import assert from 'node:assert/strict'
import { Agenda,diaAlmeria,misionDelDia } from '../src/agenda.js'
import { places } from '../src/almeria.js'
import { weigh } from '../src/balanza.js'
import { stopChoices } from '../src/choices.js'
import { cue,signalDog } from '../src/circuito-canino.js'
import { playGuitar } from '../src/cuerdas.js'
import { Diaria } from '../src/diaria.js'
import { misiones,turnos } from '../src/misiones.js'
import { jugarActividad } from './descubrir.mjs'
import { jugarEncargo } from './encargos.mjs'
import { snapshot } from '../src/partida.js'
import { penaltyPress } from '../src/penaltis.js'
import { colocarSombrilla } from '../src/playas.js'
import { Simulation } from '../src/simulation.js'
import { toggleHelm } from '../src/travesia.js'
import { advance,follow } from './a-pie.mjs'

const inicio=diaAlmeria(Date.UTC(2026,11,28,12))
const diaDe=id=>inicio+turnos.findIndex(m=>m.id===id)
const memoria=()=>({getItem(){return this.valor??null},setItem(k,v){this.valor=v}})

// Recorre las rutas con los controles a pie y usa la interacción normal.
// Para el tramo en coche se simula la llegada al final de la calzada.
function jugar(city,dia,store){
  const agenda=new Agenda(dia,store)
  const d=new Diaria(agenda)
  const sim=new Simulation(city,{event:e=>{
    if(['pluck','door','whistle','click'].includes(e))d.actualizar(e)
  }})
  const update=sim.update.bind(sim)
  sim.update=(dt,keys)=>{update(dt,keys);d.actualizar()}
  const esperar=(t,keys)=>advance(sim,t,keys)
  function interactuar(){
    assert.deepEqual(stopChoices(sim),[])
    assert.ok(sim.interact(),'No se puede interactuar en '+d.paso.tipo)
    if(sim.reading){d.actualizar('ficha');sim.reading=null}
    d.actualizar()
    esperar(.32)
  }
  d.vincular(sim)
  const m=misionDelDia(dia)
  if(m.callejero && !city.survey){
    assert.ok(!d.mision.callejero && d.preparar())
    return d
  }
  assert.equal(d.mision.id,m.id)
  assert.ok(d.iniciar(true))
  esperar(.3)
  if(m.directa && !jugarEncargo(sim,d))jugarActividad(sim,d)
  for(let n=0;n<12 && !agenda.completa;n++){
    if(sim.walker.bench){interactuar();esperar(2.5)}
    if(sim.camera.scope)interactuar()
    if(sim.drive){
      assert.ok(sim.travel(...sim.route.points.at(-1),true))
      esperar(.5)
      sim.interact()
      esperar(1.33)
      continue
    }
    if(sim.route){
      follow(sim,sim.route.points.slice(1))
      esperar(.52)
      continue
    }
    const {tipo,respuesta}=d.paso
    if(d.accion){
      if(tipo==='elegir'){
        if(respuesta!=null)assert.ok(!d.resolver((respuesta+1)%3))
        assert.ok(d.resolver(respuesta??1))
      }else if(tipo==='foto'){
        const guardar=d.fotografiar()
        assert.ok(guardar && !agenda.completa)
        guardar()
      }else assert.ok(d.resolver(tipo))
      continue
    }
    switch(tipo){
      case 'cafe':interactuar();esperar(11.9);break
      case 'banco':interactuar();esperar(2.2);break
      case 'gol':
        penaltyPress(sim,'key',true)
        esperar(.7,{right:1})
        penaltyPress(sim,'key',false)
        esperar(1.4)
        break
      case 'meta':
        for(let i=0;i<1750 && !sim.agility.finish;i++){
          const hint=cue(sim.agility)
          if(hint?.prompt)signalDog(sim.agility,hint.mark.command)
          sim.update(1/30,{forward:1,run:true})
        }
        break
      case 'pedido':
        for(const name of ['fruit0','fruit1','weigh'])weigh(sim.weighing,name)
        esperar(.5)
        break
      case 'navegar':
        toggleHelm(sim.voyage)
        for(let i=0;i<30*300 && !sim.voyage.finish;i++)sim.update(1/30)
        break
      case 'guitarra':
        if(!sim.roomState?.playing)interactuar()
        assert.ok(playGuitar(sim,'strum'))
        break
      case 'telon':
        interactuar()
        esperar(1.9,{forward:1})
        esperar(.5)
        interactuar()
        esperar(3)
        break
      case 'despensa':
        for(let i=0;i<1100 && !agenda.completa;i++)sim.update(1/30,{forward:1,run:true})
        break
      case 'noria':interactuar();esperar(14);break
      default:interactuar()
    }
  }
  assert.ok(agenda.completa,'Pendiente el paso '+d.paso.texto)
  assert.ok(!d.activa && !d.iniciar(true))
  assert.ok(sim.time<=600,'Más de diez minutos')
  assert.ok(new Agenda(dia,store).completa)
  return d
}

export function checkMisiones(check,city,world,plan){
  const titulo=plan+' · Hoy en Almería · '
  for(let dia=inicio;dia<inicio+misiones.length;dia++){
    const m=misionDelDia(dia)
    check(titulo+m.titulo,()=>{
      const store=memoria()
      const d=jugar(city,dia,store)
      if(m.callejero && !city.survey)return
      assert.deepEqual([...d.agenda.postales],[m.id])
      if(m.id!=='sombrilla')return
      const {p,color}=d.sombrilla,n=world.landmarks.length
      assert.equal(color,1)
      assert.ok(!city.collision(...p,.35))
      try{
        colocarSombrilla(world,d.sombrilla)
        colocarSombrilla(world,d.sombrilla)
        assert.ok(d.elegir(d.propuesta.id))
        assert.deepEqual(d.sombrilla,{p,color})
        assert.deepEqual(new Agenda(dia,store).sombra,{dia,color})
        assert.equal(world.landmarks.length,n+1)
        assert.ok(city.collision(...p,.35))
        d.sincronizar(dia+1)
        assert.equal(d.sombrilla,undefined)
      }finally{colocarSombrilla(world,null)}
      assert.equal(world.landmarks.length,n)
      assert.ok(!city.collision(...p,.35))
    })
  }
  check(titulo+'El GPS se recupera aparte y al aplazar o cambiar de fecha se respeta la ruta libre',()=>{
    const store=memoria(),dia=diaDe('indalo')
    const s=new Simulation(city)
    const d=new Diaria(new Agenda(dia,store))
    d.vincular(s)
    assert.ok(d.iniciar(true) && d.hoy.salida)
    assert.ok(s.route && !snapshot(s).gps)
    assert.equal(d.fotografiar(),undefined)
    d.aplazar()
    assert.ok(!s.goal && !d.activa)
    const antes=snapshot(s)
    assert.ok(d.iniciar(false))
    assert.deepEqual(snapshot(s).walker,antes.walker)
    const otro=new Diaria(new Agenda(dia,store))
    otro.vincular(new Simulation(city))
    assert.ok(otro.activa && otro.sim.goal)
    otro.sincronizar(dia+1)
    assert.ok(!otro.activa && !otro.sim.goal)
    s.target(places[4])
    d.sincronizar(dia+1)
    assert.equal(snapshot(s).gps.place,4)
  })
  check(titulo+'Ir al paso vuelve a abrir la prueba que se dejó a medias',()=>{
    for(const [id,modo] of [['gol','penalties'],['fruta','weighing'],['faluca','voyage'],['canela','agility']]){
      const store=memoria(),dia=diaDe(id)
      new Agenda(dia,store).guardar({activa:true,paso:1})
      const d=new Diaria(new Agenda(dia,store))
      const s=new Simulation(city)
      d.vincular(s)
      assert.ok(d.activa && !s[modo])
      assert.ok(d.iniciar(true) && s[modo],id)
      d.actualizar()
      assert.ok(!d.agenda.completa && d.activa)
      d.aplazar()
      assert.ok(s[modo])
    }
  })
}
