import test from 'node:test'
import assert from 'node:assert/strict'
import { compact, expand } from '../src/compact.js'
import { Mesh, uploadCached } from '../src/mesh.js'
import { pose } from '../src/math.js'
import { Renderer, textureBytes } from '../src/render.js'

const bytes=v=>new Uint8Array(v.buffer,v.byteOffset,v.byteLength)
test('Las copias de recuperación conservan todos los bits, incluidas las colas y las vistas parciales',()=>{
  let seed=341
  for(const Type of [Uint8Array,Uint16Array,Uint32Array,Float64Array]){
    for(const len of [0,1,7,128,129,130,131,4103,16571]){
      for(const delta of [false,true]){
        const data=new Type(len+6).subarray(len%2?0:1,len+(len%2?0:1))
        const b=bytes(data)
        for(let i=0;i<b.length;i++){
          seed=Math.imul(seed,1664525)+1013904223|0
          b[i]=len===4103 || i%70<19?seed>>>24:255
        }
        const original=b.slice(),block=compact(data,delta)
        assert.ok(block.byteLength<=data.byteLength)
        b.fill(7)
        for(let i=0;i<2;i++){
          const result=expand(block)
          assert.equal(result.constructor,Type)
          assert.deepEqual(bytes(result),original)
        }
      }
    }
  }
})

test('Un bloque de índices mantiene la secuencia completa al pasar de 65535 y al retroceder',()=>{
  for(const Type of [Uint16Array,Uint32Array]){
    const data=Type.from({length:65539},(_,i)=>i%6===5?i-5:i)
    const block=compact(data,true)
    assert.ok(block.byteLength<data.byteLength/2)
    assert.deepEqual(expand(block),data)
  }
})

function engine(){
  const buffers=new Map(),bound=new Map()
  const gl={
    ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,UNSIGNED_SHORT:3,UNSIGNED_INT:4,
    createVertexArray:()=>({}),createBuffer:()=>({}),
    bindVertexArray(vao){bound.set(2,vao?.ib);this.vao=vao},
    bindBuffer(key,b){bound.set(key,b);if(key===2)this.vao.ib=b},
    bufferData(key,data){buffers.set(bound.get(key),data.slice())},
    bufferSubData(key,start,data,pos,size){buffers.get(bound.get(key)).set(data.subarray(pos,pos+size),start)},
    enableVertexAttribArray(){},disableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribIPointer(){},deleteVertexArray(){},
    deleteBuffer(b){assert.ok(buffers.delete(b))}
  }
  const renderer=Object.assign(Object.create(Renderer.prototype),{
    gl,generation:0,textureSizes:new Map(),meshBytes:0,meshCount:0,savedBytes:0,peakBytes:0,groupBytes:0
  })
  return {renderer,buffers,lost(){buffers.clear();renderer.release(true)}}
}
test('Tras el corte se restauran los dos búferes y el formato de índice de cada malla visible',()=>{
  const {renderer:r,buffers,lost}=engine()
  for(const size of [10,2731]){
    const mesh=new Mesh()
    for(let i=0;i<size;i++)mesh.box(i,2,1,3,4,5,0xaabbcc)
    const obj=r.upload(mesh),first=buffers.get(obj.vb),indices=buffers.get(obj.ib)
    assert.ok(indices instanceof (size===10?Uint16Array:Uint32Array))
    const cached=uploadCached(r,mesh)
    assert.equal(cached.saved,null)
    assert.ok(r.savedBytes>0 && r.savedBytes<obj.bytes)
    assert.equal(r.meshCount,2)
    const saved=r.savedBytes
    mesh.bytes.fill(1)
    mesh.indices.fill(0)
    for(let i=0;i<3;i++){
      const before=obj.vao
      lost()
      if(!i)r.free(cached)
      assert.equal(r.meshBytes,0)
      r.restoreMesh(obj)
      assert.notEqual(before,obj.vao)
      assert.deepEqual(buffers.get(obj.vb),first)
      assert.deepEqual(buffers.get(obj.ib),indices)
      assert.equal(r.savedBytes,saved)
      assert.equal(r.meshBytes,obj.bytes)
    }
    r.free(obj)
    assert.equal(r.meshCount+r.savedBytes+r.meshBytes+r.groupBytes,0)
    assert.equal(buffers.size,0)
  }
})

test('Las poses dinámicas se actualizan tras un corte sin copiar el modelo en cada animación',()=>{
  const {renderer:r,buffers,lost}=engine(),mesh=new Mesh()
  mesh.box(1,2,3,4,5,6,0xff8833)
  const gpu=r.upload(mesh,true)
  const idx=mesh.data().indices
  assert.equal(gpu.saved,null)
  for(let i=0;i<3;i++){
    if(i===1)lost()
    mesh.floats[0]=i
    r.updateVertices(gpu,mesh)
    assert.deepEqual(buffers.get(gpu.vb),mesh.data().vertices)
    assert.deepEqual(buffers.get(gpu.ib),idx)
    assert.equal(r.meshCount,1)
  }
  lost()
  r.restoreMesh(gpu)
  assert.deepEqual(buffers.get(gpu.vb),mesh.data().vertices)
  r.free(gpu)
  assert.equal(r.meshBytes+r.savedBytes,0)
})

test('La estimación incluye la cadena de niveles de texturas rectangulares y la profundidad',()=>{
  assert.equal(textureBytes(1024,1024),4*1024*1024)
  assert.equal(textureBytes(12,5,true),4*(60+12+3+1))
  assert.equal(textureBytes(1,4,true),4*7)
})

test('La posición compacta coincide con el flotante a menos de 0,123 mm y conserva el resto del vértice',async()=>{
  const {packVertices,unpackPosition,PACKED}=await import('../src/vertice.js')
  const mesh=new Mesh()
  let seed=7
  const rnd=()=>(seed=Math.imul(seed,1103515245)+12345>>>0)/2**32
  for(let i=0;i<4000;i++)mesh.vertex([-1800+rnd()*900,-3.5+rnd()*200,3100+rnd()*1000],[0,1,0],0x123456+i,i%131,rnd()*700-90,rnd()*3)
  const {vertices}=mesh.data(),{vertices:packed,origin}=packVertices(vertices)
  assert.equal(packed.byteLength,4000*PACKED)
  const words=new Uint32Array(packed.buffer),p=[0,0,0]
  for(let i=0;i<4000;i++){
    unpackPosition(words,i,origin,p)
    for(let k=0;k<3;k++)assert.ok(Math.abs(p[k]-mesh.floats[i*7+k])<=.000123)
    assert.deepEqual(packed.subarray(i*PACKED+8,(i+1)*PACKED),vertices.subarray(i*28+12,(i+1)*28))
  }
  // Entre 2 y 4 km del origen del plano el paso de un flotante es el mismo.
  for(let i=0;i<4000;i++)if(Math.abs(mesh.floats[i*7+2])>=2048)assert.equal(unpackPosition(words,i,origin,p)[2],mesh.floats[i*7+2])
  const wide=new Mesh()
  wide.vertex([0,0,0],[0,1,0],0);wide.vertex([1024.5,0,0],[0,1,0],0)
  assert.equal(packVertices(wide.data().vertices),null)
  const tall=new Mesh()
  tall.vertex([0,.2,0],[0,1,0],0);tall.vertex([0,255.99,0],[0,1,0],0)
  assert.ok(packVertices(tall.data().vertices))
  tall.vertex([0,256.3,0],[0,1,0],0)
  assert.equal(packVertices(tall.data().vertices),null)
})

test('Un plano enviado a otro hilo construye la misma malla y los fallos devuelven el trabajo al hilo principal',async()=>{
  const {LandmarkMesh,exportPlan,importPlan}=await import('../src/landmark-mesh.js')
  const {Obrador}=await import('../src/obrador.js')
  const solid=new LandmarkMesh()
  for(let i=0;i<300;i++){
    solid.box(i*2,0,0,1,3+i%4,1,0xc8b08a+i,5)
    if(i%7===0)solid.at(pose(i,2,1,.3),m=>m.tube([0,0,0],[0,2,0],.2,.1,0x556677,27,6))
    if(i%11===0)solid.tri([i,5,0],[i+1,5,0],[i,6,0],0x334455,3)
  }
  const plan=solid.finish(.62),expected=plan.build()
  // structuredClone reproduce lo que hace postMessage con el plano.
  const built=importPlan(structuredClone(exportPlan(plan))).build()
  assert.equal(built.n,expected.n)
  assert.deepEqual(built.data().vertices,expected.data().vertices)
  assert.deepEqual(built.data().indices,expected.data().indices)
  const edited=new LandmarkMesh()
  edited.box(0,0,0,1,1,1,0xffffff)
  edited.edit(0,()=>{})
  assert.equal(exportPlan(edited.finish(0)),null)

  // Un hilo simulado: responde en el siguiente turno con la malla hecha.
  const fake=()=>{
    const w={terminate(){w.closed=true},postMessage({id,plan}){
      queueMicrotask(()=>{
        if(w.broken)return w.onerror({preventDefault(){}})
        const mesh=importPlan(structuredClone(plan)).build()
        w.onmessage({data:{id,vertices:mesh.bytes.buffer,indices:mesh.indices.buffer,n:mesh.n,count:mesh.count}})
      })
    }}
    workers.push(w)
    return w
  }
  const workers=[],taller=new Obrador(fake),obj={plan},other={plan}
  let got=null
  assert.equal(taller.request(obj,(o,mesh)=>{got=[o,mesh]}),true)
  assert.equal(taller.request(other,()=>{}),false)
  await null
  assert.equal(got[0],obj)
  assert.deepEqual(got[1].data().vertices,expected.data().vertices)
  assert.deepEqual(got[1].data().indices,expected.data().indices)
  workers[0].broken=true
  assert.equal(taller.request(other,()=>assert.fail('no debe llegar')),true)
  await null
  assert.equal(other.remote,false)
  assert.equal(workers[0].closed,true)
  assert.equal(taller.request(obj,()=>{}),false)
  assert.equal(new Obrador().request(obj,()=>{}),false)
})

test('Las copias de una pieza pequeña salen en un lote y las demás se dibujan sueltas',()=>{
  const calls=[]
  const gl={ARRAY_BUFFER:1,DYNAMIC_DRAW:2,TRIANGLES:4,FLOAT:5,UNSIGNED_SHORT:6,BLEND:7,
    bindVertexArray(){},bindBuffer(){},bufferData(_,data){calls.push(['datos',data.length])},
    enableVertexAttribArray(){},disableVertexAttribArray(i){calls.push(['fin',i])},
    vertexAttribPointer(i,n,t,f,stride,offset){if(i===5)calls.push(['desde',offset/64])},
    vertexAttribDivisor(){},disable(){},enable(){},depthMask(){},blendFunc(){},
    drawElements(_,count){calls.push(['suelta',count])},
    drawElementsInstanced(_,count,type,offset,n){calls.push(['lote',count,n])}}
  const program={mat(){},float(){},vec4(name,...v){if(name==='uTint')calls.push(['tinte',v[0]])}}
  const renderer=Object.assign(Object.create(Renderer.prototype),{gl,generation:1,drawToken:0,drawCalls:0,triangles:0,
    id:pose(0,0,0,0),profile:{far:900},instanceBuffer:{},instanceData:new Float32Array(32)})
  const piece=count=>({count,vao:{},indexType:6,generation:1,min:[-1,-1,-1],max:[1,1,1]})
  const wheel=piece(36),bench=piece(60),tower=piece(90000),red=[1,0,0,0]
  const at=(mesh,x,extra)=>({mesh,model:pose(x,0,0,0),cast:true,...extra})
  const items=[...[0,1,2,3,4].map(x=>at(wheel,x)),at(bench,9),at(bench,10),at(tower,20),at(tower,21),at(tower,22),at(tower,23),
    ...[0,1,2,3].map(x=>at(wheel,x,{tint:red})),{mesh:wheel,cast:true},at(wheel,30,{blend:true})]
  renderer.draw(items,program,null)
  const lots=calls.filter(c=>c[0]==='lote'),loose=calls.filter(c=>c[0]==='suelta')
  assert.deepEqual(lots,[['lote',36,5],['lote',36,4]])
  assert.deepEqual(calls.filter(c=>c[0]==='desde'),[['desde',0],['desde',5]])
  assert.deepEqual(calls.find(c=>c[0]==='datos'),['datos',9*16])
  // Cuatro torres grandes, la rueda sin matriz, la translúcida y dos bancos.
  assert.deepEqual(loose.map(c=>c[1]).sort((a,b)=>a-b),[36,36,60,60,90000,90000,90000,90000])
  assert.equal(calls.filter(c=>c[0]==='fin').length,8)
  assert.equal(renderer.drawCalls,10)
  assert.equal(renderer.triangles,(11*36+2*60+4*90000)/3)
  assert.equal(wheel.batch,null)
  // El tinte del segundo lote se aplica antes de dibujarlo.
  const order=calls.filter(c=>c[0]==='lote' || c[0]==='tinte')
  assert.deepEqual(order.slice(order.findIndex(c=>c[0]==='lote' && c[2]===4)-1)[0],['tinte',1])
  // En las sombras no hay tinte y las nueve ruedas con matriz van juntas.
  calls.length=0
  renderer.draw(items,program,null,true)
  assert.deepEqual(calls.filter(c=>c[0]==='lote'),[['lote',36,9]])
})
