import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { textures } from '../src/mesh.js'
import { astcBytes, astcFormat, readAstc } from '../src/astc.js'
import { webFiles } from '../tools/servidor.mjs'

const asset=name=>readFile(new URL('../assets/'+name,import.meta.url))

test('Cada textura tiene sus niveles ASTC al día con la imagen WebP',async()=>{
  for(const name of textures){
    const hash=createHash('sha256').update(await asset(name+'.webp')).digest().subarray(0,8)
    const file=readAstc(await asset('astc/'+name+'.astc'))
    assert.deepEqual([file.top,file.levels.length,file.block],[512,10,6],name)
    assert.equal(file.levels.at(-1).data.length,16)
    // Si falla, regenerar con «node tools/astc.mjs nombre».
    assert.deepEqual(Buffer.from(file.source),hash,name+' no coincide con su WebP')
  }
})

test('El lector rechaza ficheros cortados y bloques que WebGL no admite',()=>{
  const file=(block,levels,extra=0)=>{
    const bytes=new Uint8Array(16+astcBytes(8,block)*levels+extra)
    bytes.set([65,84,67,49,block,3,levels,1])
    return bytes
  }
  assert.equal(astcBytes(512,6),86*86*16)
  assert.equal(astcFormat(6),0x93B4)
  assert.equal(readAstc(file(8,1)).alpha,true)
  assert.throws(()=>readAstc(file(8,1,1)),/incompleta/)
  assert.throws(()=>readAstc(file(7,1)),/incompleta/)
  assert.throws(()=>readAstc(new Uint8Array(20)),/no reconocida/)
})

test('La web publica las capas comprimidas con extensión .bin y su huella',()=>{
  const entries=webFiles('<head></head><!--game-scripts-->','',{},Buffer.from('m'),{astc:{asfalto:Buffer.from('a')}})
  const manifest=[...entries].find(([path])=>/datos-.*\.js$/.test(path))[1].toString()
  const [,paths]=/ALMERIA_ASTC=(\{.*?\});/.exec(manifest)
  const {asfalto}=JSON.parse(paths)
  assert.match(asfalto,/^recursos\/astc-asfalto-[0-9a-f]{14}\.bin$/)
  assert.equal(entries.get(asfalto).toString(),'a')
})
