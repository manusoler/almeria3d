import { along, clamp, distance, heading, offset } from './math.js'
import { diaAlmeria } from './agenda.js'

// El calendario civil de Almería manda también en el enlace directo y con el
// reloj del juego detenido. Al cambiar de minuto se comprueba la medianoche.
let minuto,disponible
export function diaDeReyes(ahora=Date.now()){
  const m=Math.floor(ahora/60000)
  if(m!==minuto){
    const dia=new Date(diaAlmeria(ahora)*86400000)
    disponible=dia.getUTCMonth()===0 && dia.getUTCDate()===5
    minuto=m
  }
  return disponible
}

// La primera pareja prolonga la salida para las carrozas que esperan en Pablo Iglesias.
// El programa municipal da el orden de las calles, no los carriles ni el radio de giro.
const oficial=[
  ['Puerta de Purchena',[-4.9,-233],[-3.1,-199.4],[-.8,-192.1],[6,-180.4]],
  ['Rambla Obispo Orberá',[31,-162.2],[113.8,-102.4],[265.9,7],[306.3,36.2],[336.2,60.1]],
  ['Federico García Lorca · bajada',[360.3,79.7],[340.6,116],[303.6,185],[229.2,322.3],[181.2,414.2],[122.8,524.1]],
  ['Belén',[115.1,532.6]],
  ['Canónigo Molina Alonso',[152,552.6],[185.5,571.1],[189.9,573.3],[199.5,572.4],[319.4,544.3],[391.8,531.1]],
  ['José Artés de Arcos',[456.9,521.5],[442.8,439.6],[434.4,377.8],[428.9,346.8],[427.7,336.7]],
  ['Maestro Padilla',[428.2,322.4],[431.1,314.5]],
  ['Altamira',[456.5,267],[511.6,163.8],[597.5,2.8],[669.3,-131.6]],
  ['Doctor Carracido',[711,-209.8],[615.5,-260.4],[590.9,-274.8]],
  ['Federico García Lorca · subida',[568.6,-277],[570.4,-292.8],[577.8,-349.1],[580.1,-375.7]],
  ['Anfiteatro de la Rambla',[581.9,-397.3]]
]

// En el plano esquemático las dos calzadas y el cruce de Orberá están desplazados.
// Algunas calles ni siquiera se tocan. Los enlaces se nombran por sus ejes locales.
const aproximado=[
  ['Puerta de Purchena',[38,-209.5],[0,-193]],
  ['Obispo Orberá',[82,-146],[208,-109],[334,-101]],
  ['Federico García Lorca · bajada',[416,-117.3],[336.5,64.9],[245.8,204.3],[155.8,390.2]],
  ['Avenida de la Estación',[94.4,544.6],[177,495]],
  ['Canónigo Molina Alonso',[161,474],[291,433],[397,403]],
  ['Valero Rivera',[485,379],[379,307]],
  ['Artés de Arcos',[361.2,302.2],[436,250]],
  ['Altamira',[485,234.5],[485,184],[538,9]],
  ['Carrera del Duende',[616,-171]],
  ['Federico García Lorca · subida',[476,-150]],
  ['Anfiteatro de la Rambla',[575,-403]]
]

export const comitiva=['Melchor','Cartero Real','Gaspar','Fábrica de Caramelos','Baltasar','Carbón']
export const vistasReyes=['Carroza','Desde arriba','A pie de calle']
export const ritmosReyes=[1,3,8]
export const distanciaReyes=10

// Arco de Bézier corto para no girar una carroza sobre su centro en una esquina.
// El avance se mide sobre la polilínea resultante, en metros y no en fotogramas.
export function recorridoReyes(real){
  const calles=real?oficial:aproximado
  const ejes=calles.flatMap(([nombre,...puntos],i)=>puntos.map((p,j)=>({p,nombre:j===(i?0:1)?nombre:null})))
  const puntos=[],tramos=[]
  let total=0
  function agregar(p,nombre){
    if(puntos.length)total+=distance(puntos.at(-1).p,p)
    puntos.push({p,d:total})
    if(nombre)tramos.push({nombre,d:total,p})
  }
  for(const [i,{nombre,p}] of ejes.entries()){
    if(!i || i===ejes.length-1){agregar(p,nombre);continue}
    const a=ejes[i-1].p,b=ejes[i+1].p
    const l=distance(a,p),r=distance(p,b),corte=Math.min(6,.44*l,.44*r)
    const entrada=along(p,a,corte/l),salida=along(p,b,corte/r)
    for(let n=0;n<=8;n++){
      const t=n/8
      agregar(along(along(entrada,p,t),along(p,salida,t),t),n===4 && nombre)
    }
  }
  const inicio=tramos[0].d
  for(const q of puntos)q.d-=inicio
  for(const q of tramos)q.d-=inicio
  // En el último tramo las primeras carrozas siguen por la avenida mientras
  // las demás llegan a las gradas. Esta salida queda fuera de la guía.
  const meta=total-inicio
  const salida=real?[[583,-412.4],[581.6,-426.8],[576.7,-437.8],[567.1,-451.8]]:[[579.1,-413.9],[591,-475]]
  for(const p of salida)puntos.push({p,d:puntos.at(-1).d+distance(puntos.at(-1).p,p)})
  return {real,puntos,tramos,total:meta}
}

export function puntoReyes({puntos},d){
  let i=0,j=puntos.length-1
  while(j-i>1){
    const mitad=(i+j)>>1
    if(puntos[mitad].d<=d)i=mitad
    else j=mitad
  }
  const a=puntos[i],b=puntos[j]
  return along(a.p,b.p,(d-a.d)/(b.d-a.d))
}

export function lugarReyes(ruta,d){
  const p=puntoReyes(ruta,d)
  const yaw=heading(puntoReyes(ruta,d-1.6),puntoReyes(ruta,d+1.6))
  return {p,yaw}
}

export function empezarReyes(sim,plan){
  if(!diaDeReyes())return false
  sim.camera.cabalgata={ruta:recorridoReyes(!!sim.city.survey),d:0,t:0,carroza:0,vista:0,ritmo:0,
    pausa:false,mapa:false,plan,quieto:!!sim.calm}
  return true
}

export function terminarSiCaduca(sim){
  if(diaDeReyes())return false
  sim.camera.cabalgata=sim.planHere=null
  sim.announce('Ha terminado la Cabalgata del 5 de enero.')
  return true
}

export function tramoReyes(j){
  return j.ruta.tramos.findLastIndex(tramo=>j.d>=tramo.d)
}

export function avanzarReyes(j,dt){
  if(j.pausa || j.mapa || j.d>=j.ruta.total)return
  j.t+=dt*ritmosReyes[j.ritmo]
  j.d=Math.min(j.ruta.total,j.d+dt*1.65*ritmosReyes[j.ritmo])
}

export function irTramoReyes(j,i){
  const tramo=j.ruta.tramos[i]
  if(!tramo)return
  j.d=tramo.d
  j.t=j.d/1.65
  j.mapa=false
}

// Solo «Bajar aquí» traslada al personaje. Busca un margen transitable en
// vez de dejarlo entre los coches al reanudarse el tráfico.
function bajarReyes(sim,j){
  const {p,yaw}=lugarReyes(j.ruta,j.d)
  for(const z of [0,-3,3,-7,7,-12,12])for(const x of [4.65,-4.65,5.75,-5.75,7.25,-7.25,9,-9]){
    const q=offset(p,x,z,yaw)
    if(sim.city.collision(...q,.42) || sim.city.net.surface(...q,.45,true))continue
    if(sim.visit({name:j.ruta.tramos[tramoReyes(j)].nombre,p:q,access:q,face:p},false))return
  }
  j.sinSalida=true
}

export function accionReyes(sim,accion){
  if(terminarSiCaduca(sim))return true
  const j=sim.camera.cabalgata
  j.sinSalida=false
  if(accion==='salirReyes'){
    if(j.mapa)j.mapa=false
    else {sim.camera.cabalgata=null;sim.planHere=j.plan}
  }else if(accion==='bajarReyes')bajarReyes(sim,j)
  else if(accion==='map'){j.mapa=!j.mapa;j.elegido=tramoReyes(j)}
  else if(typeof accion==='string' && accion.startsWith('tramoReyes-'))irTramoReyes(j,Number(accion.slice(11)))
  else if(accion==='enter'){
    if(j.mapa)irTramoReyes(j,j.elegido)
    else if(j.d>=j.ruta.total){irTramoReyes(j,0);j.pausa=false}
    else j.pausa=!j.pausa
  }else if(j.mapa && ['anteriorReyes','siguienteReyes','rey','ritmoReyes'].includes(accion)){
    const dir=accion==='anteriorReyes' || accion==='rey'?-1:1
    j.elegido=clamp(j.elegido+dir,0,j.ruta.tramos.length-1)
  }else if(accion==='anteriorReyes' || accion==='siguienteReyes'){
    const i=tramoReyes(j),dir=accion==='anteriorReyes'?-1:1
    irTramoReyes(j,clamp(i+dir,0,j.ruta.tramos.length-1))
  }else if(accion==='reset'){irTramoReyes(j,0);j.pausa=false}
  else if(accion==='view')j.vista=(j.vista+1)%vistasReyes.length
  else if(accion==='rey'){
    const siguiente=(j.carroza+1)%comitiva.length
    j.d=clamp(j.d+(j.carroza-siguiente)*distanciaReyes,0,j.ruta.total)
    j.carroza=siguiente
  }
  else if(accion==='ritmoReyes')j.ritmo=(j.ritmo+1)%ritmosReyes.length
  else return !['pause','sound','photo'].includes(accion)
  return true
}

export function vistaReyes(sim,aspect){
  const j=sim.camera.cabalgata,{ruta,d,carroza,vista}=j
  const p=puntoReyes(ruta,d)
  const suelo=(q,alto)=>[q[0],sim.city.land.height(...q)+alto,q[1]]
  const lateral=(lugar,lados,altura)=>{
    for(const x of lados){
      const q=offset(lugar.p,x,0,lugar.yaw)
      if(!sim.city.collision(...q,.24,altura))return q
    }
    return lugar.p
  }
  // Dejar libre la franja de controles, especialmente en un móvil apaisado.
  let ojo,altura,objetivo=p,alza=aspect<.85?1.98:1.75,fov=Math.max(.994,2*Math.atan(.394/aspect))
  if(vista===1){
    // Orientar la vista según los dos extremos. En una esquina la dirección
    // de la carroza central puede dejar a la primera o a la última fuera.
    const mitad=(comitiva.length-1)*distanciaReyes/2
    const centro=d+carroza*distanciaReyes-mitad
    const cola=puntoReyes(ruta,centro-mitad),frente=puntoReyes(ruta,centro+mitad)
    const eje=along(along(cola,frente,.5),puntoReyes(ruta,centro),.38)
    const vertical=aspect<.85,yaw=heading(cola,frente)-(vertical?0:.84)
    objetivo=offset(eje,0,vertical?-3.2:-4.1,yaw)
    altura=vertical?66:51
    // A esta altura el mobiliario de la acera no debe girar la cámara.
    ojo=offset(objetivo,0,-4,yaw)
    alza=0
    fov=1.18
  }else if(vista===2){
    const sitio=lugarReyes(ruta,Math.round(d/12)*12)
    altura=1.76
    ojo=lateral(sitio,[3.94,-3.94,3.46,-3.46,2.95,-2.95,2.36,-2.36,1.93,-1.93],altura)
    fov=Math.max(1.25,2*Math.atan(.54/aspect))
  }else{
    altura=3.05
    ojo=lateral(lugarReyes(ruta,d+6.6),[2.35,1.65,.83,0],altura)
  }
  return {eye:suelo(ojo,altura),target:suelo(objetivo,alza),yaw:heading(ojo,objetivo),
    fov,hour:20.04,hideActor:true,cabalgata:j}
}
