import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync,readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { restorable,gameKeyFor } from '../src/partida.js'
import { readXML } from '../src/osm-xml.js'
import { readData,readingError,saveSetting } from '../src/data.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'

test('una partida con valores heredados de Object se lee sin errores',()=>{
  const map={source:'osm',date:'2026-12-17',roads:new Array(7)}
  const spot={x:1,z:2,yaw:0}
  for(const tour of ['__proto__','constructor','length','toString']){
    const saved=restorable({map:'osm|2026-12-17|7',car:spot,walker:spot,gps:{tour,stop:0}},map)
    assert.ok(saved,tour)
    assert.equal(saved.tour,null)
  }
  assert.equal(restorable({map:'osm|2026-12-17|7',car:spot,walker:spot,gps:{tour:0,stop:0}},map).tour.id,0)
  assert.ok(gameKeyFor(map))
})
test('los comentarios XML sin cerrar se rechazan sin recorrer el archivo una y otra vez',()=>{
  const start=performance.now()
  assert.throws(()=>readXML('<osm>'+'<!--'.repeat(200000)))
  assert.ok(performance.now()-start<1500)
  assert.throws(()=>readXML('<osm><!-- a > b </osm>'),/incompleto/)
})
test('un archivo comprimido dañado se explica en español',async()=>{
  const good=gzipSync('{"source":"osm"}'),bad=Uint8Array.from(good)
  bad.fill(255,10,20)
  await assert.rejects(readData(bad),/comprimido está dañado/)
  await assert.rejects(readData(good.subarray(0,14)),/comprimido está dañado/)
})
const url=new URL('../assets/almeria.json.gz',import.meta.url)
test('un mapa sin camino por el zaguán del MUREC también se monta',{skip:!existsSync(url)},async()=>{
  const map=await readData(readFileSync(url))
  // Quitar las vías que cruzan el hospital, como haría una edición del plano.
  const near=p=>Math.hypot(p[0]+400,p[1]-319)<75
  map.roads=map.roads.filter(road=>!road.points.some(near))
  const city=new City(map)
  new World(city,{upload:()=>0,free(){}})
  const patio=city.buildings.find(b=>b.passages && b.holes && Math.hypot(b.cx+400,b.cz-319)<60)
  assert.ok(patio,'sigue teniendo patio')
  assert.ok(patio.clearance>2)
})

test('un JSON vacío o con elementos nulos se rechaza con un mensaje en español',async()=>{
  for(const text of ['null','{}','{"elements":[null,3,{"type":"node"}]}','{"elements":[{"type":"way","nodes":null}]}'])
    await assert.rejects(readData(new TextEncoder().encode(text)),error=>
      /[Cc]omprueba el formato|plano compatible/.test(readingError(error)),text)
  assert.match(readingError(new Error('El archivo supera los 165 MB.')),/165 MB/)
})

test('se sabe si un ajuste se ha podido guardar',t=>{
  const previo=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>previo?Object.defineProperty(globalThis,'localStorage',previo):delete globalThis.localStorage)
  const almacen=setItem=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem}})
  almacen(()=>{})
  assert.equal(saveSetting('a',1),true)
  almacen(()=>{throw new Error('QuotaExceededError')})
  assert.equal(saveSetting('a',1),false)
})
