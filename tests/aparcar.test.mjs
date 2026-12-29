import test from 'node:test'
import assert from 'node:assert/strict'
import { anchoPlaza, encaje, estacionado, fondoPlaza, sortearHuecos } from '../src/aparcar-hospital.js'
import { catalogue, roadBody } from '../src/body-spec.js'
import { offset, random } from '../src/math.js'

const plaza={p:[1839,-2604],yaw:1.168}
const coche=(u=0,v=0,giro=0,garage=-1)=>{
  const [x,z]=offset(plaza.p,u,v,plaza.yaw)
  return {x,z,yaw:plaza.yaw+giro,speed:0,garage}
}

test('Hospital · Cada reparto deja uno o dos huecos separados y evita las esquinas',()=>{
  const filas=Array.from({length:5},(_,i)=>Array.from({length:11},(_,j)=>({
    fila:i,p:[i*14,j*3],apta:j!==4
  })))
  const enteras=new Set(),cantidad=new Set()
  for(let n=0;n<460;n++){
    const huecos=sortearHuecos(filas,random(3141+n*71319))
    cantidad.add(huecos.length)
    for(const p of huecos){
      assert.ok(p.apta && p.p[1]>0 && p.p[1]<30)
      enteras.add(p)
    }
    if(huecos.length===2)assert.notEqual(huecos[0].fila,huecos[1].fila)
  }
  assert.deepEqual(cantidad,new Set([1,2]))
  assert.ok(enteras.size>30)
})

test('Hospital · Las cuatro esquinas de cada modelo caben en ambos sentidos',()=>{
  for(const {id:garage} of catalogue)for(const giro of [0,Math.PI]){
    const b=roadBody(coche(0,0,giro,garage))
    assert.equal(encaje(coche(.06,-.07,giro,garage),plaza),'')
    for(const s of [-1,1]){
      assert.ok(encaje(coche(s*(anchoPlaza/2-b.w+.04),0,giro,garage),plaza))
      assert.ok(encaje(coche(0,s*(fondoPlaza/2-b.n+.04),giro,garage),plaza))
      assert.ok(encaje(coche(0,0,giro+s*.471,garage),plaza))
      assert.ok(encaje({...coche(0,0,giro,garage),speed:s*.25},plaza))
    }
  }
})

test('Hospital · Hay que mantener el coche parado, sin acumular segundos en intentos anteriores',()=>{
  const sim={drive:true,time:0,car:coche(),city:{parkingHospital:{dentro:()=>true,libres:[plaza]}}}
  const marca={}
  const comprobar=(tiempo,vale=false)=>{
    sim.time=tiempo
    assert.equal(estacionado(sim,marca),vale)
  }
  comprobar(0)
  comprobar(.771)
  sim.car.speed=.16
  comprobar(.812)
  sim.car.speed=0
  comprobar(1)
  comprobar(1.84)
  sim.drive=false
  comprobar(2.4)
  sim.drive=true
  comprobar(3)
  comprobar(4.21,true)
  sim.car=coche(6,0)
  comprobar(4.44)
})
