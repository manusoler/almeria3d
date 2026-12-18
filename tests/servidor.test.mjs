import test from 'node:test'
import assert from 'node:assert/strict'
import { inflateRawSync,crc32 } from 'node:zlib'
import { archive,webFiles } from '../tools/servidor.mjs'
import { readFile } from 'node:fs/promises'

// Validate both the directory (used on desktops) and local file headers
// (used by streaming upload panels), including offsets and checksums.
function unzip(buf){
  const files=new Map()
  const end=buf.length-22
  assert.equal(buf.readUInt32LE(end),0x06054b50)
  let i=buf.readUInt32LE(end+16)
  assert.equal(i+buf.readUInt32LE(end+12),end)
  while(i<end){
    assert.equal(buf.readUInt32LE(i),0x02014b50)
    const length=buf.readUInt16LE(i+28)
    const path=buf.subarray(i+46,i+46+length).toString()
    const offset=buf.readUInt32LE(i+42)
    assert.equal(buf.readUInt32LE(offset),0x04034b50)
    assert.equal(buf.subarray(offset+30,offset+30+length).toString(),path)
    const start=offset+30+length
    const raw=buf.subarray(start,start+buf.readUInt32LE(i+20))
    const data=buf.readUInt16LE(i+10)===8?inflateRawSync(raw):raw
    assert.equal(data.length,buf.readUInt32LE(i+24))
    assert.equal(crc32(data),buf.readUInt32LE(i+16))
    assert.equal(crc32(data),buf.readUInt32LE(offset+14))
    files.set(path,data)
    i+=46+length
  }
  assert.equal(files.size,buf.readUInt16LE(end+10))
  return files
}

test('El paquete de alojamiento solo necesita el índice y recursos con rutas relativas',async()=>{
  const arc=await readFile(new URL('../Almeria-servidor.zip',import.meta.url)).catch(()=>null)
  if(arc){
    const files=unzip(arc)
    const html=files.get('index.html').toString()
    const scripts=[...html.matchAll(/<script [^>]*src="([^"]+)"/g)].map(t=>t[1])
    assert.equal(scripts.length,2)
    assert.ok(scripts.every(url=>files.has(url)))
    const config=files.get(scripts[0]).toString()
    for(const f of files.keys()){
      if(f==='index.html'||scripts.includes(f))continue
      assert.match(f,/^recursos\/[a-z0-9_-]+\.(?:webp|bin)$/)
      assert.ok(config.includes('"'+f+'"'))
    }
    assert.ok(html.includes('noindex'))
    assert.ok(!html.includes('src/main.js'))
    assert.ok(!html.includes('codex-clipboard-'))
  }
  const assets={cielo:'data:image/webp;base64,QUJD',avisos:'data:application/octet-stream;base64,QkNJ'}
  const web=app=>webFiles('<body><!--game-scripts--></body>',app,assets,Buffer.from('data'))
  const a=web('console.log(1)'),b=web('console.log(2)')
  const pack=unzip(archive(a))
  assert.deepEqual(pack,a)
  const fixed=[...a.keys()].filter(k=>b.has(k))
  assert.equal(fixed.length,a.size-1)
  assert.ok(fixed.some(k=>k.startsWith('recursos/ciudad-')))
  assert.ok(!a.get('index.html').equals(b.get('index.html')))
  assert.throws(()=>archive(new Map([['../README.md',Buffer.from('X')]])))
  assert.throws(()=>archive(new Map([['.cache/geo/orden.bin',Buffer.from('X')]])))
  assert.throws(()=>webFiles('','',{},null))
})
