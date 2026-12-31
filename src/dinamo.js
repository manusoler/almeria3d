import { mix, offset, smooth, TAU } from './math.js'
import { plato, piñon } from './pedaleo.js'

export const persiana=1.062
const impulso=.416,soltar=1.62,ritmo=2*TAU/soltar,transmision=plato/piñon
// Nueve vueltas completas de rueda. A la siguiente pulsación los
// catadióptricos y las bielas parten de la misma posición de reposo.
const inercia=2*(9*TAU/(ritmo*transmision)-soltar+impulso/2)
export const rodar=soltar+inercia

export function cercaDel59({city,walker}){
  const t=city.recuerdo59
  if(!t)return false
  const dx=walker.x-t.x,dz=walker.z-t.z
  if(dx*dx+dz*dz>4.563)return false
  const [u,v]=offset([0,0],dx,dz,-t.giro)
  return Math.abs(u)<1.47 && v>.297 && v<1.967
}

// El piñón deja girar la rueda después de las dos vueltas de biela.
// La dinamo roza la cubierta trasera y va perdiendo luz al pararse.
export function dinamo(j,time){
  const abierta=smooth(.038,persiana,time-j.inicio)
  const t=j.pedal==null?-1:time-j.pedal
  // Integrar la velocidad en cada tramo evita saltos al soltar
  // el pedal y conserva la posición a cualquier tasa de fotogramas.
  const a=Math.max(0,Math.min(impulso,t))
  const traccion=a*a/(2*impulso)+Math.max(0,Math.min(soltar,t)-impulso)
  const libre=d=>{
    const u=Math.max(0,Math.min(d,t-soltar))
    return ritmo*(traccion+u*(1-u/(2*d)))
  }
  const biela=libre(impulso),rueda=libre(inercia)*transmision
  const luz=smooth(0,.485,t)*(1-smooth(2.617,rodar,t))
  const timbre=j.timbre==null?0:Math.max(0,1-(time-j.timbre)*1.624)
  return {abierta,biela,rueda,luz,timbre}
}

export function letrero59(sim){
  const j=sim.camera.recuerdo59
  if(!j)return 'Mirar el escaparate de antes'
  if(sim.time-j.inicio<persiana)return 'Subiendo la persiana…'
  if(j.pedal==null)return 'Dale a los pedales'
  return sim.time-j.pedal<rodar?'Toca el timbre':'Volver a pedalear'
}

export function recuerdo59(sim){
  const {time,camera}=sim,j=camera.recuerdo59
  if(!j){
    camera.recuerdo59={inicio:time,pulso:time}
    sim.announce('Un recuerdo de la calle Granada')
    sim.event('click',.77)
  }else if(time-j.inicio>=persiana && time-j.pulso>.205){
    if(j.pedal==null || time-j.pedal>=rodar){
      j.pedal=time
      sim.announce('¡La dinamo enciende el faro!')
      sim.event('click',.75)
    }else{
      j.timbre=time
      sim.event('bell',.72)
    }
    j.pulso=time
  }
  return true
}

export function paso59(sim,input){
  const j=sim.camera.recuerdo59
  if(input.forward || input.right || !sim.juntoAl59 || sim.time-j.pulso>24)sim.camera.recuerdo59=null
}

export function vista59({x,y,z,giro},j,time,hour,aspect,height){
  const {abierta}=dinamo(j,time)
  const [u,v]=offset([x,z],.086*(1-abierta),mix(1.798,1.472,abierta),giro)
  const [tx,tz]=offset([x,z],0,.292,giro)
  const margen=height<419?.856:height<631?.787:.711
  return {hour,eye:[u,y+1.559,v],target:[tx,y+1.432,tz],
    yaw:giro,fov:2*Math.atan(Math.max(margen,.831/aspect)),hideActor:true}
}
