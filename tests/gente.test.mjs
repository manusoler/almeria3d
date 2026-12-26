import test from 'node:test'
import assert from 'node:assert/strict'
import { albumKey,gente,guardarFicha,leerAlbum,retrato,siguiente } from '../src/gente.js'

test('Gente de Almería · los retratos y las dos estampas tienen recortes independientes',()=>{
  const keys=gente.map(p=>p.key)
  assert.equal(new Set(keys).size,7)
  const cantante=gente.find(p=>p.key==='Cantante')
  assert.equal(cantante.name,'Cantante Internacional')
  assert.equal(cantante.quote,'¿Cómo están los máquinas?')
  assert.equal(cantante.tile,0)
  const tiles=[...gente.map(p=>p.tile),7,8]
  assert.equal(new Set(tiles).size,9)
  for(const n of tiles){
    const [u,v,r,b]=retrato(n)
    assert.ok(0<u && u<r && r<1 && 0<v && v<b && b<1)
    assert.ok(u>n%3/3 && r<(1+n%3)/3)
    assert.ok(v>Math.floor(n/3)/3 && b<(1+Math.floor(n/3))/3)
    assert.ok(Math.abs((r-u)-(b-v))<1e-8)
  }
})

test('Gente de Almería · el álbum combina pestañas y solo conserva fichas válidas sin duplicados',()=>{
  const [a,b,c]=gente
  let value='no es JSON',writes=0
  const store={
    getItem:key=>{assert.equal(key,albumKey);return value},
    setItem:(key,t)=>{assert.equal(key,albumKey);value=t;writes++}
  }
  const one=leerAlbum(new Set(),store)
  assert.equal(one.size,0)
  value=JSON.stringify([null,a.key,'desconocido',a.key,42,{}])
  const two=leerAlbum(new Set(),store)
  assert.deepEqual([...two],[a.key])
  assert.ok(guardarFicha(one,b,store))
  assert.ok(!guardarFicha(two,b,store))
  assert.equal(writes,1)
  assert.ok(guardarFicha(two,c,store))
  assert.deepEqual(JSON.parse(value),[a.key,b.key,c.key])
  assert.deepEqual(leerAlbum(one,store),two)
  value='{"length":5}'
  assert.deepEqual(leerAlbum(one,store),two)
})

test('Gente de Almería · si se bloquea el almacenamiento se puede terminar la colección en memoria',()=>{
  const blocked=()=>{throw new Error('almacenamiento deshabilitado')}
  const store={getItem:blocked,setItem:blocked}
  const seen=leerAlbum(new Set(),store)
  const links=gente.map((person,i)=>({access:[i*2,0],person}))
  let spot=links.at(-1)
  for(const current of links.slice().reverse()){
    assert.equal(spot,current)
    assert.ok(guardarFicha(seen,spot.person,store))
    assert.ok(!guardarFicha(seen,spot.person,store))
    spot=siguiente(links,seen,current.access)
  }
  assert.equal(spot,undefined)
  assert.equal(seen.size,7)
  assert.equal(siguiente(links.slice(2),new Set(),[0,0]),links[2])
})
