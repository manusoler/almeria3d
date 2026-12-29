// Entrada exclusiva de Almeria-fluidez.html. La partida normal y la web
// no cargan este módulo. El informe solo vive en la pantalla de pausa.
import '../src/main.js'
import { Renderer,presets } from '../src/render.js'
import { SoftwareRenderer } from '../src/software.js'
import { Traffic, TrafficView } from '../src/traffic.js'
import { World } from '../src/world.js'
import { observarMallas } from './medir-mallas.mjs'
import { medirFase, times } from './tiempos.js'

const webgl=observarMallas(Renderer.prototype)
const software=observarMallas(SoftwareRenderer.prototype)
const loading=document.getElementById('loading'),pause=document.getElementById('pause')
const summary=document.createElement('small')
summary.style.cssText='font-size:13px;line-height:1.45;color:var(--quiet);white-space:pre-line'
const decimal=value=>value.toFixed(1).replace('.',',')
const mib=bytes=>decimal(bytes/1048576)+' MiB'
const ready=new MutationObserver(()=>{
  if(!loading.hidden)return
  ready.disconnect()
  // Desde el inicio de la navegación, incluida la lectura del propio HTML.
  const seconds=decimal(performance.now()/1000)
  const stats=document.getElementById('planB').hidden?webgl:software
  new MutationObserver(()=>{
    if(!pause.hidden)summary.textContent='Carga inicial · '+seconds+' s\nMallas · '+mib(stats.bytes)+' · Pico '+mib(stats.peak)+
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
resume.after(button,report,summary)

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
  const cpu=!document.getElementById('planB').hidden
  const engine=(cpu?SoftwareRenderer:Renderer).prototype,original=engine.render
  const intervals=[],drawing=[]
  const traffic=medirFase(Traffic.prototype,'step')
  const animation=medirFase(TrafficView.prototype,'draw')
  const city=medirFase(World.prototype,'visible')
  const phases=[traffic,animation,city]
  let first,previous
  let initial,quality,width,height,changes=0
  let lowest,minQuality=Infinity,minPixels=Infinity
  const image=()=>presets[quality].name+' · '+width+' × '+height
  const cancel=()=>finish('Medición interrumpida. Juega 30 s sin abrir paneles ni cambiar de aplicación.')
  const panels=new MutationObserver(()=>{
    if(document.body.classList.contains('panelOpen'))cancel()
  })
  function finish(text){
    engine.render=original
    for(const phase of phases)phase.stop()
    panels.disconnect()
    document.removeEventListener('visibilitychange',cancel)
    report.textContent=text
  }
  // Medir la cadencia entre dos dibujos de la partida. No forzar una
  // lectura de la GPU ni contar los refrescos que se salta el limitador.
  engine.render=function(...args){
    const start=performance.now()
    const result=original.apply(this,args)
    const now=performance.now()
    for(const phase of phases)phase.frame(first!==undefined)
    if(first===undefined)first=now
    else {
      intervals.push(now-previous)
      drawing.push(now-start)
    }
    if(this.quality!==quality || this.width!==width || this.height!==height){
      quality=this.quality
      width=this.width
      height=this.height
      if(initial)changes++
      else initial=image()
      // Si recupera el detalle de partida, el inicio y el final por sí
      // solos no dicen hasta dónde se redujo la imagen.
      if(quality<minQuality || quality===minQuality && width*height<minPixels){
        minQuality=quality
        minPixels=width*height
        lowest=image()
      }
    }
    previous=now
    const ms=now-first
    if(ms>=30000){
      const t=times(intervals),fps=(1000*t.muestras/ms).toFixed(1).replace('.',',')
      const time=v=>v.toLocaleString('es-ES')+' ms'
      const before=changes?initial+' al inicio · '+changes+(changes===1?' cambio':' cambios')+'\n':''
      const end=image()
      const minimum=lowest!==initial && lowest!==end?'Mínimo · '+lowest+'\n':''
      const pair=t=>t.media.toLocaleString('es-ES')+' / '+t.p95.toLocaleString('es-ES')
      finish((cpu?'Software':'WebGL 2')+' · '+end+' al terminar\n'+before+minimum+
        fps+' fps · '+t.muestras+' intervalos · '+t['>50']+' de más de 50 ms\n'+
        'Mediana '+time(t.p50)+' · p95 '+time(t.p95)+' · p99 '+time(t.p99)+' · Máximo '+time(t.máximo)+'\n'+
        'Media / p95 por fotograma en ms\n'+
        'Tráfico '+pair(traffic.stats())+' · Animación '+pair(animation.stats())+'\n'+
        'Ciudad '+pair(city.stats())+' · '+(cpu?'Dibujo ':'Envío a WebGL ')+pair(times(drawing)))
      notify()
    }
    return result
  }
  resume.click()
  panels.observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',cancel)
}
