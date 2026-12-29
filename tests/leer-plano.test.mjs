import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { readBlocks } from '../src/leer-plano.js'
import { readData } from '../src/data.js'
import { readPBF } from '../src/pbf.js'
import { fixturePBF } from './fixtures.mjs'

const bundled={bundled:true}
async function plano(){
  const data=await readPBF(fixturePBF())
  // Alcanzar el tamaño de corte con pocas calles y edificios.
  const largo='x'.repeat(1024*1024)
  data.roads[0].texto=largo
  data.roads[1].name='Cañada de San Urbano · "A" 🏘️'
  data.buildings[0].texto=largo
  data.buildings.push({...data.buildings[0],texto:'Último'})
  return data
}

test('El mapa incluido cede el hilo entre calles, edificios, relieve y ortofoto sin cambiar el orden',async()=>{
  for(const source of ['osm','tiles']){
    const data=await plano()
    data.source=source
    if(source==='osm'){
      data.heights={values:[11,27,19]}
      data.aerial=['1','2','3','4']
    }
    const original=JSON.stringify(data)
    let n=0
    const map=await readBlocks(Buffer.from(original),async()=>{n++})
    assert.ok(n>=(source==='osm'?6:4))
    assert.ok(JSON.stringify(map)===original)
  }
})

test('Un límite de fila dentro de un nombre o de una lista anidada permite volver al lector general',async()=>{
  const data=await plano()
  data.roads[0].texto+='},{aquí'
  data.buildings[0].otras=[{nombre:'A'},{nombre:'B'}]
  data.roads[1].name='],"areas":['
  const original=JSON.stringify(data)
  assert.equal(await readBlocks(Buffer.from(original),async()=>{}),undefined)
  const map=await readData(gzipSync(original),bundled)
  assert.ok(JSON.stringify(map)===original)
  const bom=await readData(gzipSync('\ufeff'+original),bundled)
  assert.ok(JSON.stringify(bom)===original)
})

test('El lector por tramos conserva los controles de geometría y rechaza los datos incompletos',async()=>{
  const data=await plano()
  const original=JSON.stringify(data)
  const map=await readData(gzipSync(original),bundled)
  assert.ok(JSON.stringify(map)===original)
  await assert.rejects(readData(gzipSync(original.slice(0,-1)),bundled),SyntaxError)
  const interno=original.replace(',"buildings":[',',"buildings":[\ufeff')
  await assert.rejects(readData(gzipSync(interno),bundled),SyntaxError)
  data.roads.at(-1).lanes=999
  await assert.rejects(readData(gzipSync(JSON.stringify(data)),bundled),/plano compatible/)
})
