import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { Grid } from '../src/math.js'
import { StreetGrades } from '../src/grading.js'
import { readData } from '../src/data.js'
import { readPBF } from '../src/pbf.js'
import { fixturePBF } from './fixtures.mjs'

test('Las esquinas exactas del plano incluido se comparten sin aproximar las vecinas ni tocar las calles',async()=>{
  const map=await readPBF(fixturePBF())
  const a=[[0,0],[20,5],[0,20]],b=[[20,5],[20,35],[0,20]],c=[[20.001,5],[30,40],[19,30]]
  map.buildings=[a,b,c].map(points=>({points}))
  map.roads[0].points=a
  const check=m=>{
    assert.deepEqual(m.buildings,map.buildings)
    const [uno,dos,tres]=m.buildings.map(b=>b.points)
    assert.equal(uno[1],dos[0])
    assert.equal(uno[2],dos[2])
    assert.notEqual(uno[1],tres[0])
    assert.notEqual(uno[1],m.roads[0].points[1])
  }
  const bytes=gzipSync(JSON.stringify(map))
  check(await readData(bytes,{bundled:true}))
  const imported=await readData(bytes)
  assert.notEqual(imported.buildings[0].points[1],imported.buildings[1].points[0])
  const web={...map,web:1,buildings:[{points:[0,0,2000,500,-2000,1500]},
    {points:[2000,500,0,3000,-2000,-1500]},map.buildings[2]]}
  check(await readData(gzipSync(JSON.stringify(web)),{web:true}))
})

test('Ajustar las celdas conserva el orden y admite insertar y retirar un objeto',()=>{
  const g=new Grid(5),box={x0:-11,z0:-8,x1:15,z1:12}
  const objects=[{},{},{}]
  for(const item of objects)g.insert(item,box)
  for(const _ of g.compact()){}
  assert.deepEqual(g.cell(2,2),objects)
  assert.equal(g.cell(1,-2)[1],objects[1])
  assert.deepEqual([...g.rect(-5,-5,7,9)],objects)
  g.remove(objects[1],box)
  g.insert(objects[1],box)
  assert.equal(g.cell(-2,3)[2],objects[1])
})

test('Al compactar los perfiles de las calles se conserva la altura exacta en los tramos y cruces',()=>{
  const edges=[],nodes=[{p:[0,0]},{p:[40,0]},{p:[40,31]},{p:[85,31]}]
  for(let i=1;i<nodes.length;i++){
    const from=nodes[i-1],to=nodes[i],a=from.p,b=to.p
    const len=Math.hypot(b[0]-a[0],b[1]-a[1])
    edges.push({from,to,a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len,road:{width:8,hw:'secondary'}})
  }
  const land={base:(x,z)=>15+x*.13+z*.05+.001*x*x}
  const grades=new StreetGrades(edges,land)
  const survey=()=>{
    const heights=[]
    for(let x=-15;x<=95;x+=.5)for(let z=-10;z<=45;z+=.5)heights.push(grades.height(x,z,land.base(x,z)))
    return heights
  }
  grades.finish(land)
  const before=survey()
  for(const _ of grades.compact()){}
  const table=grades.heights
  assert.ok(table instanceof Float64Array)
  assert.ok(grades.lines.every(l=>l.profile===null))
  for(const _ of grades.compact()){}
  assert.equal(grades.heights,table)
  assert.deepEqual(survey(),before)
})
