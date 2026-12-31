import { mix, offset, smooth } from './math.js'

// El motivo y la segunda tinta se eligen con el mismo botón. Moverse
// deja libre el paso del claustro incluso a mitad de una tirada.
export const planchas=['Alcazaba','Cable Inglés','La Ballena']
export const tintas=['Azafrán','Coral','Turquesa']
const vuelta=2.284,cambio=1.926,duracion=4.25

export function cercaTaller({city,walker}){
  const m=city.torculo,dx=walker.x-m.x,dz=walker.z-m.z
  if(dx*dx+dz*dz>6.25)return false
  const [u,v]=offset([0,0],dx,dz,-m.giro)
  return Math.abs(u)<.933 && v>.861 && v<2.291
}

// El tablero entra y sale por debajo del rodillo. Su desplazamiento
// determina el giro de la rueda y el instante en que se levanta la hoja.
export function estampa(j,time){
  const t=j?Math.max(0,time-j.inicio):0
  const plancha=j?.plancha??Math.floor(t/vuelta)%planchas.length
  const tinta=j?.tinta??(j?.fase==='tinta'?Math.floor(t/cambio)%tintas.length:0)
  const prensa=j?.fase==='prensa'
  const avance=prensa?1-smooth(.416,1.079,t)+smooth(1.256,3.221,t):1
  const alzar=prensa?1-smooth(0,.419,t)+smooth(3.233,duracion,t):j?1:0
  return {plancha,tinta,avance,alzar}
}

export function señalTaller(sim){
  const j=sim.camera.torculo
  if(!j)return 'Estampar una lámina'
  const {plancha,tinta}=estampa(j,sim.time)
  if(j.fase==='motivo')return 'Elegir · '+planchas[plancha]
  if(j.fase==='tinta')return 'Estampar · '+tintas[tinta]
  return j.fase==='prensa'?'Pasando el rodillo…':'Otra lámina'
}

export function usarTorculo(sim){
  const {camera,time}=sim,j=camera.torculo
  if(!j || j.fase==='lista'){
    camera.torculo={fase:'motivo',inicio:time}
    sim.announce('Pulsa cuando veas tu dibujo')
  }else if(j.fase==='prensa' || time-j.inicio<.195)return true
  else if(j.fase==='motivo'){
    j.plancha=estampa(j,time).plancha
    j.inicio=time
    j.fase='tinta'
    sim.announce('Elige el color del sol')
  }else{
    j.tinta=estampa(j,time).tinta
    j.fase='prensa'
    j.inicio=time
    sim.announce('La hoja pasa por el tórculo')
  }
  sim.event('click',1)
  return true
}

export function pasoTaller(sim,input){
  const j=sim.camera.torculo,t=sim.time-j.inicio
  if(input.forward || input.right || !sim.nearbyPress){
    sim.camera.torculo=null
    return
  }
  if(j.fase!=='prensa')return
  if(!j.pasa && t>=1.256){
    j.pasa=true
    sim.event('click',.77)
  }
  if(t>=duracion){
    j.fase='lista'
    sim.event('bell',.73)
    sim.announce(planchas[j.plancha]+' · '+tintas[j.tinta])
  }
}

export function vistaTaller({x,y,z,giro},j,time,hour,aspect,height){
  const {alzar}=estampa(j,time)
  const [u,v]=offset([x,z],0,mix(1.244,1.227,alzar),giro)
  const [tx,tz]=offset([x,z],.052*(1-alzar),mix(.064,.403,alzar),giro)
  // Dejar sitio arriba y abajo para el aviso y el botón de acción.
  const margen=height<419?.632:height<631?.551:.491
  const fov=mix(Math.max(.547,.449/aspect),Math.max(margen,.486/aspect),alzar)
  return {hour,eye:[u,y+mix(2.694,1.936,alzar),v],target:[tx,y+mix(.879,1.297,alzar),tz],
    yaw:giro,fov:2*Math.atan(fov),hideActor:true}
}
