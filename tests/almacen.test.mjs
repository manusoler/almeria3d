import test from 'node:test'
import assert from 'node:assert/strict'
import { savedTerrain, storeCity, storeTerrain } from '../src/data.js'

const conAlmacen=async(open,fn)=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,'indexedDB')
  Object.defineProperty(globalThis,'indexedDB',{value:{open},configurable:true})
  try{await fn()}finally{
    if(before)Object.defineProperty(globalThis,'indexedDB',before)
    else delete globalThis.indexedDB
  }
}
test('Un almacén que no contesta no deja esperando al panel de cartografía',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  let task,closed=0
  await conAlmacen(()=>task={},async()=>{
    const saving=storeTerrain({})
    t.mock.timers.tick(12000)
    assert.equal(await saving,false)
    // Si contesta más tarde, se cierra sin escribir.
    task.result={close:()=>closed++,transaction:()=>assert.fail('No debe escribir')}
    task.onsuccess()
    assert.equal(closed,1)
  })
})
test('Un almacén sin su tabla se cierra y se trata como no disponible',async()=>{
  let closed=0
  const open=()=>{
    const task={result:{close:()=>closed++,transaction(){throw new Error('NotFoundError')}}}
    queueMicrotask(()=>task.onsuccess())
    return task
  }
  await conAlmacen(open,async()=>{
    assert.equal(await storeCity({}),false)
    assert.equal(await savedTerrain(),null)
  })
  assert.equal(closed,2)
})
