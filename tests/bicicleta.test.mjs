import test from 'node:test'
import assert from 'node:assert/strict'
import { bikeLamp, bikeStep, cyclist, handlebarView, newBike } from '../src/bicicleta.js'
import { delantera, faro, horquilla, posturaCiclista, rueda, trasera } from '../src/pedaleo.js'
import { distance, mul, offset, point, pose } from '../src/math.js'

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)
function fixture(){
  return {walker:{x:0,y:0,z:0,yaw:0,speed:0},bike:newBike({id:0,finish:0x336a8c}),
    city:{collision:()=>null},groundY:()=>0,distanceCycled:0}
}
function advance(sim,seconds,forward=1,right=0,run=false,brake=false,hz=120){
  for(let i=0;i<Math.round(seconds*hz);i++)bikeStep(sim,1/hz,{forward,right,run,brake})
}

test('Bicicleta · esprint, rueda libre, frenada y retroceso mantienen la distancia rodada',()=>{
  const sim=fixture(),{bike:b,walker:p}=sim
  advance(sim,12)
  assert.ok(b.speed>8 && b.speed<=30/3.6+1e-9 && b.cycle.impulso>.8)
  advance(sim,10,1,0,true)
  const v=b.speed
  assert.ok(v>13.5 && v<=50/3.6+1e-9)
  advance(sim,1,0)
  assert.ok(b.speed<v && b.speed>v-1 && b.cycle.impulso<.01)
  const t=b.cycle.t,spin=b.spin
  advance(sim,.7,0)
  close(t,b.cycle.t,.001)
  assert.ok(b.spin<spin-10)
  // Desde 50 km/h tarda 2,6 s en parar y después apoya el pie.
  advance(sim,4,0,0,false,true)
  assert.equal(p.speed,0)
  assert.ok(b.brake && b.cycle.apoyo>.99 && b.cycle.suelo)
  close(-b.spin*rueda,sim.distanceCycled)
  close(sim.distanceCycled,-p.z)
  const z=p.z
  advance(sim,1,-1)
  assert.ok(p.z>z+.9 && b.speed>=-1.28)
  close(-b.spin*rueda,-p.z)
  close(sim.distanceCycled,-z+(p.z-z))
})

test('Bicicleta · el giro sigue los dos ejes y la distancia recorrida es estable con distintos pasos',()=>{
  let ref
  for(const hz of [60,120,240]){
    const sim=fixture(),{bike:b,walker:p}=sim
    const wheel=d=>offset([p.x,p.z],0,d,p.yaw)
    let front=0,rear=0
    for(let i=0;i<hz*4;i++){
      const a=wheel(trasera),c=wheel(delantera),yaw=p.yaw
      bikeStep(sim,1/hz,{forward:1,right:.63})
      const q=wheel(trasera)
      const [side]=offset([0,0],q[0]-a[0],q[1]-a[1],-(yaw+p.yaw)/2)
      close(side,0,1e-10)
      rear+=distance(a,q)
      front+=distance(c,wheel(delantera))
    }
    assert.ok(front>rear+.2 && p.yaw>2.2 && b.lean<-.1)
    close(sim.distanceCycled,rear,.0004)
    close(-b.frontSpin*rueda,front,.0005)
    if(ref){
      // Con más agarre gira dos radianes y medio en el mismo tiempo.
      close(p.x,ref.x,.1)
      close(p.z,ref.z,.1)
      close(p.yaw,ref.yaw,.017)
    }else ref={...p}
  }
})

test('Bicicleta · el faro gira con la horquilla y la cámara no modifica la postura',()=>{
  const sim=fixture(),{bike:b,walker:p}=sim
  advance(sim,1.3,1,-.85)
  const saved=structuredClone(sim.bike)
  const model=pose(p.x,p.y,p.z,p.yaw,b.pitch,b.lean*(1-b.cycle.apoyo))
  const fork=mul(model,horquilla(b.steer))
  const lamp=bikeLamp(p,b)
  const [x,y,z]=point(fork,faro)
  close(x,lamp.x)
  close(y,lamp.y)
  close(z,lamp.z)
  close(Math.hypot(lamp.dx,lamp.dz),1)
  close(lamp.dz*fork[8],lamp.dx*fork[10])
  const actor=cyclist(p,b)
  const {cabeza}=posturaCiclista(actor,1.3)
  const head=point(mul(model,cabeza),[0,0,0])
  for(const yaw of [p.yaw,p.yaw+Math.PI]){
    const camera=handlebarView(p,b,1.3,14,yaw,.282)
    assert.ok(camera.inside && Math.hypot(...head.map((x,i)=>x-camera.eye[i]))<.24)
    assert.ok(camera.target.every(Number.isFinite))
  }
  assert.deepEqual(sim.bike,saved)
  b.lights=false
  assert.equal(bikeLamp(p,b).on,false)
})

test('Bicicleta · con el freno y el manillar girado derrapa, marca el suelo y vuelve a agarrar',()=>{
  let ref
  for(const hz of [60,120,240]){
    const sim=fixture(),{bike:b,walker:p}=sim
    const marcas=[]
    sim.huellas={pisar:(...a)=>marcas.push(a),soltar:()=>marcas.push(null)}
    advance(sim,14,1,0,true,false,hz)
    // En recta el freno detiene la bici sin cruzarla.
    advance(sim,.4,0,0,false,true,hz)
    assert.ok(!b.derrape && p.yaw===0 && !marcas.length)
    advance(sim,6,1,0,true,false,hz)
    const v=p.speed
    let abre=0
    for(let i=0;i<hz;i++){
      bikeStep(sim,1/hz,{forward:0,right:1,brake:true})
      abre=Math.max(abre,Math.atan2(-b.side,b.speed))
      // La velocidad total nunca crece mientras la rueda se arrastra.
      assert.ok(p.speed<=v+1e-9 && Math.abs(Math.hypot(p.vx,p.vz)-p.speed)<1e-9)
    }
    // La zaga se abre hacia fuera de la curva sin llegar al trompo.
    assert.ok(b.derrape && abre>.6 && abre<1.06,abre)
    assert.ok(p.yaw>.8 && b.lean<-.2 && b.slide>2)
    const spin=b.spin
    assert.ok(marcas.length>8 && marcas.every(m=>m && m[0]===0 && m[4]===.045))
    // La marca nace bajo la rueda trasera.
    const [,x,,z]=marcas.at(-1),[rx,rz]=offset([p.x,p.z],0,trasera,p.yaw)
    assert.ok(Math.hypot(x-rx,z-rz)<.5)
    let t=0
    while(b.derrape && t<3){bikeStep(sim,1/hz,{forward:1,right:1,run:true});t+=1/hz}
    assert.ok(t<1.2 && b.side===0 && marcas.at(-1)===null)
    assert.ok(p.speed>4 && p.speed<v*.8 && b.spin<spin)
    close(Math.hypot(p.vx,p.vz),p.speed,.3)
    if(ref){
      close(p.x,ref.x,.25)
      close(p.z,ref.z,.25)
      close(p.yaw,ref.yaw,.04)
    }else ref={...p}
  }
})
