import test from 'node:test'
import assert from 'node:assert/strict'
import { inflateRawSync,crc32,gunzipSync,gzipSync } from 'node:zlib'
import { forWeb, makeWeb } from '../tools/web.mjs'
import { readWebData } from '../src/data.js'
import { textures } from '../src/mesh.js'
import { laminas } from '../src/misiones.js'
import { archive,webFiles } from '../tools/servidor.mjs'
import { readFile } from 'node:fs/promises'
import { gamePage } from '../tools/creditos.mjs'

test('La firma y los créditos enlazan al autor y al proyecto, con todos los avisos disponibles sin red',async()=>{
  const page=await gamePage()
  const repository='href="https://github.com/manusoler/almeria3d" target="_blank" rel="noopener noreferrer"'
  const credits=page.match(/<section [^>]*id="credits"[^>]*>([\s\S]*?)<\/section>/)[1]
  assert.ok(credits.includes('href="https://github.com/manusoler"'))
  assert.ok(credits.includes(repository))
  assert.ok(page.match(/<div id="byline">([\s\S]*?)<\/small>/)[1].includes(repository))
  const legal=credits.match(/<pre>([\s\S]*?)<\/pre>/)[1].replaceAll('&lt;','<').replaceAll('&amp;','&')
  for(const file of ['NOTICE','LICENSE','docs/licencia-mediapipe.txt']){
    const text=await readFile(new URL('../'+file,import.meta.url),'utf8')
    assert.equal(legal.split(text).length,2,file)
  }
})

test('Las novedades se abren desde Pausa y Créditos sin cargar las redes durante la partida',async()=>{
  const page=await gamePage()
  for(const [url,cuenta] of [['https://x.com/almeria3d','@almeria3d'],['https://www.instagram.com/almeria3d_game/','@almeria3d_game']]){
    for(const id of ['pause','credits']){
      const panel=page.split('id="'+id+'"')[1].split('</section>')[0]
      const links=[...panel.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter(([,attrs])=>attrs.includes('href="'+url+'"'))
      assert.equal(links.length,1,id+' '+url)
      const [,attrs,contenido]=links[0]
      assert.ok(attrs.includes('target="_blank"') && attrs.includes('rel="noopener noreferrer"'))
      assert.ok(contenido.includes('<strong>'+cuenta+'</strong>'))
    }
    // Los dominios solo aparecen en los enlaces, nunca en recursos de carga automática.
    const dominio=new URL(url).hostname
    assert.ok(!page.replaceAll('href="'+url+'"','').includes('://'+dominio+'/'))
  }
})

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
    if(config.includes('ALMERIA_LIGHT=')){
      const resource=prefix=>files.get([...files.keys()].find(name=>name.startsWith('recursos/'+prefix+'-')))
      const map=await readWebData(resource('ciudad'),resource('relieve'))
      if(resource('relieve')){
        assert.ok(html.includes('href="recursos/relieve-'))
        await assert.rejects(readWebData(resource('ciudad'),null),/Relieve/)
        await assert.rejects(readWebData(resource('ciudad'),gzipSync('truncado')),/Relieve/)
      }
      const original=JSON.parse(gunzipSync(await readFile(new URL('../assets/almeria.json.gz',import.meta.url))))
      if(original.aerial)map.aerial=JSON.parse(gunzipSync(resource('vista')))
      assert.ok(JSON.stringify(map)===JSON.stringify(original),'El plano completo es idéntico al de la versión portátil')
      const images=[...files.keys()].filter(k=>k.endsWith('.webp'))
        .map(k=>k.replace(/^recursos\/|-[a-f0-9]+\.webp$/g,''))
      assert.deepEqual(images.sort(),['cielo',...laminas,...textures,...textures.map(k=>'movil-'+k)].sort())
      // La interfaz usa láminas rectangulares, comunes a ambas resoluciones.
      for(const nombre of laminas){
        assert.deepEqual(resource(nombre),await readFile(new URL('../assets/'+nombre+'.webp',import.meta.url)))
      }
      assert.ok(html.includes('rel="preload" as="fetch"'))
    }
    assert.ok(!html.includes('noindex'))
    assert.ok(html.includes('<link rel="canonical" href="https://almeria3d.es/">'))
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

test('La web reutiliza las dos resoluciones preparadas para el juego y conserva sus bytes',()=>{
  const images={normal:{cielo:Buffer.from('cielo'),piedra:Buffer.from('alta'),avisos:Buffer.from('voz')},
    light:{piedra:Buffer.from('baja')}}
  const map=gzipSync(JSON.stringify({roads:[],buildings:[],areas:[]}))
  const plantilla='<body><!--game-scripts--></body>'
  const archivos=makeWeb(plantilla,'const juego=true',images,map)
  for(const [prefijo,bytes] of [['cielo',images.normal.cielo],['piedra',images.normal.piedra],
    ['movil-piedra',images.light.piedra],['avisos',images.normal.avisos]]){
    const rutas=[...archivos.keys()].filter(k=>k.startsWith('recursos/'+prefijo+'-'))
    assert.equal(rutas.length,1)
    assert.deepEqual(archivos.get(rutas[0]),bytes)
  }
  assert.throws(()=>makeWeb(plantilla,'',images,null),/Falta el mapa/)
})

test('El mapa ligero conserva la precisión y deja las ortofotos para cuando se necesiten',()=>{
  const data={buildings:[{points:[[11.25,-2.5],[11.5,-2.5],[11.5,-1.5]]}],
    areas:[],roads:[{points:[[.12345677,1],[1,1]]}],aerial:['imagen']}
  const {city,aerial}=forWeb(gzipSync(JSON.stringify(data)))
  const map=JSON.parse(gunzipSync(city))
  assert.equal(map.web,1)
  assert.equal(map.aerial,undefined)
  assert.deepEqual(map.buildings[0].points,[1125,-250,25,0,0,100])
  assert.deepEqual(map.roads[0].points,data.roads[0].points)
  assert.deepEqual(JSON.parse(gunzipSync(aerial)),data.aerial)
})

test('La web deja la plantilla fuera del arranque y la pide al guardar una copia del juego',async()=>{
  const plantilla='<head><style>b{color:red}</style></head><body><!--game-scripts--></body>'
  const archivos=webFiles(plantilla,'const juego=true',{cielo:Buffer.from('cielo')},Buffer.from('mapa'))
  const ruta=nombre=>[...archivos.keys()].find(k=>k.startsWith('recursos/'+nombre+'-'))
  const datos=archivos.get(ruta('datos')).toString()
  assert.ok(!datos.includes('color:red') && !datos.includes('ALMERIA_TEMPLATE='))
  assert.match(ruta('plantilla'),/^recursos\/plantilla-[0-9a-f]{14}\.bin$/)
  assert.ok(datos.includes('ALMERIA_TEMPLATE_URL="'+ruta('plantilla')+'"'))
  assert.equal(archivos.get(ruta('plantilla')).toString(),plantilla)

  const nombres=['ALMERIA_FILES','ALMERIA_MAP_URL','ALMERIA_TEMPLATE','ALMERIA_TEMPLATE_URL','document','fetch']
  const antes=nombres.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  const pedidos=[]
  let red=true
  try{
    Object.assign(globalThis,{ALMERIA_FILES:{cielo:ruta('cielo')},ALMERIA_MAP_URL:ruta('ciudad'),ALMERIA_TEMPLATE_URL:ruta('plantilla')})
    delete globalThis.ALMERIA_TEMPLATE
    globalThis.document={getElementById:()=>({src:ruta('juego')})}
    globalThis.fetch=async url=>{
      pedidos.push(url)
      if(!red && url===ruta('plantilla'))throw new TypeError('Sin conexión')
      return new Response(archivos.get(url))
    }
    const {portableGame}=await import('../src/pack.js')
    red=false
    await assert.rejects(portableGame({roads:[]}),/Sin conexión/)
    assert.equal(globalThis.ALMERIA_TEMPLATE,undefined)
    red=true
    const copia=await (await portableGame({roads:[]})).text()
    assert.ok(copia.includes('color:red') && copia.includes('const juego=true'))
    // La copia portátil lleva la plantilla dentro para volver a exportarse.
    assert.ok(copia.includes('globalThis.ALMERIA_TEMPLATE='))
    // La segunda copia ya no la pide: sirve aunque se haya perdido la red.
    red=false
    assert.equal(await (await portableGame({roads:[]})).text(),copia)
    assert.equal(pedidos.filter(url=>url===ruta('plantilla')).length,2)
  }finally{
    for(const [k,d] of antes){
      if(d)Object.defineProperty(globalThis,k,d)
      else delete globalThis[k]
    }
  }
})
