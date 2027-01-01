import { build, stop } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFile,writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { textures } from '../src/mesh.js'
import { laminas } from '../src/misiones.js'
import { assemble,bancos } from '../src/pack.js'
import { gamePage } from './creditos.mjs'
import { forWeb, makeImages, makeWeb, writeWeb } from './web.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const medir=process.argv.includes('--medir')
const servidor=process.argv.includes('--servidor')
const web=servidor || process.argv.includes('--web')
if(medir && web)
  throw Error('El medidor solo se incluye en la copia de diagnóstico local.')
const output=medir?'Almeria-fluidez.html':'Almeria.html'
// Un solo carácter fuera de Latin-1 obliga al navegador a guardar todo el
// fuente con dos bytes por carácter. Los pocos que hay se escriben como
// secuencias de escape, válidas en cadenas, plantillas, expresiones
// regulares y comentarios.
const latin1=text=>text.replace(/[\u0100-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
const bundle=async entry=>latin1((await build({absWorkingDir:root,entryPoints:[entry],bundle:true,format:'iife',target:'es2022',
  charset:'utf8',write:false,minify:true,legalComments:'inline'})).outputFiles[0].text)
const [worker,builder,app]=await Promise.all([bundle('src/read-worker.js'),bundle('src/landmark-worker.js'),bundle(medir?'tools/medir-partida.js':'src/main.js')])
const lector=medir?await bundle('tools/visor-fluidez.js'):null
// El empaquetador ya no interviene en la conversión de texturas ni del plano.
await stop()

async function resources(){
  const files={}
  for(const name of textures.concat('cielo',laminas))
    files[name]=await readFile(root+'assets/'+name+'.webp')
  for(const name of bancos)files[name]=await readFile(root+'assets/'+name+'.bin')
  return makeImages(root,files)
}

const css=await readFile(root+'src/style.css','utf8')
const template=(await gamePage()).replace(/  <script id="local-launch">.*?<\/script>\n/,'')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>\n'+css+'</style>')
  .replace('<script type="module" src="src/main.js"></script>','<!--game-scripts-->')
const data=await readFile(root+'assets/almeria.json.gz').catch(err=>{
  if(err.code!=='ENOENT')throw err
  return null
})
// Reutilizar las texturas en ambos formatos. Codificar en base64 solo
// al final, cuando ya se ha comprimido la cartografía de la web.
const images=await resources()
// Misma versión en la web y la copia portátil. Identifica el contenido
// de la compilación, sin fecha ni información del equipo o del jugador.
const hash=createHash('sha256').update(template).update(worker).update(builder).update(app)
if(data)hash.update(data)
for(const files of [images.normal,images.light])
  for(const name of Object.keys(files).sort())hash.update(name).update(files[name])
for(const name of Object.keys(images.astc||{}).sort())hash.update(name).update(images.astc[name])
const version=hash.digest('hex').slice(0,12)
console.log('Versión del juego · '+version)
const js='globalThis.ALMERIA_VERSION='+JSON.stringify(version)+';\n'+
  'globalThis.ALMERIA_READER='+JSON.stringify(worker)+';\n'+
  'globalThis.ALMERIA_BUILDER='+JSON.stringify(builder)+';\n'+app
if(/[\u0100-\uffff]/.test(js))throw Error('El script contiene caracteres fuera de Latin-1.')
// El plano va en las tres piezas de la web, unos dos megas más corto que
// el fichero entero en base64. Se anota la longitud que tendría este
// último porque forma parte de la clave con la que cada copia guarda qué
// plano prefiere el jugador: así no la pierde quien actualiza.
const pieces=data?forWeb(data):null
const text=bytes=>bytes?bytes.toString('base64'):''
const plano=pieces?{city:text(pieces.city),relief:text(pieces.relief),aerial:text(pieces.aerial),
  length:4*Math.ceil(data.length/3)}:''
const entries=web?makeWeb(template,js,images,pieces):null
const inline={}
for(const [name,bytes] of Object.entries(images.normal)){
  const mime=bancos.includes(name)?'application/octet-stream':'image/webp'
  inline[name]='data:'+mime+';base64,'+bytes.toString('base64')
}
const html=assemble(template,inline,js,plano)
await writeFile(root+output,html)
console.log(output+' · '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB · '+(data?'Mapa incluido':'Descarga del mapa al abrir'))

if(medir){
  const visor=await readFile(root+'tools/visor-fluidez.html','utf8')
  await writeFile(root+'Almeria-informes.html',visor.replace(
    '<script type="module" src="./visor-fluidez.js"></script>',()=>'<script>'+lector+'</script>'))
  console.log('Almeria-informes.html · Comparador de mediciones sin conexión')
}

if(entries){
  // Para copiar dist/ a mano a un servidor con gzip_static o brotli_static.
  await writeWeb(root,entries,process.argv.includes('--copias'))
  if(servidor){
    const {serverPackage}=await import('./servidor.mjs')
    await serverPackage(root,entries,html)
  }
}
