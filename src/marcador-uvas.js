import { aTiempo, cohetes, finalUvas, nochevieja, numeroUva } from './uvas.js'
import { clamp, TAU } from './math.js'

const el=id=>document.getElementById(id)
const par=n=>String(n).padStart(2,'0')
function texto(nodo,valor){
  if(nodo.textContent!==valor)nodo.textContent=valor
}
function clase(nodo,nombre){
  if(nodo.className!==nombre)nodo.className=nombre
}

function racimo(){
  const lista=el('racimo')
  if(!lista.childElementCount)for(let i=1;i<=12;i++){
    const uva=document.createElement('div')
    const fondo=document.createElement('i'),b=document.createElement('b')
    fondo.textContent='✓'
    b.textContent=i
    uva.append(fondo,b)
    lista.append(uva)
  }
  return lista
}

function tira(j,quieto){
  const {t,comidas}=j,i=numeroUva(t),lista=racimo()
  for(let n=0;n<12;n++){
    const u=lista.children[n],b=u.lastElementChild
    const estado=comidas[n]!=null?'comida':i===n && aTiempo(t)?'toca':n<=i?'perdida':''
    clase(u,estado)
    const s=t-comidas[n]
    if(!quieto && estado==='comida' && s<.54){
      const f=s/.54
      b.style.transform='translateY('+(-37*Math.sin(f*2.78))+'%) scale('+(1+.22*Math.sin(f*4)-f*f)+')'
      b.style.opacity=String(1-f**2)
    }else if(b.style.opacity)b.removeAttribute('style')
  }
}

// Las salvas se reconstruyen en función del tiempo. Estrellas sobre una
// esfera con resistencia del aire, gravedad y estelas de distinta longitud.
const paleta=['#ffcc6d','#76f6ff','#ff7094','#fff4ba','#8affcb','#bb9cff']
function fuegos(lienzo,t,quieto){
  if(t>12.6){
    lienzo.hidden=true
    return
  }
  lienzo.hidden=false
  const factor=Math.min(devicePixelRatio,1600/Math.max(innerWidth,innerHeight))
  const w=Math.round(innerWidth*factor),h=Math.round(innerHeight*factor)
  if(lienzo.width!==w || lienzo.height!==h){lienzo.width=w;lienzo.height=h}
  const c=lienzo.getContext('2d')
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  const r=Math.min(w,h)
  c.lineCap='round'
  for(let n=0;n<cohetes.length;n++){
    const u=t-cohetes[n]
    if(u<-.51 || u>3.32 || quieto && n%3)continue
    const x=(n%2?.802:.198)*w+Math.cos(5.4*n)*.106*w,y=(.25+.146*Math.sin(11*n))*h
    const color=paleta[n%paleta.length]
    const a=r*(.193+.064*Math.sin(4.1*n+2))
    if(u<0){
      if(quieto)continue
      c.lineWidth=r*.0022
      c.strokeStyle='#ffcb70'
      c.globalAlpha=.7
      c.beginPath()
      c.moveTo(x-u*r*.11,y-u*r*.61)
      c.lineTo(x-u*r*.11+r*.013,y-u*r*.61+r*.082)
      c.stroke()
      continue
    }
    const brillo=c.createRadialGradient(x,y,0,x,y,a*1.35)
    brillo.addColorStop(0,color)
    brillo.addColorStop(1,color+'00')
    c.fillStyle=brillo
    c.globalAlpha=quieto?.064:.38*Math.exp(-2*u)
    c.fillRect(x-1.4*a,y-1.4*a,2.8*a,2.8*a)
    const total=quieto?30:108
    const paso=quieto?1:1-Math.exp(-1.92*u)
    const cola=quieto?.82:1-Math.exp(-1.92*Math.max(0,u-.29))
    for(let i=0;i<total;i++){
      const g=TAU*(i*.618034+n*.16)
      const z=2*(i+.5)/total-1
      const d=a*Math.sqrt(1-z*z)/(1+z*.18)*(1+.12*Math.sin(3.1*i+n))
      const vx=Math.cos(g)*d,vy=Math.sin(g)*d
      const gravedad=quieto?0:r*.046
      const largo=2.61+.62*Math.sin(i*7.7+n)
      const vida=clamp(1-u/largo,0,1)
      if(!vida)continue
      const dx=x+vx*paso,dy=y+vy*paso+gravedad*u*u
      c.strokeStyle=color
      c.lineWidth=Math.max(.94,r*.0034*vida)
      c.globalAlpha=Math.sqrt(vida)*.94
      c.beginPath()
      c.moveTo(x+vx*cola,y+vy*cola+gravedad*Math.max(0,u-.29)**2)
      c.lineTo(dx,dy)
      c.stroke()
      c.fillStyle=i%4?color:'#fffde8'
      c.globalAlpha=Math.sqrt(vida)
      const tam=Math.max(1.05,r*.0053*vida)
      c.fillRect(dx-tam/2,dy-tam/2,tam,tam)
    }
  }
  c.globalAlpha=1
}

let visible=false
export function mostrarUvas(j,pad,touch){
  if(!j && !visible)return
  if(visible!==!!j){
    visible=!!j
    el('nochevieja').hidden=!j
    document.body.classList.toggle('uvas',!!j)
    if(!j){
      const c=el('polvora')
      c.width=c.height=1
      return
    }
  }
  const {año,t,cantidad,comidas}=j,i=numeroUva(t)
  const fin=t>=finalUvas,cuarto=clamp(Math.floor((t+18)/4)+1,0,4)
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches
  const pulsar=aTiempo(t) && comidas[i]==null
  const ok=!fin && t>=0 && comidas[i]!=null
  const boton=el('uva')
  const brillo=quieto || fin || t<0 && t-j.ultimo>.58?0:Math.max(0,1-(t-j.ultimo)/.53)
  el('fraseUvas').style.color=brillo>0?'#ffe094':''
  el('fraseUvas').style.transform=brillo>0?'scale('+(1+.119*brillo)+')':''
  el('relojUvas').hidden=fin
  el('saludoUvas').hidden=!fin
  el('otraDocena').hidden=!fin || !nochevieja()
  el('polvora').hidden=!fin
  el('racimo').hidden=fin
  if(fin){
    texto(el('saludoUvas').querySelector('strong'),'¡Feliz '+año+'!')
    fuegos(el('polvora'),t-finalUvas,quieto)
  }else{
    const hora=Math.floor((86400+t+1e-8)%86400)
    texto(el('relojUvas').lastElementChild,par(Math.floor(hora/3600))+':'+par(Math.floor(hora/60)%60)+':'+par(hora%60))
    tira(j,quieto)
  }
  const frase=fin?cantidad===12?'¡Las doce a tiempo!':'¡Por otro año en Almería!':
    t>=0?'Campanada '+(i+1)+' de 12':t>=-3?'Prepárate…':cuarto?'Cuartos · '+cuarto+' de 4':'Primero, los cuartos'
  const turno=fin?cantidad+' de 12 uvas a tiempo':t<0?t-j.temprano<1.38?'¡Todavía no! Guarda las uvas':
    t>=-3?'La primera, a las doce':'Dobles toques · Espera para comer':
    cantidad===12?'¡Pleno!':(12-cantidad===1?'Queda 1 uva':'Quedan '+(12-cantidad)+' uvas')
  texto(el('fraseUvas'),frase)
  texto(el('turnoUvas'),turno)
  const accion=fin?'Volver a la plaza':pulsar?'¡Come la uva!':ok?'¡A tiempo!':t<0?'Espera…':i===11?'¡Se acabó!':'Espera al toque'
  clase(boton,fin?'volver':pulsar?'toca':ok?'comida':'')
  boton.firstElementChild.hidden=touch && !pad
  texto(boton.firstElementChild,pad?'A':'F')
  texto(boton.lastElementChild,accion)
  texto(el('otraDocena'),pad?'X · Repetir':touch?'Repetir':'R · Repetir')
}
