// Solo la copia de diagnóstico. Las marcas siguen la barra de carga y
// miden tiempo de reloj, incluido lo que se hace entre dos etapas.
export function etapasCarga(){
  let ciudad,mundo,vista
  return {
    marcar(porcentaje,ahora){
      if(porcentaje>=51 && porcentaje<62)ciudad??=ahora
      else if(porcentaje>=62 && porcentaje<81)mundo??=ahora
      else if(porcentaje===81)vista??=ahora
    },
    terminar(fin){
      if(ciudad==null || mundo==null || vista==null)return
      return {preparacion:ciudad,ciudad:mundo-ciudad,mundo:vista-mundo,vista:fin-vista}
    }
  }
}

// En los navegadores que no notifican tareas largas se omite el dato.
// Conservar solo los dos contadores, nunca las URL de los registros.
export function observarPausas(Observador=globalThis.PerformanceObserver){
  if(!Observador?.supportedEntryTypes?.includes('longtask'))return
  const pausas={cantidad:0,mayorMs:0}
  const sumar=(tareas,fin=Infinity)=>{
    for(const tarea of tareas){
      const duracion=Math.min(tarea.duration,fin-tarea.startTime)
      if(duracion<=50)continue
      pausas.cantidad++
      pausas.mayorMs=Math.max(duracion,pausas.mayorMs)
    }
  }
  const obs=new Observador(lote=>sumar(lote.getEntries()))
  try{obs.observe({type:'longtask',buffered:true})}
  catch{return}
  return fin=>{
    sumar(obs.takeRecords(),fin)
    obs.disconnect()
    return pausas
  }
}

// Al retirar la pantalla ya se ha dibujado el barrio. Medir hasta que
// termine el siguiente envío del juego, sin forzar una lectura de GPU.
export function primerDibujo(motor,desde,anotar){
  const original=motor.render
  function dibujar(){
    cancelar()
    const result=original.apply(this,arguments)
    anotar(performance.now()-desde)
    return result
  }
  function cancelar(){
    if(motor.render===dibujar)motor.render=original
  }
  motor.render=dibujar
  return cancelar
}
