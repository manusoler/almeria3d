// Measure decoded bytes too: the size in a compressed Content-Length header
// is not comparable to the bytes produced by the browser's stream reader.
export const maxExtract=165*1048576
export async function receiveMap(response,{signal,progress,source}={}){
  const tooLarge=()=>new Error('El extracto supera los 165 MB.')
  const expected=Number(response.headers?.get('content-length'))||0
  if(expected>maxExtract) {
    await response.body?.cancel()
    throw tooLarge()
  }
  signal?.throwIfAborted()
  const reader=response.body?.getReader()
  if(!reader){
    const file=await response.blob()
    if(file.size>maxExtract)throw tooLarge()
    return file
  }
  let bytes=0,last=0
  const stop=()=>reader.cancel().catch(()=>{})
  const chunks=[]
  signal?.addEventListener('abort',stop,{once:true})
  const notice=done=>progress?.(-2,{source,bytes,done})
  try{
    notice(false)
    while(true){
      const {value,done}=await reader.read()
      signal?.throwIfAborted()
      if(done)break
      bytes+=value.byteLength
      if(bytes>maxExtract){await stop();throw tooLarge()}
      chunks.push(value)
      if(bytes-last>=524288){notice(false);last=bytes}
    }
    if(!bytes)throw new Error('El servidor entregó un archivo vacío.')
    notice(true)
    return new Blob(chunks)
  }finally{
    signal?.removeEventListener('abort',stop)
    reader.releaseLock()
  }
}
