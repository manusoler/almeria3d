import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { readOSM, project, unproject, streetKey, isCity, addWay, emptyMap, roadFromTags, fetchOSM } from '../src/geo.js'
import { readData, downloadCity } from '../src/data.js'
import { readPBF, provinceURL } from '../src/pbf.js'
import { fixturePBF } from './fixtures.mjs'
import { embedMap } from '../tools/embed.mjs'
import { nearRing, nearest } from '../src/math.js'

test('Projection preserves centimetres, axes and diacritics in street search',()=>{
  assert.deepEqual(project(36.84,-2.464),[0,0])
  for(const [x,z] of [[-3341,-2580],[6310,1550],[117.4,-705.08]]) {
    const [u,v]=project(...unproject(x,z))
    assert.ok(Math.hypot(u-x,v-z)<.01)
  }
  assert.equal(streetKey('  Rambla de ALMERÍA  '),'rambla de almeria')
})
test('Way attributes and one-way reversal',()=>{
  const way=roadFromTags({highway:'secondary',name:'A',oneway:'-1',width:'8,1',lanes:2},[[2,1],[7,4]])
  assert.equal(way.width,8.1)
  assert.ok(way.oneway && way.major)
  assert.deepEqual(way.points,[[7,4],[2,1]])
  assert.equal(roadFromTags({highway:'steps'},way.points).foot,true)
  assert.equal(roadFromTags({highway:'construction'},way.points),undefined)
  assert.equal(roadFromTags({highway:'pedestrian'},way.points).foot,true)
})
test('OSM JSON works with both node refs and inline geometry',()=>{
  const a={lat:36.84,lon:-2.464},b={lat:36.8401,lon:-2.463}
  const data=readOSM({elements:[
    {type:'node',id:1,...a,tags:{natural:'tree'}},
    {type:'node',id:2,...b,tags:{highway:'traffic_signals'}},
    {type:'way',tags:{highway:'primary'},nodes:[1,2]},
    {type:'way',tags:{highway:'footway'},geometry:[a,b]},
    {type:'way',tags:{highway:'residential'},nodes:[1,3,2]},
    {type:'way',tags:{building:'yes','building:levels':6},geometry:[a,b,{lat:36.8399,lon:-2.463},a]}
  ]})
  assert.equal(data.roads.length,2)
  assert.deepEqual(data.roads[1].points,data.roads[0].points)
  assert.equal(data.buildings.length,1);assert.ok(Math.abs(data.buildings[0].height-18.6)<.01)
  assert.deepEqual(data.trees,[[0,0]])
  assert.equal(data.crossings[0][2],1)
  assert.throws(()=>readOSM({elements:[],remark:'timeout'}))
})
test('Projection importer retains beaches, greenery and rail',()=>{
  const map=emptyMap('osm'),ring=[[0,0],[40,0],[40,30],[0,30],[0,0]]
  for(const tags of [{natural:'beach'},{leisure:'park'},{highway:'pedestrian',area:'yes'},{railway:'rail'},{natural:'coastline'}])addWay(map,tags,ring)
  assert.deepEqual(map.areas.map(a=>a.kind),['sand','park','plaza'])
  assert.equal(map.coast.length,1);assert.equal(map.rail.length,1)
  assert.equal(map.roads.length,0)
})
for(const compressed of [false,true])test('OSM PBF '+(compressed?'zlib':'raw')+' with 64-bit IDs, signed offsets, dense tags and buildings',async()=>{
  const file=fixturePBF({compressed})
  let value=0
  const city=await readData(file,{progress:v=>{value=v}})
  assert.equal(value,1)
  assert.equal(city.date,'2024-01-01')
  assert.equal(city.trees.length,2)
  assert.equal(city.crossings.length,1)
  assert.equal(city.buildings[0].height,12.4)
  assert.equal(city.roads.length,420)
  assert.equal(city.roads[2].name,'Calle de prueba')
  assert.equal(city.roads[2].points[0][1],1533)
  assert.ok(isCity(city))
  const json=JSON.stringify(city)
  assert.equal((await readData(gzipSync(json))).roads.length,420)
  assert.equal((await readData(Buffer.from(json))).roads.length,420)
  const src='<script id="map-data">globalThis.ALMERIA_MAP=""</script>'
  const packed=embedMap(src,gzipSync(json))
  assert.equal(embedMap(packed,Buffer.alloc(0)),src)
})
test('Incomplete files and interrupted downloads fail cleanly',async()=>{
  const pbf=fixturePBF()
  await assert.rejects(readPBF(pbf.subarray(0,pbf.length-7)))
  await assert.rejects(readData(fixturePBF({rows:5})))
  await assert.rejects(readData(Buffer.from('{"version":3,"roads":[]}')))
  await assert.rejects(fetchOSM(null,async()=>new Response('error',{status:429})))
  const ctl=new AbortController()
  let calls=0
  const city=await downloadCity({signal:ctl.signal,fetcher:async url=>{
    calls++
    if(calls===1)return new Response('busy',{status:503})
    assert.equal(url,provinceURL)
    return new Response(pbf)
  }})
  assert.equal(calls,2);assert.ok(isCity(city))
  ctl.abort()
  await assert.rejects(readPBF(pbf,{signal:ctl.signal}))
})

test('HGT elevation uses big-endian signed samples and the correct reference tile',async()=>{
  const {decodeHeights,heightAt,validHeights}=await import('../src/elevation.js')
  const side=1201,terrain=Buffer.alloc(side*side*2)
  for(let y=0;y<side;y++)for(let x=0;x<side;x++)terrain.writeInt16BE(y+x-490,(y*side+x)*2)
  const heights=await decodeHeights(gzipSync(terrain))
  assert.ok(validHeights(heights))
  assert.ok(Math.abs(heightAt(heights,0,0)-345)<1)
  await assert.rejects(decodeHeights(new Uint8Array(100)))
})

test('A road crossing the edge is clipped, missing node references remain gaps',async()=>{
  const {lineParts,EXTENT:[west,north,east,south]}=await import('../src/geo.js')
  const h=lineParts([[west-1480,20],[east+1140,20]],0)
  assert.deepEqual(h,[[[west,20],[east,20]]])
  assert.deepEqual(lineParts([[0,15],[0,north-180],null,[0,0],[0,south+200]],0),
    [[[0,15],[0,north]],[[0,0],[0,south]]])
  assert.deepEqual(lineParts([[east+50,0],[east+70,0]],0),[])
})
test('Unsupported areas, unbounded heights and malformed roads are rejected on import',async()=>{
  const from=await readPBF(fixturePBF())
  for(const change of [
    m=>m.areas.push({points:m.buildings[0].points,kind:'__proto__'}),
    m=>m.buildings[0].height=100000,
    m=>m.roads[1].lanes=9999999,
    m=>m.roads[4].points[0][1]=null,
    m=>m.roads[2].name={}
  ]){
    const map=structuredClone(from)
    change(map)
    await assert.rejects(readData(Buffer.from(JSON.stringify(map))))
  }
})

test('OSM XML and gzipped XML accept attribute order, comments, escaped names and decimal entities',async()=>{
  const {readXML}=await import('../src/osm-xml.js')
  const rows=Array.from({length:380},(_,i)=>'<way id="'+(i+5)+'"><nd ref="1"/><nd ref="2"/><nd ref="3"/><tag k="highway" v="residential"/><tag v="Calle &amp; Almer&#237;a &gt; Sur" k="name"/></way>').join('')
  const xml='<?xml version="1.0" encoding="UTF-8"?><osm version="0.6"><!-- road -->'+rows+
    '<node id="1" lat="36.851" lon="-2.464"/><node id="2" lat="36.84" lon="-2.464">'+
    '<tag k="natural" v="tree"/></node><node id="3" lat="36.826" lon="-2.452"/></osm>'
  for(const file of [Buffer.from(xml),gzipSync(xml)]){
    const map=await readData(file)
    assert.equal(map.roads.length,380)
    assert.equal(map.roads[1].name,'Calle & Almería > Sur')
    assert.deepEqual(map.trees,[[0,0]])
  }
  assert.throws(()=>readXML('<osm><node id="45"></way></osm>'))
  assert.throws(()=>readXML('<!DOCTYPE osm><osm></osm>'))
  assert.throws(()=>readXML('<html>Test</html>'))
  assert.throws(()=>readXML(xml.slice(0,-6)))
})
test('Portable HTML preserves code and assets, including a compressed map without rendering any imported markup',async()=>{
  const {assemble,compressedMap}=await import('../src/pack.js')
  const city=await readPBF(fixturePBF())
  city.roads[0].name='Calle </script><test>'
  const bytes=await compressedMap(city)
  const tpl='<!DOCTYPE html><body><!--game-scripts--></body>'
  const html=assemble(tpl,{cielo:'data:image/webp;base64,AAAA'},'const s="</script>"',bytes)
  assert.equal(html.match(/<script id/g).length,3)
  assert.equal(html.match(/<\/script>/g).length,3)
  assert.ok(!html.includes('<test>'))
  const from=await readData(Buffer.from(bytes,'base64'))
  assert.equal(from.roads[0].name,city.roads[0].name)
  assert.throws(()=>assemble(tpl,{},'','<invalid>'))
})

test('El mapa se cambia en la copia portátil por bloques y en las copias anteriores',async()=>{
  const {assemble,hasBundledMap,replaceMap}=await import('../src/pack.js')
  const template='<!doctype html><body><!--game-scripts--></body>'
  const bytes=Buffer.alloc(589833,207)
  const classic='<script id="map-data">globalThis.ALMERIA_MAP=""</script>'
  const newFile=assemble(template,{imagen:'data:image/webp;base64,AAAA'},'const real=true')
  for(const empty of [newFile,classic]){
    assert.equal(hasBundledMap(empty),false)
    const full=embedMap(empty,bytes)
    assert.ok(hasBundledMap(full))
    assert.equal(replaceMap(full,bytes.toString('base64')),full)
    assert.equal(embedMap(full,Buffer.alloc(0)),empty)
    assert.equal(replaceMap(full,'</script>'),null)
    assert.equal(hasBundledMap(full.slice(0,100)),false)
    assert.throws(()=>embedMap(full.slice(0,100),bytes),/Compila primero/)
    const next=embedMap(full,Buffer.from('plano nuevo'))
    assert.equal(next,embedMap(empty,Buffer.from('plano nuevo')))
  }
  const full=embedMap(newFile,bytes)
  const map=full.match(/<template id="map-file">(.+?)<\/template>/)[1]
  const blocks=[...map.matchAll(/<span>([^<]+)<\/span>/g)].map(m=>m[1])
  assert.ok(blocks.length>1)
  assert.deepEqual(Buffer.from(blocks.join(''),'base64'),bytes)
  assert.equal(hasBundledMap(full.replace(blocks[0],'trozo con espacios')),false)
})

test('Las direcciones de las imágenes se incorporan a la copia como texto inerte',async()=>{
  const {assemble}=await import('../src/pack.js')
  const tpl='<!doctype html><body><!--game-scripts--></body>'
  const files={cielo:'data:image/webp;base64,QUJD','</script><img src=x>':'café & </span><script>prueba()</script>'}
  const html=assemble(tpl,files,'const s="</script>"')
  assert.equal(html.match(/<script id/g).length,3)
  assert.equal(html.match(/<\/script>/g).length,3)
  assert.ok(!html.includes('<img src=x>'))
  assert.ok(!html.includes('<script>prueba()'))
  assert.ok(html.includes('café &amp; &lt;/span>&lt;script>prueba()&lt;/script>'))
  assert.ok(html.includes('<span>data:image/webp;base64,QUJD</span>'))
  assert.ok(!html.slice(html.indexOf('<script id="game-assets">')).includes('QUJD'))
})

test('Place aliases, accents, common abbreviations and district names resolve in the map',async()=>{
  const {terms,landmarksFor}=await import('../src/search.js')
  const requests=[
    ['campo de fútbol de Los Molinos','Campo Constantino Cortés · Los Molinos'],
    ['Los Molinos','Los Molinos · Plaza de Fátima'],['Mercado de Regiones','Regiones Devastadas · Plaza de San Isidro'],
    ['El Diezmo','El Diezmo · Castillo del Diezmo'],['instituo bahia','IES Bahía de Almería'],
    ['campo de fútbol','Estadio de los Juegos Mediterráneos'],['U.D. Almería','Estadio de los Juegos Mediterráneos'],
    ['Ayuntamiento','Plaza Vieja'],['Plaza de la Constitución','Plaza Vieja'],
    ['auditorio municipal','Auditorio Maestro Padilla'],['el auditorio','Auditorio Maestro Padilla'],
    ['plaza de la catedral','Catedral de la Encarnación'],['Avda. del Mediterráneo 244','Carrefour Almería'],
    ['carrefour','Carrefour Almería'],['juan rojas','Estadio Juan Rojas'],['El Zapillo','El Zapillo'],
    ['estación de tren','Estación de ferrocarril'],['Casa de las mariposas','Puerta de Purchena']
  ]
  for(const [text,expected] of requests)assert.equal(landmarksFor(terms(text))[0]?.name,expected,text)
  assert.deepEqual(terms('C/ de las Flores'),['calle','flores'])
})

test('El lugar que empieza por lo escrito o lo contiene como palabra va antes que sus planes',async()=>{
  const {terms,landmarksFor,lugarPrincipal}=await import('../src/search.js')
  const principales=texto=>{
    const consulta=terms(texto).join(' '),lista=landmarksFor(terms(texto))
    // El mapa inserta los planes tras el último lugar principal.
    let corte=0
    lista.forEach((item,i)=>{if(lugarPrincipal(item,consulta))corte=i+1})
    return lista.slice(0,corte).map(item=>item.name)
  }
  assert.deepEqual(principales('catedral'),['Catedral de la Encarnación'])
  assert.equal(principales('CATEDRAL de la encarnacion')[0],'Catedral de la Encarnación')
  assert.equal(principales('playa')[0],'Playa del Zapillo')
  assert.equal(principales('alcaz')[0],'Alcazaba')
  assert.equal(principales('estadio')[0],'Estadio de los Juegos Mediterráneos')
  assert.ok(principales('estadio').includes('Estadio Juan Rojas'))
  assert.ok(principales('zapillo').includes('Playa del Zapillo'))
  const lugar={id:1,name:'Playa del Zapillo'}
  assert.ok(lugarPrincipal(lugar,'playa') && lugarPrincipal(lugar,'zapillo') && lugarPrincipal(lugar,'playa zap'))
  // Un trozo en mitad de una palabra, un barrio o un rincón sin ficha
  // propia no adelantan a los planes.
  assert.ok(!lugarPrincipal(lugar,'apillo') && !lugarPrincipal(lugar,'') && !lugarPrincipal({name:'Playa del Zapillo'},'playa'))
  assert.ok(!lugarPrincipal({name:'El Zapillo',district:true},'zapillo'))
})

test('Surface car parks are paved, underground polygons remain invisible',()=>{
  const map=emptyMap('osm'),pts=[[1,1],[25,1],[25,22],[1,22],[1,1]]
  for(const parking of ['underground','surface','multi-storey'])addWay(map,{amenity:'parking',parking},pts)
  assert.deepEqual(map.areas,[{points:pts.slice(0,-1),kind:'parking'}])
})

test('Unfiltered XML and PBF keep factories and houses out of the park layer',()=>{
  const map=emptyMap('osm'), poly=[[8,7],[0,20],[20,10],[8,7]]
  for(const landuse of ['residential','industrial','commercial','retail','railway'])addWay(map,{landuse},poly)
  addWay(map,{leisure:'sports_centre'},poly)
  assert.equal(map.areas.length,0)
  for(const landuse of ['grass','forest','orchard'])addWay(map,{landuse},poly)
  assert.equal(map.areas.length,3)
  assert.ok(map.areas.every(a=>a.kind==='park'))
})

test('PNOA requests use a fixed, gap-free latitude-first grid and reject error pages',async()=>{
  const {coverage,fetchAerial,validAerial,checkJpeg,width,height}=await import('../src/aerial.js')
  const {EXTENT}=await import('../src/geo.js')
  const seen=[]
  const jpeg=Uint8Array.of(255,216,255,224,0,5,0,0,0,255,192,0,11,8,height>>8,height&255,width>>8,width&255,1,1,17,0,255,218,0,8,1,1,0,0,63,0,255,217)
  assert.ok(checkJpeg(jpeg))
  const fetcher=async url=>{
    const params=new URL(url).searchParams
    const [south,west,north,east]=params.get('BBOX').split(',').map(Number)
    const {x,z,w,h}=coverage[seen.length]
    assert.deepEqual(project(south,west),[x,z+h])
    assert.deepEqual(project(north,east),[x+w,z])
    seen.push(url)
    return new Response(jpeg)
  }
  const tiles=await fetchAerial(undefined,fetcher)
  assert.equal(coverage[0].x,EXTENT[0])
  assert.equal(coverage[3].z+coverage[3].h,EXTENT[3])
  assert.ok(validAerial(tiles))
  assert.equal(new Set(seen).size,4)
  assert.ok(!validAerial([...tiles.slice(0,3),'data:image/svg+xml,bad']))
  await assert.rejects(fetchAerial(undefined,async()=>new Response('<ServiceException/>')))
  await assert.rejects(fetchAerial(AbortSignal.abort(),fetcher))
  assert.equal(seen.length,4)
})

test('PBF building multipolygon reuses an outer way without drawing over its courtyard',async()=>{
  const {buildings}=await readData(fixturePBF({courtyard:true}))
  assert.equal(buildings.length,1)
  assert.equal(buildings[0].height,12.4)
  assert.equal(buildings[0].type,'apartments')
  assert.deepEqual(buildings[0].holes,[[[-17,20],[-17,25],[-13,25],[-13,20]]])
})
test('Split and reversed relation members form a courtyard in XML and geometry JSON',async()=>{
  const {readXML}=await import('../src/osm-xml.js')
  const points=[[0,0],[20,0],[20,20],[0,20],[5,5],[15,5],[15,15],[5,15]]
  const geom=points.map(p=>{const [lat,lon]=unproject(...p);return {lat,lon}})
  const parts=[[0,1,2],[0,3,2],[4,5,6,7,4]]
  const tags={building:'school',type:'multipolygon'}
  const members=parts.map((p,i)=>({type:'way',ref:i+10,role:i===2?'inner':'outer',geometry:p.map(j=>geom[j])}))
  const osm=readOSM({elements:[{type:'relation',tags,members}]})
  const xml='<osm>'+geom.map((p,i)=>'<node id="'+i+'" lat="'+p.lat+'" lon="'+p.lon+'"/>').join('')+
    parts.map((p,i)=>'<way id="'+(i+10)+'">'+p.map(j=>'<nd ref="'+j+'"/>').join('')+'</way>').join('')+
    '<relation id="1">'+members.map(m=>'<member type="way" ref="'+m.ref+'" role="'+m.role+'"/>').join('')+
    '<tag k="building" v="school"/><tag k="type" v="multipolygon"/></relation></osm>'
  const {buildings}=readXML(xml)
  assert.equal(buildings.length,1)
  assert.deepEqual(osm.buildings,buildings)
  assert.equal(buildings[0].points.length,4)
  assert.deepEqual(buildings[0].holes,[points.slice(4)])
  const open=readOSM({elements:[{type:'relation',tags,members:members.slice(1)}]})
  assert.equal(open.buildings.length,0)
})

test('Map reader also works where Workers are unavailable and honours cancellation',async()=>{
  const {parseCity}=await import('../src/parse.js')
  const file=new Blob([fixturePBF()])
  const result=await parseCity(file)
  assert.equal(result.roads.length,420)
  const ctl=new AbortController()
  ctl.abort()
  await assert.rejects(parseCity(file,{signal:ctl.signal}))
  let n=0
  const map=await downloadCity({parser:parseCity,fetcher:async()=>new Response(n++?file:'{"remark":"timeout"}')})
  assert.equal(n,2)
  assert.equal(map.roads.length,420)
})

test('El cauce importado sigue los nodos del Andarax sin extrapolar tramos ausentes',async()=>{
  const {emptyMap,addWay}=await import('../src/geo.js')
  const {Channel}=await import('../src/channel.js')
  const map=emptyMap('osm')
  addWay(map,{waterway:'river',name:'Río Andarax'},[[3500,100],[3470,200],[3420,310]])
  addWay(map,{waterway:'river',name:'Río de prueba'},[[3700,300],[3720,620]])
  const channel=new Channel(map.river)
  assert.equal(channel.center(150),3485)
  assert.equal(channel.center(393),0)
  assert.equal(channel.center(1693),0)
  assert.ok(channel.edge(3470,200)<-50)
  assert.ok(channel.outlines[0].length>40)
})

test('Una consulta urbana lenta da paso al PBF y comunica los bytes recibidos',async()=>{
  const bytes=fixturePBF()
  let cancelled=0,steps=[]
  const map=await downloadCity({urbanTimeout:10,progress:(value,transfer)=>steps.push({value,transfer}),
    fetcher:(url,{signal})=>{
      if(url===provinceURL)return Promise.resolve(new Response(bytes))
      return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>{cancelled++;reject(signal.reason)},{once:true}))
    }})
  assert.equal(cancelled,1)
  assert.equal(map.roads.length,420)
  const final=steps.find(s=>s.transfer?.done)
  assert.equal(final.transfer.source,'OSM France')
  assert.equal(final.transfer.bytes,bytes.length)
  assert.equal(steps.at(-1).value,1)
})

test('Cancelar con la transferencia abierta detiene el flujo sin iniciar otro servidor',async()=>{
  const ctl=new AbortController()
  let cancelled=0,count=0
  const p=downloadCity({signal:ctl.signal,fetcher:async()=>{
    count++
    return new Response(new ReadableStream({
      start(c){c.enqueue(new Uint8Array(600000))},
      cancel(){cancelled++}
    }))
  },progress:(v,f)=>{if(f?.bytes>0)ctl.abort()}})
  await assert.rejects(p)
  assert.equal(count,1)
  assert.equal(cancelled,1)
  const {receiveMap,maxExtract}=await import('../src/retrieve.js')
  await assert.rejects(receiveMap(new Response('x',{headers:{'content-length':String(maxExtract+80)}})),/165 MB/)
})

import { volumes, roofRise } from '../src/volumes.js'

test('building parts occupy their own levels without duplicating a complete envelope',()=>{
  const geometry=(x,w)=>[[x,0],[x+w,0],[x+w,12],[x,12],[x,0]].map(p=>{
    const [lat,lon]=unproject(...p)
    return {lat,lon}
  })
  const data=readOSM({elements:[
    {type:'way',id:10,tags:{building:'school',name:'Colegio'},geometry:geometry(0,20)},
    {type:'way',id:11,tags:{'building:part':'yes','building:levels':2},geometry:geometry(0,13)},
    {type:'relation',id:20,tags:{type:'multipolygon','building:part':'yes','building:levels':5,'roof:shape':'hipped','roof:height':'1,8'},
      members:[{type:'way',role:'outer',ref:15,geometry:geometry(13,7)}]},
    {type:'way',id:12,tags:{'building:part':'yes','building:levels':5,'building:min_level':3},geometry:geometry(30,8)},
    {type:'way',id:13,tags:{building:'parking',location:'underground'},geometry:geometry(100,30)}
  ]})
  assert.equal(data.buildings.length,4)
  const resolved=volumes(data.buildings).sort((a,b)=>a.points[0][0]-b.points[0][0])
  assert.equal(resolved.length,3)
  assert.equal(resolved[0].name,'Colegio')
  assert.equal(resolved[0].height,6.2)
  assert.equal(resolved[1].type,'school')
  assert.equal(resolved[1].height,17.3)
  assert.equal(roofRise(resolved[1],resolved[1].height),1.8)
  assert.ok(Math.abs(resolved[2].minHeight-9.3)<1e-6)
  assert.equal(data.buildings[1].name,'')
})

test('partial towers start above the storefront, without filling a courtyard',()=>{
  const outline={type:'retail',height:6,points:[[0,0],[40,0],[40,30],[0,30]],holes:[[[10,10],[35,10],[35,20],[10,20]]]}
  const partial={type:'yes',part:true,height:22,points:[[0,0],[9,0],[9,12],[0,12]]}
  const annex={type:'shed',part:true,height:3,points:[[15,12],[29,12],[29,18],[15,18]]}
  const result=volumes([outline,partial,annex])
  assert.equal(result.length,3)
  assert.equal(result.find(p=>p.height===22).minHeight,6)
  assert.equal(result.find(p=>p.type==='shed').minHeight,undefined)
  assert.equal(roofRise({...partial,roof:'gabled',points:[[0,0],[1,1],[9,0],[0,3]]},8),0)
})

test('Los volúmenes respetan el margen estricto de 33 cm junto a la fachada',()=>{
  const solar={type:'retail',height:6,points:[[0,0],[24,0],[24,35],[0,35]]}
  const torre=d=>({type:'yes',part:true,height:19,points:[[-d,8],[6,8],[6,16],[-d,16]]})
  const base=d=>volumes([solar,torre(d)]).find(p=>p.part).minHeight
  assert.equal(base(.33-1e-10),6)
  assert.equal(base(.33),undefined)
  assert.equal(base(.33+1e-10),undefined)
})

test('La distancia al contorno incluye el último lado, las esquinas y los vértices repetidos',()=>{
  const ring=[[0,0],[8,0],[6,5],[6,5],[0,15]]
  for(const [x,z] of [[-.25,9],[7,2.5],[1,1],[9,-1],[6,5],[-5,15],[0,0],[5.3,7.29]]){
    const d=Math.min(...ring.map((a,i)=>nearest(x,z,a,ring[(i+1)%ring.length]).d))
    for(const r of [0,.33,1.2,d,d+1e-10,Math.max(0,d-1e-10)])
      assert.equal(nearRing(ring,x,z,r),d<r)
  }
})

test('Parking, speed and cycle tags follow the stored direction of travel',()=>{
  const p=[[8,4],[12,7]]
  const r=roadFromTags({highway:'secondary',maxspeed:'30','cycleway:right':'track','parking:both':'no',
    'parking:left':'lane',oneway:'-1'},p)
  assert.deepEqual(r.kerbs,[-1,1])
  assert.deepEqual(r.cycle,[true,false])
  assert.equal(r.limit,30)
  assert.deepEqual(r.points,[[12,7],[8,4]])
  const link=roadFromTags({highway:'primary',junction:'roundabout',maxspeed:'signals','parking:lane:both':'parallel'},p)
  assert.ok(link.oneway && link.roundabout)
  assert.equal(link.limit,undefined)
  assert.deepEqual(link.kerbs,[1,1])
})

test('OSM conserva los postes y añade solo los puntos de parada sin andén próximo',async()=>{
  const { busPoint,mergeBusPoints }=await import('../src/geo.js')
  const map={stops:[]}
  const a={ref:'77',name:'Orientación sur',public_transport:'stop_position',bus:'yes'}
  busPoint(map,[106,84],a)
  busPoint(map,[110,84],{ref:'77',public_transport:'platform',name:'Andén'})
  busPoint(map,[370,83],a)
  busPoint(map,[111,86],{public_transport:'platform',ref:'4',railway:'platform'})
  mergeBusPoints(map)
  assert.deepEqual(map.stops,[[110,84,'Andén','77'],[370,83,'Orientación sur','77']])
  assert.equal(map.busPositions,undefined)
})

test('El plano conserva rótulos, números de portal y capacidad sin copiar datos de contacto',()=>{
  const node=(id,tags)=>({type:'node',id,lat:36.84,lon:-2.464,tags})
  const m=readOSM({elements:[
    node(1,{name:'Pan de aquí',shop:'bakery','addr:street':'Calle Alta','addr:housenumber':'4',phone:'123'}),
    node(2,{name:'No disponible',shop:'vacant'}),
    node(3,{name:'Interior',shop:'clothes',level:'2'}),
    node(4,{entrance:'yes','addr:housenumber':'4B','addr:street':'Calle Alta'}),
    node(5,{amenity:'bicycle_parking',capacity:'12'}),
    node(6,{name:'Agencia',office:'company',access:'private'}),
    node(7,{name:'Farmacia del Sur',amenity:'pharmacy','contact:email':'a@example.com'})
  ]})
  assert.deepEqual(m.fronts,[[0,0,'bakery','Pan de aquí','Calle Alta','4',0],
    [0,0,'door','','Calle Alta','4B',0],[0,0,'pharmacy','Farmacia del Sur','','',0]])
  assert.deepEqual(m.racks,[[0,0,12]])
})
