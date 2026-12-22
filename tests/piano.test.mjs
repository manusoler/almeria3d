import test from 'node:test'
import assert from 'node:assert/strict'
import { musicStand, playGuitar, tuningHz } from '../src/cuerdas.js'
import { PianoSound, pianoSamples } from '../src/martillos.js'
import { Mesh } from '../src/mesh.js'
import { grandPiano } from '../src/piano.js'
import { keyDepth, keyPoint, keyboard, keyboardLens, keys, nextNote, pickKey, playPiano,
  rehearsal, score, shortcuts, silencePiano } from '../src/teclado.js'

function start(){
  const events=[],s=rehearsal.start()
  const sim={time:1,roomState:s,event(name,value){events.push([name,value,this.time])}}
  rehearsal.operate(s,sim)
  const play=command=>assert.ok(playPiano(sim,command))
  const tick=(seconds,hz=60)=>{
    for(let i=0;i<Math.round(seconds*hz);i++){
      sim.time+=1/hz
      rehearsal.advanceMotion(s,1/hz,sim)
    }
  }
  return {sim,s,events,play,tick}
}

test('Piano · El teclado completo y las dos octavas coinciden con la proyección en las dos orientaciones',()=>{
  assert.equal(keyboard.length,88)
  assert.equal(keyboard.filter(k=>!k.black).length,52)
  assert.equal(keyboard[0].note,21)
  assert.equal(keyboard.at(-1).note,108)
  assert.equal(keys.length,25)
  assert.equal(keys[9].label,'La')
  assert.equal(tuningHz(keys[9].note),440)
  assert.deepEqual(shortcuts.filter(k=>+k),[...'12345678'])
  for(const [w,h] of [[320,590],[390,810],[400,400],[650,600],[568,320],[900,390],[1920,1080]]){
    for(const high of [0,1]){
      const {single}=keyboardLens(w/h,high)
      const visible=single?keys.slice(high*12,high*12+13):keys
      for(const {index:i,black} of visible){
        const [x,y,unit]=keyPoint(i,w,h,high)
        assert.ok(x>0 && x<w && y>0 && y<h)
        for(const d of [-1,0,1]){
          assert.equal(pickKey(x+d*unit*(black?.21:.434),y,w,h,high),i)
        }
      }
      assert.equal(pickKey(w/2,0,w,h,high),undefined)
      assert.equal(pickKey(w/2,h,w,h,high),undefined)
    }
  }
})

test('Piano · Un acorde conserva las otras voces al soltar, deslizar, cambiar de octava o perder el foco',()=>{
  const {sim,s,events,play,tick}=start()
  assert.ok(!playGuitar(sim,'strum'))
  play({piano:'touch1',absolute:0})
  play({piano:'Digit1',relative:0})
  play({piano:'touch2',absolute:4})
  play({piano:'touch2',absolute:4})
  const held=s.keys
  tick(.1)
  assert.equal(keyDepth(s,0,sim.time),1)
  play('pedal')
  play('octave')
  play({piano:'Digit1'})
  play({piano:'Digit1',relative:0})
  play({piano:'touch2',absolute:7})
  assert.deepEqual([...s.held.values()].sort((a,b)=>a-b),[0,7,12])
  assert.equal(held[4].up,Infinity)
  assert.equal(s.keys[4].up,sim.time)
  assert.deepEqual(events.filter(([k])=>k==='pianoRelease').map(([,n])=>n),[64])
  assert.deepEqual(events.filter(([k])=>k==='piano').map(([,v])=>[v.note,v.pedal]),
    [[60,false],[60,false],[64,false],[72,true],[67,true]])
  play({piano:'touch1'})
  tick(.2)
  assert.equal(keyDepth(s,0,sim.time),0)
  assert.equal(keyDepth(s,7,sim.time),1)
  play('releasePiano')
  assert.equal(events.at(-1)[0],'pianoStop')
  assert.ok(!s.held.size && !s.pedal && s.keys.every(v=>!v))
  play('higherKey')
  assert.ok(s.selecting)
  play({piano:'pad',pick:true})
  assert.equal(s.held.get('pad'),8)
  play('lowerKey')
  play({piano:'pad'})
  assert.equal(events.at(-1)[1],68)
  assert.ok(!s.held.size)
  rehearsal.operate(s,sim)
  assert.ok(!playPiano(sim,'pedal'))
  sim.roomState=musicStand.start()
  musicStand.operate(sim.roomState,sim)
  assert.ok(!playPiano(sim,'silence'))
  assert.ok(playGuitar(sim,'strum'))
})

test('Piano · La interpretación a 20 y 120 FPS respeta las duraciones, el bajo y el paso automático al ensayo',()=>{
  assert.equal(score.reduce((sum,[,n])=>sum+n,0),48)
  assert.equal(score.filter(([,,bass])=>bass!=null).length,15)
  for(const hz of [20,30,60,120]){
    const {s,events,play,tick}=start()
    play('lesson')
    assert.equal(s.mode,'listen')
    tick(16,hz)
    assert.equal(s.mode,'follow')
    assert.equal(nextNote(s),score[0][0])
    assert.equal(s.octave,1)
    assert.ok(!s.held.size)
    const melody=events.filter(([name,value])=>name==='piano' && value.level>.8)
    const bass=events.filter(([name,value])=>name==='piano' && value.level<.8)
    assert.deepEqual(melody.map(([,v])=>v.note-60),score.map(([i])=>i))
    assert.deepEqual(bass.map(([,v])=>v.note-60),score.flatMap(([,,n])=>n??[]))
    let expected=1.153
    for(const [index,[,,t]] of melody.entries()){
      assert.ok(Math.abs(t-expected)<=1/hz+1e-8)
      expected+=.327*score[index][1]
    }
  }
})

test('Piano · Los errores no saltan notas y se pueden completar los ocho compases con las teclas iluminadas',()=>{
  const {s,events,sim,play,tick}=start()
  play('lesson')
  tick(1)
  play({piano:'key',relative:9})
  assert.equal(s.mode,'free')
  play('lesson')
  play('lesson')
  play('octave')
  assert.equal(s.octave,1)
  play({piano:'key',relative:5})
  assert.equal(s.index,0)
  play({piano:'key'})
  for(const [i,[n]] of score.entries()){
    assert.equal(s.index,i)
    assert.equal(nextNote(s),n)
    play({piano:'key',relative:n-12})
    play({piano:'key'})
    tick(.05)
    assert.equal(keyDepth(s,n,sim.time),1)
    tick(.25)
  }
  assert.equal(s.mode,'done')
  assert.equal(nextNote(s),null)
  tick(2)
  assert.ok(!s.held.size)
  play('lesson')
  silencePiano(sim)
  assert.equal(events.at(-1)[0],'pianoStop')
  play('silence')
  tick(5)
  assert.ok(s.mode==='free' && !s.held.size)
})

test('Piano · Las teclas giran sobre el apoyo sin adelantar el reloj al repetir el dibujo',()=>{
  const room={block(){},yaw:.6,point:(u,v)=>[u,v],y:2}
  grandPiano(new Mesh(100),room)
  const [whole,black,white]=room.mobiles
  const {s,sim,play,tick}=start()
  const still=rehearsal.start()
  assert.ok(whole.motion(0,still))
  assert.equal(whole.motion(0,s),null)
  assert.equal(white.copies(0,still).length,0)
  const initial=white.copies(0,s)
  assert.equal(initial.length,15)
  assert.equal(black.copies(0,s).length,10)
  play({piano:'tap',relative:0})
  tick(.1)
  const a=white.copies(sim.time,s)
  assert.deepEqual(a,white.copies(sim.time,s))
  assert.notDeepEqual(a[0],initial[0])
  assert.deepEqual(a.slice(1),initial.slice(1))
  assert.deepEqual(a[0].slice(12),initial[0].slice(12))
  play({piano:'tap'})
  tick(.2)
  assert.deepEqual(initial,white.copies(sim.time,s))
})

test('Piano · La cuerda suena a su frecuencia, decae, no satura y se vuelve a generar sin acumular muestras',()=>{
  const rate=24000,samples=new Float32Array(rate*4.5)
  function power(hz){
    let x=0,y=0
    const a=2*Math.PI*hz/rate
    for(let i=0;i<rate/2;i++){
      x+=samples[i]*Math.cos(a*i)
      y+=samples[i]*Math.sin(a*i)
    }
    return Math.hypot(x,y)
  }
  for(const note of [60,69,76,84]){
    pianoSamples(samples,rate,note)
    const hz=tuningHz(note)
    assert.ok(power(hz)>power(tuningHz(note+1))*8)
    assert.ok(power(hz)>power(tuningHz(note-1))*8)
    assert.ok(samples.every(x=>Math.abs(x)<1))
    assert.ok(samples.subarray(0,rate/2).some(x=>Math.abs(x)>.25))
    assert.ok(samples.subarray(rate*4).every(x=>Math.abs(x)<.04))
    assert.equal(Math.abs(samples[0])+Math.abs(samples.at(-1)),0)
    const first=samples.slice()
    pianoSamples(samples,rate,note)
    assert.deepEqual(samples,first)
  }
})

test('Piano · El pedal conserva la resonancia, una nueva pulsación reutiliza la muestra y el silencio corta todas las voces',()=>{
  const ctx={
    currentTime:5,
    createBuffer:(channels,length)=>({getChannelData:()=>new Float32Array(length)}),
    createGain:()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}}),
    createBufferSource:()=>({start(){},stop(t){this.stopAt=t},connect:g=>g,disconnect(){}})
  }
  const piano=new PianoSound(ctx,{}),hit=note=>piano.play({note,level:1,pedal:piano.pedal})
  hit(65)
  const {node}=piano.voices.get(65)
  piano.sustain(true)
  hit(69)
  piano.release(65)
  assert.equal(piano.voices.size,2)
  assert.equal(node.stopAt,undefined)
  hit(65)
  const next=piano.voices.get(65).node
  assert.ok(node.stopAt<5.06)
  assert.equal(node.buffer,next.buffer)
  node.onended()
  assert.equal(piano.voices.get(65).node,next)
  piano.release(69)
  piano.sustain(false)
  assert.deepEqual([...piano.voices.keys()],[65])
  piano.release(65)
  assert.ok(next.stopAt>5.3)
  hit(60)
  hit(64)
  piano.sustain(true)
  piano.silence()
  assert.ok(!piano.voices.size && !piano.pedal)
})
