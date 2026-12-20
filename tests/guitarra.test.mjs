import test from 'node:test'
import assert from 'node:assert/strict'
import { chords, instrument, musicDistance, musicFov, musicStand, playGuitar, tuningHz } from '../src/cuerdas.js'
import { vibration } from '../src/diapason.js'
import { bridge, fretY, nut, stringX, stringsZ } from '../src/guitarra.js'
import { pluckSamples } from '../src/pulsacion.js'
import { pickString } from '../src/tocar.js'

test('Afinación de las cuerdas al aire, trastes y caída de cada nota',()=>{
  assert.deepEqual(chords[0].notes,[40,45,50,55,59,64])
  assert.ok(Math.abs(tuningHz(45)-110)<.001)
  const rate=24000,data=new Float32Array(rate*3)
  const energy=start=>data.subarray(rate*start,rate*start+4800).reduce((sum,v)=>sum+v*v,0)
  for(const note of new Set(chords.flatMap(c=>c.notes))){
    if(note==null)continue
    pluckSamples(data,rate,note)
    assert.ok(data.every(v=>Number.isFinite(v) && Math.abs(v)<1))
    assert.equal(Math.abs(data[0])+Math.abs(data.at(-1)),0)
    assert.ok(energy(.1)>10 && energy(.1)>energy(.9)*10 && energy(.9)>energy(2.4)*10)
    const crossings=[]
    for(let i=rate/4;i<rate*1.76;i++){
      if(data[i]<=0 && data[i+1]>0)crossings.push(i-data[i]/(data[i+1]-data[i]))
    }
    const hz=rate*(crossings.length-1)/(crossings.at(-1)-crossings[0])
    assert.ok(Math.abs(1200*Math.log2(hz/tuningHz(note)))<.1,note+' · '+hz)
  }
})

test('La caja fija el puente y el traste limita el tramo que vibra',()=>{
  for(const {frets} of chords)for(const [i,n] of frets.entries()){
    const at=y=>[stringX(i,y),y,stringsZ]
    const still=vibration(i,n,-.017),moving=vibration(i,n,.033)
    assert.deepEqual(still,vibration(i,n,1.53))
    assert.deepEqual(moving[0],at(bridge))
    assert.deepEqual(moving.at(-1),at(nut))
    if(n===-1)assert.deepEqual(moving,still)
    else{
      assert.equal(moving.length,still.length+7)
      assert.deepEqual(moving[8],at(fretY(n)))
      assert.notEqual(moving[4][0],stringX(i,moving[4][1]))
      const ratio=(nut-bridge)/(moving[8][1]-bridge)
      assert.ok(Math.abs(ratio-2**(n/12))<.000001)
    }
  }
})

test('El puntero encuentra las seis cuerdas desde el puente hasta la cejuela al girar la pantalla',()=>{
  for(const [w,h] of [[320,480],[390,844],[915,412],[1920,1080]]){
    const size=h/(2*Math.tan(musicFov/2)*(musicDistance(w/h)-stringsZ))
    for(const y of [bridge,.331,.6,nut])for(let i=0;i<6;i++){
      const u=w/2+size*(instrument.x-y),v=h/2-size*stringX(i,y)
      assert.ok(u>0 && u<w && v>0 && v<h)
      assert.equal(pickString(u,v,w,h),i)
    }
  }
})

test('Rasgueos, arpegios y pulsaciones respetan las cuerdas apagadas y las cámaras anteriores',()=>{
  const notes=[],s=musicStand.start()
  const sim={time:2.488,roomState:s,event(name,e){if(name==='pluck')notes.push(e)}}
  const play=command=>playGuitar(sim,command)
  assert.equal(play('string5'),false)
  musicStand.operate(s,sim)
  assert.equal(play('string6'),true)
  assert.equal(notes.shift().note,40)
  assert.ok(play('string1'))
  assert.equal(notes.shift().note,64)
  assert.ok(!play('string7') && !play('map'))
  for(const chord of chords){
    assert.equal(chords[s.chord],chord)
    const active=chord.notes.filter(n=>n!=null)
    const before=s.struck.slice(),copy=s.struck
    for(const command of ['strum','strumUp','arpeggio']){
      assert.ok(play(command))
      assert.deepEqual(notes.map(e=>e.note),command==='strumUp'?active.slice().reverse():active)
      for(const [i,e] of notes.entries()){
        assert.equal(e.delay,i*(command==='arpeggio'?.117:.021))
        assert.equal(s.struck[e.string],sim.time+e.delay)
      }
      sim.time+=.317
      notes.length=0
    }
    assert.deepEqual(copy,before)
    for(let i=6;i>=1;i--)play('string'+i)
    assert.deepEqual(notes.splice(0).map(e=>e.note),active)
    for(let i=0;i<active.length;i++){play('cursorDown');play('pluck')}
    assert.deepEqual(notes.splice(0).map(e=>e.note),active)
    play('chordNext')
    assert.ok(s.struck.every(x=>x===-Infinity))
  }
  assert.equal(s.chord,0)
  play('chordPrev')
  assert.equal(s.chord,chords.length-1)
  musicStand.operate(s,sim)
  assert.ok(!s.playing && !play('strum'))
})
