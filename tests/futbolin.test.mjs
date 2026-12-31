import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarFutbolin, barras, campo, giroBarra, inicioFutbolin, tirar } from '../src/futbolin-fisica.js'
import { futbolin } from '../src/futbolin.js'
import { entrenamientoHelp, MarcadorSala } from '../src/marcador-sala.js'

test('El futbolín deja los veintidós muñecos dentro del campo hasta los topes',()=>{
  let total=0
  for(const f of barras){
    for(const x of f.centros){
      assert.ok(Math.abs(x)+.021+f.recorrido<campo.x)
      total++
    }
  }
  assert.equal(total,22)
  assert.equal(giroBarra(0,0),0)
  assert.ok(giroBarra(.176,0)>.91 && giroBarra(.176,1)<-.91)
})

function partido(hz){
  const p=inicioFutbolin()
  const tanteos=[]
  for(let i=0;i<90*hz && !p.fin;i++){
    if(i%(hz/3)===0)tirar(p)
    const dir=(i%hz)<hz/3?1:-1
    avanzarFutbolin(p,1/hz,dir)
    const {x,z,vx,vz}=p.pelota
    assert.ok(Math.abs(x)<=campo.x-campo.radio+.0001 && Math.abs(z)<=campo.z+.042)
    assert.ok(Math.hypot(vx,vz)<2.57)
    assert.ok(Math.abs(p.azules)<=1 && Math.abs(p.rojos)<=1)
    if(tanteos.length<p.goles[0]+p.goles[1])tanteos.push(p.goles.join('-'))
  }
  assert.ok(p.fin && Math.max(...p.goles)===3)
  const estado=structuredClone(p)
  assert.ok(!tirar(p))
  avanzarFutbolin(p,.2,-1)
  assert.deepEqual(p,estado)
  return [tanteos,p.tiempo,p.pelota]
}

test('A 30, 60 y 120 cuadros por segundo coinciden las jugadas, los goles y el tiempo',()=>{
  const base=partido(30)
  assert.deepEqual(partido(60),base)
  assert.deepEqual(partido(120),base)
})

test('Un disparo junto al poste rebota y el gol cuenta al cruzar la línea con toda la bola',()=>{
  for(const s of [-1,1]){
    const p=inicioFutbolin()
    tirar(p)
    const b=p.pelota
    Object.assign(b,{x:campo.meta-.009,z:s*.622,vz:s*1.871})
    avanzarFutbolin(p,.019)
    assert.ok(s*b.vz<0)
    Object.assign(b,{x:0,z:s*.64,vz:s*1.872})
    avanzarFutbolin(p,.012)
    assert.deepEqual(p.goles,[0,0])
    avanzarFutbolin(p,.026)
    assert.equal(p.goles[s>0?1:0],1)
    assert.ok(p.espera && !tirar(p))
    avanzarFutbolin(p,1.255)
    assert.equal(p.iniciado,s<0)
    assert.equal(p.goles[s>0?1:0],1)
  }
})

test('Se puede apuntar antes del saque y sacar una bola muerta de la esquina',()=>{
  const p=inicioFutbolin()
  avanzarFutbolin(p,.22,1)
  assert.equal(p.azules,1)
  assert.ok(tirar(p) && p.pelota.vx>0 && !tirar(p))
  Object.assign(p.pelota,{x:.321,z:.623,vx:0,vz:0})
  avanzarFutbolin(p,.86)
  assert.ok(p.pelota.vx<0 && p.pelota.vz<0)
})

test('El marcador da las indicaciones del mando, las flechas y la pantalla táctil',()=>{
  const elemento=()=>({classList:{toggle(){}},querySelectorAll:()=>[]})
  const m=new MarcadorSala({classList:{toggle(){}},querySelector:elemento,style:{setProperty(){}}})
  const p=inicioFutbolin()
  m.update(p,false,true)
  assert.equal(m.Verbo.textContent,'Sacar')
  assert.ok(!m.Barras.hidden && m.Flechas.hidden)
  assert.match(entrenamientoHelp(p,false,false),/Espacio/)
  assert.match(entrenamientoHelp(p,true,false),/palanca/)
  assert.match(entrenamientoHelp(p,false,true),/Chutar/)
  futbolin.pulsar(p,{event(){}})
  m.update(p,false,true)
  assert.equal(m.Verbo.textContent,'Chutar')
  p.goles[0]=3
  p.fin=true
  m.update(p,true,false)
  assert.equal(m.Aviso.textContent,'¡Has ganado!')
  assert.ok(m.Barras.hidden && m.Verbo.textContent==='Repetir')
})
