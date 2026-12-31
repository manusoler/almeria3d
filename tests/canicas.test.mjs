import test from 'node:test'
import assert from 'node:assert/strict'
import { gua, jugarCanicas, pasoCanicas, radio, señalCanicas, tiroCanicas } from '../src/canicas.js'

function mesa(hz){
  const avisos=[],sonidos=[]
  const s={time:0,camera:{},nearbyMarbles:true,announce:m=>avisos.push(m),event:n=>sonidos.push(n)}
  const pulsar=()=>jugarCanicas(s)
  function esperar(t){
    for(let i=0;i<Math.round(t*hz);i++){
      s.time+=1/hz
      if(s.camera.canicas)pasoCanicas(s,{})
    }
  }
  return {s,pulsar,esperar,avisos,sonidos}
}

test('Canicas · Tres salidas y la misma puntuación con seis tasas de fotogramas',()=>{
  for(const hz of [15,20,24,30,60,120]){
    const {s,pulsar,esperar,sonidos}=mesa(hz)
    for(const [i,[rumbo,potencia]] of [[.91,.939],[1.323,.961],[.401,.898]].entries()){
      pulsar()
      const j=s.camera.canicas
      assert.equal(j.i,i)
      assert.equal(j.tantos,i)
      assert.match(señalCanicas(s),/dirección/)
      pulsar()
      assert.equal(j.fase,'direccion')
      esperar(rumbo)
      pulsar()
      assert.match(señalCanicas(s),/Lanzar/)
      esperar(potencia)
      pulsar()
      assert.equal(j.fase,'rodando')
      const instante=s.time
      const inicial=tiroCanicas(j,instante)
      for(let k=0;k<12;k++){
        const a=tiroCanicas(j,instante+.052*k)
        assert.ok(a.y<=radio && a.vuelta<=0)
        assert.deepEqual(tiroCanicas(j,instante),inicial)
      }
      esperar(.56)
      pulsar()
      assert.equal(s.camera.canicas,j)
      esperar(1.47)
      const fin=tiroCanicas(j,s.time)
      assert.ok(j.dentro && j.tantos===i+1,hz+' Hz · '+(i+1))
      assert.ok(Math.abs(fin.x)<.001 && Math.abs(fin.z-gua)<.001 && fin.y<0)
      assert.equal(sonidos.filter(s=>s==='bell').length,i+1)
    }
    assert.match(señalCanicas(s),/3\/3/)
    pulsar()
    assert.equal(s.camera.canicas.tantos,0)
    esperar(46)
    assert.ok(!s.camera.canicas)
  }
})

test('Canicas · Quedarse corto, pasarse y perder la dirección tienen pistas distintas',()=>{
  for(const [t,u,patron] of [[.91,.326,/Faltó fuerza/],[.91,1.56,/Demasiada fuerza/],
    [.23,1.02,/derecha/],[1.7,.962,/izquierda/]]){
    const {s,pulsar,esperar,avisos,sonidos}=mesa(60)
    pulsar()
    esperar(t)
    pulsar()
    esperar(u)
    pulsar()
    esperar(2.3)
    const j=s.camera.canicas
    assert.match(avisos.at(-1),patron)
    assert.equal(j.tantos,0)
    assert.ok(!sonidos.includes('bell'))
    const q=tiroCanicas(j,s.time)
    assert.equal(q.y,radio)
    assert.ok(Math.abs(q.x)<=.694 && Math.abs(q.z)<=.888)
    esperar(7)
    assert.ok(!s.camera.canicas)
  }
})

test('Canicas · La guía de potencia y la bola se mantienen dentro de las cuatro bandas',()=>{
  for(let i=0;i<3;i++)for(let n=0;n<=48;n++){
    const s={time:n/24+.36,camera:{canicas:{fase:'direccion',i,tantos:0,inicio:0}},event(){},announce(){}}
    jugarCanicas(s)
    const j=s.camera.canicas
    for(let k=0;k<=48;k++){
      const q=tiroCanicas(j,s.time+k/30)
      assert.ok(q.guia && q.aro && Math.abs(q.x+q.dx*q.d)<.694 && Math.abs(q.z+q.dz*q.d)<.888)
    }
    s.time+=1.562
    jugarCanicas(s)
    for(let k=0;k<=72;k++){
      const q=tiroCanicas(j,s.time+k/30)
      assert.ok(Number.isFinite(q.vuelta) && Math.abs(q.x)<.694 && Math.abs(q.z)<.888)
    }
  }
})
