import test from 'node:test'
import assert from 'node:assert/strict'
import { Horizon } from '../src/horizon.js'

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

test('WebGL recibe el lienzo completo antes de liberar la reserva de la ortofoto',async t=>{
  const {h,capas,canvases,dibujos}=escena(t,false)
  h.renderer.setOrtho=image=>{
    assert.deepEqual([image.width,image.height],[3072,2048])
    capas.push(image)
  }
  assert.ok(await h.setMosaic(fotos,()=>assert.fail('Pausa innecesaria'),activo))
  assert.equal(capas[0],canvases[0])
  assert.deepEqual([canvases.at(-1).width,canvases.at(-1).height],[1,1])
  assert.deepEqual(dibujos,fotos.map((f,i)=>[f,i%2*1536,(i>>1)*1024,1536,1024]))
})
