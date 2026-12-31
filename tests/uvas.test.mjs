import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarUvas, comerUva, nochevieja, vistaUvas } from '../src/uvas.js'
import { rumbleFor } from '../src/input.js'

test('Nochevieja · sólo el 31 de diciembre en Almería, incluidas las dos medianoches',()=>{
  for(const a of [2026,2027,2028,2031]){
    const inicio=Date.UTC(a,11,30,23),fin=Date.UTC(a,11,31,23)
    assert.equal(nochevieja(inicio-1),0)
    assert.equal(nochevieja(inicio),a+1)
    assert.equal(nochevieja(fin-1),a+1)
    assert.equal(nochevieja(fin),0)
    assert.equal(nochevieja(Date.UTC(a,11,24,17)),0)
    assert.equal(nochevieja(Date.UTC(a,9,31,16)),0)
  }
})

function ensayo(){
  const sonidos=[]
  const uvas={t:-20,siguiente:0,ultimo:-Infinity,cantidad:0,comidas:Array(12).fill(null)}
  return {uvas,sonidos,event:(nombre,num)=>sonidos.push([nombre,num,uvas.t])}
}

test('Los cuartos son cuatro pares, el primer bronce da las doce y no se comen dos uvas por toque',()=>{
  for(const hz of [20,30,60,120]){
    const sim=ensayo()
    for(let i=0;i<58*hz;i++){
      avanzarUvas(sim,1/hz)
      if(sim.uvas.t<-.01)assert.equal(comerUva(sim),false)
      else if(i%Math.ceil(.23*hz)===0){
        comerUva(sim)
        assert.equal(comerUva(sim),false)
      }
    }
    const cuando=tipo=>sim.sonidos.filter(([n])=>n===tipo).map(([,v,t])=>t)
    const pares=cuando('cuarto')
    assert.equal(pares.length,8)
    for(let i=0;i<8;i++)assert.ok(Math.abs(pares[i]-(-18+4*(i>>1)+(i%2)*.76))<1/hz+.0001)
    const golpes=cuando('campanada')
    assert.equal(golpes.length,12)
    for(let i=0;i<12;i++){
      assert.ok(Math.abs(golpes[i]-3*i)<.00001)
      assert.ok(sim.uvas.comidas[i]>=3*i-.00001 && sim.uvas.comidas[i]<3*i+.4)
    }
    assert.ok(cuando('cohete')[0]>golpes[11])
    assert.equal(sim.uvas.cantidad,12)
    assert.equal(cuando('uva').length,12)
  }
  assert.ok(rumbleFor('campanada',1).strong)
  assert.ok(!rumbleFor('cuarto',1))
})

test('Un retraso deja la uva sin comer y la siguiente se puede acertar',()=>{
  const sim=ensayo()
  avanzarUvas(sim,22.64)
  assert.equal(comerUva(sim),false)
  avanzarUvas(sim,.44)
  assert.ok(comerUva(sim))
  assert.equal(sim.uvas.comidas[0],null)
  avanzarUvas(sim,33)
  assert.equal(comerUva(sim),false)
  assert.equal(sim.uvas.cantidad,1)
  avanzarUvas(sim,2)
  assert.ok(sim.sonidos.some(([tipo])=>tipo==='cohete'))
})

test('El plano de la torre conserva el tiempo al cambiar de formato y al pausar',()=>{
  const reloj={x:1,y:26,z:16,yaw:-1.417,r:.905}
  const j=Object.freeze({t:-1})
  for(const aspect of [.44,1,1.76,2.1]){
    const vista=vistaUvas(reloj,j,aspect)
    assert.ok(Math.abs(vista.hour-23-3599/3600)<1e-8)
    assert.ok(vista.fov>0 && vista.fov<Math.PI)
    assert.equal(vistaUvas(reloj,{t:0},aspect).hour,0)
    assert.deepEqual(vistaUvas(reloj,j,aspect),vista)
  }
})
