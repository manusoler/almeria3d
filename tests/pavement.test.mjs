import test from 'node:test'
import assert from 'node:assert/strict'
import { Grid,bounds } from '../src/math.js'
import { M, Mesh, UP } from '../src/mesh.js'
import { clipKerbs } from '../src/kerb.js'

test('Los bordillos se cortan en la calzada que cruza y la textura conserva la escala',()=>{
  const mesh=new Mesh(),net={grid:new Grid(8)}
  const e={a:[0,0],b:[0,-20],dx:0,dz:-1,road:{width:8}}
  const cross={a:[-8,-10],b:[12,-10],dx:1,dz:0,road:{width:6}}
  const walk={a:[-6,-3],b:[15,-3],dx:1,dz:0,road:{width:2,foot:true}}
  for(const q of [e,cross,walk])net.grid.insert(q,bounds([q.a,q.b]),10)
  const clip=clipKerbs(mesh,net,e,0,20,7)
  const cut=(s,t)=>clip([4,.09,s],[7,.09,s],[7,.09,t],[4,.09,t],0xefe9db,M.paving,[0,t/2,1,s/2],UP)
  assert.ok(cut(0,-20))
  assert.equal(mesh.count,12)
  for(let i=0;i<mesh.n;i++){
    const a=mesh.floats.subarray(i*7,i*7+7)
    assert.ok(a[2]<-13 || a[2]>-7)
    assert.ok(Math.abs(a[6]-a[2]*.5)<.0001)
  }
  assert.equal(cut(-1,-5),false)
  assert.equal(cut(-8,-11),true)
  assert.equal(mesh.count,12)
})
