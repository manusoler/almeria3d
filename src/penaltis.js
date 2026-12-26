import { ballAtRest, ballStep, strike } from './balon.js'
import { clamp } from './math.js'
import { spotPoint } from './porteria.js'
import { readKeeper } from './portero.js'

export const attempts=5,runUp=.475,chargeTime=1.162
const tick=1/360

export const resultNames={goal:'¡GOOOL!',save:'¡Parada!',wide:'¡Fuera!',short:'¡Corto!',post:'¡Al palo!',bar:'¡Larguero!'}
export function finalMessage(s){
  if(!s.points)return '¡Ánimo, que el siguiente es el bueno!'
  if(s.points===attempts)return '¡Pleno!'
  return s.record?'¡Nueva marca!':'Fin de la tanda'
}

function prepare(s){
  Object.assign(s,{phase:'aim',age:0,round:s.results.length,ball:ballAtRest(),
    aimX:0,aimY:1.074,power:0,held:null,keeper:null,flight:0,carry:0,
    result:null,wood:null,saved:false,height:0})
}

export function startPenalties(sim){
  const spot=sim.penalties?.spot||sim.nearbyPenalty
  if(!spot)return false
  sim.target(null)
  const s=sim.penalties={spot,results:[],points:0,best:sim.penaltiesBest||0,record:false,close:false}
  prepare(s)
  sim.neighbours.reset()
  // El paseo y el guardado se quedan junto al balón. La carrera, el
  // disparo y la celebración se representan en el sistema del campo.
  sim.placeWalker(...spotPoint(spot,-.49,1.083),spot.yaw)
  sim.lookBack=false
  sim.resetCamera()
  return true
}

export function aimPenalty(s,x,y){
  if(s?.phase!=='aim')return
  s.aimX=clamp(x,-4.588,4.588)
  s.aimY=clamp(y,.145,3.126)
}

function next(s,sim){
  if(s.results.length<attempts)prepare(s)
  else{
    s.phase='finished'
    s.close=false
    s.age=0
    sim.lastPenalties=s.points
    s.record=s.points>s.best
    if(s.record)sim.penaltiesBest=s.best=s.points
    sim.event('finishPenalties',s.points)
  }
}

// Sólo el botón que inició la carga puede lanzar el balón. Abrir una
// ventana, perder el foco o desconectar el mando cancela el gesto.
export function penaltyPress(sim,source,pressed){
  const s=sim.penalties
  if(!s)return false
  if(s.phase==='finished' && pressed)return startPenalties(sim)
  if(s.phase==='result' && pressed && s.age>.409){next(s,sim);return true}
  if(s.phase!=='aim')return false
  if(pressed){
    if(s.held)return false
    s.held=source
    s.power=0
  }else{
    if(!s.held || s.held!==source)return false
    s.held=null
    if(s.round)s.keeper=readKeeper(s)
    s.phase='run'
    s.age=0
  }
  return true
}

export function cancelPenalty(s,source){
  if(s?.held && (!source || s.held===source)){
    s.held=null
    s.power=0
  }
}

export function penaltyStep(sim,dt,input){
  const s=sim.penalties
  if(s.phase==='aim'){
    s.age+=dt
    const x=clamp(input.right+input.turn,-1,1)
    aimPenalty(s,s.aimX+x*dt*4.479,s.aimY+input.forward*dt*2.347)
    if(s.held)s.power=Math.min(1,s.power+dt/chargeTime)
    return
  }
  if(s.phase==='finished')return
  // Un paso fijo mantiene los rebotes y el instante de contacto aunque
  // el navegador tarde más en dibujar un encuadre que el siguiente.
  s.carry+=dt
  while(s.carry+1e-10>=tick){
    s.carry-=tick
    s.age+=tick
    if(s.phase==='run'){
      if(s.age+1e-10>=runUp){
        strike(s)
        sim.event('kick',s.power)
        s.phase='flight'
        s.age=0
      }
      continue
    }
    const result=ballStep(s,tick,sim)
    if(result){
      s.result=result
      s.results.push(result)
      s.phase='result'
      s.age=0
      if(result==='goal'){
        s.points++
        sim.event('goal',s.points)
      }
    }
    if(s.phase==='result' && s.age>=2.198){
      next(s,sim)
      return
    }
  }
}
