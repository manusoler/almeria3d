// Cada fichero debe contener una pasada completa de un mismo medidor.
// El intervalo observado ayuda a distinguir una señal repetida de un
// resultado aislado. No es un intervalo de confianza ni un límite físico.
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'

const maximum=(list,key)=>Math.max(...list.map(r=>r[key]))
const fields=(src,names)=>Object.fromEntries(names.split(' ').map(k=>[k,src[k]]))
const pss=r=>r?.leídos>0 && r.leídos===r.procesos?r.pssLeídaMiB:undefined
const time='fps p95Ms máximoMs másDe100Ms llamadas llamadasPorSombra triángulos'
const resources='picoMallasMiB mallasMiB texturasMiB copiasMiB mallas texturas'

// En una misma sesión la vuelta de regreso reutiliza recursos de las
// anteriores. Comparar cada vuelta con su equivalente de otra sesión.
export function leerConsumo(text){
  try{return JSON.parse(text)}
  catch(error){
    const rows=text.trim().split(/\r?\n/).map(line=>JSON.parse(line))
    if(rows.length<2)throw error
    return rows
  }
}

// Las llegadas incluyen la preparación del barrio. El p95 de fluidez
// agrupa todos los intervalos observados en las paradas de una vuelta.
function recorrido(rows){
  const scenario=rows.at(-1),{recorrido:route,vueltas:laps}=scenario
  const samples=rows.filter(r=>r.vuelta!=null)
  const rooms=rows.filter(r=>r.interiores!=null)
  if(!route.length || !Number.isInteger(laps) || laps<1 || samples.length!==laps*route.length ||
     rooms.length!==(scenario.soloRuta?0:laps))throw Error('Recorrido incompleto')
  const data={}
  for(let i=0;i<laps;i++){
    const lap=samples.slice(i*route.length,(i+1)*route.length)
    const end=lap.at(-1)
    if(!lap.every((r,j)=>r.vuelta===i+1 && r.lugar===route[j][0] && r.muestras>0 &&
      r.intervalosMs?.length===r.muestras && r.intervalosMs.every(t=>Number.isFinite(t) && t>=0) &&
      r.errorGL===0 && (scenario.cortes || r.fallos===0)))throw Error('Paradas o intervalos no válidos')
    const dt=lap.flatMap(r=>r.intervalosMs).sort((a,b)=>a-b)
    const sum=fn=>lap.reduce((a,r)=>a+fn(r),0)
    const weighted=key=>sum(r=>r[key]*r.muestras)/dt.length
    const result={
      fps:1000*dt.length/dt.reduce((a,b)=>a+b,0),p95Ms:dt[Math.ceil(.95*dt.length)-1],
      máximoMs:dt.at(-1),másDe100Ms:dt.filter(t=>t>100).length,
      máximoAlLlegarMs:maximum(lap,'máximoAlLlegarMs'),pausasAlLlegar:sum(r=>r.pausasAlLlegar),
      llamadas:weighted('llamadas'),triángulos:weighted('triángulos'),
      ...fields(end,resources+' programas destinos interioresMiB jsMiB externoMiB jsAntesMiB externoAntesMiB'),
      pssMiB:pss(end.chromium),picoInterioresMiB:rooms[i]?.picoInterioresMiB}
    for(const [key,value] of Object.entries(result))data['Vuelta '+(i+1)+' · '+key]=value
  }
  return {config:['Recorrido',scenario],data}
}

function measurement(r){
  if(Array.isArray(r)){
    if(Array.isArray(r.at(-1)?.recorrido))return recorrido(r)
    if(r.length<2 || !r.every((row,i)=>row?.pasada===i+1 && row.recorridoMetros>250))
      throw Error('Se esperaba una serie de conducción desde la primera pasada, sin saltos')
    const rows=r.map(measurement)
    const key=JSON.stringify(rows[0].config)
    if(rows.some(row=>JSON.stringify(row.config)!==key))throw Error('Escenarios distintos dentro de una serie')
    const data={}
    for(const [i,row] of rows.entries()){
      for(const [name,value] of Object.entries(row.data))data['Vuelta '+(i+1)+' · '+name]=value
    }
    return {config:[...rows[0].config,r.length],data}
  }
  if(Array.isArray(r.memoria)){
    const end=r.memoria.find(x=>x.etapa==='Regreso 2'),last=r.memoria.at(-1)
    if(!r.plano || !end || last.etapa!=='Sin ciudad')throw Error('Indica una medición completa de memoria con el plano identificado')
    return {
      config:['memoria',r.plano,r.memoria.map(x=>x.etapa)],
      data:{picoMallasMiB:maximum(r.memoria,'pico'),regresoMiB:end.mallas,jsMiB:end.js,
        búferesMiB:end.búferes,planosMiB:end.planos,respaldoMiB:end.respaldo,
        salasMiB:maximum(r.memoria,'interiores'),sinCiudadMiB:last.mallas,lecturaMs:r.lecturaMs,
        preparaciónMs:r.carga.reduce((sum,x)=>sum+x.ms,0),
        salasP95Ms:r.visitas.at(-1).p95}}
  }
  if(r.table?.at(-1)?.tramo==='Total'){
    return {config:['fluidez',r.profile,r.mirrors,r.table.map(x=>x.tramo)],
      data:fields(r.table.at(-1),'mallasMiB media p95 p99 máximo >33,3 >50 ciudad99 reflejos99 cpu99 pendientes99')}
  }
  if(r.inicio && r.arranqueMs>0){
    return {config:['arranque',r.inicio,r.plano,r.motor,r.gráficos,r.escritorio,r.ligero],
      data:{...fields(r,resources+' '+time+' arranqueMs respuestas bytesContenidoGzip jsMiB externoMiB programas destinos'),
        píxeles:r.ancho*r.alto,atlasPx:r.capasPx,pssMiB:pss(r.chromium)}}
  }
  const end=r.natural?r.memoria?.llegada:r.memoria?.trasRecoger
  if(r.recorridoMetros>250 && end){
    return {config:['Paseo',r.motor,r.modo,!!r.escritorio,!!r.ligero,r.aPieMetros>0,
      r.captura,r.pérdidas,!!r.guardado,!!r.cabina,!!r.natural],
      data:{...fields(r,resources+' '+time),jsMiB:end.jsMiB,externoMiB:end.almacenamientoExternoMiB,
        píxeles:r.resolución?.[0]*r.resolución?.[1],pssMiB:pss(end.chromium),
        grupoMiB:r.grupoLinux?.máximoMiB,metrosSinGuardar:r.guardado?.metrosSinGuardar}}
  }
  throw Error('Se esperaba el JSON de memoria, fluidez, arranque o conducción por el Paseo')
}

function summarize(values){
  const n=values.length,k=Math.floor(n/2)
  values.sort((a,b)=>a-b)
  return {mín:values[0],mediana:n%2?values[k]:(values[k-1]+values[k])/2,máx:values.at(-1)}
}

export function comparar(base,current){
  if(!base.length || !current.length)throw Error('Repite --antes y --despues una vez por fichero JSON')
  const a=base.map(measurement),b=current.map(measurement),all=a.concat(b)
  const {config}=a[0]
  if(all.some(r=>JSON.stringify(r.config)!==JSON.stringify(config)))throw Error('Se han mezclado escenarios distintos')
  const rows=[]
  for(const name of Object.keys(a[0].data)){
    if(all.some(x=>!Number.isFinite(x.data[name])))continue
    const before=summarize(a.map(x=>x.data[name])),after=summarize(b.map(x=>x.data[name]))
    const delta=after.mediana-before.mediana
    rows.push({medida:name,antes:before,después:after,diferencia:+delta.toFixed(3),
      cambio:after.mín>before.máx?'sube':after.máx<before.mín?'baja':after.mín===before.máx &&
        before.mín===after.máx?'igual':'se solapan'})
  }
  if(!rows.length)throw Error('No hay mediciones comunes')
  return {escenario:config,pasadas:[a.length,b.length],resultados:rows}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const files={type:'string',multiple:true,default:[]}
  const {values}=parseArgs({options:{antes:files,despues:files,json:{type:'boolean'}}})
  const read=paths=>Promise.all(paths.map(async path=>leerConsumo(await readFile(path,'utf8'))))
  const result=comparar(await read(values.antes),await read(values.despues))
  if(values.json)console.log(JSON.stringify(result))
  else{
    const fmt=r=>r.mín===r.máx?r.mediana:r.mediana.toFixed(2)+' ['+r.mín+', '+r.máx+']'
    console.log(result.escenario[0],'· pasadas',result.pasadas.join(' y '),'· mediana [mínimo, máximo]')
    console.table(result.resultados.map(r=>({...r,antes:fmt(r.antes),después:fmt(r.después)})))
  }
}
