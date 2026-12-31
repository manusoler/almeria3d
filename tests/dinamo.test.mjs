import test from 'node:test'
import assert from 'node:assert/strict'
import { cercaDel59, dinamo, letrero59, paso59, recuerdo59, rodar } from '../src/dinamo.js'
import { offset, TAU } from '../src/math.js'
import { plato, piñon } from '../src/pedaleo.js'

test('El escaparate del 59 solo se abre desde la acera y se cierra al alejarse o dejarlo',()=>{
  for(const giro of [0,-.904,1.741,Math.PI]){
    const city={recuerdo59:{x:21,z:6,giro}}
    const delante=(u,v)=>{
      const [x,z]=offset([21,6],u,v,giro)
      return cercaDel59({city,walker:{x,z}})
    }
    assert.ok(delante(.08,1.37) && !delante(.32,-.8) && !delante(1.6,.47) && !delante(0,2.32))
  }
  const s={time:2,event(){},announce(){},camera:{},juntoAl59:true}
  recuerdo59(s)
  paso59(s,{})
  assert.ok(s.camera.recuerdo59)
  s.time=27
  paso59(s,{})
  assert.ok(!s.camera.recuerdo59)
})

test('Dos vueltas de pedal y nueve de rueda con idéntico movimiento a 15, 30, 60 y 120 Hz',()=>{
  const inicio=2,pedal=4,j={inicio,pedal}
  const final=dinamo(j,pedal+rodar)
  assert.ok(Math.abs(final.biela-2*TAU)<1e-10)
  assert.ok(Math.abs(final.rueda-9*TAU)<1e-10)
  assert.equal(final.luz,0)
  assert.ok(dinamo(j,pedal+1).luz>.9)
  for(const hz of [15,30,60,120]){
    let t=inicio,p=dinamo(j,t)
    for(let i=1;i<=hz*9;i++){
      t+=1/hz
      const q=dinamo(j,t)
      assert.ok(p.biela<=q.biela+1e-10 && p.rueda<=q.rueda+1e-10)
      if(t<=pedal+1.62)assert.ok(Math.abs(q.biela*plato/piñon-q.rueda)<1e-10)
      if(i%(hz/15)===0){
        const ref=dinamo(j,inicio+i/hz)
        for(const k in q)assert.ok(Math.abs(q[k]-ref[k])<1e-9,k)
      }
      p=q
    }
  }
})

test('El timbre tiene su propio pulso y no mueve el pedal',()=>{
  const avisos=[],s={camera:{},time:0,event:k=>avisos.push(k),announce(){}}
  for(const t of [0,.24,1.19,1.24,2.1,2.15,2.8]){
    s.time=t
    assert.ok(recuerdo59(s))
  }
  assert.equal(letrero59(s),'Toca el timbre')
  assert.equal(s.camera.recuerdo59.pedal,1.19)
  assert.deepEqual(avisos,['click','click','bell','bell'])
})
