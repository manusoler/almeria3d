import { build } from 'esbuild'
import { readFile,writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { textures } from '../src/mesh.js'
import { assemble } from '../src/pack.js'
import { gamePage } from './creditos.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const bundle=async entry=>(await build({absWorkingDir:root,entryPoints:[entry],bundle:true,format:'iife',target:'es2022',
  charset:'utf8',write:false,minify:true,legalComments:'inline'})).outputFiles[0].text
const [worker,app]=await Promise.all([bundle('src/read-worker.js'),bundle('src/main.js')])
const js='globalThis.ALMERIA_READER='+JSON.stringify(worker)+';\n'+app
const css=await readFile(root+'src/style.css','utf8')
let html=await gamePage()
const files={}
for(const name of textures.concat('cielo')){
  const img=await readFile(root+'assets/'+name+'.webp')
  files[name]='data:image/webp;base64,'+img.toString('base64')
}
const voices=await readFile(root+'assets/avisos.bin')
files.avisos='data:application/octet-stream;base64,'+voices.toString('base64')
html=html.replace(/  <script id="local-launch">.*?<\/script>\n/,'')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>\n'+css+'</style>')
  .replace('<script type="module" src="src/main.js"></script>','<!--game-scripts-->')
const data=await readFile(root+'assets/almeria.json.gz').catch(err=>{
  if(err.code!=='ENOENT')throw err
  return null
})
const template=html
// La copia de un solo archivo lleva las mismas texturas que la web.
const {makeImages}=await import('./web.mjs')
const {normal}=await makeImages(root,files)
const inline=Object.fromEntries(Object.entries(files).map(([name,uri])=>
  [name,uri.slice(0,uri.indexOf(',')+1)+normal[name].toString('base64')]))
html=assemble(template,inline,js,data?.toString('base64'))
await writeFile(root+'Almeria.html',html)
console.log('Almeria.html · '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB · '+(data?'Mapa incluido':'Descarga del mapa al abrir'))

if(process.argv.includes('--servidor') || process.argv.includes('--web')){
  const {makeWeb,writeWeb}=await import('./web.mjs')
  const entries=await makeWeb(root,template,js,files,data)
  await writeWeb(root,entries)
  if(process.argv.includes('--servidor')){
    const {serverPackage}=await import('./servidor.mjs')
    await serverPackage(root,entries,html)
  }
}
