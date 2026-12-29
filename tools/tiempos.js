// Percentil por rango más próximo. Los umbrales se cuentan antes de
// redondear para que un fotograma de 50,001 ms se registre como lento.
export function percentile(sorted,p){
  return +sorted[Math.ceil(sorted.length*p)-1].toFixed(2)
}

export function times(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  const n=sorted.length
  if(!n)throw Error('Faltan muestras de tiempo')
  const mean=sorted.reduce((a,b)=>a+b,0)/n
  return {muestras:n,media:+mean.toFixed(2),p50:percentile(sorted,.5),p95:percentile(sorted,.95),
    p99:percentile(sorted,.99),máximo:percentile(sorted,1),
    '>33,3':sorted.filter(t=>t>1000/30).length,'>50':sorted.filter(t=>t>50).length}
}

// Solo durante una medición local. Un dibujo puede incluir varios pasos
// de simulación, o ninguno. Contar su suma una sola vez por fotograma.
export function medirFase(target,key,now=()=>performance.now()){
  const original=target[key],samples=[]
  let elapsed=0
  target[key]=function(...args){
    const start=now()
    const result=original.apply(this,args)
    elapsed+=now()-start
    return result
  }
  return {
    frame(include){
      if(include)samples.push(elapsed)
      elapsed=0
    },
    stats(){return times(samples)},
    // El informe local puede conservar estas muestras sin copiarlas.
    stop(){
      target[key]=original
      return samples
    }
  }
}
