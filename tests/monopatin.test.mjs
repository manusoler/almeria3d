import test from 'node:test'
import assert from 'node:assert/strict'
import { angle, diff, distance, heading, offset, point, random } from '../src/math.js'
import { lapLength, onRink, ramps, skateDepth, skateFloor, skateLine, skateWidth, skatingRink } from '../src/pista-ocho.js'
import { axle, deck, leaveSkate, skateAssist, skateJump, skateStep, skateView, startSkate, truck, wheel } from '../src/monopatin.js'
import { skaterPose } from '../src/patinador.js'
import { skateCue } from '../src/marcador-ocho.js'
import { skateKey, syncSkate } from '../src/partida.js'

const rink=skatingRink([1085,-55,-.176])
rink.y=18.9
function visit(){
  const events=[]
  const sim={city:{nueva:{rink}},neighbours:{reset(){}},events,
    event:name=>events.push(name),target(){},resetCamera(){},
    placeWalker(x,z,yaw){this.walker={x,z,yaw}},
    walker:{x:rink.access[0],z:rink.access[1]}}
  assert.ok(startSkate(sim,rink))
  return sim
}

test('El ocho enlaza las diagonales y los virajes sin cambiar de rumbo al cruzarse',()=>{
  let last=skateLine(-.05)
  for(let d=0;d<lapLength+.1;d+=.05){
    const p=skateLine(d)
    assert.ok(Math.abs(distance(last,p)-.05)<.00001)
    assert.ok(Math.abs(angle(heading(last,p)-p[2]))<.005)
    assert.ok(onRink(rink,...rink.point(...p)))
    last=p
  }
  assert.ok(distance(skateLine(0),skateLine(lapLength/2))<1e-8)
  assert.ok(Math.abs(skateLine(0)[2]-skateLine(lapLength/2)[2])>2)
})

test('El impulso planta el pie en la losa y las ruedas apoyan al pasar cada arista',()=>{
  const sim=visit(),s=sim.skate
  let fixed,count=0
  for(let i=0;i<120*17;i++){
    skateStep(sim,1/120,{})
    const {board,feet,hip,yaw,push}=skaterPose(s,s.elapsed)
    for(const k of [-1,1]){
      const ankle=point(feet[k>0?1:0],[0,0,0])
      const ball=hip.map((x,j)=>x+k*.095*[Math.cos(yaw),0,Math.sin(yaw)][j])
      assert.ok(Math.hypot(...diff(ankle,ball))<.896)
      if(k===1 && push===1 && s.elapsed<.6){
        const p=offset([s.u,s.v],ankle[0],ankle[2],s.yaw)
        fixed??=p
        assert.ok(distance(p,fixed)<1e-5)
        assert.ok(Math.abs(ankle[1]-.091)<1e-5)
        count++
      }
      for(const side of [-1,1]){
        const [x,y,z]=point(board,[axle*side,wheel-deck,k*truck])
        const floor=skateFloor(...offset([s.u,s.v],x,z,s.yaw))
        assert.ok(s.y+y-wheel>=floor-.00001)
      }
    }
  }
  assert.ok(count>24 && s.metres>lapLength)
})

test('Mismos saltos y puntuación a distintas frecuencias, sin puntuar dos veces la misma rampa',()=>{
  let expected
  for(const fps of [20,30,60,90,120,144,240]){
    const sim=visit(),s=sim.skate
    const jumps=[1.5,6.5,9,14]
    for(let i=0;i<18*fps;i++){
      const n=jumps.indexOf(i/fps)
      if(n!==-1)assert.ok(skateJump(s,n%2===0))
      skateStep(sim,1/fps,{})
    }
    const result=[s.distance,s.metres,s.points,s.y,s.yaw]
    expected??=result
    assert.deepEqual(result,expected)
    assert.deepEqual(s.marks,ramps)
    assert.ok(s.points>500 && s.record)
    assert.equal(sim.skateBest,s.points)
    for(let i=0;i<18*fps;i++){
      if(i%fps===0)skateJump(s,true)
      skateStep(sim,1/fps,{})
    }
    assert.equal(s.points,expected[2])
    assert.equal(sim.events.filter(k=>k==='finishSkate').length,1)
  }
})

test('El aviso permite encadenar el reto, también con un toque breve de la palanca',()=>{
  const sim=visit(),s=sim.skate
  const tricks=new Set()
  for(let i=0;i<120*35 && !s.record;i++){
    const jump=skateCue(s).includes('¡Salta!') && skateJump(s,s.marks.length%2===0)
    skateStep(sim,1/120,{turn:jump?-1:0})
    if(s.air){
      tricks.add(s.air.name)
      assert.equal(skateJump(s),false)
    }
  }
  assert.deepEqual(tricks,new Set(['Varial flip','Shove-it']))
  assert.ok(s.record)
})

test('Patinaje libre, cambios de cámara, vuelta a la guía y salida por la puerta',()=>{
  const sim=visit(),s=sim.skate,rng=random(882)
  skateAssist(s)
  assert.equal(s.guide,false)
  let keys
  for(let i=0;i<60*31;i++){
    if(i%60===0){
      keys={forward:rng()<.8?1:0,right:(rng()-.5)*2}
      if(rng()<.67)skateJump(s,rng()>.5)
      s.camera=(s.camera+1)%3
      const before={...s},p={...sim.walker}
      const cam=skateView(sim,.48)
      assert.ok([...cam.eye,...cam.target,cam.fov].every(Number.isFinite))
      assert.deepEqual(skateView(sim,.48),cam)
      assert.deepEqual(before,s)
      assert.deepEqual(p,sim.walker)
    }
    skateStep(sim,1/60,keys)
    assert.ok(Math.abs(s.u)<skateWidth && Math.abs(s.v)<skateDepth)
    assert.ok(s.y>=skateFloor(s.u,s.v)-.0341)
  }
  skateAssist(s)
  for(let i=0;i<60*8;i++)skateStep(sim,1/60,{})
  assert.ok(distance(skateLine(s.metres),[s.u,s.v])<.001)
  assert.ok(leaveSkate(sim))
  assert.equal(sim.skate,null)
  assert.deepEqual([sim.walker.x,sim.walker.z],rink.access)
  sim.walker.x+=52
  assert.equal(startSkate(sim,rink),false)
})

test('El récord completo se conserva en disco y en sesión al abrir el HTML portátil',()=>{
  function storage(){
    const items=new Map()
    return {getItem:k=>items.get(k),setItem:(k,v)=>items.set(k,v)}
  }
  const sim=visit(),env={location:{protocol:'file:'},sessionStorage:storage(),localStorage:storage()}
  sim.skate.points=732
  syncSkate(sim,env)
  assert.equal(env.sessionStorage.getItem(skateKey),undefined)
  sim.skateBest=732
  syncSkate(sim,env)
  assert.equal(env.localStorage.getItem(skateKey),'732')
  env.sessionStorage.setItem(skateKey,'833')
  syncSkate(sim,env)
  assert.equal(sim.skate.best,833)
  assert.equal(env.localStorage.getItem(skateKey),'833')
  env.sessionStorage.setItem(skateKey,'Infinity')
  Object.defineProperty(env,'localStorage',{get(){throw Error('Bloqueado')}})
  syncSkate(sim,env)
  assert.equal(sim.skateBest,833)
  startSkate(sim,rink)
  assert.equal(sim.skate.best,833)
  assert.equal(sim.skate.points,0)
})
