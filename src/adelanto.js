// Adelantar etapas de carga que solo usan la CPU mientras llega una descarga.
// Las capas de texturas son el tramo más largo del arranque y durante su
// espera el hilo queda libre. La ciudad se monta en ese hueco y se detiene
// en cuanto llegan, de modo que todo lo posterior conserva su orden: quien
// la necesita se une después y termina las etapas que falten.
//
// `origen` es la promesa de las etapas. No se dibuja el progreso hasta la
// unión para que la barra siga la descarga sin retroceder. `fondo` cede el
// turno al final de la cola y así no retrasa la llegada de las capas.
export function adelantar(origen,{fondo,pause,parada,now=()=>performance.now()}){
  let held=null,release=null,show=null,last=null,dropped=false
  const task=(async()=>{
    const stages=(await origen)[Symbol.iterator]()
    // Las etapas llevan a la ciudad: no retenerlas desde este contexto.
    origen=null
    let start=now()
    try{
      for(;;){
        while(held){
          await held
          start=now()
        }
        if(dropped || parada())throw new Error('Carga interrumpida')
        const {done,value}=stages.next()
        if(done)return
        if(value){
          if(show)show(...value)
          else last=value
        }
        if(now()-start<14)continue
        await (show?pause:fondo)()
        start=now()
      }
    }finally{stages.return?.()}
  })()
  // Un fallo sin nadie unido todavía no debe quedar sin atender: lo recibe
  // quien se una, y si la carga se abandona antes ya se ha mostrado otro.
  task.catch(()=>{})
  const seguir=()=>{
    const go=release
    held=release=null
    go?.()
  }
  return {
    seguir,
    // Tras la unión ya no hay nada que esperar.
    esperar(){if(!held && !show)held=new Promise(resolve=>{release=resolve})},
    unir(report){
      if(!show){
        if(last)report(...last)
        last=null
        show=report
      }
      seguir()
      return task
    },
    soltar(){
      dropped=true
      seguir()
    }
  }
}
