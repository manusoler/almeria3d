import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gamePage } from './creditos.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.txt':'text/plain; charset=utf-8','.bin':'application/octet-stream','.webp':'image/webp','.astc':'application/octet-stream','.gz':'application/gzip','.jpg':'image/jpeg','.mp4':'video/mp4','.md':'text/plain; charset=utf-8'}

// A player seeking within a local film asks for a single range of bytes.
// Ignore unsupported ranges and return 416 for a well-formed range past EOF.
function singleRange(value,size){
  const found=/^bytes=(\d*)-(\d*)$/.exec(value||'')
  if(!found || !found[1]&&!found[2])return
  const start=found[1]?Number(found[1]):Math.max(0,size-Number(found[2]))
  const end=found[1]&&found[2]?Math.min(size-1,Number(found[2])):size-1
  if(start>=size || end<start)return null
  return {start,end}
}
export function serve(req,res){
  const path=(req.url||'/').split('?')[0]
  const relative=path==='/'?'index.html':path.slice(1)
  if(!['GET','HEAD'].includes(req.method)) {res.writeHead(405);res.end();return}
  if(!/^(?:index\.html|Almeria\.html|(?:README|GUIA)\.md|docs\/(?:licencia-mediapipe\.txt|galeria\.html|capital\.(?:html|md|js)|capturas\/gal[a-zA-Z0-9_-]+\.jpg|(?:cambios|regiones-molinos|goleta|interiores|juventud|mediterraneo|transporte|portada|movilidad|conductor|garaje|comercio|norte|universidad|azana|aereas|estadio|casco|zapillo|playa|movimiento|rutas|clima|almeria)\.jpg|(?:paseo|movilidad|conductor|movimiento)\.mp4|(?:referencias|texturas|deporte|estabilidad|hoja-de-ruta)\.md)|assets\/(?:(?:avisos|motor)\.bin|astc\/[a-z0-9_-]+\.astc|[a-z0-9_-]+\.webp|almeria\.json\.gz)|src\/[a-zA-Z0-9_-]+\.(?:js|css))$/.test(relative)){
    res.writeHead(404);res.end();return
  }
  const file=root+relative
  const source=relative==='index.html'?gamePage().then(html=>{
    const body=Buffer.from(html)
    return {body,size:body.length}
  }):stat(file)
  return source.then(info=>{
    if(!info.body && !info.isFile())throw new Error('Carpeta')
    const range=singleRange(req.headers?.range,info.size)
    if(range===null){
      res.writeHead(416,{'Content-Range':'bytes */'+info.size})
      res.end()
      return
    }
    const headers={'Content-Type':mime[extname(relative)],'Accept-Ranges':'bytes','Content-Length':info.size,
      'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}
    if(range){
      headers['Content-Length']=range.end-range.start+1
      headers['Content-Range']='bytes '+range.start+'-'+range.end+'/'+info.size
    }
    res.writeHead(range?206:200,headers)
    if(req.method==='HEAD'){res.end();return}
    if(info.body){res.end(range?info.body.subarray(range.start,range.end+1):info.body);return}
    const stream=createReadStream(file,range)
    res.once('close',()=>stream.destroy())
    stream.on('error',()=>res.destroy()).pipe(res)
  }).catch(()=>{res.writeHead(404);res.end()})
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4173)
  const server=createServer(serve)
  server.on('error',err=>{
    console.error('No se pudo abrir el puerto local ('+err.code+'). También puedes abrir Almeria.html con doble clic.')
    process.exitCode=1
  })
  server.listen(port,'127.0.0.1',()=>console.log('Almería · A tu aire en http://127.0.0.1:'+server.address().port))
}
