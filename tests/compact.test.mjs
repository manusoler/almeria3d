import test from 'node:test'
import assert from 'node:assert/strict'
import { compact, expand } from '../src/compact.js'
import { Mesh, uploadCached } from '../src/mesh.js'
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
    enableVertexAttribArray(){},vertexAttribPointer(){},deleteVertexArray(){},
    deleteBuffer(b){assert.ok(buffers.delete(b))}
  }
  const renderer=Object.assign(Object.create(Renderer.prototype),{
    gl,generation:0,textureSizes:new Map(),meshBytes:0,indexBytes:0,meshCount:0,savedBytes:0,peakBytes:0,groupBytes:0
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
    assert.equal(r.indexBytes,indices.byteLength*2)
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
      assert.equal(r.indexBytes,indices.byteLength)
    }
    r.free(obj)
    assert.equal(r.meshCount+r.savedBytes+r.meshBytes+r.groupBytes+r.indexBytes,0)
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
