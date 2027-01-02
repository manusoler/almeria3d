import test from 'node:test'
import assert from 'node:assert/strict'
import { newScooter, scooterStep, scooterRadius, wheelbase } from '../src/scooter.js'
import { riderPose } from '../src/equilibrio.js'
import { distance, offset, point, pose } from '../src/math.js'

const fixture=()=>({
  walker:{x:0,y:0,z:0,yaw:0,speed:0},scooter:newScooter(),
  groundY:()=>0,touchCar:()=>false,city:{collision:()=>false},distanceScooted:0
})
const dt=1/120
const step=(sim,forward=0,right=0,brake=false)=>scooterStep(sim,dt,{forward,right,brake})
const atWheel=(p,front)=>offset([p.x,p.z],0,(front?-.5:.5)*wheelbase,p.yaw)

test('El eje trasero rueda sin desplazamiento lateral y el delantero traza el arco exterior',()=>{
  const sim=fixture(),{walker:p,scooter:s}=sim
  let front=0,rear=0
  for(let i=0;i<444;i++){
    const a=atWheel(p,true),b=atWheel(p,false),yaw=p.yaw
    step(sim,1,.76)
    const v=atWheel(p,false)
    const [side]=offset([0,0],v[0]-b[0],v[1]-b[1],-(yaw+p.yaw)*.5)
    assert.ok(Math.abs(side)<1e-10)
    front+=distance(a,atWheel(p,true))
    rear+=distance(b,v)
  }
  assert.ok(front>rear+.07 && s.lean<-.19)
  assert.ok(Math.abs(rear+s.spin*scooterRadius)<.0001)
  assert.ok(Math.abs(front+s.frontSpin*scooterRadius)<.0001)
  for(let i=0;i<398;i++)step(sim,0,1,true)
  const spin=s.frontSpin
  for(let i=0;i<92;i++)step(sim,0,-1)
  assert.ok(Math.abs(s.lean)<1e-5 && s.steer<-.62)
  assert.equal(s.frontSpin,spin)
})

test('El pie de impulso apoya en el suelo sin patinar y supera el borde de la plataforma',()=>{
  const sim=fixture(),{walker:p,scooter:s}=sim
  let prior=null,steps=0,board=0,air=0
  for(const [ticks,axis,steer,stop] of [[48,0,1],[259,1,1],[171,0,-1,true],[381,-1,-1],[273,1,-1]]){
    for(let i=0;i<ticks;i++){
      step(sim,axis,steer,stop)
      const {hips,foot:f}=riderPose(s,i*dt)
      const knee=point(hips,[.096,0,0])
      assert.ok(Math.hypot(f.x-knee[0],f.y-knee[1],f.z-knee[2])<.896)
      const toe=point(pose(f.x,f.y,f.z,f.yaw,f.pitch),[0,-.087,-.179])
      if(toe[0]<.149 && Math.abs(toe[2])<.31)assert.ok(toe[1]>.171)
      if(!s.swing && !f.load){
        const pos=point(pose(p.x,p.y+.006,p.z,p.yaw,s.pitch,s.lean),[f.x,f.y,f.z])
        assert.ok(Math.abs(pos[1]-.087)<.00001)
        if(prior)assert.ok(Math.hypot(...pos.map((x,j)=>x-prior[j]))<.00001)
        else steps++
        prior=pos
      }else{
        if(f.load===1)board++
        if(f.y>.288)air++
        prior=null
      }
    }
  }
  assert.ok(steps>=5 && board>213 && air>8)
})

test('El piloto absorbe los baches y la frenada y deja de impulsar el patinete ante una fachada',()=>{
  const sim=fixture(),{scooter:s}=sim
  const hits=[]
  sim.event=e=>hits.push(e)
  sim.groundY=(x,z)=>z< -2?.086:0
  sim.city.collision=(x,z)=>z< -9
  let flex=0
  for(let i=0;i<465;i++){
    step(sim,1)
    flex=Math.min(s.flex,flex)
  }
  assert.ok(flex<-.033 && flex>-.137)
  assert.deepEqual(hits,['bump'])
  assert.equal(s.speed,0)
  // Tras la caída se levanta y vuelve a apoyarse en la fachada.
  for(let i=0;i<500;i++)step(sim,1)
  assert.ok(!s.golpe)
  assert.deepEqual(hits,['bump'])
  assert.equal(s.speed,0)
  const {spin,frontSpin,push}=s
  for(let i=0;i<128;i++)step(sim,1)
  assert.deepEqual([s.spin,s.frontSpin,s.push],[spin,frontSpin,push])
  assert.equal(s.foot.load,0)
  assert.ok(Math.abs(s.flex)<.001)
})

test('El patinete alcanza 50 km/h, derrapa con el freno al girar y no lo hace despacio ni al bajar',()=>{
  const sim=fixture(),{walker:p,scooter:s}=sim
  sim.event=()=>{}
  for(let i=0;i<120*12;i++)step(sim,1)
  assert.ok(Math.abs(s.speed*3.6-50)<.01)
  // Al pedir bajar frena en línea aunque se gire.
  s.exit=true
  for(let i=0;i<60;i++)step(sim,0,1)
  assert.ok(!s.derrape && s.speed<12)
  s.exit=false
  for(let i=0;i<120;i++)step(sim,0,-1,true)
  assert.ok(s.derrape && p.yaw<-.5 && s.lean>.2 && s.side>1)
  // Frena hasta detenerse sin quedarse deslizando.
  for(let i=0;i<120*4;i++)step(sim,0,-1,true)
  assert.ok(!s.derrape && s.speed===0 && p.speed===0 && s.side===0)
  for(let i=0;i<150;i++)step(sim,1)
  assert.ok(s.speed>2 && s.speed<3.6)
  const yaw=p.yaw
  for(let i=0;i<20;i++)step(sim,0,1,true)
  assert.ok(!s.derrape && p.yaw>yaw)
})
