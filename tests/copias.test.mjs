import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
import { archive, webFiles } from '../tools/servidor.mjs'
import { copias, writeWeb } from '../tools/web.mjs'

test('Las copias comprimidas son deterministas, solo se guardan si ahorran y quedan fuera del manifiesto',async t=>{
  const texto=Buffer.from('const calle="Paseo de Almería";\n'.repeat(300))
  const [br,gz]=copias('recursos/juego-0123456789abcd.js',texto)
  assert.deepEqual([br[0],gz[0]],['.br','.gz'])
  assert.deepEqual(brotliDecompressSync(br[1]),texto)
  assert.deepEqual(gunzipSync(gz[1]),texto)
  // Sin fecha en la cabecera gzip: el mismo contenido da los mismos bytes.
  assert.equal(gz[1].readUInt32LE(4),0)
  assert.deepEqual(copias('recursos/juego-0123456789abcd.js',Buffer.from(texto)),[br,gz])
  assert.ok(br[1].length<gz[1].length && gz[1].length<texto.length/10)
  // Lo ya comprimido, lo que se pide por tramos y el índice no llevan copia.
  let n=1
  const ruido=Buffer.from(Array.from({length:4096},()=>(n=n*48271%2147483647)&255))
  assert.deepEqual(copias('recursos/astc-piedra-0123456789abcd.bin',ruido),[])
  assert.equal(copias('recursos/astc-piedra-0123456789abcd.bin',texto).length,2)
  for(const name of ['index.html','recursos/avisos-0123456789abcd.bin','recursos/ciudad-0123456789abcd.bin',
    'recursos/cielo-0123456789abcd.webp'])assert.deepEqual(copias(name,texto),[])

  const dir=await mkdtemp(join(tmpdir(),'almeria-copias-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const files=webFiles('<body><!--game-scripts--></body>',texto.toString(),
    {cielo:Buffer.from('cielo'),avisos:Buffer.from(texto)},Buffer.from('ciudad'))
  const listar=async()=>(await readdir(join(dir,'dist','recursos'))).sort()
  await writeWeb(dir,files)
  const simples=await listar()
  const sumas=await readFile(join(dir,'dist','SHA256SUMS'),'utf8')
  assert.ok(simples.every(name=>/\.(?:js|bin|webp)$/.test(name)))
  await writeWeb(dir,files,true)
  const juego=simples.find(name=>name.startsWith('juego-'))
  const nuevas=(await listar()).filter(name=>!simples.includes(name))
  assert.ok(nuevas.includes(juego+'.br') && nuevas.includes(juego+'.gz'))
  assert.ok(nuevas.every(name=>/^(?:juego|datos)-[a-f0-9]{14}\.js\.(?:br|gz)$/.test(name)))
  assert.deepEqual(await readFile(join(dir,'dist','recursos',juego+'.gz')),gz[1])
  assert.deepEqual((await readdir(join(dir,'dist'))).sort(),['SHA256SUMS','index.html','recursos'])
  // La rama web y el ZIP se construyen con el manifiesto y la lista original.
  assert.equal(await readFile(join(dir,'dist','SHA256SUMS'),'utf8'),sumas)
  assert.ok(!sumas.includes('.gz') && !sumas.includes('.br'))
  assert.equal(files.size,simples.length+1)
  archive(files)
})
