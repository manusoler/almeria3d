import { readData } from './data.js'

export async function parseCity(file,{signal,progress}={}){
  signal?.throwIfAborted()
  if(file.size>165*1048576)throw new Error('El extracto supera los 165 MB.')
  const inline=async()=>{
    signal?.throwIfAborted()
    const bytes=await file.arrayBuffer()
    signal?.throwIfAborted()
    return readData(bytes,{signal,progress})
  }
  if(typeof Worker==='undefined')return inline()
  let worker,url
  try {
    if(globalThis.ALMERIA_READER) {
      url=URL.createObjectURL(new Blob([globalThis.ALMERIA_READER],{type:'text/javascript'}))
      worker=new Worker(url)
    }else worker=new Worker('src/read-worker.js',{type:'module'})
  }catch{
    if(url)URL.revokeObjectURL(url)
    return inline()
  }
  return new Promise((resolve,reject)=>{
    const close=()=>{
      signal?.removeEventListener('abort',cancel)
      worker.onmessage=worker.onerror=worker.onmessageerror=null
      worker.terminate()
      if(url)URL.revokeObjectURL(url)
    }
    const cancel=()=>{close();reject(signal.reason)}
    const unsupported=event=>{
      event?.preventDefault()
      close()
      resolve(inline())
    }
    signal?.addEventListener('abort',cancel,{once:true})
    worker.onmessage=({data})=>{
      if(typeof data.progress==='number'){progress?.(data.progress);return}
      close()
      if(data.map)resolve(data.map)
      else reject(new Error(data.error))
    }
    worker.onerror=worker.onmessageerror=unsupported
    // A File or Blob can be passed by reference; it remains available for
    // browsers that block worker creation for files opened from disk.
    try{worker.postMessage(file)}catch{unsupported()}
  })
}
