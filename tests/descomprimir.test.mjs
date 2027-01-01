import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { collect, embedded, embeddedLength, readData } from '../src/data.js'
import { validHeights } from '../src/elevation.js'
import { fixturePBF } from './fixtures.mjs'

setFlagsFromString('--expose-gc')
const gc=runInNewContext('gc')
const turn=()=>new Promise(resolve=>setImmediate(resolve))

// Un lector que entrega copias propias de cada tramo y cuenta, antes de
// dar el siguiente, cuántos bytes de los anteriores siguen vivos. Cada
// lectura espera un turno: un WeakRef retiene su objeto hasta acabar el
// trabajo en curso.
function lector(bytes,size=65536,medir=true){
  let refs=[]
  let pos=0
  const out={peak:0,cancelled:false,
    async read(){
      if(medir){
        await turn()
        gc()
        let live=0
        refs=refs.filter(([ref])=>ref.deref())
        for(const [,n] of refs)live+=n
        out.peak=Math.max(out.peak,live)
      }
      if(pos>=bytes.length)return {done:true}
      const value=bytes.slice(pos,pos+size)
      pos+=value.length
      if(medir)refs.push([new WeakRef(value),value.length])
      return {value,done:false}
    },
    async cancel(){out.cancelled=true}}
  return out
}
// Texto parecido al del plano: números, nombres con tildes y algún
// carácter de tres y de cuatro bytes, que caerá partido entre tramos.
function muestra(n){
  const rows=[]
  for(let i=0;rows.length<n;i++)rows.push('{"name":"Calle Almería nº '+i+' · Ñ€𝄞","points":['+i*.01+','+(-i*7)+']}')
  return Buffer.from('{"roads":['+rows.join(',')+']}')
}

test('Los bytes descomprimidos se escriben en un solo búfer sin retener los tramos',async()=>{
  const original=new Uint8Array(muestra(60000))
  const total=original.length
  assert.ok(total>4*1048576)
  const reader=lector(original)
  const data=await collect(reader,true,165,total)
  assert.equal(data.length,total)
  assert.ok(Buffer.compare(data,original)===0,'La salida es idéntica byte a byte')
  // Antes seguían vivos todos los tramos al reservar la copia unida.
  assert.ok(reader.peak<=4*65536,'Quedan vivos '+reader.peak+' bytes de tramos')
  // Sin pista se conserva el camino anterior, con todos los tramos a la vez.
  const sin=lector(original)
  assert.ok(Buffer.compare(await collect(sin,true,165,0),original)===0)
  assert.ok(sin.peak>=total-2*65536)
})

test('Una pista de tamaño equivocada no altera los bytes',async()=>{
  const original=new Uint8Array(muestra(3000))
  const total=original.length
  for(const hint of [1,65536,65537,total-1,total+1,2*total]){
    const data=await collect(lector(original,4099,false),true,165,hint)
    assert.equal(data.length,total)
    assert.ok(Buffer.compare(data,original)===0,'Pista de '+hint)
  }
  assert.equal((await collect(lector(new Uint8Array(0)),true,165,0)).length,0)
  assert.equal((await collect(lector(new Uint8Array(0)),true,165,9)).length,0)
  const reader=lector(new Uint8Array(3*1048576))
  await assert.rejects(collect(reader,true,2,3*1048576),/demasiado grande/)
  assert.ok(reader.cancelled)
})

test('El texto decodificado por tramos es idéntico al del fichero entero',async()=>{
  const casos=[muestra(300),Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),muestra(50)]),
    Buffer.from([0x61,0xe2,0x82,0xff,0x62,0xf0,0x9d,0x84]),Buffer.alloc(0)]
  for(const bytes of casos)for(const size of [1,2,3,7,65536]){
    const reader=lector(new Uint8Array(bytes),size,false)
    const text=await collect(reader)
    assert.ok(text===await new Blob([bytes]).text(),'Tramos de '+size)
  }
  const grande=new Uint8Array(muestra(30000))
  const reader=lector(grande)
  assert.ok(await collect(reader)===Buffer.from(grande).toString())
  assert.ok(reader.peak<=4*65536,'Quedan vivos '+reader.peak+' bytes de tramos')
})

test('La copia portátil suelta el plano en base64 tras decodificarlo',async t=>{
  t.after(()=>{delete globalThis.ALMERIA_MAP})
  assert.equal(embeddedLength(),0)
  const city=await readData(fixturePBF())
  const json=JSON.stringify(city)
  // Varios miembros gzip: el tamaño final solo describe el último.
  const packed=Buffer.concat([gzipSync(json.slice(0,70000)),gzipSync(json.slice(70000))])
  const b64=packed.toString('base64')
  globalThis.ALMERIA_MAP=b64
  assert.equal(embeddedLength(),b64.length)
  const map=await embedded()
  assert.ok(!('ALMERIA_MAP' in globalThis),'No queda la cadena en el objeto global')
  assert.equal(embeddedLength(),b64.length,'La clave de preferencias conserva la longitud')
  assert.ok(JSON.stringify(map)===json)
  // También se suelta si el plano incluido no se puede leer.
  globalThis.ALMERIA_MAP=gzipSync('{}').toString('base64')
  await assert.rejects(embedded(),/plano compatible/)
  assert.ok(!('ALMERIA_MAP' in globalThis))
})

test('El relieve incluido cambia su cadena por un captador que la reproduce',()=>{
  const GW=2289,GH=1657
  const values=new Array(586*364).fill(0)
  const relieve=cambios=>{
    const bytes=[]
    for(let i=0;i<GW*GH;i++){
      const d=cambios.get(i)
      if(d===undefined)bytes.push(127)
      else if(Array.isArray(d))bytes.push(...d)
      else if(Math.abs(d)<=127)bytes.push(d+127)
      else bytes.push(255,d&255,d>>8&255)
    }
    return Buffer.from(bytes).toString('base64')
  }
  const propia=mdt=>Object.getOwnPropertyDescriptor(mdt,'deltas')
  for(const cambios of [new Map([[5,90],[6,-90]]),new Map([[5,300],[9,-300]]),new Map([[5,300],[6,-200],[9,-100]])]){
    const deltas=relieve(cambios)
    const mdt={source:'MDT05',deltas}
    const antes=JSON.stringify({mdt})
    assert.ok(validHeights({values,mdt}))
    assert.ok(propia(mdt).get,'La cadena ya no está en el plano')
    assert.ok(mdt.deltas===deltas)
    assert.ok(JSON.stringify({mdt})===antes)
    assert.ok(structuredClone(mdt).deltas===deltas)
    assert.ok(validHeights({values,mdt}))
    // El empaquetado de la web la sustituye por null.
    mdt.deltas=null
    assert.equal(propia(mdt).value,null)
    assert.ok(propia(mdt).writable && propia(mdt).enumerable)
  }
  // Una codificación válida pero no canónica no se puede regenerar
  // igual: se conserva tal cual.
  const escape=relieve(new Map([[5,[255,5,0]],[6,-5]]))
  const canon=relieve(new Map([[5,300],[6,-100],[7,-100],[8,-100]]))
  assert.ok(canon.endsWith('=') && !canon.endsWith('=='))
  const bits=canon.slice(0,-2)+String.fromCharCode(canon.charCodeAt(canon.length-2)+1)+'='
  assert.equal(atob(bits),atob(canon))
  for(const deltas of [escape,bits,canon.slice(0,-1),canon.slice(0,-1)+'\n=']){
    const mdt={source:'MDT05',deltas}
    assert.ok(validHeights({values,mdt}))
    assert.equal(propia(mdt).value,deltas)
  }
  const fijo=Object.freeze({source:'MDT05',deltas:canon})
  assert.ok(validHeights({values:values,mdt:fijo}))
  assert.equal(fijo.deltas,canon)
})
