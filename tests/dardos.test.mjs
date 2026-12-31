import test from 'node:test'
import assert from 'node:assert/strict'
import { dardos } from '../src/dardos.js'
import { apuntar, avanzarDardos, duracionVuelo, iniciarDardos, tantos, vuelo } from '../src/dardos-tiro.js'
import { MarcadorSala, entrenamientoHelp } from '../src/marcador-sala.js'

test('Los sectores parten del 20 arriba y las dos coronas multiplican al cruzarlas',()=>{
  const suma=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
  for(const [i,n] of suma.entries())for(const k of [-.499,.499]){
    const a=(i+k)*Math.PI/10
    for(const [r,m] of [[.021,1],[.0989,1],[.103,3],[.109,1],[.1618,1],[.168,2],[.171,0]])
      assert.equal(tantos(r*Math.sin(a),r*Math.cos(a)).puntos,n*m)
  }
  assert.equal(tantos(.003,.004).puntos,50)
  assert.equal(tantos(.012,.006).puntos,25)
  assert.equal(tantos(0,.103).nombre,'Triple 20')
  assert.equal(tantos(.171,0).nombre,'Fuera')
})

function esperar(p,dt,hz){
  let resto=dt
  while(resto>1e-10){
    const t=Math.min(1/hz,resto)
    avanzarDardos(p,t)
    resto-=t
  }
}

test('El tiro fija las dos coordenadas y recorre la misma parábola a distintas tasas',()=>{
  const jugadas=[]
  for(const hz of [18,30,60,120]){
    const p=iniciarDardos()
    const trazas=[]
    for(let i=0;i<9;i++){
      esperar(p,.648+i*.018,hz)
      assert.ok(apuntar(p))
      const x=p.x
      esperar(p,.746+i*.015,hz)
      assert.equal(p.x,x)
      assert.ok(apuntar(p))
      assert.ok(!apuntar(p))
      esperar(p,duracionVuelo*.5,hz)
      const [a,b,z]=vuelo(p)
      assert.ok(z>.81 && z<1.02 && b>(p.y-.105)/2)
      trazas.push([a,b].map(k=>k.toFixed(7)))
      assert.equal(p.tirados.length,i)
      esperar(p,duracionVuelo*.5+.001,hz)
      assert.equal(p.tirados.length,i+1)
      assert.ok(!apuntar(p))
      esperar(p,i%3===2?1.52:.835,hz)
    }
    assert.ok(p.fin && p.total>0)
    const antes=structuredClone(p)
    esperar(p,3,hz)
    assert.deepEqual(p,antes)
    jugadas.push([p.total,trazas,p.tirados.map(t=>t.puntos)])
  }
  for(const j of jugadas)assert.deepEqual(j,jugadas[0])
})

test('El botón sirve para fijar, lanzar y repetir. La mejor marca se guarda durante la visita',()=>{
  const elemento=()=>({classList:{toggle(){}},querySelectorAll:()=>[]})
  const m=new MarcadorSala({classList:{toggle(){}},querySelector:elemento,style:{setProperty(){}}})
  const p=iniciarDardos(),golpes=[]
  const sim={roomState:{practica:p,marcas:{}},room:{juego:dardos},event(n,v){if(n==='diana')golpes.push(v)}}
  const texto=()=>{m.update(p,false,true);return m.Verbo.textContent}
  assert.equal(texto(),'Fijar')
  assert.ok(m.Barras.hidden && m.Flechas.hidden && !m.Accion.hidden)
  assert.match(entrenamientoHelp(p,false,false),/Espacio/)
  assert.match(entrenamientoHelp(p,true,false),/Pulsa A/)
  assert.match(entrenamientoHelp(p,false,true),/Lanzar/)
  for(let i=0;i<9;i++){
    esperar(p,.91,60)
    dardos.pulsar(p,sim)
    assert.equal(texto(),'Lanzar')
    esperar(p,.91,60)
    dardos.pulsar(p,sim)
    assert.equal(texto(),'En vuelo')
    for(let j=0;j<20;j++)dardos.paso(p,.02,{},sim)
    if(i<8){
      esperar(p,(i%3===2?1.518:.834)-.4+duracionVuelo+.0001,60)
      assert.equal(texto(),'Fijar')
    }
  }
  assert.deepEqual(golpes,Array(9).fill(50))
  assert.equal(texto(),'Repetir')
  assert.equal(p.mejor,450)
  assert.match(m.Pista.textContent,/450/)
  dardos.pulsar(p,sim)
  assert.equal(sim.roomState.practica.tirados.length,0)
  assert.equal(sim.roomState.marcas.dardos,450)
})
