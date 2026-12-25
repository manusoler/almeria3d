import test from 'node:test'
import assert from 'node:assert/strict'
import { bounds } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { drawBuilding } from '../src/buildings.js'
import { centroPublico } from '../src/edificios-publicos.js'

const solar=[[-5,-14],[-5,14],[5,14],[5,-14]]
const bloque=(props={},points=solar)=>({points,...bounds(points),type:'public',height:10.4,levels:3,seed:3,...props})
const llano={land:{base:()=>0}}
const forma=(b,city=llano)=>centroPublico(city,b,b.points,b.minHeight||0,b.height,b.levels)
function dibujar(b,detalle){
  const m=new Mesh()
  drawBuilding(m,b,llano,detalle)
  const letras=[]
  for(let i=0;i<m.n;i++){
    const p=m.floats.subarray(i*7,i*7+3)
    assert.ok(p.every(Number.isFinite))
    if(m.bytes[i*STRIDE+15]===M.decal)letras.push(Array.from(p))
  }
  return {letras,n:m.n}
}

test('Los equipamientos se distinguen en la calle y a distancia sin inventar rótulos',()=>{
  for(const [tipo,datos] of [
    ['salud',{name:'Centro de Salud'}],['campus',{type:'university'}],
    ['deporte',{type:'sports_centre'}],['oficinas',{type:'government'}],
    ['aulas',{type:'school'}],['patio',{}]
  ]){
    const b=bloque(datos),f=forma(b)
    assert.equal(f.tipo,tipo)
    assert.equal(f.entrada.i,0)
    const cerca=dibujar(b,true),lejos=dibujar(b,false)
    assert.ok(cerca.n>lejos.n && lejos.n>20)
    assert.equal(lejos.letras.length,0)
    if(!b.name)assert.equal(cerca.letras.length,0)
    else{
      const z=cerca.letras.map(p=>p[2])
      assert.ok(Math.max(...z)-Math.min(...z)>2)
      for(const [x,y] of cerca.letras){
        assert.ok(Math.abs(-5-f.entrada.fondo-.014-x)<.001)
        assert.ok(y>f.entrada.vano && y<f.entrada.vano+.67)
      }
    }
  }
  const b=bloque({height:3.34,levels:1},solar.map(p=>p.map(x=>x*.43)))
  assert.equal(forma(b).tipo,'anexo')
  assert.ok(dibujar(b,true).n>dibujar(b,false).n)
  assert.equal(forma(bloque({type:'apartments'})),undefined)
})

test('Se reservan los soportales, las tiendas y las paredes sin gálibo',()=>{
  for(const datos of [{passages:[{}]},{facades:new Map([[0,[]]])},{minHeight:3.12},{height:8.31}])
    assert.equal(forma(bloque(datos)).entrada,undefined)
  const b=bloque()
  assert.equal(forma(b,{...llano,buildingAt:()=>true}).entrada,undefined)
  assert.equal(forma(b,{...llano,net:{surface:()=>({delta:.2})}}).entrada,undefined)
  const acera={...llano,net:{surface:(x,z,d)=>d>1?{delta:1.034}:null}}
  const {fondo}=forma(b,acera).entrada
  assert.ok(fondo<.821 && fondo>.76)
  const rampa={land:{base:x=>x< -5.02?.341:0}}
  const otra=forma(b,rampa).entrada
  assert.notEqual(otra.i,0)
  assert.ok(otra.vano-otra.suelo>2)
})
