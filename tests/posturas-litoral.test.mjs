import test from 'node:test'
import assert from 'node:assert/strict'
import { diff, mul, point } from '../src/math.js'
import { drawHelm, drawPianist } from '../src/posturas-litoral.js'
import { gripPose } from '../src/faluca.js'
import { quarterdeck, shipPose } from '../src/travesia.js'
import { fingertip, playPiano, rehearsal } from '../src/teclado.js'

// Las cuatro piezas rígidas dejan a la vista las posiciones de las
// articulaciones que después usa también la ropa de primer plano.
const rig={head:{animated:()=>'head'},chest:'chest',upper:'thigh',shin:'shin',foot:'foot',
  arm:'arm',gripArm:'forearm',shoulder:.182*.943,grips:['left','right'],hands:{loose:['left','right']}}
const gap=(a,b)=>Math.hypot(...diff(a,b))
function verify(draw,camera){
  const first=[],second=[],before=structuredClone({...camera,room:null})
  draw(first,rig,camera)
  draw(second,rig,camera)
  assert.deepEqual(first,second)
  assert.deepEqual({...camera,room:null},before)
  const model=(name,i=0)=>first.filter(o=>o.mesh===name)[i].model
  const at=(name,i,y=0)=>point(model(name,i),[0,y,0])
  for(const [i,name] of ['left','right'].entries()){
    const s=i?1:-1
    assert.ok(gap(at('thigh',i,-.451),at('shin',i))<.0005)
    assert.ok(gap(at('shin',i,-.445),at('foot',i))<.0005)
    assert.ok(gap(at('arm',i,-.29),at('forearm',i))<.0005)
    const wrist=point(model(name),camera.voyage?[0,.029,.056]:[0,0,0])
    assert.ok(gap(at('forearm',i,-.261),wrist)<.0005)
    if(camera.voyage){
      const base=shipPose(camera.voyage,camera.time)
      const foot=point(base,[-.524+.053*s,quarterdeck+.087,6.204+.262*s])
      assert.ok(gap(at('foot',i),foot)<.0005)
      assert.deepEqual(model(name),mul(base,gripPose(camera.voyage.rudder,s)))
    }
  }
}

test('Faluca · Los pies y las manos siguen la cubierta y el timón incluso con escora y a tope de caña',()=>{
  for(const rudder of [-1,-.8,0,.8,1])for(const heel of [-.22,0,.22])for(const time of [0,.5,1.5,2.4,4]){
    const voyage={yaw:.92,x:1568,z:1925,heel,rudder,turnRate:.63*rudder}
    const camera={voyage,time,eye:[1569,4.2,1923]}
    verify(drawHelm,camera)
    const items=[]
    drawHelm(items,rig,{...camera,onDeck:true})
    assert.equal(items.length,0)
  }
})

test('Piano · La muñeca alcanza las dos octavas y la postura se conserva al volver a dibujar una pulsación',()=>{
  const roomState=rehearsal.start(),room={yaw:.68,y:2,point:()=>[1751,1842]}
  const sim={roomState,time:0,event(){}}
  rehearsal.operate(roomState,sim)
  playPiano(sim,'view')
  for(const [left,right] of [[0,24],[11,12],[1,13],[10,22],[0,19],[10,17]]){
    const from=fingertip(roomState,1,sim.time)
    playPiano(sim,{piano:'touch1',absolute:left})
    playPiano(sim,{piano:'touch2',absolute:right})
    assert.deepEqual(fingertip(roomState,1,sim.time),from)
    const frame={...roomState}
    for(const dt of [0,.04,.092])verify(drawPianist,{roomState:frame,room,time:sim.time+dt})
    const t=sim.time+.092,tip=fingertip(frame,1,t)
    playPiano(sim,{piano:'touch2'})
    assert.deepEqual(tip,fingertip(frame,1,t))
    sim.time+=.21
  }
})
