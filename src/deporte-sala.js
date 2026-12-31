import { clamp, point } from './math.js'
import { posicion } from './interior-deporte.js'

// La posición del paseante sigue en el suelo, junto al puesto. El cuerpo
// articulado se dibuja en el marco del ejercicio mientras dura la práctica.
export function salaDeportiva(juego){
  function cerca(u,v){
    let mejor,dist=Infinity
    for(const sitio of juego.puestos){
      const [x,z,r]=sitio.acceso,d=Math.hypot(u-x,v-z)
      if(d<r && d<dist){dist=d;mejor=sitio}
    }
    return mejor
  }
  return {
    juego,actionIcon:'exercise',start:()=>({practica:null,marcas:{}}),
    action(state,u,v){
      return state.practica?juego.salir:cerca(u,v)?.accion
    },
    operate(state,sim){
      if(state.practica){
        state.practica=null
        return
      }
      const p=sim.walker,sitio=cerca(...this.local(p.x,p.z))
      if(!sitio)return
      p.airY=null
      p.vx=p.vz=p.vy=p.jump=p.speed=0
      state.practica=juego.inicio(sitio,sim.time)
    },
    drawPlan(g){
      for(const {acceso:[u,v],color} of juego.puestos){
        g.fillStyle='#'+color.toString(16).padStart(6,'0')
        g.strokeStyle='#fff'
        g.lineWidth=.21
        g.beginPath();g.arc(u,v,.68,0,Math.PI*2);g.fill();g.stroke()
      }
    }
  }
}

export function marca(sim,p,valor){
  const best=sim.roomState.marcas,nombre=p.sitio.nombre
  p.mejor=best[nombre]=Math.min(best[nombre]??Infinity,valor)
  sim.event('arrived',1)
}

export function repetir(sim){
  const s=sim.roomState,p=s.practica
  s.practica=sim.room.juego.inicio(p.sitio,sim.time)
  s.practica.side=p.side
}

export function encuadre(room,sitio,hour,eye,target,fov){
  const base=posicion(room,sitio)
  return {hour,eye:point(base,eye),target:point(base,target),yaw:room.yaw+sitio.yaw,
    fov:clamp(fov,.47,1.547),inside:true,hideActor:true}
}
