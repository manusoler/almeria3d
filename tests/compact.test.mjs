import test from 'node:test'
import assert from 'node:assert/strict'
import { compact, expand } from '../src/compact.js'
import { observarMallas } from '../tools/medir-mallas.mjs'
import { identity, pose } from '../src/math.js'
import { shadowBatch } from '../src/shaders.js'
import { groupSize } from '../src/frustum.js'
import { packVertices } from '../src/vertice.js'
import { Mesh, textures, uploadCached } from '../src/mesh.js'
import { astcBytes } from '../src/astc.js'
import { Renderer, MeshError, TargetError, drawOrder, loadSurfaces, textureBytes } from '../src/render.js'
import { interleave, nearEdge } from '../src/occlusion.js'
import { World } from '../src/world.js'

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
    // Firma de WebGL 2: desde «pos», «size» elementos, o hasta el final si es cero.
    bufferData(key,data,use,pos=0,size=0){buffers.set(bound.get(key),data.slice(pos,size?pos+size:undefined))},
    bufferSubData(key,start,data,pos,size){buffers.get(bound.get(key)).set(data.subarray(pos,pos+size),start)},
    enableVertexAttribArray(){},disableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribIPointer(){},deleteVertexArray(){},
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
    // La posición viaja compactada en dos enteros.
    assert.deepEqual(first,packVertices(mesh.data().vertices)?.vertices||mesh.data().vertices)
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

test('El borrador compartido sube los mismos bytes que las copias sueltas y nadie se queda con una vista suya',async()=>{
  const {cutLast}=await import('../src/frustum.js')
  const {M}=await import('../src/mesh.js')
  const {renderer:r,buffers,lost}=engine()
  // Con y sin recortes, en 16 y 32 bits, y de mayor a menor para que
  // cada malla encuentre en el borrador los restos de la anterior.
  const build=(size,mixed,wide)=>{
    const mesh=new Mesh()
    for(let i=0;i<size;i++)mesh.tri([wide?i:i%900,0,i%7],[i%900+1,.5,0],[i%900,1,3],0xc0ffee+i,mixed && i%5===2?M.rail:mixed && i%9===4?M.tree:M.plaster)
    return mesh
  }
  const meshes=[build(40000,true),build(30000,false),build(9000,true),build(700,false),build(5,true),build(23000,true,true)]
  // La última mide más de 1024 m y conserva los tres flotantes.
  assert.equal(packVertices(meshes[5].data().vertices),null)
  const expected=mesh=>{
    const {vertices,indices}=mesh.data(),sorted=cutLast(mesh)||indices
    return {vertices:(packVertices(vertices)?.vertices||vertices).slice(),
      indices:mesh.n<=65535 && sorted.BYTES_PER_ELEMENT!==2?new Uint16Array(sorted):sorted.slice()}
  }
  const same=(gpu,want)=>{
    const vb=buffers.get(gpu.vb),ib=buffers.get(gpu.ib)
    // Sin deepEqual: el diff de una malla grande que falla tarda minutos.
    const equal=(a,b)=>a.length===b.length && a.findIndex((v,i)=>v!==b[i])
    assert.equal(equal(vb,want.vertices),-1)
    assert.equal(ib.constructor,want.indices.constructor)
    assert.equal(equal(ib,want.indices),-1)
    assert.equal(gpu.bytes,want.vertices.byteLength+want.indices.byteLength)
    assert.equal(gpu.indexBytes,want.indices.byteLength)
    assert.equal(gpu.count,want.indices.length)
  }
  const wanted=meshes.map(expected)
  assert.ok(wanted[0].indices instanceof Uint32Array && wanted[2].indices instanceof Uint16Array)
  const kept=meshes.map(mesh=>r.upload(mesh)),cached=meshes.map(mesh=>uploadCached(r,mesh))
  const draft=r.draft
  // Un solo búfer para todas, del tamaño de la mayor.
  assert.ok(draft.bytes.length>=wanted[0].vertices.byteLength+wanted[0].indices.byteLength+40000)
  assert.ok(draft.bytes.length<wanted[0].vertices.byteLength+wanted[0].indices.byteLength+40000+65536)
  cached.forEach((gpu,i)=>same(gpu,wanted[i]))
  for(const gpu of kept){
    assert.equal(gpu.vb,undefined)
    for(const block of [gpu.saved.vertices,gpu.saved.indices])assert.ok((block.bytes||block).buffer!==draft.buffer)
  }
  // Las copias de recuperación siguen intactas con el borrador ya pisado.
  draft.bytes.fill(0xa5)
  for(let turn=0;turn<2;turn++){
    kept.forEach((gpu,i)=>{r.restoreMesh(gpu);same(gpu,wanted[i])})
    cached.forEach((gpu,i)=>{if(!turn)same(gpu,wanted[i])})
    // Tras el corte, la restauración estrena otro. Sin equal: imprimiría el búfer.
    assert.ok(turn?r.draft!==draft && r.draft.bytes.length<=draft.bytes.length:r.draft===draft)
    lost()
    assert.equal(r.draft,null)
  }
  // Al ocultar la página se suelta y la siguiente subida lo rehace a su medida.
  const small=uploadCached(r,meshes[4])
  same(small,wanted[4])
  assert.equal(r.draft.bytes.length,65536)
  r.dropDraft()
  assert.equal(r.draft,null)
  // Una malla vacía no sube el borrador entero.
  const empty=uploadCached(r,new Mesh())
  assert.equal(buffers.get(empty.ib).byteLength+buffers.get(empty.vb).byteLength,0)
  // Por encima del tope se usa un búfer propio que no se conserva.
  const own=r.room(16*1024*1024+1)
  assert.ok(own.bytes.length>16*1024*1024)
  assert.ok(r.draft!==own)
  assert.ok(r.room(16*1024*1024).bytes.length===16*1024*1024 && r.draft.bytes.length===16*1024*1024)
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
        const {vertices,indices}=mesh.data()
        w.onmessage({data:{id,vertices:vertices.slice().buffer,indices:indices.slice().buffer,n:mesh.n,count:mesh.count,short:indices.BYTES_PER_ELEMENT===2}})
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

test('La pasada principal dibuja primero el coche propio y los vehículos cercanos, y deja el relieve para el final',()=>{
  const eye=[100,1.6,50]
  const tile={n:'tesela'},sea={n:'mar',backdrop:true},shade={n:'toldo',blend:true}
  const cabin={n:'cabina',ownCar:true},wheel={n:'rueda',ownCar:true,hidden:true},glass={n:'luna',ownCar:true,blend:true}
  const bus={n:'bus',vehicle:{x:110,z:60}},far={n:'lejano',vehicle:{x:100,z:71}},walker={n:'peatón',model:[]}
  const items=[tile,shade,sea,cabin,wheel,glass,walker,far,bus]
  const reparto=()=>{
    const first=[],rest=[],transparent=[]
    drawOrder(items,eye,first,rest,transparent)
    return [first,rest,transparent].map(l=>l.map(o=>o.n))
  }
  assert.deepEqual(reparto(),[['cabina','rueda','bus'],['tesela','peatón','lejano','mar'],['toldo','luna']])
  // La misma lista y la misma cámara dan siempre el mismo reparto.
  assert.deepEqual(reparto(),reparto())
  // Cada grupo se dibuja entero, con sus lotes, antes que el siguiente.
  const order=[]
  const r=Object.assign(Object.create(Renderer.prototype),{draw(list,program,planes,shadow,pass){order.push(list.map(o=>o.n).join()+':'+pass)}})
  const first=[],rest=[],transparent=[]
  drawOrder(items,eye,first,rest,transparent)
  for(const pass of [1,2]){
    if(first.length)r.draw(first,null,null,false,pass)
    r.draw(rest,null,null,false,pass)
  }
  assert.deepEqual(order,['cabina,rueda,bus:1','tesela,peatón,lejano,mar:1','cabina,rueda,bus:2','tesela,peatón,lejano,mar:2'])
})

test('Cada edificio singular se adelanta hasta las teselas que empiezan detrás de él, sin cruzarse con lo que pisa',()=>{
  const eye=[0,0]
  const tile=(n,x)=>({n,edge:nearEdge([x,0,0,48,5,48],...eye)})
  const car=n=>({n})
  const single=(n,x,w,extra)=>({obj:{x,z:0,radius:w},dist:x,item:{n,box:[x,4,0,w,4,w],...extra}})
  const names=l=>l.map(o=>o.n).join(' ')
  // Teselas con borde cercano a 0, 48, 144 y 240 m, y un coche aparcado.
  const street=()=>[tile('t0',0),tile('t1',96),car('c1'),tile('t2',192),car('c2'),tile('t3',288)]
  assert.deepEqual(street().map(t=>t.edge).filter(e=>e!==undefined),[0,48,144,240])
  // La catedral llega hasta unos 133 m y pisa t1: sale tras ella y su
  // coche, antes de t2. La torre lejana sigue al final.
  let list=street()
  const cathedral=single('catedral',100,30),tower=single('torre',300,20)
  interleave(list,[tower,cathedral],...eye)
  assert.equal(names(list),'t0 t1 c1 catedral t2 c2 t3 torre')
  // Una tesela desordenada que la pisa la retiene detrás.
  list=[tile('t0',0),tile('t2',192),tile('t1',96),tile('t3',288)]
  interleave(list,[single('catedral',100,30)],...eye)
  assert.equal(names(list),'t0 t2 t1 catedral t3')
  // Dos singulares que se solapan conservan su orden aunque el segundo
  // quede más cerca. Uno oculto o translúcido no retiene a nadie.
  list=street()
  interleave(list,[single('muralla',150,100),single('puerta',60,20)],...eye)
  assert.equal(names(list),'t0 t1 c1 t2 c2 t3 muralla puerta')
  list=street()
  interleave(list,[single('muralla',150,100,{hidden:true}),single('vidriera',150,100,{blend:true}),single('puerta',60,20)],...eye)
  assert.equal(names(list),'t0 t1 c1 puerta t2 c2 t3 muralla vidriera')
  // Sin caja todavía se usa el radio. Un plano sin malla no se dibuja.
  list=street()
  const loose=single('quiosco',20,5),pending={obj:{x:10,z:0,radius:5},dist:10}
  loose.item.box=null
  interleave(list,[pending,loose,single('fuente',70,5)],...eye)
  assert.equal(names(list),'t0 quiosco t1 c1 fuente t2 c2 t3')
})

test('El motor admite mallas antes de recibir las texturas y no reserva nada más hasta entonces',()=>{
  const calls=[]
  const gl=new Proxy({ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,STATIC_DRAW:3,DYNAMIC_DRAW:4,FLOAT:5,BYTE:6,UNSIGNED_BYTE:7,
    UNSIGNED_SHORT:8,UNSIGNED_INT:9},{get(target,name){
    if(name in target)return target[name]
    return (...args)=>{
      calls.push(name)
      if(name.startsWith('create'))return {}
      if(name==='isContextLost')return false
    }
  }})
  const renderer=new Renderer(gl)
  // Construirlo no toca el contexto: ni programas, ni texturas, ni destinos.
  assert.deepEqual(calls,[])
  assert.equal(renderer.programs,undefined)
  assert.equal(renderer.supportProbe,true)
  const box=()=>{const m=new Mesh();m.box(0,0,0,1,1,1,0xffffff);return m}
  // Una malla con copia espera a su primer dibujo; la temporal se sube ya.
  const kept=renderer.upload(box())
  assert.equal(kept.generation,-1)
  assert.ok(kept.saved && kept.count===36)
  assert.ok(!calls.includes('bufferData'))
  const sent=uploadCached(renderer,box())
  assert.equal(sent.generation,renderer.generation)
  assert.equal(calls.filter(name=>name==='bufferData').length,2)
  assert.equal(renderer.meshCount,1)
  assert.ok(renderer.meshBytes>0 && renderer.peakBytes===renderer.meshBytes)
  // Solo se han pedido los objetos de esa malla.
  assert.deepEqual(calls.filter(name=>name.startsWith('create')).sort(),['createBuffer','createBuffer','createVertexArray'])
  renderer.free(sent)
  renderer.free(kept)
  assert.equal(renderer.meshCount,0)
  assert.equal(renderer.meshBytes,0)
  assert.equal(renderer.savedBytes,0)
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
  const program={mat(){},float(){},models(){},vec4(name,...v){if(name==='uTint')calls.push(['tinte',v[0]])}}
  const renderer=Object.assign(Object.create(Renderer.prototype),{gl,generation:1,drawToken:0,drawCalls:0,triangles:0,
    id:pose(0,0,0,0),profile:{far:900},ranges:[],shadowBatches:[],instanceBuffer:{},instanceData:new Float32Array(32)})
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
  assert.equal(wheel.lot,null)
  // El tinte del segundo lote se aplica antes de dibujarlo.
  const order=calls.filter(c=>c[0]==='lote' || c[0]==='tinte')
  assert.deepEqual(order.slice(order.findIndex(c=>c[0]==='lote' && c[2]===4)-1)[0],['tinte',1])
  // Los lotes se reutilizan sin retener mallas, tintes ni matrices, y un
  // segundo dibujo con menos copias no arrastra las del anterior.
  const libres=()=>renderer.lots.every(l=>l.mesh===null && l.tint===null && l.next===null && l.models.every(m=>m===null))
  assert.ok(renderer.lots.length>=2 && libres())
  const primera=calls.slice(),reservados=renderer.lots.slice()
  calls.length=0
  renderer.draw(items,program,null)
  assert.deepEqual(calls,primera)
  assert.ok(renderer.lots.every((l,i)=>l===reservados[i]) && libres())
  calls.length=0
  renderer.draw(items.slice(1),program,null)
  assert.deepEqual(calls.filter(c=>c[0]==='lote'),[['lote',36,4],['lote',36,4]])
  assert.deepEqual(calls.find(c=>c[0]==='datos'),['datos',8*16])
  assert.ok(libres())
  // Las sombras agrupan con su propio programa las diez ruedas con matriz.
  calls.length=0
  renderer.draw(items,program,null,true)
  assert.deepEqual(calls.filter(c=>c[0]==='lote'),[['lote',36,10],['lote',60,2],['lote',90000,4]])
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
    vec4(){},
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

test('El cielo y los rótulos se cargan a la medida del perfil y solo se rehacen si cambia',async t=>{
  const saved=['document','Image'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)])
  t.after(()=>{
    for(const [name,before] of saved){
      if(before)Object.defineProperty(globalThis,name,before)
      else delete globalThis[name]
    }
  })
  const canvases=[]
  const context=canvas=>new Proxy({canvas},{get:(o,key)=>key in o?o[key]:
    key==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):()=>{}})
  globalThis.document={createElement(){
    const canvas={getContext(){return context(canvas)}}
    canvases.push(canvas)
    return canvas
  }}
  globalThis.Image=class {
    async decode(){
      const sky=this.src==='cielo'
      this.width=sky?2172:1024
      this.height=sky?724:1024
    }
  }
  const gl={NO_ERROR:0,createTexture:()=>({}),bindTexture(){},texStorage3D(){},texSubImage3D(){},
    deleteTexture(){},isContextLost:()=>false,getError:()=>0}
  const sizes=s=>[s.sky?.width,s.sky?.height,s.decal?.width]
  const load=(size,gl,atlasOnly,previous)=>loadSurfaces(name=>name,size,undefined,gl,undefined,null,undefined,atlasOnly,null,previous)
  assert.deepEqual(sizes(await load(1024,gl)),[2172,724,1024])
  assert.deepEqual(sizes(await load(512,gl)),[1086,362,1024])
  const stable=await load(256,gl)
  assert.deepEqual(sizes(stable),[1086,362,512])
  assert.ok(stable.sky.getContext && stable.decal.getContext)
  // Por software no cambia nada, tampoco en Estable.
  const cpu=await load(256,null)
  assert.deepEqual(sizes(cpu),[2172,724,1024])
  assert.ok(cpu.sky instanceof Image && cpu.layers.length>0)
  // Entre Estable y el atlas ligero solo cambian los rótulos.
  assert.deepEqual(sizes(await load(256,gl,true,512)),[undefined,undefined,512])
  assert.deepEqual(sizes(await load(512,gl,true,256)),[undefined,undefined,1024])
  assert.deepEqual(sizes(await load(256,gl,true,1024)),[1086,362,512])
  assert.deepEqual(sizes(await load(1024,gl,true,256)),[2172,724,1024])
  assert.deepEqual(sizes(await load(256,gl,true)),[undefined,undefined,undefined])
  // Los lienzos de transferencia del atlas ya se han devuelto.
  assert.ok(canvases.filter(c=>c.width===1 && c.height===1).length>=9)
})

test('Al cambiar de perfil el cielo y los rótulos se sustituyen sin fugas y con su tamaño real',()=>{
  const deleted=[],uploads=[]
  let fail=false
  const gl={createTexture:()=>fail && uploads.length?null:{},bindTexture(){},texParameteri(){},generateMipmap(){},
    texImage2D(...args){uploads.push(args.at(-1))},isContextLost:()=>false,deleteTexture:t=>deleted.push(t)}
  const atlas={},sky={},decal={}
  const r=Object.assign(Object.create(Renderer.prototype),{
    gl,atlas,skyTexture:sky,decal,layerSize:1024,filterAtlas(){},checkMemory(){},
    textureSizes:new Map([[atlas,1000],[sky,textureBytes(2172,724,true)],[decal,textureBytes(1024,1024,true)]])
  })
  const before=r.resources().bytes
  const canvas=(width,height)=>({width,height,getContext(){}})
  // Si no cabe la segunda textura, se conserva el juego anterior completo.
  fail=true
  let next={atlas:{},size:256,atlasBytes:250,sky:canvas(1086,362),decal:canvas(512,512)}
  assert.throws(()=>r.replaceAtlas(next),TargetError)
  assert.equal(deleted.length,2)
  assert.ok(deleted.includes(next.atlas) && !deleted.includes(sky) && !deleted.includes(decal))
  assert.deepEqual([r.atlas,r.skyTexture,r.decal,r.layerSize],[atlas,sky,decal,1024])
  assert.equal(r.resources().bytes,before)
  assert.deepEqual([next.sky.width,next.decal.width],[1,1])
  fail=false
  deleted.length=0
  next={atlas:{},size:256,atlasBytes:250,sky:canvas(1086,362),decal:canvas(512,512)}
  r.replaceAtlas(next)
  assert.deepEqual(new Set(deleted),new Set([atlas,sky,decal]))
  assert.equal(r.textureSizes.size,3)
  assert.equal(r.textureSizes.get(r.skyTexture),textureBytes(1086,362,true))
  assert.equal(r.textureSizes.get(r.decal),textureBytes(512,512,true))
  assert.equal(r.resources().bytes,250+textureBytes(1086,362,true)+textureBytes(512,512,true))
  assert.deepEqual([next.sky.width,next.sky.height,next.decal.width],[1,1,1])
  // De Estable al atlas ligero el cielo no llega y sigue siendo el mismo.
  const clouds=r.skyTexture
  r.replaceAtlas({atlas:{},size:512,atlasBytes:1000,decal:canvas(1024,1024)})
  assert.equal(r.skyTexture,clouds)
  assert.equal(r.textureSizes.size,3)
  assert.equal(r.textureSizes.get(r.decal),textureBytes(1024,1024,true))
})

test('Las capas descargadas se guardan como Blob y bastan para rehacer el atlas sin red',async t=>{
  const saved=['document','Image','fetch','createImageBitmap'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)])
  t.after(()=>{
    for(const [name,before] of saved){
      if(before)Object.defineProperty(globalThis,name,before)
      else delete globalThis[name]
    }
  })
  const context=canvas=>new Proxy({canvas},{get:(o,key)=>key in o?o[key]:()=>{}})
  globalThis.document={createElement(){
    const canvas={getContext(){return context(canvas)}}
    return canvas
  }}
  globalThis.Image=class {
    async decode(){this.width=this.height=64}
  }
  // Ficheros ASTC de 16 píxeles con bloque de 8 y un WebP opaco mínimo.
  const packed=name=>{
    const bytes=new Uint8Array(16+astcBytes(16,8)+astcBytes(8,8)).fill(name.length)
    bytes.set([65,84,67,49,8,4,2,0])
    return bytes
  }
  const picture=new Uint8Array(32)
  picture.set(Buffer.from('RIFF'));picture.set(Buffer.from('WEBPVP8 '),8)
  let online=true,requests=0
  globalThis.fetch=async url=>{
    if(!online)throw new TypeError('Sin red')
    requests++
    const bytes=url.endsWith('.astc')?packed(url):picture
    return {ok:true,arrayBuffer:async()=>bytes.slice().buffer}
  }
  const bitmaps=[]
  globalThis.createImageBitmap=async blob=>{
    bitmaps.push(blob)
    return {width:16,height:16,close(){}}
  }
  const uploads=[],opaque=[]
  const gl={NO_ERROR:0,TEXTURE_2D_ARRAY:1,getExtension:()=>({}),createTexture:()=>({}),bindTexture(){},texStorage3D(){},
    compressedTexSubImage3D(...args){uploads.push([args[1],args[4],args.at(-1).length,args.at(-1)[0]])},
    texSubImage3D(...args){opaque.push(args.at(-1).width===16)},
    deleteTexture(){},isContextLost:()=>false,getError:()=>0}
  const cache=new Map()
  const path=name=>name+'.webp',astc=name=>name+'.astc'
  const load=(size,compressed)=>loadSurfaces(path,size,undefined,gl,undefined,cache,undefined,false,compressed)
  const first=await load(16,astc)
  assert.equal(first.atlasBytes,textures.length*(astcBytes(16,8)+astcBytes(8,8)))
  assert.equal(requests,textures.length+1)
  assert.equal(cache.size,textures.length+1)
  let total=0
  for(const file of cache.values()){
    assert.ok(file instanceof Blob)
    total+=file.size
  }
  assert.equal(total,textures.length*packed('').length+picture.length)
  // Sin red, el atlas pequeño sale de los mismos ficheros guardados.
  online=false
  const before=uploads.splice(0).sort().join(' ')
  const small=await load(8,astc)
  assert.equal(small.atlasBytes,textures.length*astcBytes(8,8))
  assert.equal(uploads.length,textures.length)
  await load(16,astc)
  assert.equal(uploads.splice(0).slice(textures.length).sort().join(' '),before)
  // Y las imágenes se decodifican desde el propio Blob, sin otra copia.
  cache.clear()
  online=true
  await load(16,null)
  online=false
  bitmaps.length=opaque.length=0
  await load(16,null)
  assert.equal(bitmaps.length,textures.length)
  assert.ok(bitmaps.every(blob=>[...cache.values()].includes(blob)))
  assert.ok(opaque.length===textures.length && opaque.every(Boolean))
  assert.equal(requests,2*(textures.length+1))
})

test('El borrador de subida se devuelve tras cinco segundos sin subidas y una subida reinicia la cuenta',()=>{
  const r=Object.create(Renderer.prototype)
  const d=r.room(100000)
  assert.equal(r.draft,d)
  for(let i=0;i<300;i++)r.restDraft()
  assert.equal(r.draft,d)
  assert.equal(r.room(50000),d)
  for(let i=0;i<300;i++)r.restDraft()
  assert.equal(r.draft,d)
  r.restDraft()
  assert.equal(r.draft,null)
  r.restDraft()
  assert.ok(r.room(10).bytes.length>=10)
})

test('La sierra se sube sin copia de recuperación y se reconstruye idéntica, una sola vez, tras perder el contexto',()=>{
  const {renderer:r,buffers,lost}=engine()
  // Solo el tramo de la carga que monta el fondo, con el plano aproximado.
  const scene=new World(),city={land:{}}
  for(const step of scene.prepare(city,r))if(step?.[0]===62)break
  const [sierra,mar]=scene.background
  assert.equal(sierra,scene.sierra)
  assert.equal(sierra.mesh.saved,null,'la sierra no deja copia compacta')
  assert.ok(mar.mesh.saved,'el mar conserva la suya')
  const respaldo=r.savedBytes
  assert.equal(respaldo,mar.mesh.saved.vertices.byteLength+mar.mesh.saved.indices.byteLength)
  const copia=gpu=>[buffers.get(gpu.vb).slice(),buffers.get(gpu.ib).slice()]
  const {count,bytes,groups}=sierra.mesh
  const antes=copia(sierra.mesh)
  assert.equal(antes[0].byteLength+antes[1].byteLength,bytes)
  assert.ok(bytes>2e6)
  const fondo=()=>{
    const list=[]
    for(const item of scene.background)if(item.mesh)list.push(item)
    return list
  }
  for(const medias of [true,false]){
    lost()
    scene.clearViews()
    assert.equal(sierra.mesh,null)
    assert.equal(r.meshCount,0)
    let pasos=0
    const tarde=()=>true
    if(medias){
      // Otro corte con la sierra a medio hacer: se descarta y empieza de nuevo.
      assert.equal(scene.loadSierra(tarde),false)
      assert.ok(scene.sierraJob)
      lost()
      scene.clearViews()
      assert.equal(scene.sierraJob,null)
    }
    while(!scene.loadSierra(tarde)){
      pasos++
      assert.equal(sierra.mesh,null)
      assert.equal(buffers.size,0,'nada llega a la gráfica hasta terminar')
    }
    assert.ok(pasos>3,'la reconstrucción cede el hilo entre tramos')
    const hecha=sierra.mesh,despues=copia(hecha)
    assert.deepEqual(despues[0],antes[0])
    assert.deepEqual(despues[1],antes[1])
    assert.ok(despues[1] instanceof antes[1].constructor)
    assert.deepEqual(hecha.groups,groups)
    assert.deepEqual([hecha.count,hecha.bytes,hecha.saved],[count,bytes,null])
    assert.equal(hecha.generation,r.generation)
    assert.equal(r.savedBytes,respaldo)
    assert.equal(r.meshCount,1)
    assert.equal(r.meshBytes,bytes)
    // Ya hecha, los fotogramas siguientes no la rehacen ni la vuelven a subir.
    assert.equal(scene.loadSierra(tarde),true)
    assert.equal(scene.loadSierra(),true)
    assert.equal(sierra.mesh,hecha)
    assert.equal(scene.sierraJob,null)
    assert.equal(r.meshCount,1)
    assert.equal(buffers.size,2)
    assert.deepEqual(fondo(),[sierra,mar])
  }
  // El mar vuelve desde su copia, como antes.
  r.restoreMesh(mar.mesh)
  assert.equal(r.meshCount,2)
  scene.dropSierra()
  assert.equal(r.meshCount,1)
  assert.deepEqual(fondo(),[mar])
})

test('Por software la sierra se sube como siempre y no se suelta al limpiar las vistas',()=>{
  const subidas=[],libres=[]
  const r={upload(...args){subidas.push(args);return {count:args[0].count}},free:m=>libres.push(m)}
  const scene=new World()
  for(const step of scene.prepare({land:{}},r))if(step?.[0]===62)break
  assert.equal(scene.sierra,null)
  assert.equal(subidas.length,2)
  assert.ok(subidas.every(args=>args.length===1))
  assert.ok(subidas[0][0].faceNormals)
  const [sierra]=scene.background,{mesh}=sierra
  scene.clearViews()
  assert.equal(sierra.mesh,mesh)
  assert.equal(scene.loadSierra(),true)
  assert.equal(scene.sierraJob,null)
  assert.equal(subidas.length,2)
  assert.deepEqual(libres,[])
})
