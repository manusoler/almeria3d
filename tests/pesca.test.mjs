import test from 'node:test'
import assert from 'node:assert/strict'
import { accionPesca, empezarPesca, pasoPesca, picada, pulsarPesca, tension, vuelo } from '../src/pesca.js'
import { dibujarPesca, vistaPesca } from '../src/cana.js'
import { rumbleFor } from '../src/input.js'

function lanzar(pez=3,bien=true){
  const sim={camera:{},get pesca(){return this.camera.pesca},sonidos:[],event(nombre){this.sonidos.push(nombre)}}
  const datos={x:72,y:.13,z:1423,yaw:2.61,zona:.47,peces:[0,1,2,3],min:9,max:24,cerca:4.7}
  empezarPesca(sim,datos)
  const j=sim.pesca
  let i=0
  j.azar=()=>i++?.91:(pez+.5)/4
  if(bien)pasoPesca(sim,Math.acos((.5-j.zona)/.48)/2.04)
  assert.ok(pulsarPesca(sim))
  assert.equal(j.perfecto,bien)
  return sim
}
function avanzar(sim,s,fps){
  for(let i=0;i<Math.floor(s*fps);i++)pasoPesca(sim,1/fps)
  pasoPesca(sim,s-Math.floor(s*fps)/fps)
}

test('Pesca · engaño, chapuzón y plazo para tirar a 10, 30, 60 y 144 Hz',()=>{
  for(const fps of [10,30,60,144]){
    const sim=lanzar(),j=sim.pesca
    assert.deepEqual(sim.sonidos,['lance'])
    assert.ok(!pulsarPesca(sim))
    avanzar(sim,vuelo+j.amago,fps)
    assert.equal(j.fase,'espera')
    assert.deepEqual(sim.sonidos,['lance','chapuzon'])
    avanzar(sim,j.espera-j.amago,fps)
    assert.equal(j.fase,'picada')
    assert.equal(sim.sonidos.at(-1),'picada')
    assert.ok(rumbleFor('picada').ms>rumbleFor('carrete').ms)
    avanzar(sim,picada,fps)
    assert.equal(j.fase,'vuelta')
    avanzar(sim,.81,fps)
    assert.equal(j.fase,'fin')
    assert.equal(j.piezas,0)
    assert.ok(pulsarPesca(sim))
    assert.equal(j.fase,'apunta')
  }
})

test('Pesca · penaliza adelantarse, tensar de más o abandonar la recogida',()=>{
  const antes=lanzar(1,false)
  pasoPesca(antes,vuelo+.147)
  pulsarPesca(antes)
  assert.match(antes.pesca.motivo,/pronto/)
  for(const tirones of [false,true]){
    const sim=lanzar(),j=sim.pesca
    pasoPesca(sim,vuelo+j.espera+.435)
    assert.ok(pulsarPesca(sim))
    assert.ok(!pulsarPesca(sim))
    if(tirones){
      for(let i=0;i<4;i++){pasoPesca(sim,.215);pulsarPesca(sim)}
      assert.match(j.motivo,/tensión/)
    }else{
      pasoPesca(sim,4)
      assert.match(j.motivo,/soltó/)
    }
    assert.equal(j.piezas,0)
    assert.ok(!accionPesca(sim,'pause') && !accionPesca(sim,'sound'))
    assert.ok(accionPesca(sim,'salirPesca') && !sim.pesca)
  }
})

test('Pesca · lance preciso, cuatro especies y recogida con pausas',()=>{
  for(const pez of [0,1,2,3]){
    const normal=lanzar(pez,false),sim=lanzar(pez),j=sim.pesca
    assert.equal(j.pez,pez)
    assert.ok(normal.pesca.pez<2 && normal.pesca.espera>j.espera)
    pasoPesca(sim,vuelo+j.espera+.127)
    pulsarPesca(sim)
    for(let i=0;i<j.tirones;i++){
      const carga=tension(j)
      pasoPesca(sim,1.197)
      assert.ok(tension(j)<carga)
      assert.ok(pulsarPesca(sim))
    }
    assert.equal(j.fase,'sale')
    assert.ok(!pulsarPesca(sim))
    pasoPesca(sim,1.125)
    assert.equal(j.fase,'mostrar')
    assert.equal(sim.sonidos.at(-1),'captura')
    assert.ok(pulsarPesca(sim))
    pasoPesca(sim,1.013)
    assert.equal(j.fase,'fin')
    assert.equal(sim.sonidos.at(-1),'chapuzon')
    assert.ok(pulsarPesca(sim))
    assert.equal(j.piezas,1)
    assert.equal(j.mejor,j.cm)
  }
})

test('Pesca · la boya, el sedal y el pez se dibujan sin avanzar la partida ni duplicar mallas',()=>{
  const sim=lanzar(),j=sim.pesca
  const world={renderer:{upload(m){assert.ok(m.n && m.count);return m}}}
  const mirar=()=>{
    const s=JSON.stringify(j)
    for(const aspect of [.44,1.78]){
      const cam=vistaPesca(j,18.3,aspect)
      const list=[]
      dibujarPesca(world,list,cam)
      const size=world.equipoPesca.size
      assert.ok(list.length>=(j.fase==='suelta'?8:10))
      assert.ok(list.every(v=>v.model.every(Number.isFinite)))
      dibujarPesca(world,[],cam)
      assert.equal(world.equipoPesca.size,size)
    }
    assert.equal(JSON.stringify(j),s)
  }
  mirar()
  pasoPesca(sim,vuelo+.175)
  mirar()
  pasoPesca(sim,j.espera)
  mirar()
  pulsarPesca(sim)
  for(let i=0;i<j.tirones;i++){
    pasoPesca(sim,1.42)
    pulsarPesca(sim)
    mirar()
  }
  pasoPesca(sim,1.163)
  mirar()
  pulsarPesca(sim)
  pasoPesca(sim,.332)
  mirar()
})
