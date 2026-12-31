import assert from 'node:assert/strict'
import test from 'node:test'
import { avanzarBillar, guiaBillar, inicioBillar, taco, tapete, troneras } from '../src/billar-fisica.js'
import { apuntarMesa, billar } from '../src/billar.js'
import { look, mul, perspective, point } from '../src/math.js'

function terminar(p,hz){
  for(let i=0;i<10*hz;i++){
    avanzarBillar(p,1/hz)
    for(const q of p.bolas){
      assert.ok(Math.abs(q.x)<.557 && Math.abs(q.z)<1.056)
      assert.ok(Math.abs(Math.hypot(...q.giro)-1)<1e-10)
    }
    if(p.fin || p.fase==='apuntar')return
  }
  assert.fail('Las bolas no se detuvieron')
}

function juego(hz){
  const p=inicioBillar()
  for(const [f,d] of [[.45,0],[.48,0],[.51,.19]]){
    assert.equal(p.fase,'apuntar')
    if(d)avanzarBillar(p,d,-1)
    assert.ok(guiaBillar(p).toca)
    assert.ok(taco(p))
    avanzarBillar(p,(f-.12)*1.316/.88)
    assert.ok(Math.abs(f-p.fuerza)<1e-9)
    assert.ok(taco(p) && !taco(p))
    terminar(p,hz)
  }
  assert.ok(p.fin && p.golpes===3 && !p.faltas && !taco(p))
  assert.deepEqual(p.metidas,[1,2,8])
  return p.bolas
}

test('El billar se puede resolver en tres golpes a 30, 60, 120 y 144 Hz',()=>{
  const base=juego(30)
  for(const hz of [60,120,144])assert.deepEqual(juego(hz),base)
})

test('Las seis troneras tragan la blanca, la penalizan una vez y dejan libre el siguiente tiro',()=>{
  for(const [x,z] of troneras){
    const p=inicioBillar()
    const [q,a,b,c]=p.bolas
    Object.assign(q,{x:x*.72,z:z*.72})
    for(const [i,t] of [a,b,c].entries())Object.assign(t,{x:[0,.121,-.121][i],z:.49})
    p.angulo=Math.atan2(x,-z)
    taco(p)
    avanzarBillar(p,.789)
    taco(p)
    terminar(p,36)
    assert.equal(p.faltas,1)
    assert.ok(!p.fin && !q.fuera && !p.metidas.length)
    assert.equal(q.x,.242)
    assert.equal(q.z,.49)
    assert.equal(p.golpes,1)
  }
})

test('La blanca rebota en las bandas y el tiro nunca atraviesa una bola',()=>{
  const p=inicioBillar()
  p.angulo=Math.PI/2
  taco(p)
  avanzarBillar(p,1.259)
  taco(p)
  avanzarBillar(p,.295)
  assert.ok(p.bolas[0].vx<0)
  terminar(p,40)
  const q=inicioBillar()
  taco(q)
  avanzarBillar(q,1.316)
  taco(q)
  avanzarBillar(q,.385)
  assert.ok(q.bolas[1].vz< -2 && Math.abs(q.bolas[0].vz)<.1)
})

test('Un tiro rasante por cada labio de las cuatro esquinas cae o vuelve al tapete',()=>{
  const {x,z}=tapete
  for(const s of [-1,1])for(const t of [-1,1])for(const lateral of [false,true]){
    for(const d of [.043,.045,.0456,.046,.048]){
      const p=inicioBillar(),q=p.bolas[0]
      q.x=s*(x-(lateral?.21:d))
      q.z=t*(z-(lateral?d:.21))
      p.angulo=lateral?s*Math.PI/2:t<0?0:Math.PI
      taco(p)
      avanzarBillar(p,1.316)
      taco(p)
      terminar(p,60)
      assert.ok(p.faltas || Math.abs(q.x)<=x && Math.abs(q.z)<=z)
    }
  }
})

test('Tocar el centro de una bola en ambas cámaras apunta en su dirección',()=>{
  const p=inicioBillar()
  const sala={x:0,y:0,z:0,yaw:0}
  const [q,a,b,c]=p.bolas
  for(const side of [false,true])for(const [w,h] of [[320,480],[390,844],[844,390],[1280,720]]){
    p.side=side
    const cam=billar.camara(p,sala,16,w/h,h)
    const vista=mul(perspective(cam.fov,w/h,.11,14000),look(cam.eye,cam.target))
    for(const t of [a,b,c]){
      const pos=[t.x+p.sitio.u,tapete.alto+tapete.radio,t.z+p.sitio.v]
      const [x,y]=point(vista,pos)
      const d=pos[0]*vista[3]+pos[1]*vista[7]+pos[2]*vista[11]+vista[15]
      assert.ok(Math.abs(x)<d && Math.abs(y)<d)
      apuntarMesa(p,.5+x/d*.5,.5-y/d*.5,w,h)
      assert.equal(p.angulo,Math.atan2(t.x-q.x,q.z-t.z))
    }
  }
})

test('Las seis bocas quedan dentro del encuadre y fuera de los controles',()=>{
  const p=inicioBillar(),sala={x:0,y:0,z:0,yaw:0}
  // Reservas de los paneles de tanteo y fuerza con la barra desplegada.
  for(const [w,h,lado,arriba,abajo] of [
    [320,480,165,124,122],[320,568,165,124,122],[390,844,183,124,124],
    [568,320,191,123,136],[640,485,191,125,133],[768,1024,211,150,162],
    [844,390,198,125,135],[1024,768,242,161,182],[1366,768,250,151,192]
  ])for(const side of [false,true]){
    p.side=side
    const cam=billar.camara(p,sala,16,w/h,h)
    const vista=mul(perspective(cam.fov,w/h,.11,14000),look(cam.eye,cam.target))
    for(const [u,v] of troneras)for(const i of [-1,1])for(const j of [-1,1]){
      const pos=[u+p.sitio.u+.063*i,tapete.alto+.015,v+p.sitio.v+.063*j]
      const [x,y]=point(vista,pos)
      const d=pos[0]*vista[3]+pos[1]*vista[7]+pos[2]*vista[11]+vista[15]
      const a=w*(1+x/d)/2,b=h*(1-y/d)/2
      const msg=[w,h,side,u,v,a,b].join(', ')
      assert.ok(a>0 && a<w && b>0 && b<h,msg)
      assert.ok(a>lado || b>arriba,msg)
      assert.ok(a<w-lado || b<h-abajo,msg)
    }
  }
})
