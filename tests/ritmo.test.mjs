import test from 'node:test'
import assert from 'node:assert/strict'
import { FramePacer, inMotion } from '../src/ritmo.js'

test('Los límites siguen el reloj de la pantalla y respetan el tiempo simulado',()=>{
  for(const hz of [30,50,59.94,60,75,90,120,144,165,240]){
    for(const [mode,limit] of [['auto',60],['eco',30],['60',60],['free',Infinity]]){
      const pace=new FramePacer()
      let frames=0,last=0,seconds=0
      for(let i=0;i<30*hz;i++){
        const now=Math.round(10000*i/hz)/10
        if(!pace.due(now,mode,true))continue
        seconds+=(now-last)/1000
        last=now;frames++
      }
      assert.ok(Math.abs(frames-30*Math.min(hz,limit))<2,hz+' Hz, '+mode+', '+frames+' fotogramas')
      assert.ok(Math.abs(30-seconds)<.06)
    }
  }
})

test('El modo automático descansa por etapas y despierta al primer toque',()=>{
  const pace=new FramePacer()
  assert.equal(pace.due(1200,'auto',false),true)
  assert.equal(pace.limit,60)
  pace.due(7198,'auto',false)
  assert.equal(pace.idle,false)
  pace.due(7200,'auto',false)
  assert.equal(pace.limit,30)
  pace.due(61200,'auto',false)
  assert.equal(pace.limit,15)
  assert.equal(pace.due(61209,'auto',false),false)
  assert.equal(pace.due(61217,'auto',true),true)
  assert.equal(pace.limit,60)
  pace.due(69600,'eco',false)
  assert.equal(pace.limit,15)
  pace.wake()
  assert.equal(pace.due(69608,'eco',false),true)
  assert.equal(pace.limit,30)
  pace.reset()
  assert.equal(pace.due(69612,'auto',false),true)
  assert.equal(pace.limit,60)
})

test('La rayuela mantiene el ritmo al apuntar y moverse, y descansa con la marca fija o entre saltos',()=>{
  const sim={player:{speed:0},neighbours:{},rayuela:{phase:'aim'}}
  assert.ok(inMotion(sim,{}))
  sim.calm=true
  assert.ok(!inMotion(sim,{}))
  for(const phase of ['throw','hop','reach','ready','collect','finished']){
    sim.rayuela.phase=phase
    assert.equal(inMotion(sim,{}),['throw','hop','reach'].includes(phase),phase)
  }
})

test('El viaje, un saludo y el movimiento de cámara mantienen la animación activa',()=>{
  const sim={player:{speed:0},neighbours:{}}
  assert.equal(inMotion(sim,{}),false)
  assert.ok(inMotion(sim,{lookX:.6}))
  assert.ok(inMotion({...sim,player:{speed:-1.3}},{}))
  assert.ok(inMotion({...sim,passenger:{}},{}))
  assert.ok(inMotion({...sim,voyage:{finish:false}},{}))
  assert.ok(!inMotion({...sim,voyage:{finish:true}},{}))
  assert.ok(inMotion({...sim,roomState:{piano:true,playing:true,mode:'listen'}},{}))
  assert.ok(!inMotion({...sim,roomState:{piano:true,playing:true,mode:'follow'}},{}))
  assert.ok(inMotion({...sim,training:{finish:false}},{}))
  assert.ok(inMotion({...sim,neighbours:{message:{}}},{}))
  assert.ok(inMotion({...sim,neighbours:{near:{sport:true}}},{}))
  assert.equal(inMotion({...sim,neighbours:{near:{}}},{}),false)
})

test('El ejercicio, el columpio y el café siguen en movimiento al soltar los mandos',()=>{
  const sim={player:{speed:0,bench:{seat:{type:'bench'}}},neighbours:{}}
  assert.equal(inMotion(sim,{}),false)
  for(const key of ['exercise','swing','cafe']){
    const pace=new FramePacer()
    sim.player.bench.seat={[key]:{}}
    for(const now of [0,6100,61000])pace.due(now,'auto',inMotion(sim,{}))
    assert.equal(pace.limit,60)
    pace.due(68000,'eco',inMotion(sim,{}))
    assert.equal(pace.limit,30)
  }
})
