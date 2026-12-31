import { mix, offset, random, seedAt, smooth } from './math.js'

// El escenario contiene el puesto y el abanico que queda libre de roca,
// barcos o pilas del Cable. Las distancias se miden desde el portacañas.
export const especies=[
  {nombre:'Sargo',min:19,max:37,fuerza:.314},
  {nombre:'Herrera',min:18,max:32,fuerza:.271},
  {nombre:'Dorada',min:24,max:44,fuerza:.347},
  {nombre:'Lubina',min:27,max:54,fuerza:.373}
]
export function puestoCercano(sim){
  const {x,z}=sim.walker
  if(z<735 || !sim.city.pesqueros)return
  for(const p of sim.city.pesqueros){
    if(Math.abs(x-p.x)>3 || Math.abs(z-p.z)>3)continue
    const [u,v]=offset([0,0],x-p.x,z-p.z,-p.yaw)
    if(Math.abs(u)<1.86 && v>-.64 && v<2.63)return p
  }
}

export function empezarPesca(sim,puesto){
  const {x,z}=puesto
  const azar=random(seedAt(x,z)+Math.floor(Math.random()*65535))
  const j=sim.camera.pesca={puesto,azar,t:0,veces:0,piezas:0,mejor:0}
  preparar(j)
  return true
}

function preparar(j){
  j.fase='apunta'
  j.desde=j.t
  j.veces++
  j.tiron=-Infinity
  j.zona=j.puesto.zona+.22*(j.azar()-.5)
  j.carga=0
  j.recogido=0
  j.distancia=0
  j.motivo=''
}

export const potencia=j=>.5-.48*Math.cos((j.t-j.desde)*2.04)
export const acierto=j=>Math.abs(potencia(j)-j.zona)<=.139
export const vuelo=1.13
export const picada=1.51
export const alturaBoya=.083

// Cede sedal entre impulsos. La lectura del carrete procede de la
// última pulsación, sin integrar ni redondear una vez por fotograma.
export function tension(j){
  if(j.fase!=='tira')return 0
  return Math.max(.058,j.carga-(j.t-j.tiron)*.319)
}
export const apretar=j=>tension(j)+j.fuerza<=1
export const distanciaPesca=j=>j.distancia-(j.distancia-j.puesto.cerca)*
  mix(j.anterior,j.recogido,smooth(0,.381,j.t-j.tiron))/j.tirones

function recoger(sim,motivo,desde=sim.pesca.t){
  const j=sim.pesca
  j.motivo=motivo
  j.retorno=j.fase==='tira'?distanciaPesca(j):j.distancia
  j.fase='vuelta'
  j.desde=desde
  sim.event('carrete',.42)
}

export function pulsarPesca(sim){
  const j=sim.pesca
  switch(j.fase){
    case 'apunta':{
      const p=potencia(j),bien=acierto(j)
      j.perfecto=bien
      j.distancia=mix(j.puesto.min,j.puesto.max,p)
      j.fase='vuelo'
      j.desde=j.t
      const grupo=j.puesto.peces
      j.pez=grupo[Math.floor(j.azar()*(bien?grupo.length:2))]
      const ficha=especies[j.pez]
      j.cm=Math.round(mix(ficha.min,ficha.max,(bien?.31:0)+j.azar()*(bien?.69:.73)))
      j.fuerza=ficha.fuerza
      j.tirones=j.cm>=36?5:4
      j.espera=(bien?2.16:3.64)+j.azar()*2.13
      j.amago=j.espera*(.34+.31*j.azar())
      sim.event('lance')
      return true
    }
    case 'espera':
      recoger(sim,'Demasiado pronto. Espera al chapuzón.')
      return true
    case 'picada':
      j.fase='tira'
      j.desde=j.tiron=j.t
      j.carga=.232
      j.anterior=j.recogido=0
      sim.event('carrete',.83)
      return true
    case 'tira':{
      if(j.t-j.tiron<.179)return false
      if(!apretar(j)){
        recoger(sim,'Demasiada tensión. Deja aflojar el sedal.')
        return true
      }
      j.carga=tension(j)+j.fuerza
      j.tiron=j.t
      j.anterior=j.recogido++
      sim.event('carrete',1)
      if(j.recogido===j.tirones){
        j.fase='sale'
        j.desde=j.t
        j.piezas++
        j.mejor=Math.max(j.mejor,j.cm)
      }
      return true
    }
    case 'mostrar':
      j.fase='suelta'
      j.desde=j.t
      return true
    case 'fin':
      preparar(j)
      return true
  }
  return false
}

export function pasoPesca(sim,dt){
  const j=sim.pesca
  j.t+=dt
  // Conservar la fracción de tiempo que sobra en cada transición. Una
  // pausa detiene tanto el plazo de reacción como la tensión de la caña.
  const avanzar=(fase,limite)=>{
    if(j.t+1e-8<j.desde+limite)return false
    j.desde+=limite
    j.fase=fase
    return true
  }
  if(j.fase==='vuelo' && avanzar('espera',vuelo))sim.event('chapuzon',.42)
  if(j.fase==='espera' && avanzar('picada',j.espera))sim.event('picada')
  if(j.fase==='picada' && j.t+1e-8>=j.desde+picada)recoger(sim,'Se escapó. Tira al hundirse la boya.',j.desde+picada)
  if(j.fase==='tira' && j.t-j.tiron>3.9)recoger(sim,'Se soltó. Recoge un poco antes.',j.tiron+3.9)
  if(j.fase==='vuelta')avanzar('fin',.788)
  if(j.fase==='sale' && avanzar('mostrar',1.125))sim.event('captura')
  if(j.fase==='suelta' && avanzar('fin',1.012))sim.event('chapuzon',1)
}

export function accionPesca(sim,name){
  if(name==='salirPesca')sim.camera.pesca=null
  else if(name==='enter')pulsarPesca(sim)
  else return !['pause','sound','photo'].includes(name)
  return true
}
