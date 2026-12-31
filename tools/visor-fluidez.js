import { intervaloEn, leerMedicion } from './leer-fluidez.mjs'
import { fasesCarga } from './inicio-fluidez.mjs'

const $=selector=>document.querySelector(selector)
const entradas=[...document.querySelectorAll('.carga')]
const informes=[null,null], turnos=[0,0]
const fmt=(n,d=1)=>n.toFixed(d).replace('.',',')
const mb=bytes=>fmt(bytes/1048576)+' MiB'
const segundos=ms=>fmt(ms/1000,2)+' s'
const perfil=p=>p.nombre+' · '+p.ancho+' × '+p.alto
let instante=0,duracion=0,tope=0,vistas=[]

function limpiar(i){
  turnos[i]++
  informes[i]=null
  const label=entradas[i]
  label.querySelector('input').value=''
  label.querySelector('b').textContent='Abrir'
  label.querySelector('strong').innerHTML=i?'Segundo recorrido<small>Opcional</small>':'Primer recorrido<small>Archivo JSON</small>'
}
function prepararTabla(tabla,datos){
  tabla.replaceChildren()
  const fila=(nombre,leer,cabecera=false)=>{
    const tr=document.createElement('tr')
    for(const [i,t] of [nombre,...datos.map(leer)].entries()){
      const c=document.createElement(cabecera||!i?'th':'td')
      if(i)c.dataset.id=datos[i-1].id
      c.append(t)
      if(cabecera||!i)c.scope=cabecera?'col':'row'
      tr.append(c)
    }
    const seccion=cabecera?tabla.createTHead():tabla.tBodies[0]||tabla.createTBody()
    seccion.append(tr)
  }
  fila('Medida',r=>r.id,true)
  return fila
}
function resumen(datos){
  const fila=prepararTabla($('#resumen'),datos)
  fila('FPS',r=>fmt(r.fps))
  fila('Mediana',r=>fmt(r.resumenMs.intervalo.p50)+' ms')
  for(const [n,k] of [['p95','p95'],['p99','p99'],['Máximo','máximo']])fila(n,r=>fmt(r.resumenMs.intervalo[k])+' ms')
  fila('Más de 50 ms',r=>r.resumenMs.intervalo['>50']+' / '+r.finales.length)
  fila('Cambios de perfil o tamaño',r=>r.perfiles.length-1)
  fila('Pico de mallas',r=>mb(r.memoriaBytes.picoMallas))
  fila('Carga inicial',r=>segundos(r.cargaMs))
  carga(datos)
  const [a,b]=datos
  const distintos=b && ['motor','mapa','trafico','calidad','fotogramas'].some(k=>a.ajustes[k]!==b.ajustes[k])
  const pantalla=b && perfil(a.perfiles[0])!==perfil(b.perfiles[0])
  $('#aviso').textContent=distintos||pantalla?'Las partidas usan diferentes ajustes o resoluciones iniciales. Comprueba los detalles de cada gráfica.':''
}

function carga(datos){
  const panel=$('#tiemposCarga')
  const fila=prepararTabla(panel.querySelector('table'),datos)
  panel.hidden=!datos.some(r=>r.inicio?.etapasMs || r.inicio?.pausas || r.inicio?.primerDibujoMs!=null)
  if(datos.some(r=>r.inicio?.etapasMs)){
    for(const [k,n] of [['preparacion','Preparación'],['ciudad','Ciudad'],['mundo','Escenario'],['vista','Primera vista']]){
      fila(n,r=>r.inicio?.etapasMs?segundos(r.inicio.etapasMs[k]):'—')
    }
  }
  if(datos.some(r=>r.inicio?.pausas)){
    fila('Pausas de carga > 50 ms',r=>r.inicio?.pausas?.cantidad??'—')
    fila('Pausa más larga',r=>r.inicio?.pausas?.cantidad?fmt(r.inicio.pausas.mayorMs)+' ms':'—')
  }
  const detalle=$('#pausasCarga')
  detalle.hidden=!datos.some(r=>r.inicio?.pausas?.porEtapa)
  const tabla=detalle.querySelector('table')
  if(detalle.hidden)tabla.replaceChildren()
  else{
    const pausa=prepararTabla(tabla,datos)
    // La longitud es comparable entre columnas, también si un informe
    // anterior no incluye el detalle de las etapas.
    const maximo=Math.max(...datos.map(r=>r.inicio?.pausas?.porEtapa?r.inicio.pausas.mayorMs:0))
    for(const [k,n] of Object.entries(fasesCarga)){
      pausa(n,r=>{
        const p=r.inicio?.pausas?.porEtapa?.[k]
        if(!p)return '—'
        if(!p.cantidad)return '0'
        const valor=document.createElement('span')
        valor.textContent=p.cantidad+' · '+fmt(p.mayorMs)+' ms'
        valor.style.setProperty('--ancho',100*p.mayorMs/maximo+'%')
        return valor
      })
    }
  }
  if(datos.some(r=>r.inicio?.primerDibujoMs!=null)){
    fila('Hasta el siguiente dibujo',r=>r.inicio?.primerDibujoMs!=null?fmt(r.inicio.primerDibujoMs)+' ms':'—')
  }
}

function grafica(canvas,r){
  const escala=Math.min(devicePixelRatio,2)
  const w=canvas.width=Math.round(canvas.clientWidth*escala)
  const h=canvas.height=Math.round(canvas.clientHeight*escala)
  const c=canvas.getContext('2d')
  const y=ms=>h-3-(h-6)*ms/tope
  // Conservar el intervalo más largo por columna al reducir el ancho.
  const barras=new Float64Array(w)
  for(const [i,ms] of r.seriesMs.intervalo.entries()){
    const x=Math.min(w-1,Math.floor(w*r.finales[i]/duracion))
    barras[x]=Math.max(barras[x],ms)
  }
  for(const [x,ms] of barras.entries()){
    if(!ms)continue
    c.fillStyle=ms>50?'#ff977c':'#80dce3'
    c.fillRect(x,y(ms),1,h-y(ms))
  }
  c.setLineDash([6*escala,4*escala])
  c.lineWidth=escala
  c.strokeStyle='#ffde97'
  c.beginPath()
  c.moveTo(0,y(1000/30));c.lineTo(w,y(1000/30));c.stroke()
}

function mover(ms){
  instante=Math.min(duracion,Math.max(0,ms))
  $('#instante').textContent=segundos(instante)
  for(const v of vistas){
    const {datos:r,rango,guia,lectura,valores}=v
    rango.value=instante
    guia.style.left='calc('+instante/duracion*100+'% - 1px)'
    const i=intervaloEn(r.finales,instante)
    const fuera=instante>r.duracionMs+.001
    let j=r.perfiles.length-1
    while(j && r.perfiles[j].ms>r.finales[i]+.000001)j--
    const p=r.perfiles[j]
    lectura.textContent=fuera?'Fin del recorrido':segundos(instante)+' · '+perfil(p)+' · Intervalo '+(i+1)+' de '+r.finales.length
    for(const [k,celda] of valores){
      const tiempo=r.seriesMs[k][i]
      celda.textContent=fuera?'—':fmt(tiempo,2)+' ms'
      celda.classList.toggle('lento',!fuera && tiempo>50)
    }
    rango.setAttribute('aria-valuetext',lectura.textContent+' · '+valores[0][1].textContent)
  }
}

function panel(r){
  const a=r.ajustes,art=document.createElement('article')
  art.dataset.id=r.id
  art.innerHTML=`
    <header><h2></h2><button>Ir al máximo</button></header>
    <p class="ajustes"></p>
    <div class="grafica">
      <canvas aria-hidden="true"></canvas><div class="guia"></div>
      <input type="range" min="0" step="any">
    </div>
    <div class="marcas"><span>0 s</span><span class="escala"></span><span class="fin"></span></div>
    <p class="lectura"></p><div class="tiempos"></div>
    <p class="maximo"></p><p class="memoria"></p>`
  const ver=s=>art.querySelector(s)
  ver('h2').textContent=r.id+' · '+a.motor
  ver('.ajustes').textContent=a.mapa+' · '+a.calidad+' · '+a.fotogramas+' · '+(a.trafico?'Con tráfico':'Sin tráfico')
  ver('.escala').textContent='Escala de 0 a '+tope+' ms'
  ver('.fin').textContent=segundos(duracion)
  const {camara,finMs,hora}=r.peor,m=r.memoriaBytes
  const reloj=[Math.floor(hora),Math.floor(hora*60)%60].map(t=>String(t).padStart(2,'0')).join(':')
  ver('.maximo').textContent='Máximo a los '+segundos(finMs)+' · '+reloj+' en el juego · Cámara X '+fmt(camara.x)+' m, Z '+fmt(camara.z)+' m'
  ver('.memoria').textContent='Mallas al final '+mb(m.mallas)+(m.proyeccion?' · Proyección '+mb(m.proyeccion)+' · Límites '+mb(m.limites):'')
  const valores=[]
  for(const [k,t] of [['intervalo','Intervalo'],['trafico','Tráfico'],['animacion','Animación'],['ciudad','Ciudad'],
    ['dibujo',a.motor==='Software'?'Dibujo':'Envío']]){
    const div=document.createElement('div'),nombre=document.createElement('span'),dato=document.createElement('b')
    nombre.textContent=t
    div.append(nombre,dato)
    ver('.tiempos').append(div)
    valores.push([k,dato])
  }
  ver('button').onclick=()=>mover(finMs)
  const rango=ver('input')
  rango.setAttribute('aria-label','Instante del recorrido '+r.id)
  rango.max=duracion
  rango.oninput=()=>mover(+rango.value)
  rango.onkeydown=e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return
    e.preventDefault()
    const i=intervaloEn(r.finales,instante)+(e.key==='ArrowRight'?1:-1)
    mover(i<0?0:r.finales[i]??r.duracionMs)
  }
  $('#lecturas').append(art)
  return {datos:r,canvas:ver('canvas'),rango,guia:ver('.guia'),lectura:ver('.lectura'),valores}
}

function redibujar(){
  for(const v of vistas)grafica(v.canvas,v.datos)
}
function mostrar(){
  const datos=informes.filter(Boolean)
  $('#contenido').hidden=!datos.length
  $('#ayuda').open=!datos.length
  $('#lecturas').replaceChildren()
  $('#lecturas').classList.toggle('doble',datos.length===2)
  vistas=[]
  if(!datos.length){
    $('#tiemposCarga').open=false
    for(const tabla of document.querySelectorAll('table'))tabla.replaceChildren()
    return
  }
  resumen(datos)
  duracion=Math.max(...datos.map(r=>r.duracionMs))
  tope=Math.ceil(Math.max(60,...datos.map(r=>r.peor.intervaloMs))/20)*20
  vistas=datos.map(panel)
  mover(datos[0].peor.finMs)
  redibujar()
}

async function abrir(i,archivo){
  if(!archivo)return
  const turno=++turnos[i],id=i?'B':'A'
  $('#mensaje').textContent=''
  try{
    if(archivo.size>4*1024*1024)throw Error('El archivo ocupa más de 4 MiB.')
    const r=leerMedicion(await archivo.text())
    if(turnos[i]!==turno)return
    r.id=id
    informes[i]=r
    const etiqueta=entradas[i]
    etiqueta.querySelector('strong').textContent=archivo.name
    etiqueta.querySelector('b').textContent='Cambiar'
    mostrar()
  }catch(e){
    if(turnos[i]!==turno)return
    const mensaje=e instanceof SyntaxError?'El archivo no contiene JSON válido.':e.message
    $('#mensaje').textContent='No se pudo abrir el recorrido '+id+'. '+mensaje
  }
}
entradas.forEach((label,i)=>{
  const input=label.querySelector('input')
  input.onchange=()=>{
    abrir(i,input.files[0])
    input.value=''
  }
  label.ondragover=e=>{e.preventDefault();label.classList.add('activa')}
  label.ondragleave=()=>label.classList.remove('activa')
  label.ondrop=e=>{
    e.preventDefault()
    label.classList.remove('activa')
    abrir(i,e.dataTransfer.files[0])
  }
})
$('#quitar').onclick=()=>{
  limpiar(0);limpiar(1)
  $('#mensaje').textContent=''
  mostrar()
  entradas[0].querySelector('input').focus()
}
window.addEventListener('resize',redibujar)
