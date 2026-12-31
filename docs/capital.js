// La tabla también se lee sin servidor, desde el repositorio. La página de
// trabajo nunca arranca el juego ni necesita abrir una partida.
export function leerPlan(markdown){
  const filas=[],destacados=new Map()
  for(const linea of markdown.split(/\r?\n/)){
    if(/^- \[[A-Z]\d\d · /.test(linea)){
      const enlace=/^- \[([A-Z]\d\d) · ([^\]]+)\]\(http:\/\/127\.0\.0\.1:4173\/(\?real&offline&(?:plan=\w+(?:-\w+)*|lugar=\d+))\)$/.exec(linea)
      if(!enlace)throw Error('Revisa el enlace destacado de '+linea.slice(3,6))
      const [,id,titulo,url]=enlace
      const visitas=destacados.get(id)||[]
      if(visitas.some(t=>t.url===url))throw Error('Enlace repetido en '+id)
      const plan=new URLSearchParams(url).get('plan')
      const tipo=!plan?'ficha':plan.startsWith('Paseo')?'paseo':'actividad'
      visitas.push({titulo,url,tipo})
      destacados.set(id,visitas)
      continue
    }
    if(!linea.startsWith('| ') || linea.startsWith('| ID |') || linea.startsWith('| ---'))continue
    const [id,p,zona,visita,trabajo,prueba,pos]=linea.slice(1,-1).split('|').map(s=>s.trim())
    const enlace=/^\[([^\]]+)\]\(http:\/\/127\.0\.0\.1:4173\/(\?real&offline&barrio=[^&]+&vista=\w+)\)$/.exec(visita)
    if(!enlace || !/^[A-Z]\d\d$/.test(id) || !/^[0-3]$/.test(p) ||
      !zona || !trabajo || !prueba || !/^-?\d+, -?\d+$/.test(pos))
      throw Error('Revisa la fila '+id+' de capital.md')
    const [x,z]=pos.split(', ').map(Number)
    const [,hecho,query]=enlace
    const barrio=new URLSearchParams(query).get('barrio')
    filas.push({id,p,zona,barrio,x,z,hecho,query,trabajo,prueba})
  }
  for(const f of filas){
    f.destacados=destacados.get(f.id)||[]
    // La guía portátil toma la primera visita como portada de la zona.
    f.destacado=f.destacados[0]
    destacados.delete(f.id)
  }
  if(destacados.size)throw Error('Falta la zona '+destacados.keys().next().value+' en la tabla')
  return filas
}

const normalizar=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const el=id=>document.getElementById(id)

export function buscarVisitas(visitas,consulta='',tipo=''){
  const palabras=normalizar(consulta).trim().split(/\s+/)
  return visitas.filter(v=>{
    if(tipo && v.tipo!==tipo)return false
    const plan=new URLSearchParams(v.url).get('plan')||''
    const texto=normalizar(v.titulo+' '+plan)
    return palabras.every(p=>texto.includes(p))
  })
}

// Se conservan solo los trazos 2D. No hace falta construir City ni World.
async function cartografia(){
  const {readData}=await import('../src/data.js')
  const {coastPolygon}=await import('../src/terrain.js')
  const res=await fetch('../assets/almeria.json.gz')
  if(!res.ok)throw Error('Falta el plano incluido')
  const {coast,river,areas,roads}=await readData(await res.arrayBuffer())
  const camino=lineas=>{
    const forma=new Path2D()
    for(const puntos of lineas){
      forma.moveTo(...puntos[0])
      for(let i=1;i<puntos.length;i++)forma.lineTo(...puntos[i])
    }
    return forma
  }
  // El encuadre de escritorio puede ser más ancho que el recorte de juego.
  const costa=coastPolygon(coast).points.slice(0,-2)
  const mar=camino([[[-50000,costa[0][1]],...costa,[50000,costa.at(-1)[1]],[50000,50000],[-50000,50000]]])
  const cauce=camino(river)
  const parques=camino(areas.filter(a=>a.kind==='park').map(a=>a.points))
  const avenidas=camino(roads.filter(r=>r.major).map(r=>r.points))
  const calles=camino(roads.filter(r=>!r.major).map(r=>r.points))
  return (ctx,escala)=>{
    ctx.fillStyle='#b8dedf'
    ctx.fill(mar)
    ctx.fillStyle='#cfdfc0'
    ctx.fill(parques)
    for(const [trazo,color,ancho] of [[cauce,'#a8cdce',3],[calles,'#fffdf4',1],[avenidas,'#c7c9b8',2.2]]){
      ctx.strokeStyle=color
      ctx.lineWidth=ancho/escala
      ctx.stroke(trazo)
    }
  }
}

export async function mostrarPlan(){
  const res=await fetch('capital.md')
  if(!res.ok)throw Error('Falta capital.md')
  const todas=leerPlan(await res.text()).sort((a,b)=>(Number(a.p)||4)-(Number(b.p)||4))
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
  const color=p=>getComputedStyle(document.querySelector('.leyenda [data-p="'+p+'"]')).getPropertyValue('--color')
  const colores=[0,1,2,3].map(color)
  const lista=el('lista'),buscar=el('buscar'),prioridad=el('prioridad')
  let zonas=[],actual,fondo,ancho,alto,escala=1,cx=0,cz=0,arrastre,pendiente=false
  const mx=f=>ancho/2+(f.x-cx)*escala
  const my=f=>alto/2+(f.z-cz)*escala
  function dibujar(){
    pendiente=false
    const pixel=Math.min(2,window.devicePixelRatio||1)
    if(canvas.width!==Math.round(ancho*pixel) || canvas.height!==Math.round(alto*pixel)){
      canvas.width=Math.round(ancho*pixel)
      canvas.height=Math.round(alto*pixel)
    }
    ctx.setTransform(pixel,0,0,pixel,0,0)
    ctx.clearRect(0,0,ancho,alto)
    ctx.save()
    ctx.translate(ancho/2-cx*escala,alto/2-cz*escala)
    ctx.scale(escala,escala)
    fondo?.(ctx,escala)
    ctx.restore()
    function punto(f,r){
      ctx.beginPath()
      ctx.arc(mx(f),my(f),r,0,2*Math.PI)
      ctx.fillStyle=colores[f.p]
      ctx.fill()
      ctx.strokeStyle='white'
      ctx.lineWidth=1.6
      ctx.stroke()
    }
    for(const f of zonas)if(f!==actual)punto(f,escala>.26?7:5)
    if(actual){
      punto(actual,10)
      ctx.fillStyle='#fff'
      ctx.fillRect(mx(actual)-2,my(actual)-2,4,4)
      ctx.font='bold 13px system-ui'
      const titulo=actual.id+' · '+actual.zona,w=Math.min(ancho-12,ctx.measureText(titulo).width+18)
      const x=Math.max(6,Math.min(ancho-w-6,mx(actual)-w/2))
      const y=my(actual)<93?my(actual)+15:my(actual)-42
      if(mx(actual)>0 && mx(actual)<ancho && my(actual)>0 && my(actual)<alto){
        ctx.fillStyle='#193838'
        ctx.fillRect(x,y,w,27)
        ctx.fillStyle='white'
        ctx.fillText(titulo,x+9,y+18,w-18)
      }
    }
    const metros=[10,20,50,100,200,500,1000,2000].find(m=>m*escala>=38)||2000
    ctx.fillStyle='#385251'
    ctx.font='bold 12px system-ui'
    ctx.fillText(metros+' m',14,alto-17)
    ctx.fillRect(14,alto-12,metros*escala,2)
  }
  function refrescar(){
    if(!pendiente)requestAnimationFrame(dibujar)
    pendiente=true
  }
  function ajustar(){
    ancho=canvas.clientWidth
    alto=canvas.clientHeight
    const conjunto=zonas.length?zonas:todas
    const xs=conjunto.map(f=>f.x),zs=conjunto.map(f=>f.z)
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
    escala=Math.min((ancho-58)/Math.max(x1-x0,560),(alto-125)/Math.max(z1-z0,480))
    cx=(x0+x1)/2
    cz=(z0+z1)/2-19/escala
    refrescar()
  }
  function seleccionar(f,centrar){
    actual=f
    el('mensaje').hidden=!!f
    el('detalle').hidden=!f
    if(!f){el('mensaje').textContent='Sin coincidencias. Prueba otra calle o prioridad.';return}
    el('nombre').textContent=f.zona
    el('etiqueta').textContent=[f.id,f.p==='0'?'Revisada':'P'+f.p,f.barrio].join(' · ')
    for(const k of ['hecho','prueba','trabajo'])el(k).textContent=f[k]
    el('visita').href='../'+f.query
    const recorridos=el('recorridos')
    recorridos.hidden=!f.destacados.length
    recorridos.replaceChildren(...f.destacados.map(({titulo,url,tipo},i)=>{
      const acceso=document.createElement('a')
      if(i===0)acceso.id='destacado'
      acceso.target='_blank'
      acceso.rel='noopener'
      const accion=tipo==='paseo'?'Iniciar paseo':tipo==='actividad'?'Jugar':'Abrir ficha'
      acceso.textContent=accion+' · '+titulo+'\u00a0↗'
      acceso.href='../'+url
      return acceso
    }))
    const filtros=el('filtros-visita'),texto=el('texto-visita'),tipo=el('tipo-visita')
    filtros.hidden=f.destacados.length<6
    tipo.value=''
    for(const o of tipo.options)o.hidden=!!o.value && !f.destacados.some(v=>v.tipo===o.value)
    texto.value=!filtros.hidden && buscarVisitas(f.destacados,buscar.value).length?buscar.value.trim():''
    function mostrarVisitas(){
      const visibles=new Set(buscarVisitas(f.destacados,texto.value,tipo.value))
      for(const [i,nodo] of [...recorridos.children].entries())nodo.hidden=!visibles.has(f.destacados[i])
      el('cuenta-visita').textContent=visibles.size+' de '+f.destacados.length+' visitas'
      el('borrar-visita').disabled=!texto.value && !tipo.value
      recorridos.scrollTop=0
    }
    texto.oninput=tipo.onchange=mostrarVisitas
    el('borrar-visita').onclick=()=>{
      tipo.value=texto.value=''
      mostrarVisitas()
      texto.focus()
    }
    mostrarVisitas()
    lista.querySelector('[aria-current]')?.removeAttribute('aria-current')
    const boton=el(f.id)
    boton.setAttribute('aria-current','true')
    if(boton.offsetTop-lista.scrollTop<lista.offsetTop ||
       boton.offsetTop+boton.offsetHeight-lista.scrollTop>lista.offsetTop+lista.clientHeight)
      lista.scrollTop=boton.offsetTop-lista.offsetTop-(lista.clientHeight-boton.offsetHeight)/2
    if(centrar){cx=f.x;cz=f.z;escala=Math.max(escala,.42)}
    refrescar()
  }
  function filtrar(){
    const palabras=normalizar(buscar.value).trim().split(/\s+/)
    zonas=todas.filter(f=>{
      if(prioridad.value && f.p!==prioridad.value)return false
      if(el('avances').checked && !f.destacado)return false
      const texto=normalizar([f.id,f.zona,f.barrio,f.hecho,f.trabajo,f.prueba,...f.destacados.map(t=>t.titulo)].join(' '))
      return palabras.every(p=>texto.includes(p))
    })
    el('total').textContent=zonas.length+' de '+todas.length+' zonas'
    lista.replaceChildren()
    for(const f of zonas){
      const boton=document.createElement('button'),marca=document.createElement('span')
      boton.id=f.id
      marca.className='punto'
      marca.dataset.p=f.p
      marca.textContent=f.id
      boton.append(marca,f.zona)
      boton.setAttribute('aria-label',f.id+' · '+f.zona+' · '+(f.p==='0'?'Revisada':'P'+f.p))
      boton.onclick=()=>seleccionar(f,true)
      lista.append(boton)
    }
    ajustar()
    seleccionar(zonas[0])
  }
  buscar.oninput=prioridad.onchange=el('avances').onchange=filtrar
  el('ajustar').onclick=ajustar
  el('mas').onclick=()=>{
    if(actual){cx=actual.x;cz=actual.z}
    escala=Math.min(3,escala*2)
    refrescar()
  }
  el('menos').onclick=()=>{escala=Math.max(.018,escala/2);refrescar()}
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    arrastre={x:e.clientX,y:e.clientY,cx,cz}
  }
  canvas.onpointermove=e=>{
    if(!arrastre)return
    cx=arrastre.cx-(e.clientX-arrastre.x)/escala
    cz=arrastre.cz-(e.clientY-arrastre.y)/escala
    refrescar()
  }
  canvas.onpointercancel=()=>{arrastre=null}
  canvas.onpointerup=e=>{
    if(!arrastre)return
    if(Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<6){
      const distancia=f=>Math.hypot(mx(f)-e.offsetX,my(f)-e.offsetY)
      const cerca=zonas.filter(f=>distancia(f)<18).sort((a,b)=>distancia(a)-distancia(b))
      if(cerca.length)seleccionar(cerca[0],true)
    }
    arrastre=null
  }
  filtrar()
  new ResizeObserver(()=>{
    if(ancho!==canvas.clientWidth || alto!==canvas.clientHeight)ajustar()
  }).observe(canvas)
  try{
    fondo=await cartografia()
    el('pie').textContent='© colaboradores de OpenStreetMap · ODbL'
    refrescar()
  }catch{
    el('pie').textContent='Solo accesos · No se pudo leer la cartografía'
  }
}
