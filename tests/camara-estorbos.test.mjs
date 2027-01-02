import test from 'node:test'
import assert from 'node:assert/strict'
import { newDriver,Simulation } from '../src/simulation.js'
import { canopyPitch } from '../src/camara-cubierta.js'
import { trafficSpec } from '../src/body-spec.js'
import { parkingStands } from '../src/carports.js'

const flat=()=>0
// Una marquesina como las del aparcamiento, de 40 × 10 m y a lo largo de X.
const canopy={x:0,z:0,c:1,s:0,w:20,d:5.04,h:2.698,rise:.373/5.023}
const under=(x,z)=>Math.abs(x)<=canopy.w && Math.abs(z)<=canopy.d?canopy.h+canopy.rise*Math.abs(z):Infinity
function scene(view,{canopies,cars=[]}={}){
  const city={land:{base:flat,height:flat},canopies,stepAt:()=>null,objectAt:()=>null,buildingAt:()=>null,
    belowCeiling:(x,z,y)=>y}
  const car={...newDriver(),x:0,z:0,y:0,yaw:0}
  const sim={city,car,player:car,walker:{x:90,z:90,y:0,yaw:0},drive:true,view,time:0,impact:0,toCar:100,
    touchCar:()=>false,traffic:{enabled:true,cars}}
  Simulation.prototype.resetCamera.call(sim)
  sim.look=(dt=1/60)=>Simulation.prototype.currentView.call(sim,dt,1.78)
  // Al cambiar de cámara la distancia parte algo corta y se asienta.
  sim.settle=()=>{
    for(let i=0;i<240;i++)sim.look()
    return sim.look()
  }
  sim.place=(x,z,yaw)=>{
    Object.assign(car,{x,z,yaw})
    Simulation.prototype.resetCamera.call(sim)
    return sim.settle()
  }
  return sim
}
// Altura de la mirada sobre cada punto del recorrido entre el coche y el ojo.
function clearance(v){
  let least=Infinity
  for(let i=0;i<=200;i++){
    const f=i/200,x=v.target[0]+(v.eye[0]-v.target[0])*f,z=v.target[2]+(v.eye[2]-v.target[2])*f
    least=Math.min(least,under(x,z)-(v.target[1]+(v.eye[1]-v.target[1])*f))
  }
  return least
}

test('La cámara panorámica mira por debajo de la marquesina que cubre al coche',()=>{
  const open=scene(1).settle()
  assert.ok(open.eye[1]>4.3,'En campo abierto la panorámica vuela por encima de una cubierta')
  for(const [x,z,yaw] of [[0,2.7,0],[0,-2.7,0],[0,2.7,Math.PI],[3,1,Math.PI/2],[19,2.7,Math.PI/2],[21.5,2.7,Math.PI/2],[-8,-3,2.2]]){
    const sim=scene(1,{canopies:[canopy]})
    assert.ok(clearance(sim.place(x,z,yaw))>.15,'Ya en la primera imagen')
    const v=sim.settle()
    assert.ok(clearance(v)>.15,[x,z,yaw,clearance(v)].join())
    assert.ok(v.eye[1]>v.target[1]+.25,'Sigue mirando desde arriba')
    assert.deepEqual(v.target,[x,open.target[1],z])
    assert.ok(!v.hideActor)
  }
})

test('Sin cubierta en la línea de visión, las cámaras no cambian',()=>{
  for(const view of [0,1]){
    const open=scene(view).settle()
    // Lejos, al lado, mirando por encima del alero y, en seguimiento, debajo.
    for(const [x,z,yaw] of [[0,60,0],[0,7,Math.PI/2],[0,12,Math.PI],[0,-22,0],...(view?[]:[[0,2.7,0]])]){
      const sim=scene(view,{canopies:[canopy]})
      const v=sim.place(x,z,yaw),bare=scene(view)
      // Las mismas operaciones sin cubierta dan exactamente el mismo ojo.
      assert.deepEqual(v,bare.place(x,z,yaw),[view,x,z,yaw].join())
      assert.ok(Math.abs(v.eye[1]-open.eye[1])<1e-9)
    }
  }
  assert.equal(canopyPitch({canopies:[canopy],land:{base:flat}},0,1.3,60,[0,-1],9.47,.33),.33)
  assert.equal(canopyPitch({},0,1.3,0,[0,-1],9.47,.33),.33)
})

test('Al entrar y salir de la marquesina la panorámica se mueve sin saltos y sin depender de los fotogramas',()=>{
  const run=hz=>{
    const sim=scene(1,{canopies:[canopy]}),dt=1/hz,heights=[]
    let last=sim.place(0,16,0).eye[1],jump=0
    // Cruza la nave a 5 m/s y se aleja por el otro lado.
    for(let i=1;i<=7*hz;i++){
      sim.car.z=16-i*dt*5
      sim.time+=dt
      const v=sim.look(dt)
      jump=Math.max(jump,Math.abs(v.eye[1]-last)*hz)
      last=v.eye[1]
      if(i%hz===0)heights.push(last)
      if(sim.car.z<-2 && sim.car.z>-14)assert.ok(clearance(v)>0,hz+' · '+sim.car.z)
    }
    return {heights,jump}
  }
  const a=run(60),b=run(120)
  assert.ok(Math.min(...a.heights)<3.1 && a.heights.at(-1)>4.3,a.heights.join())
  assert.ok(a.jump<9 && b.jump<9,'Velocidad vertical acotada: '+a.jump+' y '+b.jump)
  for(const [i,h] of a.heights.entries())assert.ok(Math.abs(h-b.heights[i])<.03,h+' frente a '+b.heights[i])
})

test('Las marquesinas del aparcamiento registran su cubierta para la cámara',()=>{
  const city={canopies:[],land:{base:flat},net:{surface:()=>null},collision:()=>null,objectAt:()=>null,
    buildingAt:()=>null,prop:()=>({}),solid(){}}
  let meshes=0
  parkingStands({city,attachLandmark:()=>meshes++},()=>{})
  assert.equal(city.canopies.length,7)
  assert.equal(meshes,7)
  // Una plaza de la nave F, la más cercana al punto de salida de la partida.
  const k=city.canopies[5]
  assert.ok(Math.hypot(k.x-1697.6,k.z+143.2)<1 && Math.abs(k.w-24.7)<.1,'Centro y largo de la nave F')
  const x=k.x+10*k.c-2.72*k.s,z=k.z+10*k.s+2.72*k.c
  // Desde cualquier lado que cruce la nave, la panorámica pasa bajo el alero.
  for(const yaw of [Math.PI,Math.PI/2,3.6]){
    const forward=[Math.sin(yaw),-Math.cos(yaw)]
    assert.ok(canopyPitch(city,x,1.3,z,forward,9.47,.331)<.25,'yaw '+yaw)
    assert.equal(canopyPitch({...city,canopies:[]},x,1.3,z,forward,9.47,.331),.331)
  }
  assert.equal(canopyPitch(city,x,1.3,z,[0,-1],9.47,.331),.331,'Mirando al norte, el alero del sur queda a dos metros y no estorba')
})

test('A pie junto a una fachada la cámara pasa al lado libre en vez de pegarse al personaje',()=>{
  // Quien camina hacia el norte acaba de pasar una esquina: a su altura el
  // hombro derecho está libre, pero un metro por detrás hay fachada a 60 cm.
  const muro=(x,z)=>x>.6 && z>1
  const city={land:{base:flat,height:flat},stepAt:()=>null,objectAt:()=>null,buildingAt:(x,z,r=0)=>muro(x+r,z),
    belowCeiling:(x,z,y)=>y}
  const walker={...newDriver(),x:0,z:0,y:0,yaw:0}
  const sim={city,car:{...newDriver(),x:90,z:90,y:0,yaw:0},player:walker,walker,drive:false,view:0,time:0,impact:0,toCar:100,
    touchCar:()=>false,traffic:{enabled:true,cars:[]}}
  Simulation.prototype.resetCamera.call(sim)
  let v
  for(let i=0;i<240;i++)v=Simulation.prototype.currentView.call(sim,1/60,1.78)
  assert.equal(v.hideActor,false)
  assert.ok(Math.hypot(v.eye[0]-v.target[0],v.eye[2]-v.target[2])>2.5)
  assert.ok(!muro(v.eye[0],v.eye[2]))
  // Sin fachada sigue sobre el hombro derecho.
  city.buildingAt=()=>null
  Simulation.prototype.resetCamera.call(sim)
  for(let i=0;i<240;i++)v=Simulation.prototype.currentView.call(sim,1/60,1.78)
  assert.ok(v.target[0]>.3)
})
