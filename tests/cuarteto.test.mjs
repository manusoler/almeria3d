import test from 'node:test'
import assert from 'node:assert/strict'
import { beats, noteAt, players, score } from '../src/cuarteto.js'
import { conduct, conducting } from '../src/batuta.js'
import { batonPose, stringPose } from '../src/interpretes.js'
import { BowSound, frequency, spectrum } from '../src/arcos.js'
import { playGuitar } from '../src/cuerdas.js'
import { buildLook } from '../src/ropa.js'
import { diff, point } from '../src/math.js'

const room={...conducting,local:(x,z)=>[x,z],point:(x,z)=>[x,z],y:2,yaw:0}
function play(arrival='Batuta'){
  const [x,z]=room.arrivals[arrival]
  const s=room.start(),sim={room,walker:{x,z},roomState:s}
  room.operate(s,sim)
  return {s,run:dt=>room.advanceMotion(s,dt),press:k=>conduct(sim,k),sim}
}

test('Los cuatro arcos se invierten al cambiar de nota y cierran juntos el compás 24',()=>{
  assert.equal(beats,72)
  for(const [i,part] of score.entries()){
    let t=0,bow=0
    assert.equal(part.length,2*beats)
    while(t<beats){
      const n=noteAt({beat:t},i)
      assert.ok(n.pitch>=[55,55,48,36][i] && n.pitch<90)
      assert.notEqual(n.bow,bow)
      assert.equal(n.start,t)
      t+=n.length
      assert.equal(noteAt({beat:t-.0001},i),n)
      bow=n.bow
    }
    assert.equal(t,beats)
  }
})

test('Un golpe por pulso, incluso con dos entradas simultáneas y cambios de tempo',()=>{
  for(const fps of [20,30,60,120,240]){
    const {s,run,press,sim}=play()
    assert.equal(playGuitar(sim,'strum'),false)
    run(1)
    assert.equal(s.mode,'ready')
    for(let i=0;i<45*fps;i++){
      if(Math.abs(s.beat-Math.round(s.beat))<.08 && s.beat<71.5){
        press('beat')
        press('beat')
      }
      run(1/fps)
    }
    assert.equal(s.mode,'done')
    assert.equal(s.beat,72)
    assert.equal(s.hits,72)
    assert.equal(s.longest,72)
    press('beat')
    assert.equal(s.hits,1)
    for(let i=0;i<22;i++)press('faster')
    assert.equal(s.bpm,144)
    run(1.25)
    for(let i=0;i<22;i++)press('slower')
    assert.equal(s.bpm,54)
    run(10)
    assert.equal(s.beat,12)
    press('reset')
    assert.equal(s.hits,0)
    assert.equal(s.beat,0)
    assert.equal(s.mode,'ready')
  }
})

test('El ensayo desde la primera fila permite escuchar y pausar sin puntuar',()=>{
  const {s,press,run,sim}=play('Ensayo')
  assert.ok(s.listening)
  run(1.25)
  assert.equal(s.beat,2)
  press('beat')
  run(4)
  assert.equal(s.beat,2)
  press('prevPart')
  assert.equal(s.focus,3)
  for(let i=0;i<3;i++){
    press('view')
    const before={...s},wide=room.playView(12,1.8,s),narrow=room.playView(12,.42,s)
    for(const view of [wide,narrow])assert.ok([...view.eye,...view.target,view.yaw,view.fov].every(Number.isFinite))
    assert.deepEqual(before,s)
  }
  press('beat')
  run(44)
  assert.equal(s.mode,'done')
  assert.equal(s.hits,0)
  press('reset')
  assert.equal(s.mode,'play')
  room.operate(s,sim)
  assert.ok(!s.listening && !s.playing)
  assert.equal(press('beat'),false)
})

test('Brazos, pies y manos alcanzan el arco y la batuta sin avanzar el reloj al dibujar',()=>{
  const {s}=play()
  s.mode='play'
  for(let j=0;j<beats*12;j++){
    s.beat=j/12
    s.accent=1-j%12/12
    s.focus=j%5-1
    const t=s.beat*60/s.bpm
    const before={...s}
    for(let i=-1;i<4;i++){
      const {hip,yaw,torso,limbs}=i<0?batonPose(s,t):stringPose(s,i,t)
      const {shoulder}=buildLook(i<0?0:players[i].style,[])
      for(const k of [-1,1]){
        const {hand,wrist,ankle}=limbs(k)
        assert.ok(hand.every(Number.isFinite))
        const arm=Math.hypot(...diff(wrist,point(torso,[k*shoulder,.433,0])))
        const leg=Math.hypot(...diff(ankle,hip.map((x,j)=>x+k*.094*[Math.cos(yaw),0,Math.sin(yaw)][j])))
        assert.ok(arm<.551 && leg<.896)
      }
    }
    assert.deepEqual(s,before)
  }
})

test('Cuatro voces sin duplicados al repetir el dibujo, con vibrato y apagado en pausa o al salir',()=>{
  const {s,run,press}=play('Ensayo')
  const param=()=>({setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}})
  const starts=[],nodes=()=>({connect:n=>n,gain:param(),pan:param()})
  const ctx={currentTime:0,createGain:nodes,createStereoPanner:nodes,
    createPeriodicWave:(real,imag)=>imag,
    createOscillator:()=>({...nodes(),frequency:param(),detune:param(),setPeriodicWave(){},start(t){starts.push(this)},stop(t){this.off=t}})}
  const audio=new BowSound(ctx,{})
  assert.equal(frequency(69),440)
  assert.ok(spectrum(440,0).every(Number.isFinite))
  for(let i=0;i<5;i++)audio.update(s)
  assert.equal(audio.voices.size,4)
  assert.equal(starts.length,8)
  const cello=audio.voices.get(3)
  press('prevPart')
  audio.update(s)
  assert.ok(audio.voices.get(3).gain>audio.voices.get(0).gain)
  run(1.25)
  ctx.currentTime=1.25
  audio.update(s)
  assert.notEqual(cello,audio.voices.get(3))
  assert.ok(cello.tone.off<1.5)
  press('beat')
  audio.update(s)
  assert.equal(audio.voices.size,0)
  assert.ok(starts.every(n=>n.off<1.5))
  press('beat')
  audio.update(s)
  assert.equal(audio.voices.size,4)
  audio.update(null)
  assert.equal(audio.voices.size,0)
})
