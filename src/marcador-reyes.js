import { comitiva, puntoReyes, ritmosReyes, tramoReyes, vistasReyes } from './cabalgata.js'

const el=id=>document.getElementById(id)
function rotulo(nodo,texto){
  if(nodo.textContent!==texto)nodo.textContent=texto
}
function camino(puntos){
  return 'M'+puntos.map(([x,z])=>Math.round(x)+' '+Math.round(z)).join('L')
}
function marca(tipo,atributos){
  const nodo=document.createElementNS('http://www.w3.org/2000/svg',tipo)
  for(const [k,v] of Object.entries(atributos))nodo.setAttribute(k,v)
  el('marcasReyes').append(nodo)
  return nodo
}

// Solo se proyectan calles cercanas al recorrido al abrir el esquema.
// Los botones guardan el número de tramo, sin retener la ciudad ni la partida.
function plano(ruta,calles,act){
  const fondo=[]
  for(const calle of calles){
    if(!['residential','secondary','tertiary','primary','pedestrian'].includes(calle.hw))continue
    if(calle.points.some(([x,z])=>x>-140 && x<866 && z>-540 && z<720))fondo.push(camino(calle.points))
  }
  const rutaD=camino(ruta.puntos.filter(t=>t.d>=0 && t.d<=ruta.total).map(t=>t.p))
  el('mapaReyes').querySelector('.fondoReyes').setAttribute('d',fondo.join(''))
  el('mapaReyes').querySelector('.ejeReyes').setAttribute('d',rutaD)
  el('mapaReyes').querySelector('.pasoReyes').setAttribute('d',rutaD)
  el('marcasReyes').replaceChildren()
  el('tramosReyes').replaceChildren()
  for(const [i,t] of ruta.tramos.entries()){
    const boton=document.createElement('button'),numero=document.createElement('b')
    numero.textContent=i+1
    boton.append(numero,t.nombre)
    boton.onclick=()=>act('tramoReyes-'+i)
    el('tramosReyes').append(boton)
    const [x,y]=t.p
    const [dx,dy]=ruta.real?[[0,-59],[59,5],[-57,14],[-55,-9],[25,62],[54,-7],[-59,4],[59,2],[4,-61],[-56,-2],[59,1]][i]:
      [[0,-63],[0,60],[-42,-56],[-54,1],[0,-58],[61,18],[-13,-62],[59,1],[27,-57],[-6,70],[-59,0]][i]
    marca('circle',{cx:x,cy:y,r:11})
    marca('text',{x:x+dx,y:y+dy}).textContent=i+1
  }
  el('notaReyes').textContent=ruta.real?'Recreación del itinerario municipal · © colaboradores de OpenStreetMap':
    'Plano aproximado con enlaces adaptados. Elige el plano incluido para ver el recorrido de 2027.'
}

export class MarcadorReyes {
  constructor(act){this.act=act}
  update(sim){
    const j=sim.cabalgata,panel=el('cabalgata')
    this.visible=!!j
    if(panel.hidden===!!j){
      panel.hidden=!j
      document.body.classList.toggle('cabalgata',!!j)
      if(!j){
        el('tramosReyes').replaceChildren()
        el('marcasReyes').replaceChildren()
        el('mapaReyes').querySelector('.fondoReyes').removeAttribute('d')
        this.plano=this.elegido=null
      }
    }
    if(!j)return
    const {ruta,d,carroza,vista,ritmo,mapa}=j,i=tramoReyes(j)
    const fin=d>=ruta.total,paso=d/ruta.total
    rotulo(el('calleReyes'),ruta.tramos[i].nombre)
    rotulo(el('tramoReyes'),(i+1)+' / '+ruta.tramos.length)
    rotulo(el('pararReyes').firstElementChild,fin?'Repetir':j.pausa?'Seguir':'Pausa')
    rotulo(el('nombreRey'),comitiva[carroza])
    rotulo(el('vistaReyes'),vistasReyes[vista])
    rotulo(el('ritmoReyes'),ritmosReyes[ritmo]+'×')
    panel.querySelector('.viaReyes i').style.transform='scaleX('+paso.toFixed(4)+')'
    panel.querySelector('[data-action="siguienteReyes"]').disabled=fin
    panel.querySelector('[data-action="anteriorReyes"]').disabled=d===0
    el('avisoReyes').hidden=!j.sinSalida
    if(el('planoReyes').hidden===mapa){
      el('planoReyes').hidden=!mapa
      el('mandoReyes').inert=el('visitaReyes').inert=mapa
      panel.querySelector('[aria-controls="planoReyes"]').setAttribute('aria-expanded',String(mapa))
      this.elegido=null
    }
    if(!mapa)return
    if(this.plano!==ruta.real){
      plano(ruta,sim.city.map.roads,this.act)
      this.plano=ruta.real
    }
    if(this.elegido===j.elegido)return
    this.elegido=j.elegido
    const [x,z]=puntoReyes(ruta,d)
    el('aquiReyes').setAttribute('cx',x)
    el('aquiReyes').setAttribute('cy',z)
    el('mapaReyes').querySelector('.pasoReyes').setAttribute('stroke-dasharray',paso+' 1')
    const botones=el('tramosReyes').children
    for(let n=0;n<botones.length;n++){
      botones[n].setAttribute('aria-current',n===j.elegido?'step':'false')
      el('marcasReyes').children[n*2+1].classList.toggle('elegido',n===j.elegido)
    }
    botones[j.elegido].scrollIntoView({block:'nearest'})
  }
}
