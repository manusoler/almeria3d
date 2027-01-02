import { angle, clamp, damp, mix, mul, offset, point, pose, smooth } from './math.js'

// Las mismas cotas para las bicicletas de los aparcamientos y las del carril.
export const rueda=.345,trasera=.54,delantera=-.53
export const eje=[0,.289,.105],biela=.161,separacion=.144,plato=.098,piñon=.046
export const manillar=[.24,1.044,-.399]
export const faro=[0,manillar[1],manillar[2]-.066]
export const corona=[0,.716,-.375],potencia=[0,.822,-.337]
const rake=Math.atan2(potencia[2]-corona[2],potencia[1]-corona[1])
const direccion=pose(...corona,0,rake)
const inversa=mul(pose(0,0,0,0,-rake),pose(0,-corona[1],-corona[2]))
export const horquilla=giro=>mul(mul(direccion,pose(0,0,0,giro)),inversa)

// El ángulo cero sitúa la biela derecha arriba. Con avance positivo
// baja por delante del eje y tira de la cadena hacia el manillar.
export const pedal=(s,t)=>[s*separacion,eje[1]+s*biela*Math.cos(t),eje[2]-s*biela*Math.sin(t)]
export const ciclo=t=>({t,impulso:1,apoyo:0})
const apoyoLocal=(a,p)=>offset([0,0],p[0]-a.x,p[1]-a.z,-a.yaw)

// Al despejar un paso marcha atrás, da pasos cortos sin arrastrar
// la suela. El anclaje se conserva en coordenadas del mundo.
function pieDeApoyo(a,c,dt){
  if(c.apoyo<.04){c.suelo=null;c.paso=null;return}
  if(!c.suelo){
    if(c.apoyo>.78)c.suelo=offset([a.x,a.z],.317,.019,a.yaw)
    return
  }
  if(c.paso){
    c.paso.t+=dt/.274
    if(c.paso.t>=1){
      c.suelo=offset([a.x,a.z],.317,c.paso.fin,a.yaw)
      c.paso=null
    }
  }else if(c.apoyo>.9){
    const [x,z]=apoyoLocal(a,c.suelo)
    if(z<-.126 || z>.133 || x<.235 || x>.349)c.paso={x,z,t:0,fin:z<0?.145:-.108}
  }
}

export function pedalear(a,dist,dt,base=a){
  if(dt<=0)return
  const c=a.cycle,vel=dist/dt
  const empuje=a.brake || a.rest?0:smooth(.35,1.44,vel)*(1-smooth(.22,.38,Math.abs(a.steer)))
  // La rueda libre permite seguir rodando al dejar de dar pedales.
  // Integramos el esfuerzo medio en el paso para que la cadencia no
  // dependa de la frecuencia de dibujo.
  const anterior=c.impulso
  c.impulso=damp(anterior,empuje,10,dt)
  const media=dist<0?1:empuje+(anterior-c.impulso)/(10*dt)
  // Por encima de unos 26 km/h sube de marcha: las piernas mantienen la
  // cadencia en lugar de girar tan rápido como la rueda.
  const marcha=Math.min(1,7.36*dt/Math.max(Math.abs(dist),1e-6))
  c.t=angle(c.t+dist/rueda*piñon/plato*media*marcha)
  c.apoyo=damp(c.apoyo,1-smooth(.12,.97,vel),5.7,dt)
  pieDeApoyo(base,c,dt)
}

// El cuerpo sale del sillín antes de bajar la cadera. El pie izquierdo
// permanece sobre el pedal incluso durante una parada en un cruce.
export function posturaCiclista(a,time){
  const {t,impulso,apoyo}=a.cycle
  const bajar=smooth(.32,.94,apoyo),salir=smooth(.015,.65,apoyo)
  const pulso=Math.cos(t)*impulso,balanceo=.014*pulso
  const x=.052*salir+balanceo,y=1.069-.146*bajar+.004*Math.cos(2*t)*impulso
  const giro=smooth(.52,1.05,Math.abs(a.steer))
  const z=.224-.271*salir-.046*giro*(1-salir)
  const flexion=-.548+.256*salir-.058*Math.abs(a.steer)+.01*Math.sin(2.6*time)
  const torso=pose(x,y,z,a.steer*.68,flexion,-balanceo*.86+.036*bajar)
  const cabeza=mul(torso,pose(0,.617,-.019,a.steer*.37,-flexion-.087,-a.lean*.58))
  const horq=horquilla(a.steer)
  const lado=s=>{
    const pie=s>0?smooth(.04,.965,apoyo):0
    const angulo=-.079+s*.103*Math.sin(t)
    const plataforma=pose(...pedal(s,t),0,angulo)
    const [u,v,w]=point(plataforma,[0,.104,.085])
    const fijo=s>0 && a.cycle.suelo
    const paso=s>0 && a.cycle.paso
    let [lateral,largo]=fijo?apoyoLocal(a,fijo):[.317,.019]
    let alto=.087
    if(paso){
      const k=smooth(0,1,paso.t)
      lateral=mix(paso.x,.317,k)
      largo=mix(paso.z,paso.fin,k)
      alto+=.084*Math.sin(Math.PI*k)
    }
    const tobillo=[mix(u,clamp(lateral,.218,.351),pie)+.091*Math.sin(Math.PI*pie),
      mix(v,alto,pie)+.109*Math.sin(Math.PI*pie),mix(w,clamp(largo,-.177,.172),pie)]
    const zapato=pose(...tobillo,.24*pie,angulo*(1-pie))
    const cadera=[x+.096*s,y+.002*s*pulso,z]
    const mano=mul(horq,pose(s*manillar[0],manillar[1],manillar[2]))
    return {cadera,plataforma,zapato,tobillo,mano,muñeca:point(mano,[0,.019,.047])}
  }
  return {torso,cabeza,horq,lado}
}
