import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, M } from '../src/mesh.js'
import { frustum, drawRanges, groupBounds, groupSize } from '../src/frustum.js'
import { look, mul, ortho, perspective, pose } from '../src/math.js'
import { lighting, presets, Renderer, shadowProjection } from '../src/render.js'

const ranges=(matrix,eye,mesh,model=null)=>{
  // La lista de trabajo llega con los rangos de la pieza anterior y nunca
  // se acorta: solo vale lo que indica la cuenta devuelta.
  const out=[7,7,7,7,7,7,7,7]
  return out.slice(0,drawRanges(frustum(matrix,eye),{count:mesh.count,groups:groupBounds(mesh)},model,out))
}

test('Fluido distribuye la carga entre dos fotogramas sin quitar tiempo a las fotos ni a los giros',()=>{
  const renderer=Object.assign(Object.create(Renderer.prototype),{quality:0})
  const view={eye:[0,1,0],target:[0,1,-1]}
  for(const ms of [3,5]){
    renderer.keptShadow={center:[0,1,-22.5],radius:50,reused:true}
    const heavy=renderer.cityBudget(view,ms)
    renderer.keptShadow.reused=false
    const light=renderer.cityBudget(view,ms)
    assert.ok(heavy<ms && light>ms && Math.abs(heavy+light-2*ms)<1e-8)
    assert.equal(renderer.cityBudget({...view,target:[0,1,1]},ms),ms)
    assert.equal(renderer.cityBudget({...view,aerial:true},ms),ms)
  }
  assert.equal(renderer.cityBudget(view,Infinity),Infinity)
  assert.equal(renderer.cityBudget(view,28),28)
  renderer.quality=1
  assert.equal(renderer.cityBudget(view,3),3)
})

test('La sombra de un punto fijo solo se desplaza en texeles enteros al caminar',()=>{
  const point=[5139.27,8.48,1294.74]
  for(const {shadow:size} of presets)for(const hour of [7.55,13.4,17.17,19.65,22.25]){
    const {sun}=lighting(hour)
    const radius=size>1536?68:50
    let previous
    for(let i=0;i<32;i++){
      const center=[point[0]+i*.073,point[1]+i*.014,point[2]-i*.089]
      const m=shadowProjection(center,sun,radius,size)
      const project=([x,y,z],k)=>size*.5*(m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12])
      for(const k of [0,1]){
        assert.ok(Math.abs(project(center,k))<.51)
        if(previous){
          const delta=project(point,k)-previous[k]
          assert.ok(Math.abs(delta-Math.round(delta))<.01)
        }
      }
      previous=[project(point,0),project(point,1)]
    }
  }
})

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
  const out=[9,9,9]
  assert.equal(drawRanges(null,mesh,null,out),2)
  assert.deepEqual(out,[0,mesh.count,9])
})

test('Los triángulos que pueden descartarse pasan al final y el resto se dibuja con el programa opaco',async()=>{
  const {cutLast,cutGroups,drawRanges,groupBounds,groupSize}=await import('../src/frustum.js')
  const {Mesh,M}=await import('../src/mesh.js')
  const mesh=new Mesh()
  for(let i=0;i<1600;i++)mesh.tri([i,0,0],[i+1,0,0],[i,1,0],0xffffff,i%10===3?M.rail:i%10===7?M.tree:M.plaster)
  const before=mesh.indices.slice(0,mesh.count)
  const sorted=cutLast(mesh)
  const kind=i=>mesh.bytes[sorted[i]*28+15]
  assert.equal(sorted.length,before.length)
  for(let i=0;i<1280*3;i++)assert.equal(kind(i),M.plaster)
  // Dentro de cada clase se conserva el orden original.
  for(let i=3;i<1280*3;i+=3)assert.ok(sorted[i]>sorted[i-3])
  for(let i=1281*3;i<sorted.length;i+=3)assert.ok(sorted[i]>sorted[i-3])
  assert.deepEqual([...sorted].sort((a,b)=>a-b),[...before].sort((a,b)=>a-b))
  const order={indices:sorted,floats:mesh.floats,bytes:mesh.bytes,count:mesh.count}
  const gpu={groups:groupBounds(order),cut:cutGroups(order),count:mesh.count}
  assert.deepEqual([...gpu.cut],[0,1,1])
  const solid=[],cut=[],all=[]
  assert.equal(drawRanges(null,gpu,null,solid,1),2)
  assert.equal(drawRanges(null,gpu,null,cut,2),2)
  assert.equal(drawRanges(null,gpu,null,all),2)
  assert.deepEqual(solid,[0,groupSize])
  assert.deepEqual(cut,[groupSize,mesh.count])
  assert.deepEqual(all,[0,mesh.count])
  const plain=new Mesh()
  plain.tri([0,0,0],[1,0,0],[0,1,0],0xffffff,M.plaster)
  assert.equal(cutLast(plain),null)
  assert.equal(cutGroups(plain),null)
  const none=[]
  assert.equal(drawRanges(null,{groups:groupBounds(plain),cut:null,count:3},null,none,2),0)
  assert.deepEqual(none,[])
  // Una malla animada no tiene grupos y se clasifica entera.
  const moving={count:3,cut:cutGroups(mesh,true)}
  assert.equal(drawRanges(null,moving,null,none,1),0)
  assert.deepEqual(none,[])
  assert.equal(drawRanges(null,moving,null,none,2),2)
  assert.deepEqual(none,[0,3])
  assert.equal(drawRanges(null,moving,null,none,1),0)
})
