import test from 'node:test'
import assert from 'node:assert/strict'
import { backing, backupView, bumperRanges, guideColor, reverseAssist } from '../src/reverse.js'
import { catalogue } from '../src/body-spec.js'

test('La marcha atrás ve la barrera, avisa por el lado correcto y respeta el silencio',()=>{
  const car={x:1,y:0,z:0,yaw:0,speed:-1,garage:7}
  const wall=(x,z,r)=>x<.372 && z+r>3.218
  const city={collision:wall},sound=[]
  const sim={car,city,drive:true,time:0,event:(...a)=>sound.push(a)}
  const r=bumperRanges(city,null,car)
  assert.equal(r.length,5)
  assert.ok(r[0]<.95 && r[0]>.46 && r[4]===Infinity)
  reverseAssist(sim,.033,{forward:-1})
  assert.ok(backing(car))
  assert.equal(sound[0][0],'proximity')
  assert.equal(car.sonar.d,r[0])
  sim.time=.029
  reverseAssist(sim,.029,{forward:-1})
  assert.equal(sound.length,1)
  sim.parkTones=false
  sim.time=1
  reverseAssist(sim,.056,{forward:-1})
  assert.equal(sound.length,1)
  car.speed=0
  reverseAssist(sim,.3,{forward:0})
  assert.ok(backing(car))
  reverseAssist(sim,.05,{forward:1})
  assert.ok(!backing(car) && !car.sonar)
  car.bus=true;car.speed=-.21
  reverseAssist(sim,.033,{forward:-1})
  assert.ok(!backing(car))
})

test('La cámara queda detrás de los doce coches y el taxi, con guías simétricas que siguen la dirección',()=>{
  for(const garage of [...catalogue.map(c=>c.id),null]){
    const car={garage,x:18,y:70,z:2,yaw:Math.PI*.5,steer:.328,work:garage===null?{kind:'taxi'}:null}
    const {dir,eye,guide}=backupView(car)
    assert.ok(dir[0]<-.8 && dir[1]<-.48)
    assert.ok(eye[0]<16.21 && eye[0]>15.47 && Math.abs(eye[2]-2)<.01)
    assert.ok(eye[1]>70.6 && eye[1]<71.06)
    car.steer=-car.steer
    const left=backupView(car).guide
    const colors=new Set()
    let shift=0
    for(let i=0;i<80;i++)for(let j=0;j<40;j++){
      const x=(i+.5)/80,y=(j+.5)/40
      const color=guideColor(x,y,guide)
      assert.equal(color,guideColor(1-x,y,left))
      if(color){colors.add(color);shift+=x-.5}
    }
    assert.equal(colors.size,3)
    assert.ok(shift>1)
  }
})
