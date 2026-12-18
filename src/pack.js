// The source template is captured by the build, before any settings, DOM
// updates or user-provided street names are rendered. All map data is base64.
export function assemble(template,assets,code,data=''){
  if(!template.includes('<!--game-scripts-->') || !/^[A-Za-z0-9+/=]*$/.test(data))
    throw new Error('Plantilla de juego no válida.')
  const base=JSON.stringify(template).replaceAll('<','\\u003c')
  return template.replace('<!--game-scripts-->',()=>[
    '<script id="map-data">globalThis.ALMERIA_MAP="'+data+'"</script>',
    '<script id="game-assets">globalThis.ALMERIA_TEMPLATE='+base+';globalThis.ALMERIA_FILES='+JSON.stringify(assets)+'</script>',
    '<script id="game-code">'+code.replaceAll(/<\/script/gi,'<\\/script')+'</script>'
  ].join('\n'))
}
export function base64Bytes(buf){
  let base64=''
  // Every block except the last must have a length divisible by three.
  for(let i=0;i<buf.length;i+=24576)base64+=btoa(String.fromCharCode(...buf.subarray(i,i+24576)))
  return base64
}

async function webGame(b64){
  const files={}
  const get=async path=>{
    const res=await fetch(path)
    if(!res.ok)throw new Error('Falta un archivo de la carpeta recursos.')
    return res
  }
  const code=await (await get(document.getElementById('game-code').src)).text()
  for(const [name,path] of Object.entries(globalThis.ALMERIA_FILES)){
    const bytes=await (await get(path)).arrayBuffer()
    const mime=name==='avisos'?'application/octet-stream':'image/webp'
    files[name]='data:'+mime+';base64,'+base64Bytes(new Uint8Array(bytes))
  }
  return assemble(globalThis.ALMERIA_TEMPLATE,files,code,b64)
}

export async function compressedMap(map){
  const blob=new Blob([JSON.stringify(map)])
  const stream=blob.stream().pipeThrough(new CompressionStream('gzip'))
  return base64Bytes(new Uint8Array(await new Response(stream).arrayBuffer()))
}
export async function portableGame(map) {
  const b64=await compressedMap(map)
  let html
  if(globalThis.ALMERIA_MAP_URL)html=await webGame(b64)
  else if(globalThis.ALMERIA_FILES && globalThis.ALMERIA_TEMPLATE) {
    html=assemble(globalThis.ALMERIA_TEMPLATE,globalThis.ALMERIA_FILES,document.getElementById('game-code').textContent,b64)
  } else {
    const response=await fetch('Almeria.html')
    const original=response.ok?await response.text():''
    const tag=/<script id="map-data">globalThis\.ALMERIA_MAP="[A-Za-z0-9+/=]*"<\/script>/
    if(!tag.test(original))throw new Error('Falta el archivo Almeria.html.')
    html=original.replace(tag,()=>'<script id="map-data">globalThis.ALMERIA_MAP="'+b64+'"</script>')
  }
  return new Blob([html],{type:'text/html;charset=utf-8'})
}
