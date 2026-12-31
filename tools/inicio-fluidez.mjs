// Solo la copia de diagnóstico. Las marcas siguen la barra de carga y
// miden tiempo de reloj, incluido lo que se hace entre dos etapas.
export const fasesCarga={
  apertura:'Apertura',
  preparacion:'Recursos',
  ciudad:'Ciudad',
  mundo:'Escenario',
  vista:'Primera vista'
}

export function etapasCarga(recursos=0){
  let ciudad,mundo,vista
  return {
    marcar(porcentaje,ahora){
      if(porcentaje>=51 && porcentaje<62)ciudad??=ahora
      else if(porcentaje>=62 && porcentaje<81)mundo??=ahora
      else if(porcentaje===81)vista??=ahora
    },
    // Un lote puede llegar después de cruzar varias etapas. Situar
    // cada tarea por su inicio, aunque termine en la etapa siguiente.
    faseEn(ms){
      if(ms>=vista)return 'vista'
      if(ms>=mundo)return 'mundo'
      if(ms>=ciudad)return 'ciudad'
      return ms>=recursos?'preparacion':'apertura'
    },
    terminar(fin){
      if(ciudad==null || mundo==null || vista==null)return
      return {preparacion:ciudad,ciudad:mundo-ciudad,mundo:vista-mundo,vista:fin-vista}
    }
  }
}

// En los navegadores que no notifican tareas largas se omite el dato.
// Guardar dos cifras por etapa, sin retener registros ni direcciones.
export function observarPausas(Observador=globalThis.PerformanceObserver,etapas){
  if(!Observador?.supportedEntryTypes?.includes('longtask'))return
  const contador=()=>({cantidad:0,mayorMs:0})
  const pausas=contador()
  const porEtapa=etapas && Object.fromEntries(Object.keys(fasesCarga).map(k=>[k,contador()]))
  const contar=(p,ms)=>{
    p.cantidad++
    p.mayorMs=Math.max(ms,p.mayorMs)
  }
  let fin=Infinity
  const sumar=tareas=>{
    for(const tarea of tareas){
      const duracion=Math.min(tarea.duration,fin-tarea.startTime)
      if(duracion<=50)continue
      contar(pausas,duracion)
      if(porEtapa)contar(porEtapa[etapas.faseEn(tarea.startTime)],duracion)
    }
  }
  const obs=new Observador(lote=>sumar(lote.getEntries()))
  try{obs.observe({type:'longtask',buffered:true})}
  catch{return}
  return (hasta,aplazar)=>{
    fin=hasta
    // La última tarea puede estar ejecutándose al retirar la pantalla.
    // Aceptarla al final del turno, recortada al instante de la retirada.
    const cerrar=()=>{
      sumar(obs.takeRecords())
      obs.disconnect()
    }
    if(aplazar)aplazar(cerrar)
    else cerrar()
    if(etapas?.terminar(fin))pausas.porEtapa=porEtapa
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
