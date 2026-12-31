import { offset } from './math.js'

const nombres=['la Alcazaba','el faro','la guitarra']
const reparto=.883,pausa=1.289
const órdenes=[[1,0,2],[0,2,1],[2,1,0],[1,2,0],[0,1,2],[2,0,1]]

// Un único reloj para el marco del cromo, la pista y el botón. El tiempo
// de la partida se detiene con el juego, también a mitad del reparto.
export function elegido(j,t){
  if(j.fin!=null)return j.indice
  const turno=Math.floor((t-j.inicio-reparto)/j.paso)
  return turno<0?-1:turno%3
}

export function señalCromos(sim){
  const j=sim.camera.sobre
  if(!j)return 'Abrir un sobre de cromos'
  if(j.fin!=null)return sim.time-j.fin<pausa?(j.acierto?'¡Álbum completo!':'¡Repetido!'):'Abrir otro sobre'
  const i=elegido(j,sim.time)
  return i<0?'Abriendo el sobre…':'Pegar '+nombres[j.mazo[i]]
}

export function abrirSobre(sim){
  const j=sim.camera.sobre
  if(!j || j.fin!=null && sim.time-j.fin>=pausa){
    const ronda=sim.rondaCromos??0
    sim.camera.sobre={inicio:sim.time,mazo:órdenes[ronda],falta:ronda%3,paso:sim.calm?1.926:1.291}
    sim.rondaCromos=(ronda+1)%órdenes.length
    sim.event('click',1)
    sim.announce('Pulsa de nuevo cuando se ilumine el cromo que falta arriba')
  }else if(j.fin==null){
    const i=elegido(j,sim.time)
    if(i<0)return true
    j.fin=sim.time
    j.indice=i
    j.acierto=j.mazo[i]===j.falta
    sim.event(j.acierto?'bell':'click',1)
    sim.announce(j.acierto?'¡Álbum completo!':'Repetido · Faltaba '+nombres[j.falta])
  }
  return true
}

export function vistaCromos({x,z,y,giro},j,hour,aspect){
  const [u,v]=offset([x,z],0,1.851,giro)
  return {eye:[u,y+1.516,v],target:[x,y+1.462,z],fov:2*Math.atan(Math.max(.442,.481/aspect)),
    yaw:giro,hour,hideActor:true,cromos:j}
}
