import { district, districts } from './almeria.js'

// Un único resumen por pestaña. Nunca se copian mensajes, direcciones,
// identificadores, nombres del plano importado ni posiciones de la partida.
export const diagnosticKey='almeria.diagnostico.v1'
const limit=4096
const events=['inicio','listo','pérdida de foco','oculto','visible','salida','vuelta desde caché','reintento solicitado',
  'software solicitado','pérdida WebGL','contexto devuelto','imagen recuperada','reconstrucción fallida',
  'error de carga','error de descarga','error en juego','error de script','promesa rechazada','fallo de guardado',
  'fallo al iniciar WebGL','fallo al cambiar el atlas','reserva de imagen fallida','reserva de malla fallida','memoria WebGL insuficiente','error WebGL',
  'subir','bajar','entrada al interior','salida a la calle','inicio protegido','calidad reducida']
const states=['cargando','jugando','oculta','interrumpida','salida','en caché','error']
const errors=['Error','RangeError','TypeError','ReferenceError','SyntaxError','QuotaExceededError','NotAllowedError',
  'SecurityError','AbortError','InvalidStateError','NetworkError','DownloadError']
const qualities=['auto','stable','0','1','2','3']
const zones=districts.map(([name])=>name)
const indoorGames=['dardos','futbolin','billar','karaoke','escalada','crossfit']
const activities=[...indoorGames,'a pie','coche','taxi','autobús','pasajero','bicicleta','patinete','interior','pesca',
  'uvas','música','penaltis','damas','cometa','balanza','agilidad','rayuela','patinaje','navegación','práctica','noria','kart']
const panels=['map','air','garage','pause','tutorial','album','credits','dataPage','today','choices']
const measures=['segundos','arranqueMs','ancho','alto','nivel','capasPx','sala','vista','muestras','fps','p95Ms',
  'máximoMs','másDe100Ms','llamadas','actualizacionesSombras','llamadasPorSombra','triángulos',
  'mallas','búferes','mallasMiB','índicesMiB','picoMallasMiB','límitesMiB','proyecciónMiB',
  'atlasMiB','sombrasMiB','espejosMiB','reflejosMiB','ortofotoMiB','profundidadMiB',
  'texturas','texturasMiB','destinos','programas','planosMiB','copiasMiB','webpMiB','callesMiB',
  'edificiosMiB','interioresMiB','pantallaMiB','pérdidas','recuperaciones','interrupciones']
const oneOf=(list,item)=>list.includes(item)?item:undefined
const number=x=>Number.isFinite(x) && x>=0 && x<1e10?Math.round(x*100)/100:undefined
const valid=(value,pattern)=>typeof value==='string' && pattern.test(value)?value:undefined

// Tratar el contenido del almacén como entrada ajena. Rehacer cada campo
// también al leer una sesión anterior a fin de no exportar texto arbitrario.
function safe(data){
  const version=valid(data?.versión,/^(?:[a-f0-9]{12}|desarrollo)$/)
  const estado=oneOf(states,data?.estado)
  if(!version || !estado)return
  const result={versión:version,estado,
    sistema:valid(data.sistema,/^(?:iOS|iPadOS|macOS|Android|Windows|Linux|desconocido)(?: [0-9]{1,3}(?:\.[0-9]{1,3})?)?$/),
    navegador:valid(data.navegador,/^(?:Safari|Chrome|Firefox|Edge|WebKit|desconocido)(?: [0-9]{1,3}(?:\.[0-9]{1,3})?)?$/),
    navegación:oneOf(['reload','navigate','back_forward','desconocida'],data.navegación),
    descarte:data.descarte===true || undefined,
    motor:oneOf(['WebGL 2','software'],data.motor),gráficos:oneOf(qualities,data.gráficos),preferencia:oneOf(qualities,data.preferencia),
    ritmo:oneOf(['auto','eco','60','free'],data.ritmo),zona:oneOf(zones,data.zona),
    actividad:oneOf(activities,data.actividad),panel:oneOf(panels,data.panel)}
  for(const key of measures)result[key]=number(data[key])
  result.sucesos=[]
  if(Array.isArray(data.sucesos))for(const e of data.sucesos.slice(-12)){
    if(Array.isArray(e) && number(e[0])!==undefined && events.includes(e[1])){
      const event=[number(e[0]),e[1]]
      if(errors.includes(e[2]))event.push(e[2])
      result.sucesos.push(event)
    }
  }
  return result
}

export function platform({userAgent:ua='',maxTouchPoints=0}={}){
  const identify=(list,fallback)=>{
    for(const [name,pattern] of list){
      const m=ua.match(pattern)
      if(m)return name+(m[1]?' '+m[1].replace('_','.'):'')
    }
    return fallback
  }
  const version='([0-9]{1,3}(?:[_.][0-9]{1,3})?)'
  const sistema=identify([
    ['iPadOS',new RegExp('iPad.*?OS '+version)],
    ['iOS',new RegExp('(?:iPhone|iPod).*?OS '+version)],
    ['Android',new RegExp('Android '+version)],
    [/Macintosh/.test(ua) && maxTouchPoints>1?'iPadOS':'macOS',/Macintosh/],
    ['Windows',/Windows/],['Linux',/Linux/]
  ],'desconocido')
  const navegador=identify([
    ['Edge',new RegExp('Edg(?:iOS|A)?/'+version)],
    ['Firefox',new RegExp('(?:FxiOS|Firefox)/'+version)],
    ['Chrome',new RegExp('(?:CriOS|Chrome)/'+version)],
    ['Safari',new RegExp('Version/'+version+'.*Safari/')],
    ['WebKit',/AppleWebKit/]
  ],'desconocido')
  return {sistema,navegador}
}

function activity(sim){
  for(const [key,name] of [['pesca','pesca'],['uvas','uvas'],['penalties','penaltis'],['damas','damas'],
    ['cometa','cometa'],['weighing','balanza'],['agility','agilidad'],['music','música'],['rayuela','rayuela'],
    ['skate','patinaje'],['voyage','navegación'],['passenger','pasajero'],['bike','bicicleta'],['scooter','patinete'],
    ['ride','noria'],['kart','kart']])
    if(sim[key])return name
  if(sim.room && sim.roomState?.practica)return oneOf(indoorGames,sim.room.juego?.modo)||'práctica'
  if(sim.room)return sim.roomState?.playing?'música':'interior'
  if(sim.drive)return sim.car.bus?'autobús':sim.car.work?'taxi':'coche'
  return 'a pie'
}

const mib=n=>number(n/1048576)
function details({renderer:r,world,sim,panel,quality,selected,pacing,webp}){
  const result={gráficos:quality,preferencia:selected,ritmo:pacing,panel}
  if(sim?.player){
    const position=sim.room && sim.outside || sim.player
    result.zona=district(position.x,position.z)
    result.actividad=activity(sim)
    result.sala=sim.room?.id
    result.vista=sim.view
  }
  if(!r)return result
  const info=r.resources()
  Object.assign(result,{motor:r.gl?'WebGL 2':'software',ancho:r.width,alto:r.height,nivel:r.quality,capasPx:r.layerSize,
    mallas:r.meshCount,búferes:r.gl?r.meshCount*2+(r.instanceBuffer?1:0):undefined,mallasMiB:mib(r.meshBytes),índicesMiB:mib(r.indexBytes),
    picoMallasMiB:mib(r.peakBytes),límitesMiB:mib(r.groupBytes),proyecciónMiB:mib(info.projection),
    atlasMiB:mib(info.atlas),sombrasMiB:mib(info.shadow),espejosMiB:mib(info.mirrors),
    reflejosMiB:mib(info.probe),ortofotoMiB:mib(info.ortho),profundidadMiB:mib(info.depth),
    copiasMiB:mib(r.savedBytes),texturas:info.count,texturasMiB:mib(info.bytes),destinos:info.targets,
    programas:info.programs,pantallaMiB:mib(info.screen)})
  if(webp){
    let total=0
    // Son Blob: ocupan fuera del montón de la página.
    for(const src of webp.values())total+=src.size
    result.webpMiB=mib(total)
  }
  if(world){
    let rooms=0,plans=0
    for(const room of world.city.rooms?.values()||[])if(room.handle)for(const obj of room.handle)rooms+=obj.mesh.bytes
    for(const obj of world.landmarks)plans+=obj.plan?.bytes||0
    Object.assign(result,{planosMiB:mib(plans),callesMiB:mib(world.bytes),edificiosMiB:mib(world.resident),interioresMiB:mib(rooms)})
  }
  return result
}

// La ventana móvil sólo recibe números al terminar un fotograma de juego.
// Calcular percentiles y promedios en los puntos de guardado y al exportar.
export class FrameStats {
  constructor(){
    this.times=new Float32Array(180)
    this.calls=new Uint32Array(180)
    this.shadows=new Uint32Array(180)
    this.triangles=new Uint32Array(180)
    this.count=this.seconds=0
  }
  frame(dt,r){
    const i=this.count++%this.times.length
    this.times[i]=dt*1000
    this.calls[i]=r.drawCalls
    this.shadows[i]=r.shadowCalls
    this.triangles[i]=r.triangles
    this.seconds+=dt
  }
  read(){
    const n=Math.min(this.count,this.times.length)
    if(!n)return {}
    const times=this.times.slice(0,n).sort()
    let sum=0,calls=0,triangles=0,long=0,shadows=0,updates=0
    for(let i=0;i<n;i++){
      sum+=times[i]
      if(times[i]>100)long++
      calls+=this.calls[i]
      if(this.shadows[i]){updates++;shadows+=this.shadows[i]}
      triangles+=this.triangles[i]
    }
    return {muestras:n,fps:1000*n/sum,p95Ms:times[Math.ceil(n*.95)-1],máximoMs:times[n-1],
      másDe100Ms:long,llamadas:calls/n||undefined,triángulos:triangles/n||undefined,
      actualizacionesSombras:updates||undefined,llamadasPorSombra:updates?shadows/updates:undefined}
  }
}

function interruption(previous,navigation,discarded){
  if(!previous || navigation!=='reload' && !discarded)return false
  if(['salida','en caché','error'].includes(previous.estado))return false
  return !['reintento solicitado','software solicitado'].includes(previous.sucesos.at(-1)?.[1])
}

export class Diagnostics {
  constructor(getState,env=globalThis){
    this.env=env
    this.getState=getState
    this.stats=new FrameStats()
    let navigation
    try{navigation=env.performance?.getEntriesByType?.('navigation')?.[0]?.type}catch{}
    try{
      // Una pestaña nueva puede heredar una copia del almacén de su origen.
      const data=!(env.opener && navigation==='navigate') && env.sessionStorage.getItem(diagnosticKey)
      if(data && data.length<=limit)this.previous=safe(JSON.parse(data))
    }catch{}
    const discarded=env.document?.wasDiscarded===true
    this.unexpected=interruption(this.previous,navigation,discarded)
    const count=this.unexpected?1+(this.previous.interrupciones||0):0
    this.info={
      versión:valid(env.ALMERIA_VERSION,/^[a-f0-9]{12}$/)||'desarrollo',...platform(env.navigator),
      estado:'cargando',navegación:navigation||'desconocida',descarte:discarded,
      interrupciones:count,pérdidas:0,recuperaciones:0,sucesos:[]
    }
    this.protect=count>=2
    this.save('inicio')
  }
  save(event,state,error){
    const data=this.info
    if(state)data.estado=state
    if(events.includes(event)){
      if(event==='pérdida WebGL')data.pérdidas++
      if(event==='imagen recuperada'){data.recuperaciones++;this.frozen=false}
      if(event==='listo')data.arranqueMs=Math.round(this.env.performance?.now?.()||0)
      if(event==='error de script' || event==='promesa rechazada'){
        if(data.sucesos.at(-1)?.[1]===event)return
      }
      const entry=[Math.round(this.stats.seconds),event]
      try{
        const type=oneOf(errors,error?.name)
        if(type)entry.push(type)
      }catch{}
      data.sucesos.push(entry)
      if(data.sucesos.length>12)data.sucesos.shift()
    }
    // Conservar la última muestra útil durante la interrupción. Un fallo
    // al consultar un recurso o guardar el diagnóstico no detiene la partida.
    try{
      if(!this.frozen)this.last=details(this.getState())
    }catch{}
    if(event==='pérdida WebGL')this.frozen=true
    const result=safe({...data,...this.last,...this.stats.read(),segundos:Math.round(this.stats.seconds)})
    try{
      const text=JSON.stringify(result)
      if(text.length<=limit && text!==this.written){
        this.env.sessionStorage.setItem(diagnosticKey,text)
        this.written=text
      }
    }catch{}
    return result
  }
  report(){
    const now=this.save()
    const requested=this.previous?.sucesos.some(([,type])=>type==='reintento solicitado')
    const software=now.motor==='software' && this.previous?.sucesos.some(([,type])=>type==='software solicitado')
    const reading=now.descarte?'El navegador indica que descartó la página. Causa desconocida.':
      this.unexpected?'Posible interrupción sin señal de salida. Causa desconocida.':
      software?'Reapertura por software solicitada en el juego.':
      now.navegación==='reload'?requested?'Recarga solicitada en el juego.':'Recarga del documento. Podría ser manual. Causa desconocida.':
      'Sin evidencia concluyente de cierre inesperado.'
    return JSON.stringify({
      juego:'Almería 3D · A tu aire',
      lectura:reading,
      imagen:now.recuperaciones?'Se recuperó WebGL sin recargar este documento.':undefined,
      medidas:'Recursos estimados del motor en MiB. Las categorías se solapan. No miden la memoria total del dispositivo. Tiempos de juego en segundos y última ventana de hasta 180 intervalos.',
      actual:now,anterior:this.previous
    },null,2)
  }
}
