// Entrada exclusiva de Almeria-fluidez.html. La partida normal y la web
// no cargan este módulo. El informe se guarda solo al pedirlo en pausa.
import '../src/main.js'
import { Renderer,presets } from '../src/render.js'
import { SoftwareRenderer } from '../src/software.js'
import { Traffic, TrafficView } from '../src/traffic.js'
import { World } from '../src/world.js'
import { observarMallas } from './medir-mallas.mjs'
import { saveDownload } from '../src/data.js'
import { medirFase } from './tiempos.js'
import { medirRecorrido, textoMedicion } from './informe-fluidez.mjs'
import { etapasCarga, fasesCarga, observarPausas, primerDibujo } from './inicio-fluidez.mjs'

const webgl=observarMallas(Renderer.prototype)
const software=observarMallas(SoftwareRenderer.prototype)
const loading=document.getElementById('loading'),pause=document.getElementById('pause')
const summary=document.createElement('small')
summary.style.cssText='font-size:13px;line-height:1.45;color:var(--quiet);white-space:pre-line'
const decimal=value=>value.toFixed(1).replace('.',',')
const mib=bytes=>decimal(bytes/1048576)+' MiB'
const barra=document.getElementById('progress').parentElement
// main.js ya ha iniciado la lectura de los recursos al instalar la sonda.
const etapas=etapasCarga(performance.now()),inicio={}
const pausas=observarPausas(globalThis.PerformanceObserver,etapas)
const progreso=new MutationObserver(()=>etapas.marcar(+barra.getAttribute('aria-valuenow'),performance.now()))
progreso.observe(barra,{attributes:true,attributeFilter:['aria-valuenow']})
const panelInicial=new MutationObserver(()=>{
  if(document.body.classList.contains('panelOpen'))cancelarInicio()
})
let cancelarDibujo
function cancelarInicio(){
  cancelarDibujo?.()
  cancelarDibujo=null
  panelInicial.disconnect()
  document.removeEventListener('visibilitychange',cancelarInicio)
}
function textoInicio(){
  const {etapasMs:e,pausas:p,primerDibujoMs:d}=inicio
  const fase=p?.cantidad && Object.keys(fasesCarga).find(k=>p.porEtapa?.[k].mayorMs===p.mayorMs)
  return (e?'\nPreparación '+decimal(e.preparacion/1000)+' s · Ciudad '+decimal(e.ciudad/1000)+
    ' s\nEscenario '+decimal(e.mundo/1000)+' s · Primera vista '+decimal(e.vista/1000)+' s':'')+
    (p?'\nPausas > 50 ms · '+p.cantidad:'')+
    (p?.cantidad?'\nMayor pausa · '+decimal(p.mayorMs)+'\u00a0ms'+(fase?' · '+fasesCarga[fase]:''):'')+
    (d!=null?'\nHasta el siguiente dibujo · '+decimal(d)+'\u00a0ms':'')
}
let cargaMs
const ready=new MutationObserver(()=>{
  if(!loading.hidden)return
  ready.disconnect()
  // Desde el inicio de la navegación, incluida la lectura del propio HTML.
  cargaMs=performance.now()
  progreso.disconnect()
  inicio.etapasMs=etapas.terminar(cargaMs)
  inicio.pausas=pausas?.(cargaMs,setTimeout)
  const seconds=decimal(cargaMs/1000)
  const stats=document.getElementById('planB').hidden?webgl:software
  if(!document.hidden && !document.body.classList.contains('panelOpen')){
    const motor=stats===software?SoftwareRenderer:Renderer
    cancelarDibujo=primerDibujo(motor.prototype,cargaMs,ms=>{
      cancelarInicio()
      inicio.primerDibujoMs=ms
    })
    panelInicial.observe(document.body,{attributes:true,attributeFilter:['class']})
    document.addEventListener('visibilitychange',cancelarInicio)
  }
  new MutationObserver(()=>{
    if(pause.hidden)return
    cancelarInicio()
    summary.textContent='Carga inicial · '+seconds+' s'+textoInicio()+'\nMallas · '+mib(stats.bytes)+' · Pico '+mib(stats.peak)+
      (stats.projection?'\nProyección por software · '+mib(stats.projection):'')+
      (stats.bounds.bytes?'\nLímites de visibilidad · '+mib(stats.bounds.bytes):'')
  }).observe(pause,{attributes:true,attributeFilter:['hidden']})
})
ready.observe(loading,{attributes:true,attributeFilter:['hidden']})

const resume=document.querySelector('#pause .primary[data-action="resume"]')
const button=document.createElement('button'),report=document.createElement('output')
button.textContent='Medir 30 s de juego'
report.style.cssText='font-size:14px;line-height:1.45;white-space:pre-line'
report.textContent='Juega hasta que aparezca el aviso y vuelve a pausa para ver el resultado.'
const guardar=document.createElement('button')
guardar.textContent='Guardar última medición (JSON)'
guardar.hidden=true
let ultima
guardar.onclick=()=>{
  const blob=new Blob([JSON.stringify(ultima)],{type:'application/json'})
  saveDownload(blob,'Almeria-fluidez-'+(ultima.ajustes.motor==='Software'?'cpu':'webgl')+'.json')
}
resume.after(button,report,guardar,summary)

function notify(){
  const notice=document.createElement('span')
  notice.id='avisoMedicion'
  notice.className='glass'
  notice.setAttribute('role','status')
  notice.style.cssText='position:absolute;top:25%;left:50%;transform:translateX(-50%);padding:10px 16px;width:max-content;max-width:90%;pointer-events:none;z-index:3'
  // Algunas actividades ocultan el HUD de la calle. El aviso debe seguir
  // viéndose durante la partida y quedar por debajo de los menús.
  document.getElementById('toast').after(notice)
  notice.textContent='Medición lista · Consulta la pausa'
  setTimeout(()=>notice.remove(),3500)
}

button.onclick=()=>{
  cancelarInicio()
  const cpu=!document.getElementById('planB').hidden
  const engine=(cpu?SoftwareRenderer:Renderer).prototype,original=engine.render
  const opcion=id=>document.getElementById(id).selectedOptions[0].textContent
  const recorrido=medirRecorrido({
    motor:cpu?'Software':'WebGL 2',
    mapa:document.getElementById('mapButton').textContent,
    trafico:document.getElementById('traffic').checked,
    calidad:opcion('quality'),fotogramas:opcion('pacing')
  },presets.map(p=>p.name))
  const traffic=medirFase(Traffic.prototype,'step')
  const animation=medirFase(TrafficView.prototype,'draw')
  const city=medirFase(World.prototype,'visible')
  const cancel=()=>{
    finish()
    report.textContent='Medición interrumpida. Juega 30 s sin abrir paneles ni cambiar de aplicación.'+
      (ultima?' Puedes guardar la medición anterior.':'')
  }
  const panels=new MutationObserver(()=>{
    if(document.body.classList.contains('panelOpen'))cancel()
  })
  function finish(){
    engine.render=original
    panels.disconnect()
    document.removeEventListener('visibilitychange',cancel)
    return {trafico:traffic.stop(),animacion:animation.stop(),ciudad:city.stop()}
  }
  // Medir la cadencia entre dos dibujos de la partida. No forzar una
  // lectura de la GPU ni contar los refrescos que se salta el limitador.
  engine.render=function(...args){
    const start=performance.now()
    const result=original.apply(this,args)
    const now=performance.now(),include=recorrido.iniciado
    traffic.frame(include)
    animation.frame(include)
    city.frame(include)
    if(recorrido.frame(start,now,this,args[1],args[4])){
      ultima=recorrido.terminar(finish(),cpu?software:webgl,cargaMs)
      ultima.inicio={...inicio}
      report.textContent=textoMedicion(ultima)
      guardar.hidden=false
      notify()
    }
    return result
  }
  resume.click()
  panels.observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',cancel)
}
