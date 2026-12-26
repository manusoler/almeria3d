import test from 'node:test'
import assert from 'node:assert/strict'
import { ballStep } from '../src/balon.js'
import { aimAtScreen, penaltyTarget, penaltyView } from '../src/camara-penaltis.js'
import { football } from '../src/futbol.js'
import { rumbleFor } from '../src/input.js'
import { shotActor, shotPosture } from '../src/lanzador.js'
import { shotCue } from '../src/marcador-penaltis.js'
import { posture } from '../src/marcha.js'
import { cross, diff, dot, offset, point, pose, unit } from '../src/math.js'
import { penaltyKey, rayuelaKey, syncPenalties } from '../src/partida.js'
import { aimPenalty, cancelPenalty, chargeTime, penaltyPress, penaltyStep, runUp, startPenalties } from '../src/penaltis.js'
import { ballRadius, crossbar, goal, netDepth, penaltySpots, spotPoint } from '../src/porteria.js'
import { keeperFrame, readKeeper } from '../src/portero.js'
import { showScore } from '../src/videomarcador.js'

const idle={turn:0,forward:0,right:0}
const field={x:2545,y:20.036,z:-4,yaw:.055,s:1,d:52.5}
const close=(v,w,d=1e-6)=>assert.ok(Math.abs(v-w)<d,v+' ≠ '+w)

function visit(index=0,local=false){
  const spot=penaltySpots(local?{...field,s:.79,yaw:0}:field,!local)[index]
  const sim={nearbyPenalty:spot,neighbours:{reset(){}},target(){},resetCamera(){},events:[],
    event(name,value){this.events.push([name,value])},placeWalker(x,z,yaw){this.walker={x,z,yaw}}}
  assert.ok(startPenalties(sim))
  return sim
}
function tick(sim,seconds,fps=60){
  for(let i=0;i<Math.round(fps*seconds);i++)penaltyStep(sim,1/fps,idle)
}
function shoot(sim,x,y,seconds=.7,fps=60){
  assert.ok(penaltyPress(sim,'key',true))
  tick(sim,seconds,fps)
  aimPenalty(sim.penalties,x,y)
  assert.ok(penaltyPress(sim,'key',false))
  assert.equal(sim.penalties.phase,'run')
}

test('Penaltis · cinco tiros con parada, engaño, poste y larguero a 20, 30, 60 y 120 Hz',()=>{
  let trace
  for(const fps of [20,30,60,120]){
    const sim=visit(),s=sim.penalties
    const frames=[]
    for(const [i,[x,y,side,result]] of [
      [0,1.14,undefined,'goal'],[-2.12,1,-1,'save'],[.02,1.07,0,'save'],[-2.12,1,1,'goal'],[4.51,1.33,-1,'wide']
    ].entries()){
      assert.equal(s.round,i)
      assert.equal(!!keeperFrame(s),i>0)
      shoot(sim,x,y,.7,fps)
      assert.equal(s.keeper?.side,side)
      tick(sim,.9,fps)
      assert.equal(s.phase,'flight')
      assert.ok(!penaltyPress(sim,'pad',true))
      frames.push([s.ball.x,s.ball.y,s.ball.z])
      tick(sim,.8,fps)
      assert.equal(s.result,result)
      assert.equal(s.results.length,i+1)
      assert.ok(penaltyPress(sim,'pad',true))
    }
    assert.equal(s.phase,'finished')
    assert.ok(s.record && sim.penaltiesBest===2)
    tick(sim,5,fps)
    const names=sim.events.map(([name])=>name)
    assert.equal(names.filter(n=>n==='kick').length,5)
    assert.equal(names.filter(n=>n==='glove').length,2)
    assert.equal(names.filter(n=>n==='goal').length,2)
    assert.equal(names.filter(n=>n==='finishPenalties').length,1)
    if(trace)frames.flat().forEach((v,i)=>close(v,trace[i]))
    trace=frames.flat()
    for(const [x,y,kind,result] of [[3.56,1,'post','goal'],[3.65,1,'post','post'],[0,2.38,'bar','bar'],[0,2.26,'bar','goal']]){
      assert.ok(startPenalties(sim))
      shoot(sim,x,y,.7,fps)
      tick(sim,2.65,fps)
      assert.equal(sim.penalties.wood,kind)
      assert.equal(sim.penalties.result,result)
    }
  }
})

test('Gente de Almería · el guiño del ferial solo cuenta tandas completas, aunque haya un récord anterior',()=>{
  const sim=visit()
  sim.penaltiesBest=5
  for(const goals of [0,1]){
    startPenalties(sim)
    for(let i=0;i<5;i++){
      assert.equal(sim.lastPenalties,goals?0:undefined)
      shoot(sim,0,1.14,i<goals?.7:0)
      tick(sim,5)
    }
    assert.equal(sim.penalties.phase,'finished')
    assert.equal(sim.lastPenalties,goals)
    assert.equal(sim.penaltiesBest,5)
  }
})

test('Penaltis · un toque sin cargar se queda corto y el exceso de fuerza eleva el tiro',()=>{
  for(const [t,result] of [[0,'short'],[.1,'short'],[.6,'goal'],[.9,'goal'],[1.4,'wide']]){
    const sim=visit(),s=sim.penalties
    shoot(sim,.96,1.522,t)
    tick(sim,2.6)
    assert.equal(s.result,result)
    if(result==='short')assert.ok(s.ball.z>-goal.mark)
    if(result==='wide')assert.ok(s.height>crossbar)
  }
  for(const name of ['kick','woodwork','glove','goal']){
    const {strong,weak,ms}=rumbleFor(name,.7)
    assert.ok(strong>0 && strong<=1 && weak>0 && weak<=1 && ms<200)
  }
})

test('Penaltis · sólo cuenta al cruzar el balón entero y el fondo de la red lo retiene',()=>{
  const sim=visit(),s=sim.penalties
  Object.assign(s.ball,{x:1,y:1,z:-goal.mark-goal.line*.5-ballRadius+.012,vz:-4})
  assert.equal(ballStep(s,1/360,sim),undefined)
  assert.equal(ballStep(s,1/360,sim),'goal')
  for(const x of [-3.34,0,3.56])for(const y of [.23,1.6,2.17])for(const power of [.42,.59,.78]){
    const game=visit(),state=game.penalties
    shoot(game,x,y,power*chargeTime)
    tick(game,2.68)
    assert.equal(state.result,'goal')
    const b=state.ball
    assert.ok(-b.z>goal.mark+ballRadius+goal.line/2)
    assert.ok(-b.z<=goal.mark+netDepth(b.y)-ballRadius+.001)
    assert.ok(Math.abs(b.x)<=goal.half-ballRadius && b.y>=ballRadius)
    assert.equal(game.events.filter(([n])=>n==='goal').length,1)
  }
})

test('Penaltis · sólo suelta el dispositivo que empezó y cancelar no cuesta un tiro',()=>{
  const sim=visit(),s=sim.penalties
  assert.ok(penaltyPress(sim,'pad',true))
  penaltyStep(sim,.792,{turn:1,right:1,forward:1})
  assert.ok(s.power>.6 && s.aimX>3 && s.aimY>2)
  assert.match(shotCue(s,true,false)[2],/Suelta/)
  assert.ok(!penaltyPress(sim,'key',false))
  assert.ok(!penaltyPress(sim,'touch',true))
  cancelPenalty(s,'key')
  assert.equal(s.held,'pad')
  cancelPenalty(s,'pad')
  assert.equal(s.power,0)
  assert.ok(!penaltyPress(sim,'pad',false))
  assert.equal(s.phase,'aim')
  assert.equal(s.results.length,0)
  assert.ok(penaltyPress(sim,'touch',true))
  cancelPenalty(s)
  assert.equal(s.held,null)
  assert.match(shotCue(s,false,true)[1],/Toca/)
  assert.match(shotCue(s,true,false)[1],/palanca/)
  assert.match(shotCue(s,false,false)[1],/flechas/)
  aimPenalty(s,400,-54)
  assert.ok(s.aimX<5 && s.aimY>ballRadius)
})

test('Penaltis · la quinta ocasión da paso a la foto, el mensaje de ánimo y la revancha',()=>{
  const sim=visit()
  for(const [x,message] of [[3.195,'¡Pleno!'],[4.5,'¡Ánimo, que el siguiente es el bueno!']]){
    const s=sim.penalties
    s.close=true
    for(let i=0;i<5;i++){
      shoot(sim,x,1.18)
      tick(sim,4)
    }
    assert.equal(s.phase,'finished')
    assert.equal(s.close,false)
    assert.equal(s.points,x>4?0:5)
    assert.equal(shotCue(s)[0],message)
    assert.ok(penaltyPress(sim,'key',true))
    assert.ok(!penaltyPress(sim,'key',false))
    assert.equal(sim.penalties.best,5)
    assert.equal(sim.penalties.results.length,0)
  }
})

function project(view,world,aspect){
  const front=unit(diff(view.target,view.eye))
  const right=unit(cross(front,[0,1,0])),up=cross(right,front)
  const d=diff(world,view.eye),scale=dot(front,d)*2*Math.tan(view.fov/2)
  assert.ok(scale>0)
  return [.5+dot(right,d)/(scale*aspect),.5-dot(up,d)/scale]
}

test('Penaltis · la diana sigue al dedo y al mismo punto de la red al girar el móvil o cambiar de vista',()=>{
  for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[944,652],[1440,900]]){
    const aspect=w/h
    for(const local of [false,true])for(const i of [0,1]){
      const sim=visit(i,local),s=sim.penalties,{spot}=s
      for(const near of [false,true]){
        s.close=near
        const camera=penaltyView(sim,aspect,h)
        for(const x of [-goal.half,0,goal.half])for(const y of [.15,1.237,crossbar]){
          const [a,b]=spotPoint(spot,x,-goal.mark)
          const [u,v]=penaltyTarget(s,aspect,h,x,y)
          const [px,py]=project(camera,[a,spot.y+spot.s*y,b],aspect)
          close(px,u)
          close(py,v)
          assert.ok(u>.042 && u<.958 && v>.17 && v<.653)
          aimAtScreen(s,aspect,h,u,v)
          close(s.aimX,x)
          close(s.aimY,y)
        }
        const ball=project(camera,[spot.access[0],spot.y,spot.access[1]],aspect)
        assert.ok(ball[1]*h<=h-(w<=600?96:81))
      }
      s.close=false
      s.phase='result'
      s.flight=.87
      s.power=.64
      const end=penaltyView(sim,aspect,h)
      const feet=project(end,[spot.face[0],spot.y,spot.face[1]],aspect)
      assert.ok(feet[1]*h<=h-(w<=600?96:81))
      sim.calm=true
      assert.notDeepEqual(end.eye,penaltyView(sim,aspect,h).eye)
      s.phase='finished'
      const photo=penaltyView(sim,aspect,h),b=spot.boards[1]
      for(const side of [-1,1])for(const corner of [-1,1]){
        const [x,z]=offset([field.x,field.z],side*b.w*.5*spot.s,b.z*spot.s,spot.yaw)
        const [u,v]=project(photo,[x,spot.y+(b.y+corner*b.h*.5)*spot.s,z],aspect)
        assert.ok(u>.04 && u<.96 && v>.213 && v<.65)
      }
    }
  }
})

test('Penaltis · apoyo izquierdo fijo, golpeo de la puntera y articulaciones del portero sin atravesar el césped',()=>{
  const sim=visit(),s=sim.penalties
  s.round=1
  for(const wait of [.16,.87,1.84])for(const y of [.17,1.4,2.2]){
    s.height=y
    s.aimX=(y-1.1)*3.58
    s.age=wait
    s.keeper=readKeeper(s)
    s.power=.8
    for(let i=-171;i<=324;i+=3){
      const t=i/360
      s.phase=i<0?'run':'flight'
      s.age=t+runUp
      s.flight=Math.max(t,0)
      const p=shotActor(s),body=posture(p,t)
      shotPosture(body,p)
      const [left,right]=body.feet
      for(const f of body.feet)assert.ok(Math.hypot(...diff([f.x,f.y,f.z],f.hip))<.896)
      if(t>=-.08){
        close(p.kick.u+left.x,-.254)
        close(p.kick.v+left.z,.118)
        close(left.y,.087)
      }
      if(!i){
        const boot=pose(p.kick.u+right.x,right.y,p.kick.v+right.z,right.yaw,right.pitch)
        const toe=point(boot,[0,-.048,-.209])
        close(Math.hypot(...diff(toe,[0,ballRadius,0])),ballRadius,.003)
      }
      const keeper=keeperFrame(s)
      assert.ok(keeper.head[1]>.145)
      for(const l of keeper.limbs){
        close(Math.hypot(...diff(l.hip,l.knee)),.451)
        close(Math.hypot(...diff(l.knee,l.foot)),.445)
        close(Math.hypot(...diff(l.shoulder,l.elbow)),.29)
        close(Math.hypot(...diff(l.wrist,l.elbow)),.261)
        assert.ok(Math.min(l.wrist[1],l.glove[1],l.knee[1],l.foot[1])>=.086)
        assert.ok(keeper.contacts.some(c=>c.a===l.wrist && c.b===l.glove))
      }
    }
  }
})

test('Penaltis · tres videomarcadores sincronizados, luces de gol y ola con movimiento reducido',()=>{
  const sim=visit(),s=sim.penalties
  const mesh=football()
  // Cinco triángulos por pentágono y seis por hexágono.
  assert.equal(mesh.count,(12*5+20*6)*3)
  for(let i=0;i<mesh.n;i++)
    close(Math.hypot(...mesh.floats.subarray(i*7,i*7+3)),ballRadius)
  const cache={},renderer={upload:m=>({n:m.n}),update:(gpu,m)=>{gpu.n=m.n}}
  const draw=()=>{
    const items=[],snapshot=structuredClone(s)
    showScore(items,renderer,cache,sim)
    assert.deepEqual(s,snapshot)
    for(const {model} of items)assert.ok(model.every(Number.isFinite))
    assert.equal(items.filter(u=>u.mesh===cache.screen).length,3)
    return items
  }
  assert.equal(draw().length,3)
  const screen=cache.screen
  shoot(sim,1.04,1.28)
  tick(sim,1.38)
  const first=draw()
  assert.equal(first.filter(u=>u.mesh===cache.pulse).length,4)
  assert.equal(first.filter(u=>u.mesh===cache.bulbs).length,6)
  tick(sim,.48)
  assert.notDeepEqual(draw(),first)
  sim.calm=true
  const still=draw()
  tick(sim,.43)
  assert.deepEqual(draw(),still)
  assert.ok(penaltyPress(sim,'key',true))
  assert.equal(draw().length,3)
  assert.equal(screen,cache.screen)
  shoot(sim,4.52,1.5)
  tick(sim,1.59)
  assert.equal(draw().length,3)
})

test('Penaltis · el récord de una tanda se conserva al volver de otra pestaña o del HTML portátil',()=>{
  const store=n=>{
    const values=new Map([[penaltyKey,String(n)],[rayuelaKey,'623']])
    return {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}
  }
  const sim=visit(),s=sim.penalties
  const env={location:{protocol:'file:'},sessionStorage:store(3),localStorage:store(6)}
  syncPenalties(sim,env)
  assert.equal(s.best,3)
  assert.equal(env.localStorage.getItem(penaltyKey),'3')
  sim.penaltiesBest=s.points=4
  s.record=true
  env.localStorage.setItem(penaltyKey,'5')
  syncPenalties(sim,env)
  assert.equal(s.record,false)
  assert.equal(s.best,5)
  assert.equal(env.sessionStorage.getItem(penaltyKey),'5')
  assert.equal(env.localStorage.getItem(rayuelaKey),'623')
  assert.doesNotThrow(()=>syncPenalties(sim,{get localStorage(){throw Error('Privado')}}))
})
