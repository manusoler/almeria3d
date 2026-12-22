import test from 'node:test'
import assert from 'node:assert/strict'
import { barAt, barDepth, barTop, barX, musicView, standGap } from '../src/baquetas.js'
import { musicStep, phrase, pitch, playBars, startMusic } from '../src/eco.js'
import { diff, dot, look, offset, point, unit } from '../src/math.js'
import { People } from '../src/people.js'
import { benchActor } from '../src/sentarse.js'
import { playSurface } from '../src/tocar.js'

const play=(music,action)=>playBars({music},action)
const key=i=>'bar'+(i+1)

test('Láminas · Los dedos alcanzan las ocho notas al girar y al cambiar de formato',()=>{
  for(const [w,h] of [[1920,1080],[320,720],[720,320],[412,892],[844,390],[624,624]]){
    for(const yaw of [-1.46,0,.54,3.141]){
      const seat={x:1408.48,y:51.345,z:-968.01,yaw}
      const {eye,target,fov}=musicView(seat,true,16,w/h)
      const view=look(eye,target)
      const tap=(u,v)=>{
        const [x,z]=offset([seat.x,seat.z],u,v,yaw)
        const [a,b,c]=point(view,[x,seat.y+barTop,z])
        const k=-h/(2*c*Math.tan(fov/2))
        return barAt(w/2+k*a,h/2-k*b,w,h)
      }
      for(let i=0;i<8;i++){
        for(const v of [-.47,0,.47])for(const u of [-.039,0,.039])
          assert.equal(tap(barX(i)+u,barDepth(i)*v),i)
      }
      assert.equal(tap(.453,0),undefined)
      assert.equal(tap(0,-.29),undefined)
    }
  }
})

test('Láminas · Acordes a dos manos, barrido, repetición y selección circular',()=>{
  assert.equal(play(null,'bar1'),false)
  const s=startMusic('metal'),hits=[]
  const advance=dt=>musicStep(s,dt,(name,{hz})=>{assert.equal(name,'bar');hits.push(hz)})
  assert.equal(play(s,'bar9'),false)
  assert.equal(play(s,'enter'),false)
  play(s,'barLeft')
  assert.equal(s.cursor,7)
  play(s,'strike')
  play(s,'barRight')
  play(s,'strike')
  advance(.085)
  assert.equal(hits.length,0)
  advance(.001)
  assert.deepEqual(hits,[pitch('metal',7),pitch('metal',0)])
  for(const i of [0,0,1,2,3,4,5,6,7])play(s,key(i))
  assert.ok(Math.abs(s.queue[1].at-s.queue[0].at-.109)<1e-8)
  advance(1)
  assert.deepEqual(hits.slice(2),[0,0,1,2,3,4,5,6,7].map(i=>pitch('metal',i)))
  assert.equal(pitch('wood',7),2*pitch('wood',0))
  assert.ok(Math.abs(pitch('wood',7)-pitch('metal',0))<.002)
})

test('Barrido · Dos dedos recorren las notas en sentidos opuestos sin duplicar ni saltar golpes',()=>{
  const held=new Map(),notes=[],captures=[]
  const row={setPointerCapture:id=>captures.push(id)}
  playSurface(row,held,e=>e.key,i=>notes.push(i))
  const press=(pointerId,key,button=0)=>row.onpointerdown({pointerId,key,button,preventDefault(){}})
  const move=(pointerId,key)=>row.onpointermove({pointerId,key})
  press(1,0)
  press(2,7)
  press(3,3,2)
  press(4,null)
  move(1,0)
  move(2,4)
  move(1,null)
  move(1,3)
  row.onlostpointercapture({pointerId:1})
  move(1,7)
  move(2,5)
  row.onlostpointercapture({pointerId:2})
  assert.deepEqual(captures,[1,2])
  assert.deepEqual(notes,[0,7,6,5,4,1,2,3,5])
  assert.equal(held.size,0)
})

test('Baquetas · El mango permanece en el puño al recogerlo, cambiar de lámina y golpear',()=>{
  const people=new People({upload:m=>m},true)
  people.build().next()
  const rig=people.rigs[0]
  const seat={x:0,z:0,y:0,yaw:.61,bars:{tone:'metal'}}
  const bench={seat,gap:standGap,t:0,feet:[0,0],startFeet:[0,0]}
  const walker={bench,y:0,yaw:seat.yaw,phase:0,gait:0,jump:0,speed:0}
  const check=()=>{
    const items=[]
    people.draw(items,benchActor(walker),0,bench.t,true)
    const mallets=items.filter(o=>o.mesh===people.mallet)
    const elbows=items.filter(o=>o.mesh===rig.gripArm)
    assert.equal(mallets.length,2)
    for(const [i,s] of [-1,1].entries()){
      const wrist=items.find(o=>o.mesh===rig.hands.fist[i]).model
      const center=point(wrist,[-s*.023,-.085,0])
      const handle=point(mallets[i].model,[0,0,.007])
      assert.ok(Math.hypot(...diff(center,handle))<.0002)
      const pivot=point(wrist,[0,0,0])
      const forearm=diff(pivot,point(elbows[i].model,[0,0,0]))
      const hand=diff(point(wrist,[0,-1,0]),pivot)
      assert.ok(dot(unit(forearm),unit(hand))>.81)
    }
  }
  for(let i=0;i<38;i++){
    bench.t=.86+i*.01
    check()
  }
  const s=bench.music=startMusic('metal')
  for(const keyPair of [[0,7],[3,4],[1,6],[2,5]]){
    for(const i of keyPair)play(s,key(i))
    for(let i=0;i<26;i++){
      musicStep(s,.011,()=>{})
      check()
    }
  }
})

for(const tone of ['wood','metal']){
  test('Eco · Tres rondas sin reloj, repetición y despedida en '+(tone==='metal'?'el metalófono':'el xilófono'),()=>{
    const names=new Set()
    for(const hz of [20,30,60,120]){
      const s=startMusic(tone),hits=[],song=[]
      const tick=seconds=>{
        for(let i=0;i<Math.round(seconds*hz);i++)musicStep(s,1/hz,(_,note)=>{
          assert.equal(note.tone,tone)
          hits.push(note.hz)
        })
      }
      play(s,'echo')
      play(s,'bar3')
      play(s,'freePlay')
      tick(2)
      assert.deepEqual(hits,[])
      play(s,'echo')
      for(let r=0;r<3;r++){
        assert.equal(s.round,r)
        assert.equal(s.mode,'listen')
        const [name,notes]=phrase(s)
        assert.equal(notes.length,3+r)
        names.add(name)
        const melody=notes.map(i=>pitch(tone,i))
        song.push(...melody)
        tick(3.2)
        assert.deepEqual(hits.splice(0),melody)
        assert.equal(s.mode,'answer')
        play(s,'echo')
        tick(3.2)
        assert.deepEqual(hits.splice(0),melody)
        play(s,key(notes[0]))
        tick(.2)
        play(s,key((notes[1]+1)%8))
        tick(7)
        assert.ok(s.miss && s.count===1 && s.mode==='answer')
        for(const i of notes.slice(1)){
          play(s,key(i))
          tick(.2)
          assert.equal(s.miss,false)
        }
        assert.equal(s.mode,'won')
        assert.deepEqual(hits.splice(2),melody.slice(1))
        hits.length=0
        tick(.8)
      }
      assert.equal(s.mode,'finale')
      tick(5)
      assert.deepEqual(hits,song)
      assert.equal(s.mode,'done')
      play(s,'echo')
      assert.equal(s.round,0)
      assert.equal(s.mode,'listen')
    }
    assert.equal(names.size,3)
  })
}
