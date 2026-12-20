import test from 'node:test'
import assert from 'node:assert/strict'
import { angle, mul, offset, point, pose, TAU } from '../src/math.js'
import { biela, ciclo, corona, delantera, eje, horquilla, pedalear, piñon, plato,
  posturaCiclista, potencia, rueda, separacion, trasera } from '../src/pedaleo.js'
import { Riders } from '../src/riders.js'
import { newScooter } from '../src/scooter.js'
import { clearCrossing, giveWay, holdCrossing } from '../src/crossing.js'
import { riderGap } from '../src/bus-traffic.js'
import { trailerPose } from '../src/surbus.js'

const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

test('la relación de transmisión marca la cadencia y la rueda libre deja descansar las bielas',()=>{
  const phases=[]
  for(const hz of [20,30,60,120]){
    const a={...newScooter(),x:0,z:0,yaw:0,cycle:ciclo(1)}
    for(let i=0;i<2*hz;i++)pedalear(a,4.7/hz,1/hz)
    close(a.cycle.t,angle(1+9.4*piñon/(rueda*plato)))
    a.brake=true
    for(let i=0;i<hz;i++)pedalear(a,3/hz,1/hz)
    const before=a.cycle.t
    for(let i=0;i<hz;i++)pedalear(a,2/hz,1/hz)
    close(before,a.cycle.t,.0001)
    phases.push(a.cycle.t)
  }
  for(const p of phases)close(p,phases[0])
})

test('los dos pedales, las zapatillas y los puños mantienen el contacto al girar y frenar',()=>{
  for(const steer of [-1.069,-.51,0,.51]){
    const h=horquilla(steer)
    for(const fixed of [corona,potencia])close(distance(point(h,fixed),fixed),0)
    for(let i=0;i<48;i++)for(const apoyo of [0,.28,.52,.78,1]){
      const t=TAU*i/48
      const a={steer,lean:-steer*.5,cycle:{t,apoyo,impulso:1-apoyo}}
      const {torso,lado}=posturaCiclista(a,i*.28)
      const crank=pose(...eje,0,-t)
      for(const s of [-1,1]){
        const {cadera,plataforma,zapato,tobillo,mano,muñeca}=lado(s)
        const center=point(crank,[s*separacion,s*biela,0])
        close(distance(center,point(plataforma,[0,0,0])),0)
        if(s<0 || !apoyo)
          close(distance(point(zapato,[0,-.087,-.085]),point(plataforma,[0,.017,0])),0)
        if(s>0 && apoyo===1)close(point(zapato,[0,-.087,0])[1],0)
        assert.ok(distance(cadera,tobillo)<.896)
        for(const half of [.165,.212])assert.ok(distance(point(torso,[s*half,.433,0]),muñeca)<.551)
        close(distance(point(mano,[0,.019,.047]),muñeca),0)
      }
    }
  }
})

function lane(){
  const e={road:{hw:'cycleway',foot:true,width:2,oneway:true},a:[0,0],b:[0,-220],len:220,
    dx:0,dz:-1,yaw:0,from:{edges:[],bikeY:-.028},to:{edges:[],bikeY:.129}}
  const city={land:{base:()=>0},collision:()=>false,net:{grid:{cell:()=>[e]},surface:()=>null}}
  const riders=new Riders({city,peds:[],hitCar:()=>false,hitPerson:()=>false})
  const player={x:7,z:-110},car={x:40,z:-110}
  const start=()=>{
    riders.reset()
    riders.populate([e],player,true,2)
    return riders.list.map(a=>[a.z,a.style,!!a.cycle])
  }
  return {riders,start,player,car}
}

test('el tráfico del carril se repite al viajar y las ruedas siguen el desnivel de la vía',()=>{
  const {riders,start,player,car}=lane()
  const first=start()
  assert.deepEqual(first.map(row=>row[2]),[true,false,true,false])
  assert.deepEqual(start(),first)
  const a=riders.list[0],z0=a.z
  for(let i=0;i<90;i++)riders.step(1/60,player,car)
  close(z0-a.z,-a.spin*rueda)
  close(a.spin,a.frontSpin)
  for(const z of [delantera,trasera]){
    const [,y,w]=point(pose(a.x,a.y,a.z,a.yaw,a.pitch),[0,0,z])
    close(y,-.028+.006-.157*w/220)
  }
})

test('el pie de apoyo queda fijo en una parada y vuelve al pedal al reanudar la marcha',()=>{
  for(const hz of [20,60,120]){
    const dt=1/hz,a={...newScooter(),cycle:ciclo(1.7),yaw:1.75,x:-12,z:47}
    let foot=null,planted=0
    for(let i=0;i<3*hz;i++){
      const v=i<hz*2?2*Math.exp(-i*dt*2.7):3*(i*dt-2)
      const d=v*dt
      ;[a.x,a.z]=offset([a.x,a.z],0,-d,a.yaw)
      a.brake=i<hz*2
      pedalear(a,d,dt)
      const {zapato,cadera,tobillo}=posturaCiclista(a,i*dt).lado(1)
      assert.ok(distance(cadera,tobillo)<.896)
      if(a.cycle.apoyo>.965){
        const actual=point(mul(pose(a.x,0,a.z,a.yaw),zapato),[0,-.087,0])
        close(actual[1],0)
        if(foot)close(distance(actual,foot),0)
        foot=actual
        planted++
      }
    }
    assert.ok(planted>hz*.4)
    assert.ok(a.cycle.apoyo<.02 && !a.cycle.suelo)
  }
})

test('la media vuelta respeta el espacio libre, recorre ambos arcos y reanuda el carril opuesto',()=>{
  for(const hz of [20,60,120]){
    const {riders,start,player,car}=lane()
    start()
    const a=riders.list[0],dt=1/hz
    riders.list=[a]
    a.e.road.oneway=false
    Object.assign(a,{x:.476,z:-90,dist:90,speed:0,stuck:3})
    a.cycle.apoyo=1
    const obstacle={x:-.56,z:-89.5}
    riders.traffic.peds.push(obstacle)
    assert.equal(riders.turnBack(a,dt,player,car),false)
    assert.equal(a.reverse,false)
    riders.traffic.peds.length=0
    assert.equal(riders.turnBack(a,dt,player,car),true)
    for(let i=0;i<hz;i++)riders.step(dt,player,car)
    const here=[a.x,a.z,a.spin,a.frontSpin]
    riders.traffic.peds.push({x:a.x,z:a.z})
    riders.step(dt,player,car)
    assert.deepEqual([a.x,a.z,a.spin,a.frontSpin],here)
    riders.traffic.peds.length=0
    for(let i=0;i<3*hz && a.turning;i++){
      const before=a.yaw
      riders.step(dt,player,car)
      assert.ok(Math.abs(a.yaw-before)<dt*1.51)
    }
    assert.equal(a.reverse,true)
    close(a.x,-.476)
    close(a.z,-90+2*trasera)
    close(a.yaw,-Math.PI)
    close(-a.spin*rueda,Math.PI*.476)
    close(-a.frontSpin*rueda,Math.PI*Math.hypot(.476,trasera-delantera))
    const z=a.z
    for(let i=0;i<hz;i++)riders.step(dt,player,car)
    assert.ok(a.z>z+1)
    close(a.x,-.476)
  }
})

test('al girar un autobús se despeja también la zaga, incluida la del remolque articulado',()=>{
  for(const articulated of [false,true]){
    const bus={bus:true,line:7,x:0,z:0,yaw:.15,busAngle:-.51,speed:0,stuck:0,articulated}
    const body=articulated?trailerPose(bus):bus
    const [x,z]=offset([body.x,body.z],-2.11,articulated?2.16:5.7,body.yaw)
    const a={...newScooter(),x,z,yaw:body.yaw+Math.PI*.5,base:4.7,cycle:ciclo(1)}
    const {traffic}=lane().riders
    traffic.cars=[bus]
    const swept={...bus,x:bus.x-.412}
    giveWay(bus,a,swept)
    const before=riderGap(bus,a)
    assert.ok(before<.19)
    for(let i=0;i<60 && a.crossing;i++){
      const last=[a.x,a.z]
      if(!clearCrossing(traffic,a,1/60,true))break
      pedalear(a,-distance(last,[a.x,a.z]),1/60)
    }
    assert.ok(riderGap(bus,a)>.38 && riderGap(swept,a)>.34)
    close(a.yaw,body.yaw+Math.PI*.5)
    assert.equal(a.crossing,null)
    assert.ok(holdCrossing(traffic,a,.1))
    bus.z-=20
    assert.equal(holdCrossing(traffic,a,.1),false)
  }
})
