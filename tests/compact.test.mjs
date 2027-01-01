import test from 'node:test'
import assert from 'node:assert/strict'
import { compact, expand } from '../src/compact.js'
import { observarMallas } from '../tools/medir-mallas.mjs'
import { identity, pose } from '../src/math.js'
import { shadowBatch } from '../src/shaders.js'
import { groupSize } from '../src/frustum.js'
import { Mesh, uploadCached } from '../src/mesh.js'
import { Renderer, MeshError, TargetError, loadSurfaces, textureBytes } from '../src/render.js'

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

test('Comprimir varias mallas en el mismo turno conserva los bloques y el tamaño de cada reserva',async()=>{
  const large=Uint32Array.from({length:500000},(_,i)=>i&31)
  const small=Uint32Array.from({length:32},(_,i)=>Math.imul(i,25764349))
  const a=compact(large,true)
  const b=compact(small)
  const c=compact(large)
  assert.ok(b.byteLength<=small.byteLength)
  assert.notEqual(a.bytes?.buffer,c.bytes?.buffer)
  await Promise.resolve()
  compact(small,true)
  assert.deepEqual(expand(a),large)
  assert.deepEqual(expand(b),small)
  assert.deepEqual(expand(c),large)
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
    id:identity(),ranges:[],shadowBatches:[],drawCalls:0,triangles:0,
    gl,generation:0,textureSizes:new Map(),meshBytes:0,indexBytes:0,meshCount:0,savedBytes:0,peakBytes:0,groupBytes:0
  })
  return {renderer,buffers,lost(){buffers.clear();renderer.release(true)}}
}
test('Tras el corte se restauran los dos búferes y el formato de índice de cada malla visible',()=>{
  const {renderer:r,buffers,lost}=engine()
  for(const size of [10,2731]){
    const mesh=new Mesh()
    for(let i=0;i<size;i++)mesh.box(i,2,1,3,4,5,0xaabbcc)
    const obj=r.upload(mesh)
    assert.equal(buffers.size,0)
    r.restoreMesh(obj)
    const first=buffers.get(obj.vb),indices=buffers.get(obj.ib)
    assert.deepEqual(first,mesh.data().vertices)
    assert.deepEqual([...indices],[...mesh.data().indices])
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

test('El respaldo basta hasta dibujar la malla. Liberar antes o después del corte devuelve sus reservas',()=>{
  const {renderer:r,buffers,lost}=engine(),m=new Mesh()
  const stats=observarMallas(r)
  m.box(0,0,0,3,4,5,0xaabbcc)
  const a=r.upload(m),b=r.upload(m)
  assert.ok(a.count && a.bytes && a.saved && a.groups.length)
  assert.equal(r.meshBytes+r.indexBytes+r.meshCount+buffers.size+stats.bytes,0)
  r.draw([{mesh:a,cast:true}],{},[1,0,0,-80,1,0,0],true)
  r.draw([{mesh:a,hidden:true}],{},null)
  assert.equal(r.meshCount,0)
  r.free(b)
  r.free(b)
  const saved=r.savedBytes
  assert.ok(saved && !b.saved)
  const program={mat(){},float(){},vec4(){}}
  r.profile={far:100}
  r.gl.drawElements=()=>assert.equal(r.gl.vao,a.vao)
  for(let i=0;i<3;i++){
    r.draw([{mesh:a}],program,null)
    r.draw([{mesh:a}],program,null)
    assert.equal(buffers.size,2)
    assert.equal(stats.bytes,a.bytes)
    assert.equal(r.meshBytes,stats.bytes)
    assert.equal(r.meshCount,1)
    assert.equal(r.savedBytes,saved)
    lost()
    assert.equal(stats.bytes,0)
  }
  r.free(a)
  assert.equal(r.savedBytes+r.groupBytes+r.meshCount,0)
})

test('Las sombras agrupan copias visibles en lotes, sin descartar matrices al llenarlos o al cambiar el orden',()=>{
  const {renderer:r,lost}=engine(),m=new Mesh()
  m.box(0,0,0,3,4,5,0xaabbcc)
  const a=r.upload(m),b=r.upload(m),c=r.upload(m)
  const items=[],expected=[]
  for(let i=0;i<shadowBatch*2+1;i++){
    const model=pose(i,0,1,.1)
    items.push({mesh:a,model,cast:true,hidden:true})
    expected.push([a,i])
    if(i===2 || i===5){
      items.push({mesh:b,model,cast:true})
      expected.push([b,i])
    }
  }
  items.push({mesh:c,cast:true},{mesh:b,model:pose(-55,0,0,0),cast:true},{mesh:a,model:identity(),cast:false})
  expected.push([c,0])
  let matrices
  const p={
    mat(name,model){assert.equal(name,'uModels[0]');matrices=[model[12]]},
    models(data,n){
      assert.ok(n>1 && n<=shadowBatch)
      matrices=Array.from({length:n},(_,i)=>data[16*i+12])
    }
  }
  for(const order of [items,items.slice().reverse()]){
    const done=[]
    r.gl.drawElementsInstanced=(_,count,type,offset,n)=>{
      const mesh=[a,b,c].find(o=>o.vao===r.gl.vao)
      assert.ok(mesh?.vao)
      assert.equal(count,mesh.count)
      assert.equal(type,mesh.indexType)
      assert.equal(offset,0)
      assert.equal(n,matrices.length)
      for(const x of matrices)done.push([mesh,x])
    }
    r.gl.drawElements=(...args)=>r.gl.drawElementsInstanced(...args,1)
    r.drawCalls=r.triangles=0
    r.draw(order,p,[1,0,0,10,1,0,0],true)
    assert.equal(r.drawCalls,5)
    assert.equal(r.triangles,expected.length*m.count/3)
    const sort=list=>list.map(([mesh,x])=>[a,b,c].indexOf(mesh)*1000+x).sort((a,b)=>a-b)
    assert.deepEqual(sort(done),sort(expected))
    assert.ok(r.shadowBatches.every(batch=>Object.values(batch).every(v=>typeof v==='number' || v instanceof Float32Array)))
    lost()
  }
  for(const mesh of [a,b,c])r.free(mesh)
})

test('Una sombra parcialmente visible dibuja solo el intervalo de índices aceptado',()=>{
  const {renderer:r}=engine()
  const mesh={count:groupSize*2,groups:[-55,0,0,1,1,1,0,2,0,0,1,1,1,0],generation:0,indexType:r.gl.UNSIGNED_INT}
  const item={mesh,model:identity(),cast:true},calls=[]
  r.gl.drawElements=(_,count,type,start)=>calls.push([count,type,start])
  r.draw([item,item],{mat(){}},[1,0,0,0,1,0,0],true)
  assert.deepEqual(calls,Array(2).fill([groupSize,r.gl.UNSIGNED_INT,4*groupSize]))
  assert.equal(r.triangles,groupSize*2/3)
})

test('Al descartar una vista del garaje basta la copia compacta para mostrar la misma carrocería',()=>{
  const {renderer:r,buffers,lost}=engine(),m=new Mesh()
  const stats=observarMallas(r)
  m.box(0,0,0,3,4,5,0xaabbcc)
  const a=r.upload(m),b=uploadCached(r,m)
  const bytes=r.savedBytes
  r.unload(a)
  r.unload(b)
  assert.equal(stats.bytes,b.bytes,'Una calle sin copia se reconstruye con el mundo')
  r.restoreMesh(a)
  const first=buffers.get(a.vb)
  for(let i=0;i<3;i++){
    r.unload(a)
    r.unload(a)
    assert.equal(r.meshCount,1)
    assert.equal(r.meshBytes,b.bytes)
    assert.equal(r.meshBytes,stats.bytes)
    assert.equal(r.savedBytes,bytes)
    assert.equal(a.vao,null)
    r.restoreMesh(a)
    assert.equal(r.meshCount,2)
    assert.equal(r.meshBytes,stats.bytes)
    assert.deepEqual(buffers.get(a.vb),first)
  }
  lost()
  r.unload(a)
  r.restoreMesh(a)
  assert.equal(stats.bytes,a.bytes)
  r.free(a);r.free(b)
  assert.equal(r.meshBytes+r.indexBytes+r.groupBytes+r.savedBytes+stats.bytes,0)
})

test('Si la primera vista se queda sin memoria, se devuelven sus búferes y se puede reintentar',()=>{
  const {renderer:r,buffers,lost}=engine(),m=new Mesh()
  m.box(0,0,0,2,2,1,0xabcdef)
  const still=r.upload(m),moving=r.upload(m,true)
  const saved=r.savedBytes
  lost()
  r.gl.isContextLost=()=>false
  r.gl.NO_ERROR=0
  r.gl.getError=()=>r.meshCount?0x0505:0
  const draw=()=>{
    r.restoreMesh(still)
    r.restoreMesh(moving)
    assert.equal(r.meshCount,2)
  }
  assert.throws(()=>r.verifyScene(draw),/reservar/)
  assert.equal(buffers.size,0)
  assert.equal(r.meshBytes+r.indexBytes+r.meshCount,0)
  assert.equal(r.savedBytes,saved)
  assert.equal(r.preparing,null)
  r.gl.getError=()=>0
  r.verifyScene(draw)
  assert.equal(r.preparing,null)
  assert.equal(buffers.size,4)
  assert.equal(r.savedBytes,saved)
  r.free(still)
  r.free(moving)
  assert.equal(r.meshBytes+r.savedBytes+r.indexBytes+r.groupBytes+r.meshCount,0)
  assert.equal(buffers.size,0)
})

test('Si falla la imagen de un giro, limpiar las dos texturas y poder recuperar el tamaño anterior',()=>{
  let linked,fail=false,remaining=Infinity
  const created=new Set()
  const gl={
    FRAMEBUFFER_COMPLETE:1,getError:()=>0,checkFramebufferStatus:()=>fail?0:1,
    bindFramebuffer:(_,t)=>{linked=t},framebufferTexture2D(){},
    createTexture(){
      if(--remaining===0)return null
      const t={}
      created.add(t)
      return t
    },
    deleteTexture(t){assert.ok(linked);assert.ok(created.delete(t))},
    bindTexture(){},texStorage2D(){},texParameteri(){},drawBuffers(){},readBuffer(){}
  }
  const r=Object.assign(Object.create(Renderer.prototype),{
    gl,textureSizes:new Map(),shadows:{},buffer:{},probeTarget:{},mirrorTarget:{},backupTarget:{}
  })
  r.setQuality(0)
  r.resize(1356,627)
  for(const n of [1,2,Infinity]){
    fail=n===Infinity
    remaining=n
    assert.throws(()=>r.resize(627,1356),TargetError)
    assert.equal(linked,null)
    assert.equal(r.resources().screen,0)
    assert.equal(created.size,7)
    assert.equal(r.textureSizes.size,7)
    fail=false;remaining=Infinity
    r.resize(1356,627)
    assert.equal(r.resources().screen,1356*627*8)
    assert.equal(created.size,9)
  }
  for(const n of [1,2,3,4,5,6,7]){
    remaining=n
    assert.throws(()=>r.setQuality(2),TargetError)
    assert.equal(linked,null)
    remaining=Infinity
    r.setQuality(0)
    assert.equal(created.size,9)
    assert.equal(r.textureSizes.size,9)
    for(const t of created)assert.ok(r.textureSizes.has(t))
  }
})

test('Si falta un búfer al dibujar, se devuelve el otro y se conserva la copia para el reintento',()=>{
  const {renderer:r}=engine()
  const mesh=new Mesh()
  mesh.box(0,0,0,2,2,2,0xfedcba)
  const obj=r.upload(mesh),raw=obj.saved
  const gl=r.gl,create=gl.createBuffer,freed=[]
  let count=0
  gl.isContextLost=()=>false
  gl.createBuffer=()=>++count===2?null:create()
  gl.deleteBuffer=b=>freed.push(b)
  gl.deleteVertexArray=v=>freed.push(v)
  assert.throws(()=>r.restoreMesh(obj),MeshError)
  assert.equal(freed.length,2)
  assert.ok(freed.every(Boolean))
  assert.equal(r.meshBytes,0)
  assert.equal(r.meshCount,0)
  assert.equal(obj.saved,raw)
  assert.equal(obj.ib,null)
  assert.equal(obj.vb,null)
  assert.equal(obj.vao,null)
  r.restoreMesh(obj)
  assert.equal(r.meshCount,1)
  assert.ok(r.meshBytes>0)
})

test('Una consulta por conjunto de envíos descubre falta de memoria tras crear los búferes',()=>{
  const {renderer:r}=engine()
  let reads=0,code=0
  Object.assign(r.gl,{isContextLost:()=>false,NO_ERROR:0,OUT_OF_MEMORY:0x0505,CONTEXT_LOST_WEBGL:0x9242,
    getError(){reads++;return code}})
  const m=new Mesh()
  m.box(0,0,0,2,2,2,[1,1,1])
  const a=r.upload(m,true)
  for(let i=0;i<50;i++)r.update(a,m)
  assert.equal(reads,0)
  code=r.gl.OUT_OF_MEMORY
  assert.equal(r.checkUploads(),'memoria')
  assert.equal(r.checkUploads(),undefined)
  assert.equal(reads,1)
  r.update(a,m)
  code=0x0502
  assert.equal(r.checkUploads(),'error')
  r.update(a,m)
  r.gl.isContextLost=()=>true
  assert.equal(r.checkUploads(),undefined)
  assert.equal(reads,2)
})

test('Si no cabe el atlas, aún no hay descargas y se sueltan la textura y el lienzo',async t=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,'document')
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'document',before)
    else delete globalThis.document
  })
  let canvas
  globalThis.document={createElement(type){
    assert.equal(type,'canvas')
    return canvas={getContext:()=>({})}
  }}
  for(const failure of ['objeto','almacenamiento']){
    let urls=0,deleted=0,allocated=0,reads=0
    const handle={}
    const gl={NO_ERROR:0,
      createTexture:()=>failure==='objeto'?null:handle,
      bindTexture(_type,value){assert.equal(value,handle)},
      texStorage3D(){allocated++},
      isContextLost:()=>false,
      getError(){reads++;return 0x0505},
      deleteTexture(value){assert.equal(value,handle);deleted++}}
    await assert.rejects(loadSurfaces(()=>{urls++},1024,undefined,gl),TargetError)
    assert.equal(urls,0)
    assert.equal(reads,1)
    assert.equal(allocated,failure==='objeto'?0:1)
    assert.equal(deleted,allocated)
    assert.equal(canvas.width*canvas.height,1)
  }
})

test('El cielo y los rótulos no cuentan como texturas si WebGL rechaza su reserva',()=>{
  const gl={createTexture:()=>null}
  const r=Object.assign(Object.create(Renderer.prototype),{gl,textureSizes:new Map()})
  for(const wrap of [true,false]){
    assert.throws(()=>r.imageTexture({width:512,height:512},wrap),TargetError)
    assert.equal(r.textureSizes.size,0)
  }
})
