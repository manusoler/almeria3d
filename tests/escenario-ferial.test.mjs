import test from 'node:test'
import assert from 'node:assert/strict'
import { equipoFerial } from '../src/equipo-ferial.js'
import { escenario,escenarioFerial,focosFerial } from '../src/escenario-ferial.js'
import { retrato } from '../src/gente.js'
import { LandmarkMesh } from '../src/landmark-mesh.js'
import { M,Mesh,STRIDE } from '../src/mesh.js'

function comprobar(m,yMin,yMax){
  const {ancho,fondo}=escenario
  assert.ok(m.count>0 && m.count%3===0)
  assert.ok(m.indices.subarray(0,m.count).every(index=>index<m.n))
  const materiales=new Set()
  for(let i=0;i<m.n;i++){
    const j=i*STRIDE,k=j/4,f=m.floats
    assert.ok(Math.abs(f[k])<=ancho/2)
    assert.ok(f[k+1]>=yMin && f[k+1]<=yMax)
    assert.ok(Math.abs(f[k+2])<=fondo/2)
    assert.ok(Number.isFinite(f[k+5]) && Number.isFinite(f[k+6]))
    materiales.add(m.bytes[j+15])
  }
  return materiales
}

test('La Goleta · las dos pantallas del escenario usan las vistas del álbum',()=>{
  const m=new Mesh()
  escenarioFerial(m)
  const materiales=comprobar(m,-.651,escenario.alto)
  assert.ok(materiales.has(M.signLED) && materiales.has(M.backlit))
  const recortes=[[],[]]
  for(let i=0;i<m.n;i++){
    const j=i*STRIDE,k=j/4
    if(m.bytes[j+15]!==M.gente)continue
    recortes[Number(m.floats[k]>0)].push([m.floats[k+5],m.floats[k+6]])
  }
  for(const [i,puntos] of recortes.entries()){
    const [u,v,r,b]=retrato(i+7).map(Math.fround)
    assert.deepEqual(puntos,[[u,b],[r,b],[r,v],[u,v]])
  }
})

test('La Goleta · los focos caben en la cubierta y solo los halos pasan a la capa transparente',()=>{
  const truss=new LandmarkMesh(),luces=new LandmarkMesh()
  focosFerial(truss,luces)
  const opacos=comprobar(truss.finish(.43).build(),-.291,escenario.alto)
  assert.ok(opacos.has(M.light) && opacos.has(M.rejilla))
  assert.ok(!opacos.has(M.lampGlow))
  const halos=comprobar(luces.finish(0).build(),0,escenario.alto)
  assert.deepEqual(halos,new Set([M.lampGlow]))
})

test('La Goleta · los instrumentos apoyan en la tarima entre las torres y detrás de la boca',()=>{
  const equipo=new LandmarkMesh()
  equipoFerial(equipo)
  const m=equipo.finish(.43).build()
  const materiales=comprobar(m,0,escenario.alero-escenario.suelo)
  assert.ok(materiales.has(M.soundboard))
  let apoyado=false
  for(let i=0;i<m.n;i++){
    const k=i*STRIDE/4
    assert.ok(Math.abs(m.floats[k])<escenario.boca)
    assert.ok(Math.abs(m.floats[k+2])<escenario.frente)
    if(m.floats[k+1]===0)apoyado=true
  }
  assert.ok(apoyado)
})
