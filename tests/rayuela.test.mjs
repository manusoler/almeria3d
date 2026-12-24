import test from 'node:test'
import assert from 'node:assert/strict'
import { angle, cross, diff, distance, dot, offset, point as transform, unit } from '../src/math.js'
import { posture } from '../src/marcha.js'
import { hopCue } from '../src/marcador-rayuela.js'
import { People } from '../src/people.js'
import { rayuelaKey, skateKey, syncRayuela } from '../src/partida.js'
import { airTime, crouch, feetFor, hop, hopFrame, nextRow, rayuelaStep, rayuelaView, rows,
  spacing, startRayuela, targetRow, throwDelay, throwTime } from '../src/rayuela.js'
import { hopPosture, stoneFrame } from '../src/saltos.js'

const board={access:[985,12],yaw:.126,scale:1,y:15.736}
const at=({x,z})=>[x,z]
const point=row=>offset(board.access,0,-row*spacing,board.yaw)
function visit(calm=false){
  const sim={nearbyRayuela:board,neighbours:{reset(){}},calm,target(){},resetCamera(){},events:[],
    event(e){this.events.push(e)},camera:{},placeWalker(x,z,yaw){this.walker={x,z,yaw}}}
  assert.ok(startRayuela(sim))
  return sim
}
function tick(sim,seconds,fps=60){
  const n=Math.ceil(120/fps)
  for(let i=0;i<Math.round(fps*seconds);i++)
    for(let j=0;j<n;j++)rayuelaStep(sim,1/(fps*n))
}
function frame(sim){
  const p=hopFrame(sim.rayuela),body=posture(p,1)
  const {hands}=hopPosture(body,p)
  for(const f of body.feet){
    assert.ok(f.y>=.087)
    assert.ok(Math.hypot(f.x-f.hip[0],f.y-f.hip[1],f.z-f.hip[2])<.896)
  }
  assert.ok(hands.every(h=>h.pos.every(Number.isFinite)))
  return {p,body,stone:stoneFrame(p)}
}

test('Rayuela · tres idas y vueltas, giros, piedra y apoyos a 20, 30, 60 y 120 Hz',()=>{
  for(const fps of [20,30,60,120]){
    const sim=visit(),s=sim.rayuela
    for(const [r,occupied] of [2,5,7].entries()){
      assert.equal(s.round,r)
      assert.equal(targetRow(s),occupied)
      assert.match(hopCue(s)[0],new RegExp(rows[occupied][0]+'$'))
      tick(sim,[.575,.492,.43][r]-s.age,fps)
      assert.ok(hop(sim,1))
      assert.ok(!hop(sim,2))
      tick(sim,1.31,fps)
      assert.equal(s.points,r*250+100)
      const outward=[1,2,3,4,5,6,7,8].filter(n=>n!==occupied)
      for(const row of [...outward,...outward.slice(0,-1).reverse(),0]){
        if(s.phase==='collect'){
          assert.equal(s.row,occupied+1)
          assert.ok(s.returning && !s.picked)
          const stone=frame(sim).stone
          assert.ok(distance(at(stone),point(occupied))<.05)
          assert.ok(!hop(sim,2))
          assert.ok(hop(sim,1))
          tick(sim,.45,fps)
          assert.ok(frame(sim).body.height<.549)
          tick(sim,.55,fps)
          assert.ok(s.picked && frame(sim).stone.held)
        }
        assert.equal(s.phase,'ready')
        assert.equal(nextRow(s),row)
        assert.ok(hop(sim,[0,3,6].includes(row)?2:1))
        tick(sim,.3,fps)
        assert.ok(frame(sim).p.jump>.14)
        assert.ok(!hop(sim,1),'no se encadenan dos órdenes en el aire')
        tick(sim,.51,fps)
        assert.equal(s.row,row)
        const {p,body}=frame(sim)
        assert.ok(distance(at(p),point(row))<.001)
        assert.equal(p.jump,0)
        assert.ok(Math.abs(angle(p.yaw-board.yaw-(s.returning && s.row?Math.PI:0)))<.001)
        assert.equal(body.feet.filter(f=>f.contact).length,feetFor(row))
      }
      assert.equal(s.points,250*(r+1))
    }
    tick(sim,3,fps)
    assert.equal(s.phase,'finished')
    assert.ok(s.record && sim.rayuelaBest===750)
    assert.deepEqual(sim.events,['finishRayuela'])
    assert.ok(!hop(sim,2),'repetir el último salto no debe borrar el resultado')
    assert.equal(sim.rayuela.points,750)
    assert.ok(hop(sim,1) && sim.rayuela.best===750 && sim.rayuela.points===0)
  }
})

test('Rayuela · trayectorias balísticas y dos encuadres sin avanzar el reloj',()=>{
  const sim=visit(),s=sim.rayuela
  assert.ok(hop(sim,1))
  const span=throwTime(s)
  const path=[]
  for(let i=0;i<=100;i++){
    s.age=throwDelay+span*i/100
    const {stone}=frame(sim)
    path.push(stone)
    if(i>0)assert.ok(distance(at(stone),at(path[i-1]))<.02)
  }
  assert.ok(Math.abs(path[50].y-(path[0].y+path[100].y)/2-9.81*span**2/8)<.001)
  assert.ok(distance(at(path[100]),point(2))<spacing*.32)
  tick(sim,.1)
  assert.ok(s.bonus>=20 && s.bonus<90)
  assert.ok(hop(sim,1))
  s.age=crouch+airTime(s)/2
  const state=structuredClone(s)
  const {p}=frame(sim)
  assert.ok(Math.abs(p.jump-9.81*airTime(s)**2/8)<.001)
  assert.ok(distance(at(p),point(.5))<.001)
  for(const side of [true,false]){
    s.side=side
    for(const a of [.46,1,1.79,2.38]){
      const {eye,target,fov,yaw}=rayuelaView(sim,a)
      assert.ok([...eye,...target,fov,yaw].every(Number.isFinite))
      assert.ok(fov>0 && fov<Math.PI)
      assert.deepEqual(frame(sim).p,p)
    }
  }
  assert.deepEqual(s,state)
})

test('Rayuela · la piedra conserva al soltarse la velocidad del último impulso de la mano',()=>{
  const s=visit().rayuela
  const atTime=age=>{
    s.age=age
    const {x,y,z}=stoneFrame(hopFrame(s))
    return [x,y,z]
  }
  s.phase='throw'
  const dt=.0001
  for(const round of [0,1,2])for(const aim of [-1,0,1]){
    Object.assign(s,{round,aim})
    const a=atTime(throwDelay-dt),b=atTime(throwDelay),c=atTime(throwDelay+dt)
    const change=diff(diff(c,b),diff(b,a))
    assert.ok(Math.hypot(...change)/dt<.03,[round,aim,change].join(' '))
  }
})

test('Rayuela · en pantallas bajas las casillas y la jugadora quedan entre el marcador y los botones',()=>{
  const sim=visit()
  for(const [w,h] of [[280,280],[320,320],[320,480],[375,320],[460,250],[536,268],[568,320],[600,350],[820,311]]){
    for(const side of [true,false]){
      sim.rayuela.side=side
      const {eye,target,fov}=rayuelaView(sim,w/h,h)
      const dir=unit(diff(target,eye)),right=unit(cross(dir,[0,1,0])),up=cross(right,dir)
      const check=(row,u,y)=>{
        const [x,z]=offset(board.access,u,-row*spacing,board.yaw)
        const to=diff([x,board.y+y,z],eye)
        const scale=h/2/Math.tan(fov/2)/dot(dir,to)
        const left=w/2+dot(right,to)*scale,top=h/2-dot(up,to)*scale
        assert.ok(left>0 && left<w && top>(h>430?108:61) && top<h-110,[w,h,side,row,u,y,left,top].join(' '))
      }
      for(const [i,row] of rows.entries()){
        check(i,0,1.66)
        check(i,0,.02)
        for(const j of row.keys())check(i,(j-(row.length-1)/2)*spacing,.04)
      }
    }
  }
})

test('Rayuela · en la vista lateral el marcador deja ver la cabeza también al saltar',()=>{
  const sim=visit(),s=sim.rayuela
  Object.assign(s,{phase:'hop',side:true})
  // Extremo inferior derecho del marcador y los tres botones en cada formato.
  for(const [w,h,right,bottom] of [[640,360,361,66],[645,431,257,111],[960,540,311,128]]){
    const {eye,target,fov}=rayuelaView(sim,w/h,h)
    const dir=unit(diff(target,eye)),x=unit(cross(dir,[0,1,0])),y=cross(x,dir)
    for(s.round=0;s.round<3;s.round++)for(s.row=0;s.row<rows.length-1;s.row++){
      if(s.row===targetRow(s))continue
      for(const t of [.25,.5,.75]){
        s.age=crouch+t*airTime(s)
        const p=hopFrame(s),v=diff([p.x,p.y+1.75,p.z],eye)
        const scale=h/2/Math.tan(fov/2)/dot(dir,v)
        const u=w/2+dot(x,v)*scale,b=h/2-dot(y,v)*scale
        assert.ok(u>right || b>bottom,[w,h,s.round,s.row,t,u,b].join(' '))
      }
    }
  }
})

test('Rayuela · las manos enlazan el equilibrio, el lanzamiento y la recogida incluso en los bordes',()=>{
  const people=new People({upload:m=>m},true)
  people.build().next()
  const {hands,gripArm}=people.rigs[0]
  const gap=(a,b)=>Math.hypot(...diff(a,b))
  const joints=s=>{
    const p=hopFrame(s),stone=stoneFrame(p),items=[]
    people.draw(items,p,0,s.age)
    const wrists=[0,1].map(i=>{
      const {model}=items.find(({mesh})=>mesh===hands.loose[i] || mesh===hands.open[i] || mesh===hands.fist[i])
      if(i && stone.held){
        const palm=transform(model,[0,-.077,0])
        assert.ok(gap(palm,[stone.x,stone.y,stone.z])<.06)
      }
      return transform(model,[0,0,0])
    })
    const elbows=items.filter(({mesh})=>mesh===gripArm).map(({model})=>transform(model,[0,0,0]))
    return [...wrists,...elbows]
  }
  for(const [row,round] of [[0,0],[0,1],[0,2],[3,0],[6,1],[8,2]])for(const aim of [-1,0,1]){
    const sim=visit(),s=sim.rayuela
    Object.assign(s,{round,row,aim,phase:row?'collect':'aim',returning:!!row})
    let previous=joints(s)
    assert.ok(hop(sim,1))
    for(let i=0;i<144 && s.phase!=='ready';i++){
      rayuelaStep(sim,1/120)
      const current=joints(s)
      for(const [k,q] of current.entries())assert.ok(gap(previous[k],q)<.075)
      previous=current
    }
    assert.equal(s.phase,'ready')
  }
})

test('Rayuela · la pausa entre saltos es libre y el fallo se descuenta una sola vez',()=>{
  const sim=visit(true),s=sim.rayuela
  tick(sim,8)
  assert.equal(s.aim,0)
  assert.ok(hop(sim,1))
  tick(sim,35)
  assert.equal(s.points,100)
  assert.equal(s.phase,'ready')
  const normal=hopCue(s)
  for(let i=0;i<4;i++)assert.equal(hop(sim,2),false)
  assert.equal(s.faults,1)
  assert.match(hopCue(s)[0],/un pie/)
  assert.match(hopCue(s)[1],/otra vez/)
  assert.ok(hop(sim,1))
  assert.deepEqual(hopCue(s),normal)
  tick(sim,2)
  assert.equal(s.points,105)
  assert.equal(s.row,1)
  assert.ok(!hop(sim,1))
  assert.match(hopCue(s)[0],/dos pies/)
  assert.equal(sim.rayuelaBest,undefined)
  assert.ok(startRayuela(sim,s.board))
  assert.equal(sim.rayuela.points,0)
  assert.equal(sim.rayuela.faults,0)
})

test('Rayuela · activar la cámara estable en pausa centra el tiro al reanudar, sin esperar al siguiente cuadro',()=>{
  const sim=visit(),s=sim.rayuela
  tick(sim,1.3)
  assert.ok(Math.abs(s.aim)>.9)
  sim.calm=true
  assert.ok(hop(sim,1))
  sim.calm=false
  tick(sim,1)
  assert.equal(s.points,100)
  assert.ok(distance(at(frame(sim).stone),point(targetRow(s)))<.001)
})

test('Rayuela · las marcas de otras pestañas y del HTML portátil se conservan aparte del monopatín',()=>{
  function storage(best){
    const map=new Map([[rayuelaKey,String(best)],[skateKey,'833']])
    return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
  }
  const sim=visit(),env={location:{protocol:'file:'},sessionStorage:storage(704),localStorage:storage(655)}
  syncRayuela(sim,env)
  assert.equal(sim.rayuelaBest,704)
  assert.equal(env.localStorage.getItem(rayuelaKey),'704')
  sim.rayuelaBest=713
  Object.assign(sim.rayuela,{points:713,record:true})
  syncRayuela(sim,env)
  assert.equal(env.sessionStorage.getItem(rayuelaKey),'713')
  env.localStorage.setItem(rayuelaKey,'729')
  syncRayuela(sim,env)
  assert.ok(!sim.rayuela.record)
  assert.equal(sim.rayuela.best,729)
  assert.equal(env.sessionStorage.getItem(skateKey),'833')
  syncRayuela(sim,{localStorage:storage(991)})
  assert.equal(sim.rayuelaBest,729)
  assert.doesNotThrow(()=>syncRayuela(sim,{}))
})
