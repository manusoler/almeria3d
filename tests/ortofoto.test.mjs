import test from 'node:test'
import assert from 'node:assert/strict'
import { Horizon } from '../src/horizon.js'
import { Renderer,textureBytes } from '../src/render.js'
import { Atlas } from '../src/map.js'

const fotos=['noroeste','noreste','suroeste','sureste']
const activo=()=>true
function escena(t,simple=true){
  const previo=Object.getOwnPropertyDescriptor(globalThis,'document')
  t.after(()=>{
    if(previo)Object.defineProperty(globalThis,'document',previo)
    else delete globalThis.document
  })
  const datos=new Uint8ClampedArray([40,90,120,255])
  const capas=[],dibujos=[],libres=[]
  const ctx={
    drawImage(...args){dibujos.push(args)},
    getImageData(...args){
      assert.deepEqual(args,[0,0,2048,2048])
      return {data:datos}
    }
  }
  const canvases=[]
  globalThis.document={createElement(tag){
    assert.equal(tag,'canvas')
    const canvas={getContext(tipo,options){
      assert.equal(tipo,'2d')
      assert.equal(options.willReadFrequently,simple)
      return ctx
    }}
    canvases.push(canvas)
    return canvas
  }}
  const h=new Horizon({buildings:[]},{ctx:simple,setOrtho:image=>capas.push(image),free:m=>libres.push(m)})
  h.sectors[0].mesh='sector anterior'
  return {h,ctx,canvases,datos,capas,dibujos,libres}
}

test('El horizonte por software compone la ortofoto en dos filas y conserva los mismos píxeles',async t=>{
  const {h,capas,canvases,datos,dibujos,libres}=escena(t)
  const turnos=[]
  const pausa=async()=>{
    turnos.push(dibujos.length)
    assert.equal(capas.length,0)
    assert.equal(libres.length,0)
  }
  const preparando=h.setMosaic(fotos,pausa,activo)
  assert.equal(await h.setMosaic(fotos,pausa,activo),false)
  assert.ok(await preparando)
  assert.deepEqual(turnos,[2,4,4])
  assert.deepEqual(dibujos,fotos.map((f,i)=>[f,i%2*1024,(i>>1)*1024,1024,1024]))
  assert.equal(capas[0].bytes,datos)
  assert.equal(canvases[0].width,1)
  assert.equal(h.images,fotos)
  assert.deepEqual(libres,['sector anterior'])
  assert.equal(await h.setMosaic(fotos,pausa,activo),false)
  assert.ok(await h.setMosaic(null,pausa,activo))
  assert.equal(capas[1],null)
})

test('Un cambio de plano o un error de lectura mantienen los sectores y permiten volver a intentar la carga',async t=>{
  const {h,capas,ctx,canvases,dibujos,libres}=escena(t)
  assert.equal(await h.setMosaic(fotos,async()=>{},()=>false),false)
  assert.equal(dibujos.length,2)
  assert.deepEqual([canvases.at(-1).width,canvases.at(-1).height],[1,1])
  const leer=ctx.getImageData
  ctx.getImageData=()=>{throw Error('No hay lienzo')}
  await assert.rejects(h.setMosaic(fotos,async()=>{},activo),/No hay lienzo/)
  assert.deepEqual([canvases.at(-1).width,canvases.at(-1).height],[1,1])
  assert.equal(capas.length,0)
  assert.equal(libres.length,0)
  ctx.getImageData=leer
  assert.ok(await h.setMosaic(fotos,async()=>{},activo))
  assert.equal(capas.length,1)
})

test('Al sustituir las fotos durante la preparación solo se instala el último mosaico',async t=>{
  const {h,capas,canvases}=escena(t)
  const otras=fotos.slice()
  const primera=h.setMosaic(fotos,async()=>{},activo)
  const segunda=h.setMosaic(otras,async()=>{},activo)
  assert.deepEqual(await Promise.all([primera,segunda]),[false,true])
  assert.equal(h.images,otras)
  assert.deepEqual(canvases.map(c=>[c.width,c.height]),[[1,1],[1,1]])
  assert.equal(capas.length,1)
})

function grafica(t,limit=4096){
  const {h,canvases,dibujos}=escena(t,false)
  const uploads=[],storage=[],released=[]
  const gl={
    TEXTURE_2D:10,RGBA8:11,RGBA:12,UNSIGNED_BYTE:13,NO_ERROR:0,
    MAX_TEXTURE_SIZE:14,getParameter(key){assert.equal(key,this.MAX_TEXTURE_SIZE);return limit},
    createTexture:()=>({}),bindTexture(){},texParameteri(){},
    texStorage2D(...args){storage.push(args)},
    texSubImage2D(...args){
      const canvas=args.at(-1)
      uploads.push([...args.slice(0,-1),canvas.width,canvas.height])
    },
    generateMipmap(){this.complete=uploads.length},
    deleteTexture(tex){released.push(tex)},isContextLost:()=>false,getError:()=>0
  }
  h.renderer=Object.assign(Object.create(Renderer.prototype),{
    gl,textureSizes:new Map(),ortho:null
  })
  return {h,gl,storage,uploads,canvases,dibujos,released}
}

test('WebGL sube la ortofoto por cuadrantes y genera todos sus niveles al final',async t=>{
  const {h,gl,storage,uploads,canvases,dibujos,released}=grafica(t)
  assert.ok(await h.setMosaic(fotos,()=>assert.fail('Pausa innecesaria'),activo))
  assert.equal(canvases.length,1)
  assert.deepEqual(storage,[[10,12,11,3072,2048]])
  assert.deepEqual(uploads,fotos.map((_,i)=>[10,0,i%2*1536,(i>>1)*1024,12,13,1536,1024]))
  assert.equal(gl.complete,4)
  assert.deepEqual([canvases[0].width,canvases[0].height],[1,1])
  assert.deepEqual(dibujos,fotos.map(f=>[f,0,0,1536,1024]))
  assert.equal(h.renderer.resources().ortho,textureBytes(3072,2048,true))
  const texture=h.renderer.ortho
  assert.ok(await h.setMosaic(null,async()=>{},activo))
  assert.deepEqual(released,[texture])
  assert.equal(h.renderer.resources().ortho,0)
})

test('Con el atlas ligero o en Estable la ortofoto del terreno ocupa 8 MiB y se rehace al cambiar de perfil',async t=>{
  const {h,storage,uploads,canvases,dibujos}=grafica(t)
  const r=h.renderer
  assert.equal(r.orthoStale,false)
  for(const [capa,ancho,alto,bytes] of [[512,1536,1024,8388604],[256,1536,1024,8388604],[1024,3072,2048,33554428]]){
    r.layerSize=capa
    storage.length=uploads.length=dibujos.length=0
    assert.deepEqual(r.orthoSize(),[ancho,alto])
    // Las fotos no cambian. El horizonte se vacía como tras cambiar el atlas.
    h.images=null
    assert.ok(await h.setMosaic(fotos,()=>assert.fail('Pausa innecesaria'),activo))
    assert.deepEqual(storage,[[10,1+Math.floor(Math.log2(ancho)),11,ancho,alto]])
    assert.deepEqual(uploads,fotos.map((_,i)=>[10,0,i%2*ancho/2,(i>>1)*alto/2,12,13,ancho/2,alto/2]))
    // En los perfiles ligeros cada foto se dibuja a 1536 × 1024, como con
    // el atlas normal, y otro lienzo la reduce a la mitad exacta.
    const doble=capa<=512,grande=canvases.at(doble?-2:-1)
    assert.deepEqual(dibujos,fotos.flatMap(f=>doble?[[f,0,0,1536,1024],[grande,0,0,768,512]]:[[f,0,0,1536,1024]]))
    assert.equal(r.resources().ortho,bytes)
    assert.equal(r.resources().bytes,bytes)
    assert.equal(r.orthoStale,false)
  }
  assert.deepEqual(canvases.map(c=>[c.width,c.height]),Array(5).fill([1,1]))
  // De 1024 a Estable, y solo mientras haya una ortofoto instalada.
  r.layerSize=256
  assert.equal(r.orthoStale,true)
  await h.setMosaic(null,async()=>{},activo)
  assert.equal(r.orthoStale,false)
})

test('Tras un corte con las fotos sueltas, la ortofoto se rehace entera cuando termina la decodificación',async t=>{
  const {h,storage,uploads,dibujos,canvases}=grafica(t)
  const r=h.renderer,sueltas=[...fotos]
  r.layerSize=512
  assert.ok(await h.setMosaic(sueltas,async()=>{},activo))
  // Fuera del mapa se vacía el mismo array, que sigue identificando el mosaico.
  sueltas.length=0
  assert.equal(await h.setMosaic(sueltas,async()=>{},activo),false)
  r.release(true)
  h.images=null
  storage.length=uploads.length=dibujos.length=0
  // Con el contexto recuperado y las fotos aún sin decodificar no se sube nada.
  await assert.rejects(h.setMosaic(sueltas,async()=>{},activo),/decodificada/)
  assert.equal(h.images,null)
  assert.equal(h.loading,null)
  assert.equal(r.ortho,null)
  assert.deepEqual([storage.length,uploads.length,dibujos.length],[0,0,0])
  sueltas.push(...fotos)
  assert.ok(await h.setMosaic(sueltas,async()=>{},activo))
  assert.equal(h.images,sueltas)
  assert.deepEqual(storage,[[10,11,11,1536,1024]])
  assert.deepEqual(uploads,fotos.map((_,i)=>[10,0,i%2*768,(i>>1)*512,12,13,768,512]))
  assert.deepEqual(dibujos.filter((_,i)=>i%2===0),fotos.map(f=>[f,0,0,1536,1024]))
  assert.equal(r.resources().ortho,8388604)
  assert.equal(r.resources().bytes,8388604)
  assert.deepEqual(canvases.map(c=>[c.width,c.height]),Array(4).fill([1,1]))
  // Soltarlas de nuevo no cambia el mosaico instalado.
  sueltas.length=0
  assert.equal(await h.setMosaic(sueltas,async()=>{},activo),false)
})

test('El callejero no pinta la vista aérea mientras las fotos están sin decodificar',()=>{
  const {get}=Object.getOwnPropertyDescriptor(Atlas.prototype,'ortho')
  const fotosSueltas=[]
  assert.equal(get.call({showAerial:true,aerial:fotosSueltas}),false)
  fotosSueltas.push(...fotos)
  assert.equal(get.call({showAerial:true,aerial:fotosSueltas}),true)
  assert.equal(get.call({showAerial:false,aerial:fotosSueltas}),false)
  assert.equal(get.call({showAerial:true,aerial:null}),false)
})

test('Si la nueva ortofoto no cabe, soltar la anterior y la reserva fallida para volver al terreno',async t=>{
  const {h,gl,storage,canvases,released}=grafica(t,2048)
  await h.setMosaic(fotos,async()=>{},activo)
  assert.deepEqual(storage,[[10,12,11,2048,2048]])
  gl.getError=()=>0x0505
  await assert.rejects(h.setMosaic([...fotos],async()=>{},activo),/reservar/)
  assert.equal(h.images,null)
  assert.equal(h.renderer.ortho,null)
  assert.equal(h.renderer.resources().bytes,0)
  assert.equal(new Set(released).size,2)
  assert.deepEqual(canvases.map(c=>[c.width,c.height]),[[1,1],[1,1]])
  gl.getError=()=>0
  assert.ok(await h.setMosaic(fotos,async()=>{},activo))
})
