// Fallo de red o archivo dañado: el jugador puede reintentar la carga.
export class DownloadError extends Error {
  constructor(message,options){super(message,options);this.name='DownloadError'}
}

// El plazo cuenta desde los últimos bytes recibidos. Una conexión lenta
// puede tardar lo que necesite; una que deja de responder se corta.
async function once(url,options,quiet){
  const abort=new AbortController()
  let timer
  const rest=()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>abort.abort(new Error('Sin respuesta del servidor')),quiet)
  }
  rest()
  try{
    const response=await fetch(url,{...options,signal:abort.signal})
    if(!response.ok)throw Object.assign(new Error('Respuesta '+response.status),{status:response.status})
    if(!response.body)return await response.arrayBuffer()
    const reader=response.body.getReader(),parts=[]
    let size=0
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      rest()
      parts.push(value);size+=value.length
    }
    const bytes=new Uint8Array(size)
    let at=0
    for(const part of parts){bytes.set(part,at);at+=part.length}
    return bytes.buffer
  }finally{clearTimeout(timer)}
}
// El navegador abre seis conexiones por servidor con HTTP/1.1. Pedir más a la
// vez dejaría correr el plazo de archivos que ni siquiera han empezado.
const queue=[]
let free=5
async function turn(run){
  if(free)free--
  else await new Promise(resolve=>queue.push(resolve))
  try{return await run()}
  finally{
    const next=queue.shift()
    if(next)next()
    else free++
  }
}
export async function download(url,{tries=3,quiet=20000,wait=700,reload=false,retrying=()=>{}}={}){
  for(let i=1;;i++){
    // Al repetir, no volver a leer de la caché una respuesta a medias.
    try{return await turn(()=>once(url,i>1 || reload?{cache:'reload'}:{},quiet))}
    catch(err){
      const final=err.status>=400 && err.status<500 && err.status!==408 && err.status!==429
      if(final || i>=tries)throw new DownloadError('No se ha podido descargar '+url,{cause:err})
      retrying(i)
      await new Promise(resolve=>setTimeout(resolve,wait*i))
    }
  }
}
