import test from 'node:test'
import assert from 'node:assert/strict'
import { BigMap } from '../src/map.js'

test('Al sustituir el plano se sueltan la lista parcial y las referencias de la ficha',()=>{
  let released=0
  const old={},atlas={},sim={}
  const list={rows:[],replaceChildren(){this.rows.length=0}}
  const map=Object.assign(Object.create(BigMap.prototype),{
    atlas:old,sim:old,list,held:new Map([[1,old]]),
    release(){assert.equal(this.atlas,old);released++}
  })
  const refs=['origin','plans','filtered','districtList','selected','choice','preview','views','hits']
  for(const name of refs)map[name]=old
  map.fill([old,old],item=>list.rows.push(item),1)
  assert.equal(list.rows.length,1)
  assert.equal(typeof list.onscroll,'function')
  assert.equal(typeof map.reveal,'function')
  map.update(atlas,sim)
  assert.equal(released,1)
  assert.equal(list.rows.length+map.held.size,0)
  assert.equal(list.onscroll,null)
  assert.equal(map.reveal,null)
  assert.equal(map.atlas,atlas)
  assert.equal(map.sim,sim)
  for(const name of refs)assert.notEqual(map[name],old)
  map.fill([atlas,sim],item=>list.rows.push(item),1)
  map.reveal(1)
  assert.deepEqual(list.rows,[atlas,sim])
})
