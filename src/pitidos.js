import { clamp } from './math.js'
import { signalColor, signalPhase } from './network.js'

// Cuándo toca el claxon cada conductor del tráfico. Sólo observa: no cambia
// el rumbo, la velocidad ni el azar de la circulación. Pitan a quien juega si
// les cierra el paso sin motivo, si se les cruza y les obliga a frenar en
// seco o si les da un golpe.
const avisos=[[.2],[.17,.17],[.9],[.2,.9]],hueco=.15
const alcance=45

// Dónde queda alguien visto desde el morro de otro coche.
function delante(a,p){
  const u=Math.sin(a.yaw),v=-Math.cos(a.yaw),x=p.x-a.x,z=p.z-a.z
  return [x*u+z*v,x*v-z*u]
}
// En las franjas manda quien cruza, aunque se entretenga.
function enPaso(a,p){
  for(const e of [a.e,a.choice?.e])if(e?.crossings){
    const x=p.x-e.a[0],z=p.z-e.a[1]
    if(Math.abs(e.dx*z-e.dz*x)<e.road.width*.5+2.5 &&
      e.crossings.some(m=>Math.abs(x*e.dx+z*e.dz-m)<2.8))return true
  }
  return false
}
// Se mira también el tramo siguiente: la fila puede empezar allí.
function cerrado(a,time){
  let antes=-a.dist
  for(const link of [a,a.choice]){
    const {e,reverse}=link||{}
    if(!e)break
    const fin=reverse?e.from:e.to
    if(antes+e.len<60){
      if(fin?.signal && signalColor(time,signalPhase(e,fin))!=='green')return true
    }
    for(const d of e.midSignals||[]){
      const falta=antes+(reverse?e.len-d:d)
      if(falta>-1.6 && falta<60 && signalColor(time,e.id%16)!=='green')return true
    }
    antes+=e.len
  }
  return false
}
function cediendo(a){
  const {e,reverse}=a
  return e && (reverse?e.fromSign:e.toSign) && e.len-a.dist<22
}

export class Pitidos{
  constructor(){this.reset()}
  reset(){
    // Los que suenan ahora y los que están a punto. Cada uno dura «queda».
    this.activos=[]
    this.previstos=[]
    this.pausa=0
  }
  pitar(a,toques,espera=0){
    for(const queda of toques){
      this.previstos.push({a,espera,queda})
      espera+=queda+hueco
    }
    this.pausa=espera+1.1
  }
  step(dt,traffic,player,car,time,rider=null){
    this.pausa=Math.max(0,this.pausa-dt)
    for(const p of this.activos)p.queda-=dt
    this.activos=this.activos.filter(p=>p.queda>0)
    for(const p of this.previstos)if((p.espera-=dt)<=0)this.activos.push(p)
    this.previstos=this.previstos.filter(p=>p.espera>0)
    if(traffic.onboard)return
    const conduce=player===car
    for(const a of traffic.cars){
      if(a.bus || a.carrying)continue
      const n=a.nervio||={v:a.speed,frena:0,harto:0,avisos:0,calma:0,golpe:false}
      const antes=n.v
      n.v=a.speed
      n.calma=Math.max(0,n.calma-dt)
      if((a.x-player.x)**2+(a.z-player.z)**2>alcance**2){n.harto=n.avisos=n.frena=0;continue}
      // Cada cual tiene su paciencia, siempre la misma.
      const genio=(a.id*.618034)%1||0
      if(a.golpe){
        if(!n.golpe && !n.calma){
          this.pitar(a,[.7+.6*genio],.35+.4*genio)
          n.calma=8
        }
        n.golpe=true
        n.harto=n.avisos=n.frena=0
        continue
      }
      n.golpe=false
      if(a.door>.01 || a.leavingAt || a.hazards){n.harto=0;continue}
      const frenada=antes-a.speed
      n.frena=antes>3 && frenada>6.5*dt?a.speed===0?1:n.frena+dt:0
      if(n.frena>.2 && !n.calma && !this.pausa && this.seCruza(a,antes,player,conduce,rider,time)){
        this.pitar(a,[.5+.4*genio],.12+.12*genio)
        n.calma=7
      }
      if(a.speed>.6){n.harto=n.avisos=0;continue}
      if(!this.estorba(a,traffic,player,car,conduce,rider) || cerrado(a,time)){n.harto=0;continue}
      n.harto+=dt
      const paciencia=n.avisos?[4.5,7,11][n.avisos-1]*(.8+.4*genio):(2.6+2.6*genio)*(cediendo(a)?1.8:1)
      if(n.avisos<avisos.length && n.harto>paciencia && !this.pausa){
        this.pitar(a,avisos[n.avisos++])
        n.harto=0
      }
    }
  }
  // Parado delante, sin otro vehículo ni nadie a pie que lo justifique.
  estorba(a,traffic,player,car,conduce,rider){
    const corta=(p,largo,ancho)=>{
      if(!p || p.onDeck || Math.abs(p.speed||0)>.8)return false
      const [d,lado]=delante(a,p)
      return d>0 && d<largo && Math.abs(lado)<ancho
    }
    const libre=p=>{
      const tapa=(o,largo)=>{
        const [d,lado]=delante(p,o)
        return d>.5 && d<largo && Math.abs(lado)<1.7
      }
      return !traffic.cars.some(o=>o!==a && tapa(o,o.bus?14:9)) && !traffic.peds.some(o=>tapa(o,6)) &&
        !traffic.riders.list.some(o=>tapa(o,7))
    }
    // El autobús tiene sus paradas y las luces de emergencia piden paciencia.
    if(!car.bus && !car.hazards && !(car.door>.01) && !a.given && corta(car,8.5,1.9))return libre(car)
    if(conduce)return false
    return corta(player,rider?6.5:5.4,1.35) && !enPaso(a,player) && (!rider || libre(player))
  }
  seCruza(a,v,player,conduce,rider,time){
    const p=player,[d,lado]=delante(a,p)
    if(p.onDeck || d<0 || d>13 || Math.abs(lado)>3.2 || cerrado(a,time))return false
    const vx=p.vx??Math.sin(p.travel??p.yaw)*(p.speed||0),vz=p.vz??-Math.cos(p.travel??p.yaw)*(p.speed||0)
    const rapidez=Math.hypot(vx,vz)
    if(rapidez<1.2)return false
    const rumbo=clamp((vx*Math.sin(a.yaw)-vz*Math.cos(a.yaw))/rapidez,-1,1)
    // De frente sólo si invade su carril. En el mismo sentido, si se mete justo delante.
    if(rumbo<-.7)return Math.abs(lado)<1.7
    if(rumbo>.6)return d<7 && v>5.5 && rapidez<v
    return conduce || !!rider || !enPaso(a,p)
  }
}
