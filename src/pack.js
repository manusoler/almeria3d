// Los bancos de sonido viajan con las texturas, pero no son imágenes.
export const bancos=['avisos','motor']
// Guardar el plano en fragmentos de texto permite que el navegador ceda
// entre ellos. Las copias anteriores lo guardaban en una cadena de JS.
// La copia compilada lo trae en las tres piezas de la web, cada una en su
// <div>, con la longitud que tendría el plano entero en `data-length`.
const current=/<template id="map-file"(?: data-length="\d+")?>((?:<span>[A-Za-z0-9+/=]+<\/span>|<\/?div>)*)<\/template>/
const legacy=/<script id="map-data">globalThis\.ALMERIA_MAP="([A-Za-z0-9+/=]*)"<\/script>/
const findMap=html=>current.exec(html)||legacy.exec(html)
const valid=data=>/^[A-Za-z0-9+/=]*$/.test(data)
const chunk=256*1024

const spans=data=>{
  const blocks=[]
  for(let i=0;i<data.length;i+=chunk)blocks.push('<span>'+data.slice(i,i+chunk)+'</span>')
  return blocks.join('')
}
// Un plano importado o exportado desde el juego viaja entero, en la forma
// general. Las piezas solo salen de la compilación: ciudad, relieve y
// ortofoto, las dos últimas opcionales.
function mapFile(data){
  if(typeof data==='string')return '<template id="map-file">'+spans(data)+'</template>'
  return '<template id="map-file" data-length="'+data.length+'">'+
    [data.city,data.relief,data.aerial].map(part=>'<div>'+spans(part||'')+'</div>').join('')+'</template>'
}
// Lee cualquiera de las dos formas, para que sustituir el plano de una
// copia ya compilada no obligue a tocar también este script.
const reader='<script id="map-data">{const map=document.getElementById("map-file"),n=map.dataset.length;'+
  'if(n)globalThis.ALMERIA_PARTS=[+n,...Array.from(map.content.children,p=>p.textContent)];'+
  'else globalThis.ALMERIA_MAP=map.content.textContent;map.remove()}</script>'

export function hasBundledMap(html){
  return !!findMap(html)?.[1].replace(/<\/?div>/g,'')
}

export function replaceMap(html,data){
  const match=findMap(html)
  if(!match || !valid(data))return null
  const tag=match[0].startsWith('<template')?mapFile(data):
    '<script id="map-data">globalThis.ALMERIA_MAP="'+data+'"</script>'
  return html.slice(0,match.index)+tag+html.slice(match.index+match[0].length)
}

// La plantilla original se captura al compilar, antes de mostrar nombres
// de calles importadas, editar el DOM o cargar los ajustes de la partida.
const js=value=>JSON.stringify(value).replaceAll('<','\\u003c')
export function assemble(template,assets,code,data=''){
  const parts=typeof data==='string'?[data]:[data.city,data.relief||'',data.aerial||'']
  if(!template.includes('<!--game-scripts-->') || !parts.every(part=>typeof part==='string' && valid(part)) ||
    typeof data!=='string' && !(data.city && Number.isSafeInteger(data.length) && data.length>0))
    throw new Error('Plantilla de juego no válida.')
  // Mantener las URL de los recursos fuera del programa. Cada imagen
  // se lee como texto inerte y se usa también al exportar otra copia.
  const names=Object.keys(assets)
  const files=names.map(name=>'<span>'+assets[name].replaceAll('&','&amp;').replaceAll('<','&lt;')+'</span>')
  return template.replace('<!--game-scripts-->',()=>[
    mapFile(data),
    reader,
    '<template id="game-files">'+files.join('')+'</template>',
    '<script id="game-assets">globalThis.ALMERIA_TEMPLATE='+js(template)+';'+
      '{const files=document.getElementById("game-files");'+
      'globalThis.ALMERIA_FILES=Object.fromEntries('+js(names)+'.map((k,i)=>[k,files.content.children[i].textContent]));'+
      'files.remove()}</script>',
    '<script id="game-code">'+code.replaceAll(/<\/script/gi,'<\\/script')+'</script>'
  ].join('\n'))
}
export function base64Bytes(buf){
  let base64=''
  // Every block except the last must have a length divisible by three.
  for(let i=0;i<buf.length;i+=24576)base64+=btoa(String.fromCharCode(...buf.subarray(i,i+24576)))
  return base64
}
// En la copia portátil ya tenemos los datos en memoria. Si el navegador
// puede decodificarlos directamente, evitamos otra cadena del mismo tamaño.
export function bytesFromBase64(text){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
  const raw=atob(text)
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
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
    const mime=bancos.includes(name)?'application/octet-stream':'image/webp'
    files[name]='data:'+mime+';base64,'+base64Bytes(new Uint8Array(bytes))
  }
  // La web pide la plantilla al guardar la primera copia y la conserva
  // para las siguientes. Las versiones anteriores la traían en los datos.
  globalThis.ALMERIA_TEMPLATE??=await (await get(globalThis.ALMERIA_TEMPLATE_URL)).text()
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
    html=replaceMap(original,b64)
    if(!html)throw new Error('Falta el archivo Almeria.html.')
  }
  return new Blob([html],{type:'text/html;charset=utf-8'})
}
