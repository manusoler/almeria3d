import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, M } from '../src/mesh.js'
import { frustum, drawRanges, groupBounds, groupSize } from '../src/frustum.js'
import { look, mul, ortho, perspective, pose } from '../src/math.js'

const ranges=(matrix,eye,mesh,model=null)=>{
  const out=[]
  drawRanges(frustum(matrix,eye),{count:mesh.count,groups:groupBounds(mesh)},model,out)
  return out
}

test('El recorte tiene en cuenta la cámara, la transformación del coche y la luz de las sombras',()=>{
  const mesh=new Mesh()
  mesh.box(0,0,0,2,2,4,0xffffff)
  const camera=perspective(Math.PI/2,1,.1,100),eye=[3500,2,1900]
  assert.deepEqual(ranges(camera,eye,mesh),[])
  assert.deepEqual(ranges(camera,eye,mesh,pose(3500,2,1890)),[0,mesh.count])
  assert.deepEqual(ranges(camera,eye,mesh,pose(3500,2,1910)),[])
  assert.deepEqual(ranges(camera,eye,mesh,pose(3512,2,1890,Math.PI/2)),[0,mesh.count])
  assert.deepEqual(ranges(camera,eye,mesh,pose(3515,2,1890)),[])
  assert.deepEqual(ranges(camera,eye,mesh,pose(3500,2,1790)),[])
  const shadows=mul(ortho(15,15,1,80),look([3500,22,1910],[3500,2,1900]))
  assert.deepEqual(ranges(shadows,null,mesh,pose(3500,2,1910)),[0,mesh.count])
  assert.deepEqual(ranges(shadows,null,mesh,pose(3550,2,1910)),[])
})

test('Se conservan los chorros animados que bajan hasta entrar en plano',()=>{
  const mesh=new Mesh(),projection=ortho(1,1,.1,20)
  for(const [x,y] of [[0,2],[0,2.4],[.3,2]])mesh.vertex([x,y,-5],[0,0,1],0xffffff,M.fountain,1,y)
  mesh.index(0,1,2)
  assert.deepEqual(ranges(projection,null,mesh),[0,3])
  assert.deepEqual(ranges(projection,null,mesh,pose(0,20,0)),[])
})

test('Los tramos visibles mantienen el orden de los índices y el último lote parcial',()=>{
  const mesh=new Mesh()
  for(const x of [70,0,0,80,100,0]){
    const first=mesh.n
    for(const [u,v] of [[0,0],[.5,0],[0,.5]])mesh.vertex([x+u,v,-5],[0,0,1],0xffffff)
    for(let i=0;i<groupSize;i+=3)mesh.index(first,first+1,first+2)
  }
  mesh.count-=12
  const p=perspective(1,1,.1,50)
  assert.deepEqual(ranges(p,null,mesh),[groupSize,3*groupSize,5*groupSize,mesh.count])
  const out=[]
  drawRanges(null,mesh,null,out)
  assert.deepEqual(out,[0,mesh.count])
})
