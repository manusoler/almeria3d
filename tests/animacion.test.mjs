import test from 'node:test'
import assert from 'node:assert/strict'
import { accelerate,finishStep,posture,takeOff } from '../src/marcha.js'
import { Friends } from '../src/amigos.js'
import { offset,len2,distance } from '../src/math.js'
import { joint } from '../src/transfer.js'

const actor=()=>({x:4,y:3,z:-2,vx:0,vy:0,vz:0,speed:0,yaw:0,phase:0,gait:0,jump:0})
const walk={forward:1,right:0},sprint={...walk,run:true},stop={forward:0,right:0}
function advance(p,input=walk,dt=1/120,dir=0,callback=()=>{},floor=3,blocked=false){
  const wish=accelerate(p,input,dir,dt)
  const dx=blocked?0:p.vx*dt,dz=blocked?0:p.vz*dt
  p.x+=dx
  p.z+=dz
  finishStep(p,dt,dx,dz,floor,wish,dir,false,false,false,false,callback)
  return posture(p,0)
}

test('El impulso se limita también en diagonal y se pierde al chocar',()=>{
  const p=actor()
  advance(p,{...sprint,right:1})
  assert.ok(p.speed<=10.646/120)
  for(let i=0;i<120;i++)advance(p,sprint)
  assert.ok(p.speed>5.87)
  advance(p,sprint,1/120,0,undefined,3,true)
  assert.equal(len2(p.vx,p.vz),0)
  assert.equal(p.speed,0)
  const s=p.phase
  for(let i=0;i<120;i++)advance(p,sprint,1/120,0,undefined,3,true)
  assert.equal(p.phase,s)
  assert.ok(p.gait<.01)
  advance(p,sprint)
  assert.ok(p.speed<.1)
})

test('El salto conserva el impulso, alcanza su altura y amortigua una sola caída',()=>{
  for(const hz of [60,120,240]){
    const p=actor()
    const sounds=[]
    for(let i=0;i<hz;i++)advance(p,sprint,1/hz)
    assert.ok(takeOff(p))
    let max=0,flex=0,low=2
    for(let i=0;i<hz;i++){
      const body=advance(p,{...sprint,forward:-1},1/hz,0,(e,v)=>sounds.push([e,v]),i<hz*.65?3:2.84)
      max=Math.max(max,p.y-3)
      if(i<hz*.7){
        assert.ok(!takeOff(p))
        assert.ok(p.vz<-4.1)
      }
      flex=Math.max(flex,body.land)
      if(body.land>.8)low=Math.min(low,body.height)
    }
    assert.ok(max>.729 && max<.734)
    assert.equal(p.y,2.84)
    assert.equal(p.jump,0)
    assert.equal(p.vy,0)
    assert.ok(flex>.94 && low<.812)
    assert.deepEqual(sounds.map(x=>x[0]),['land'])
    assert.ok(takeOff(p))
  }
})

test('Los apoyos mantienen la posición en el suelo y las rodillas respetan la longitud del hueso',()=>{
  for(const keys of [walk,sprint]){
    const p=actor(),last=[null,null]
    let contacts=0,air=0,flat=0,beats=0
    const lit=()=>beats++
    for(let i=0;i<484;i++){
      const pose=advance(p,keys,1/120,0,lit)
      if(i<120){beats=0;continue}
      if(!pose.feet.some(f=>f.contact))air++
      for(const [k,f] of pose.feet.entries()){
        const foot=[f.x,f.y,f.z]
        const [knee,end]=joint(f.hip,foot,[0,0,-1],.451,.445)
        const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
        assert.ok(d(foot,end)<.002)
        assert.ok(Math.abs(d(f.hip,knee)-.451)<1e-6)
        assert.ok(Math.abs(d(end,knee)-.445)<1e-6)
        if(f.contact && Math.abs(f.pitch)<.0001){
          const point=offset([p.x,p.z],f.x,f.z,p.yaw)
          if(last[k]){
            assert.ok(distance(last[k],point)<.002)
            flat++
          }else contacts++
          last[k]=point
        }else last[k]=null
      }
    }
    assert.ok(contacts>6 && flat>50)
    assert.ok(beats>=7 && beats<=13)
    if(keys.run)assert.ok(air>70)
    else assert.equal(air,0)
  }
})

test('Un pie se eleva sobre el peldaño y el otro queda en la cota anterior',()=>{
  const p=actor()
  const b=posture(p,1.43,(x,z)=>3+(x>p.x?.174:0))
  assert.ok(Math.abs(b.feet[0].y-.087)<.001)
  assert.ok(Math.abs(b.feet[1].y-.261)<.001)
  const slope=posture(p,1.43,(x,z)=>3+(p.z-z)*.159)
  assert.ok(slope.feet.every(f=>f.pitch>.15 && f.pitch<.17))
})

test('Se evita el saludo a través de una fachada aun a poca distancia',()=>{
  let closed=true
  const p=actor()
  const sim={city:{map:{source:'outside'},buildingAt:()=>closed,objectAt:()=>null},
    time:1,view:0,player:p,walker:p,camera:{yaw:0},event(){}}
  const f=new Friends(sim)
  f.cast=[{...actor(),rest:0,turn:0,glance:0,nod:0,z:p.z-2,
    entry:{friend:'paco',line:'Zoroastro...',duration:1.04}}]
  f.update(sim,.05)
  assert.equal(f.near,null)
  assert.equal(f.contact,null)
  assert.equal(f.message,null)
  closed=false
  f.update(sim,.05)
  assert.equal(f.met.size,1)
  assert.equal(f.message.who.entry.friend,'paco')
  closed=true
  f.update(sim,.05)
  assert.equal(f.message,null)
})
