import { readData } from './data.js'

// Read the provincial extract away from the render loop. The main thread
// owns fetch and terminates the worker immediately on cancellation.
self.onmessage=async({data:file})=>{
  try {
    let last=-1
    const map=await readData(await file.arrayBuffer(),{progress:f=>{
      const percent=Math.round(100*f)
      if(percent!==last){last=percent;self.postMessage({progress:percent/100})}
    }})
    self.postMessage({map})
  }catch(error){
    self.postMessage({error:error instanceof SyntaxError?'Comprueba el formato del archivo.':error.message || 'Archivo no compatible.'})
  }
}
