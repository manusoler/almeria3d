import test from 'node:test'
import assert from 'node:assert/strict'
import { Atlas } from '../src/map.js'
import { Grid } from '../src/math.js'

function barrio(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'Path2D')
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'Path2D',before)
    else delete globalThis.Path2D
  })
  globalThis.Path2D=class {
    parts=[]
    moveTo(x,z){this.parts.push([[x,z]])}
    lineTo(x,z){this.parts.at(-1).push([x,z])}
  }
  const blocks=new Grid(16),grid=new Grid(10)
  const atlas=Object.create(Atlas.prototype)
  atlas.city={blocks,net:{grid}}
  atlas.display={}
  const hud={canvas:{}},dash={canvas:atlas.display}
  return {atlas,blocks,grid,hud,dash}
}

test('Cada minimapa mantiene una consulta y revisa las dos cuadrículas al cruzar el borde',t=>{
  const {atlas,blocks,grid,hud,dash}=barrio(t)
  const points=[[16,4],[17,5],[16,5]]
  blocks.insert({points},{x0:16,z0:4,x1:17,z1:5})
  const e={road:{major:true},a:[10,4],b:[13,4]}
  grid.insert(e,{x0:10,z0:4,x1:13,z1:4})
  const small=atlas.miniLayout(hud,4,4,2)
  assert.equal(small.lots.length,0)
  assert.equal(small.roads[2].parts.length,0)
  const car=atlas.miniLayout(dash,10,4,9)
  assert.equal(car.lots.length,1)
  assert.equal(atlas.miniLayout(hud,5,4,2),small)
  const road=atlas.miniLayout(hud,8,4,2)
  assert.deepEqual(road.roads[2].parts,[[e.a,e.b]])
  assert.equal(road.lots.length,0)
  const street=atlas.miniLayout(hud,12,4,2)
  assert.equal(street.lots.length,0)
  const next=atlas.miniLayout(hud,14,4,2)
  assert.deepEqual(next.lots[0].parts,[points])
  assert.equal(atlas.miniLayout(dash,10,4,9),car)
  assert.notEqual(atlas.miniLayout(hud,4,4,2),small)
})

test('El minimapa conserva patios, tipos de vía y lotes sin repetir las calles largas',t=>{
  const {atlas,blocks,grid,hud}=barrio(t)
  const points=[[0,0],[6,0],[6,6],[0,6]],hole=[[1,1],[1,2],[2,2],[2,1]]
  const box={x0:-11,z0:-11,x1:12,z1:12}
  for(let i=0;i<25;i++)blocks.insert({points,holes:[hole]},box)
  for(const [i,road] of [{foot:true,major:true},{},{major:true}].entries()){
    grid.insert({road,a:[-11,i],b:[12,i]},box)
  }
  const layout=atlas.miniLayout(hud,0,0,13)
  assert.deepEqual(layout.lots.map(p=>p.parts.length),[48,2])
  assert.deepEqual(layout.lots[1].parts,[points,hole])
  for(const [i,road] of layout.roads.entries())assert.deepEqual(road.parts,[[[-11,i],[12,i]]])
  assert.equal(atlas.miniLayout(hud,0,0,14),layout)
  assert.notEqual(atlas.miniLayout(hud,0,0,17),layout)
  assert.notEqual(atlas.miniLayout(hud,0,-12,17),layout)
})
