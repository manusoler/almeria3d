// Repetir el mismo objetivo no cambia la curva de un parámetro de sonido,
// pero llena su línea de tiempo en el hilo de audio. Se vuelve a enviar
// si varía más de un 0,1 %, si cambia el ritmo o si entra o sale de cero.
export function programar(sent,slot,value,t,k){
  const last=sent.get(slot)
  if(!last)sent.set(slot,{value,k})
  else{
    if(last.k===k && (value===0)===(last.value===0) &&
       Math.abs(value-last.value)<=Math.abs(last.value)*.001)return
    last.value=value;last.k=k
  }
  slot.setTargetAtTime(value,t,k)
}
