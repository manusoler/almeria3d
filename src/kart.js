import { kart } from './body-spec.js'
import { followCycleway } from './carril.js'
import { clamp, damp, heading, nearest, offset, point, pose } from './math.js'

const {eje,via,radio,largo,ancho,limite}=kart

export function enPista(parque,x,z,margen=0){
  const radio=parque.ancho/2-margen
  const linea=puntos=>{
    for(let i=1;i<puntos.length;i++)if(nearest(x,z,puntos[i-1],puntos[i]).d<=radio)return true
    return false
  }
  return linea(parque.points) || parque.ramales.some(linea)
}

// Comprobar ambos ejes y los extremos del paragolpes antes de confirmar
// el paso. En los cruces vale cualquiera de los dos ramales de asfalto.
function libre(sim,x,z,yaw){
  const pista=sim.city.parqueTrafico
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const [u,v]=offset([x,z],k*(ancho/2-.077),s*(largo/2-.119),yaw)
      if(!enPista(pista,u,v,.089))return false
    }
    const p=offset([x,z],0,s*.394,yaw)
    if(sim.city.collision(...p,.536) || sim.touchCar(...p) || sim.traffic?.hitCar(...p,1.27) ||
       sim.traffic?.hitPerson(...p,.525,sim.walker) || sim.neighbours.blocks(...p,.528,sim.walker))return false
  }
  return true
}

export function salidaKart(sim){
  const parque=sim.city.parqueTrafico
  if(!parque?.kart || sim.drive || sim.passenger || sim.bike || sim.scooter || sim.room || sim.transfer)return false
  const {vuelta}=parque
  const [a,b]=vuelta.points,yaw=heading(a,b)
  if(!libre(sim,...a,yaw)){
    sim.announce('Espera a que se despeje la salida')
    return false
  }
  sim.target(null)
  sim.placeWalker(...a,yaw)
  const lane={...vuelta,cursor:0,progress:0,check:0,traffic:Infinity,practica:{pasos:0,tiempo:0}}
  sim.kart={speed:0,steer:0,spin:[0,0,0,0],pitch:0,lean:0,accel:0,brake:false,lights:true,lane}
  sim.resetCamera()
  sim.event('power')
  sim.announce('Coche de prácticas · Acelera y frena en los dos stop · Gira para conducir libremente')
  return true
}

export function bajarKart(sim,inmediato=false){
  const s=sim.kart
  if(!inmediato && Math.abs(s.speed)>.26){
    s.exit=!s.exit
    sim.announce(s.exit?'Frenando para bajar…':'Sigues en el coche de prácticas')
    return true
  }
  const {x,z,yaw}=sim.walker
  sim.kart=null
  sim.placeWalker(x,z,yaw)
  sim.resetCamera()
  if(!inmediato){
    sim.event('step',1.8)
    sim.announce('Coche de prácticas devuelto a la salida')
  }
  return true
}

export function guiaKart(sim){
  if(!sim.kart.lane || sim.kart.lane.end)return salidaKart(sim)
  sim.kart.lane=null
  sim.announce('Dirección manual · Puedes tomar los desvíos de la pista')
  return true
}

export function pasoKart(sim,dt,input){
  const s=sim.kart,p=sim.walker
  const v=s.speed
  if(s.lane && Math.abs(input.right)>.27){
    s.lane=null
    sim.announce('Dirección manual · Puedes tomar los desvíos de la pista')
  }
  const axis=input.forward
  const pedal=input.brake || s.exit || s.lane && axis<-.1
  const guia=s.lane && followCycleway(sim,{...input,forward:Math.max(axis,0),brake:pedal},2*eje,dt)
  const frena=pedal || axis*v<-.02
  let next
  if(frena || Math.abs(axis)<.02){
    next=Math.sign(v)*Math.max(0,Math.abs(v)-dt*(frena?4.937:.85))
  }else{
    next=clamp(v+dt*(axis*2.35-.93*v/limite-9.81*Math.sin(s.pitch)),-1.23,limite)
  }
  if(guia && next>guia.max)next=Math.max(guia.max,v-dt*4.85)
  s.brake=!!frena || next<v-1.42*dt
  const antes=s.steer,giro=guia?guia.steer:input.right*.574
  s.steer=damp(antes,clamp(giro,-.574,.574),12.54,dt)
  const arco=(next+v)*.5*dt,viaje=arco*Math.cos(s.pitch)
  const curva=Math.tan((antes+s.steer)/2)/(2*eje)
  const medio=viaje*curva/2,seno=Math.sin(medio)
  const [x,z]=offset([p.x,p.z],2*eje*seno,-viaje*(medio?seno/medio:1),p.yaw+medio)
  const yaw=p.yaw+2*medio
  if(arco && !libre(sim,x,z,yaw)){
    if(Math.abs(v)>.6)sim.event('bump',Math.abs(v)*.32)
    next=0
    s.brake=true
  }else if(arco){
    const suelo=(u,v)=>sim.groundY(...offset([x,z],u,v,yaw))
    const delante=suelo(0,-eje),detras=suelo(0,eje)
    p.x=x;p.z=z;p.y=(delante+detras)/2;p.yaw=yaw
    // Las ruedas interiores recorren menos metros en cada giro. La
    // velocidad longitudinal se mide en el centro del eje trasero.
    for(let i=0;i<2;i++){
      const factor=1-(2*i-1)*via*curva
      s.spin[i]-=arco*Math.hypot(factor,2*eje*curva)/radio
      s.spin[i+2]-=arco*factor/radio
    }
    s.pitch=Math.atan2(delante-detras,2*eje)
    s.lean=Math.atan2(suelo(via,0)-suelo(-via,0),2*via)
  }
  s.accel=damp(s.accel,clamp((next-v)/dt,-5,2.4),9,dt)
  s.speed=next
  const lateral=next*Math.tan(s.steer)*.5
  p.vx=Math.sin(p.yaw)*next+Math.cos(p.yaw)*lateral
  p.vz=-Math.cos(p.yaw)*next+Math.sin(p.yaw)*lateral
  p.speed=Math.abs(next)
  if(s.exit && p.speed<.065)bajarKart(sim)
}

export function vistaKart(p,s,hour,yaw,pitch){
  const eye=point(pose(p.x,p.y,p.z,p.yaw,s.pitch,s.lean),[0,1.109,.121])
  return {eye,hour,yaw,target:[eye[0]+Math.sin(yaw),eye[1]-Math.tan(pitch),eye[2]-Math.cos(yaw)],
    inside:true,fov:1.27}
}
