import test, { describe, beforeEach, afterEach, after } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { embedded, embeddedLength, readData } from '../src/data.js'
import { assemble, compressedMap, hasBundledMap, replaceMap } from '../src/pack.js'
import { embedMap } from '../tools/embed.mjs'
import { forWeb } from '../tools/web.mjs'
import { fixturePBF } from './fixtures.mjs'

const plantilla='<!doctype html><body><!--game-scripts--></body>'
// Una foto mínima con las medidas del mosaico: basta para la validación.
const foto=Buffer.from([255,216,255,192,0,17,8,5,62,7,66,...new Array(24).fill(0)]).toString('base64')
// Lo que hace el navegador al abrir la copia: ejecutar el script que
// recoge el plano del documento. No hay red: `fetch` falla si se usa.
function abrir(html){
  const script=/<script id="map-data">([^]*?)<\/script>/.exec(html)[1]
  const tpl=/<template id="map-file"(?: data-length="(\d+)")?>([^]*?)<\/template>/.exec(html)
  const texto=s=>s.replace(/<[^>]+>/g,'')
  const document={getElementById(id){
    assert.equal(id,'map-file')
    return {dataset:tpl[1]?{length:tpl[1]}:{},remove(){},content:{textContent:texto(tpl[2]),
      children:tpl[2].startsWith('<div>')?tpl[2].slice(5,-6).split('</div><div>').map(s=>({textContent:texto(s)})):
        [...tpl[2].matchAll(/<span>(.*?)<\/span>/g)].map(s=>({textContent:s[1]}))}}
  }}
  delete globalThis.ALMERIA_MAP
  delete globalThis.ALMERIA_PARTS
  new Function('document',script)(document)
}
const piezas=(map,length=4*Math.ceil(map.length/3))=>{
  const {city,relief,aerial}=forWeb(map)
  const text=bytes=>bytes?bytes.toString('base64'):''
  return {city:text(city),relief:text(relief),aerial:text(aerial),length}
}
const largo=bytes=>4*Math.ceil(bytes.length/3)
async function ciudad(){
  const city=await readData(fixturePBF())
  city.aerial=[foto,foto,foto,foto]
  return city
}
// Dentro de un grupo para que estos ganchos no alcancen a las pruebas de
// otros ficheros, que comparten proceso.
describe('Copia portátil',()=>{
// Las pruebas comparten proceso con las demás: devolver `fetch` al acabar.
const red=globalThis.fetch
beforeEach(()=>{
  globalThis.fetch=()=>{throw Error('La copia portátil no usa la red')}
})
afterEach(()=>{globalThis.fetch=red})
after(()=>{
  globalThis.fetch=red
  delete globalThis.ALMERIA_MAP
  delete globalThis.ALMERIA_PARTS
})

test('La copia compilada lleva el plano en piezas y lo lee igual, sin red y con la clave de siempre',async()=>{
  const city=await ciudad()
  const json=JSON.stringify(city),gz=gzipSync(json)
  const html=assemble(plantilla,{},'',piezas(gz))
  assert.equal(html.match(/<script id/g).length,3)
  assert.ok(hasBundledMap(html))
  abrir(html)
  assert.ok(!('ALMERIA_MAP' in globalThis))
  assert.equal(embeddedLength(),gz.toString('base64').length,'Antes de leerlo ya da la longitud del plano entero')
  const map=await embedded()
  assert.ok(!('ALMERIA_PARTS' in globalThis),'No quedan las cadenas en el objeto global')
  assert.equal(embeddedLength(),largo(gz))
  assert.ok(JSON.stringify(map)===json)
  assert.deepStrictEqual(map,await readData(gz,{bundled:true}))
  // Sin ortofoto ni relieve quedan dos piezas vacías.
  delete city.aerial
  const solo=gzipSync(JSON.stringify(city))
  abrir(assemble(plantilla,{},'',piezas(solo)))
  assert.deepEqual(globalThis.ALMERIA_PARTS.slice(2),['',''])
  assert.ok(JSON.stringify(await embedded())===JSON.stringify(city))
  assert.equal(embeddedLength(),largo(solo))
})

test('Una pieza dañada o incompleta no se da por buena',async()=>{
  const gz=gzipSync(JSON.stringify(await ciudad()))
  const buenas=piezas(gz)
  abrir(assemble(plantilla,{},'',{...buenas,aerial:gzipSync('["a"]').toString('base64')}))
  await assert.rejects(embedded(),/Ortofoto/)
  assert.ok(!('ALMERIA_PARTS' in globalThis))
  abrir(assemble(plantilla,{},'',{...buenas,city:gzipSync('{}').toString('base64')}))
  await assert.rejects(embedded(),/plano compatible/)
  for(const malas of [{...buenas,city:''},{...buenas,length:0},{...buenas,length:'9'},{...buenas,relief:'</div>'},
    {...buenas,aerial:'<script>'},{...buenas,city:null}])
    assert.throws(()=>assemble(plantilla,{},'',malas),/no válida/)
})

test('El plano de una copia compilada se sustituye por otro entero y la copia arranca',async()=>{
  const city=await ciudad()
  const html=assemble(plantilla,{},'',piezas(gzipSync(JSON.stringify(city))))
  const otro=await readData(fixturePBF())
  otro.roads[0].name='Calle de otro plano'
  const gz=gzipSync(JSON.stringify(otro))
  const nuevo=embedMap(html,gz)
  assert.equal(nuevo,replaceMap(html,gz.toString('base64')))
  assert.ok(!nuevo.includes('data-length') && hasBundledMap(nuevo))
  assert.equal(nuevo,assemble(plantilla,{},'',gz.toString('base64')),'Queda como una copia exportada')
  abrir(nuevo)
  assert.ok(!('ALMERIA_PARTS' in globalThis))
  const map=await embedded()
  assert.equal(map.roads[0].name,'Calle de otro plano')
  assert.equal(map.aerial,undefined)
  assert.equal(embeddedLength(),largo(gz),'Otro plano, otra clave')
  const vacio=embedMap(html,Buffer.alloc(0))
  assert.equal(hasBundledMap(vacio),false)
  assert.equal(replaceMap(html,'</script>'),null)
  assert.equal(embedMap(vacio,gz),nuevo)
})

test('Las copias exportadas desde una compilada, una antigua o con un plano importado arrancan',async()=>{
  const city=await ciudad()
  const json=JSON.stringify(city),gz=gzipSync(json)
  const exportar=async map=>assemble(plantilla,{cielo:'data:image/webp;base64,AAAA'},'const juego=true',await compressedMap(map))
  const comprobar=async(html,texto)=>{
    assert.ok(!html.includes('data-length'))
    abrir(html)
    const n=globalThis.ALMERIA_MAP.length
    const map=await embedded()
    assert.ok(JSON.stringify(map)===texto)
    assert.equal(embeddedLength(),n)
  }
  // Desde la copia compilada, con el plano incluido.
  abrir(assemble(plantilla,{},'',piezas(gz)))
  await comprobar(await exportar(await embedded()),json)
  // Desde una copia antigua a la que solo se le ha cambiado el programa:
  // conserva su plantilla y su script, con el plano entero.
  const b64=gz.toString('base64')
  const antiguas=['<script id="map-data">globalThis.ALMERIA_MAP="'+b64+'"</script>',
    '<template id="map-file"><span>'+b64.slice(0,1000)+'</span><span>'+b64.slice(1000)+'</span></template>\n'+
    '<script id="map-data">{const map=document.getElementById("map-file");'+
    'globalThis.ALMERIA_MAP=map.content.textContent;map.remove()}</script>']
  for(const antigua of antiguas){
    assert.ok(hasBundledMap(antigua))
    if(antigua.startsWith('<template'))abrir(antigua)
    else{
      delete globalThis.ALMERIA_PARTS
      new Function(/>(.*)</.exec(antigua)[1])()
    }
    assert.equal(embeddedLength(),b64.length,'La copia antigua conserva su clave')
    const map=await embedded()
    assert.ok(JSON.stringify(map)===json)
    assert.equal(embeddedLength(),b64.length)
    await comprobar(await exportar(map),json)
  }
  // Un plano importado por el jugador, sin relieve ni ortofoto.
  const propio=await readData(fixturePBF({courtyard:true}))
  propio.roads[0].name='Calle </script><test>'
  await comprobar(await exportar(propio),JSON.stringify(propio))
})

const url=new URL('../assets/almeria.json.gz',import.meta.url)
test('El plano incluido es idéntico leído de las piezas y del fichero entero',{skip:!existsSync(url)},async()=>{
  const gz=readFileSync(url)
  const entero=await readData(gz,{bundled:true})
  const partes=piezas(gz)
  const html=assemble(plantilla,{},'',partes)
  const ahorro=largo(gz)-partes.city.length-partes.relief.length-partes.aerial.length
  assert.ok(ahorro>1500000,'Las piezas ahorran '+ahorro+' caracteres')
  abrir(html)
  const map=await embedded()
  assert.equal(embeddedLength(),gz.toString('base64').length)
  assert.deepStrictEqual(map,entero)
  assert.ok(JSON.stringify(map)===JSON.stringify(entero),'También al exportarlo, con el relieve y la ortofoto')
})
})
