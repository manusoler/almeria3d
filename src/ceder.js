// Ceder el hilo entre tramos de carga para que el navegador pinte y atienda
// la entrada. `scheduler.yield` vuelve en cuanto puede. Donde falta (Safari),
// un mensaje propio evita el mínimo de 4 ms que los navegadores imponen a
// los `setTimeout` encadenados y su espera de un segundo con la página
// oculta: en una carga con cientos de tramos eran segundos sin trabajar.
let port=null
const waiting=[]
const wake=()=>{
  const resolve=waiting.shift()
  if(resolve)resolve()
}
const message=()=>new Promise(resolve=>{
  if(!port){
    const channel=new MessageChannel()
    channel.port1.onmessage=wake
    port=channel.port2
  }
  waiting.push(resolve)
  port.postMessage(0)
})
// En Node un puerto abierto impediría terminar el proceso.
const queued=()=>globalThis.document && globalThis.MessageChannel?message():
  new Promise(resolve=>setTimeout(resolve,0))
export const pause=()=>globalThis.scheduler?.yield?globalThis.scheduler.yield():queued()
// `scheduler.yield` reanuda antes que las tareas ya encoladas. Un trabajo de
// fondo que deba dejar pasar las respuestas de la red espera su turno.
export const turno=queued
