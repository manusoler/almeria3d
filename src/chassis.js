import { coupe,halfTrack,roadBody } from './body-spec.js'
import { clamp,mix,mul,pose,smooth,spring } from './math.js'
import { SURFACE } from './terrain.js'
import { sueloVado } from './channel.js'
import { nivelPaseo, sobrePlataforma } from './paseo.js'

// Wheel order is front left, front right, rear left, rear right.
// A positive steering command turns right. Both front stub axles point
// to the same instantaneous centre on the extended rear axle.
export function wheelAngle(steer,base,x){
  const tangent=Math.tan(steer)
  return Math.atan2(tangent,1-x*tangent/base)
}

// Integrate distance along each tyre's rolling direction. A change of
// steering at rest must never wind the odometer back or spin the rim.
export function rollWheels(c,b,forward,lateral,turn){
  const axles=b.axles,base=axles[1]-axles[0]
  const wheels=c.wheels??=new Float64Array(4).fill(c.odometer||0)
  for(let i=0;i<4;i++){
    const front=i<2,x=(i%2?1:-1)*halfTrack(b,front)
    const a=front?wheelAngle(c.steer,base,x):0
    wheels[i]+=(forward-x*turn)*Math.cos(a)+(lateral-axles[i>>1]*turn)*Math.sin(a)
  }
}

export function bodyFrame(c,base=pose(c.x,c.y,c.z,c.yaw,c.pitch,c.roll)){
  return mul(base,pose(0,.003+(c.heave||0),0,0,c.dive,c.lean))
}

// El volante se fija a la carrocería. En los coches altos la vista de
// cabina ya incluye la elevación del interior en su matriz de partida.
export const steeringRadius=.173
export function steeringPose(steer=0,road=false,lift=0){
  const turn=clamp(-steer*3.3,-1.23,1.23)
  return road?pose(-.382,.862+lift,-.304,0,-.224,turn):pose(-.365,.833,-.195,0,-.224,turn)
}

const axis=value=>({value,velocity:0})
function suspension(b){
  return {body:b,heights:new Float64Array(4),offsets:new Float64Array(4),
    bounce:axis(0),roll:axis(0),pitch:axis(0),side:0,yawRate:0,shift:0,derrape:0,deriva:false,lado:0,angulo:0,patina:0,patinaje:0,sostiene:false,mano:false,tirado:false}
}

// Sección del neumático en el plano vertical del bordillo. La banda de
// rodadura termina en un bisel hasta el flanco (wheelMesh y roadWheel).
// El giro cambia cuánto ancho y cuánto radio acercan la goma al canto.
function kerbSupport(c,i,x,e,gap){
  if(gap>.45)return .091
  const b=c.chassis.body,r=b.r
  const yaw=c.yaw+(i<2 && c.steer?wheelAngle(c.steer,b.rear-b.front,x):0)
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const across=Math.abs(e.dx*sn-e.dz*cs),along=Math.abs(e.dx*cs+e.dz*sn)
  const width=b.tyreWidth*across,tread=width*(b.treadRatio??.39)
  // Los últimos 3 mm del costado ceden al rozar la acera. Incluso en
  // paralelo, el apoyo se reparte en una pequeña huella de contacto.
  const k=Math.max(0,-gap-tread+.003*across)
  const span=along*along+.022**2
  const band=width*(b===coupe?.51:.5)-tread,drop=(b.shoulderDrop??.10)*r
  // Máximo de (r - drop*t)² - (k - band*t)²/span en el bisel 0..1.
  const den=band*band-drop*drop*span
  const t=den>0?clamp((k*band-drop*r*span)/den,0,1):0
  const reach=k-band*t,radius=r-drop*t
  const lip=.104-.005*(1-smooth(-.11,.02,gap))
  const top=lip-.013*smooth(.21+tread,.21+tread+Math.max(.013,.09*along),gap)
  return Math.max(0,top+Math.sqrt(Math.max(0,radius*radius-reach*reach/span))-r)
}

// Use the same kerb height and gaps (junctions, taxi ranks and parking
// bays) as the street mesh. A round tyre starts climbing before its hub
// reaches the kerb. Sample the contact patch, not the car's centre.
function contact(city,x,z,anterior,c,i,lateral){
  const {land,net}=city
  if(x>2080 && x<5260){
    const pista=sueloVado(city,x,z,anterior)
    if(pista!=null)return pista-.016
  }
  if(x> -20 && x<158 && z> -212 && z<569 && net.grid){
    for(const e of net.grid.cell(x,z))if(sobrePlataforma(e,x,z))return land.base(x,z)+nivelPaseo
  }
  const road=net.surface(x,z,4.2,true)
  if(!road){
    const type=land.type(x,z)
    const h=type===SURFACE.parking || type===SURFACE.plaza?land.base(x,z):land.height(x,z)-.112
    // Un solado registrado para los peatones también sostiene las ruedas.
    // Los escalones altos no: el coche choca antes con ellos.
    const piso=city.stepAt?.(x,z)
    return piso!=null && piso>h && piso<h+.55?piso:h
  }
  const h=land.base(x,z),{delta,e,t}=road
  if(delta<-.32 || !e || e.road.parking || e.sanLeonardo || e.road.enrasada)return h
  const d=e.len*t
  if(e.from.junction && d<e.from.radius+1 || e.to.junction && d>e.len-e.to.radius-1)return h
  const bays=city.parking?.get(e.id)
  let gap=delta
  if(bays){
    const side=Math.sign((z-e.a[1])*e.dx-(x-e.a[0])*e.dz)
    for(const bay of bays)if(bay.s===side && d>=bay.start && d<=bay.end){
      gap-=bay.taxi||bay.depth||2.29
      break
    }
  }
  if(gap<-.32)return h
  // Mantener la respuesta de los muelles al pasar sobre el canto. Solo
  // el desplazamiento de la rueda sigue el perfil de la goma al girar.
  const r=c.chassis.body.r
  const rise=.093*smooth(-Math.sqrt(.093*(2*r-.093)),.018,gap)
  c.chassis.offsets[i]=kerbSupport(c,i,lateral,e,gap)-rise
  return h+rise
}

function follow(state,target,max,hz,damping,dt){
  if(!dt){
    state.value=target
    state.velocity=0
    return 0
  }
  const delta=spring(state,target,hz,damping,dt)-target
  // Bump stops cap travel on abrupt changes of surface or map seams.
  const limit=clamp(delta,-max,max)
  if(delta!==limit){
    state.value=target+limit
    if(state.velocity*delta>0)state.velocity=0
  }
  return limit
}

export function fitChassis(c,city,dt=0,longitudinal=0,lateral=0,anterior=dt?c.y:undefined){
  const b=roadBody(c)
  if(!dt || c.chassis?.body!==b){
    c.chassis=suspension(b)
    c.wheels=null
    dt=0
  }
  const s=c.chassis,h=s.heights
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),base=b.rear-b.front
  const front=halfTrack(b,true),rear=halfTrack(b,false)
  for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*(i<2?front:rear),z=b.axles[i>>1]
    s.offsets[i]=0
    h[i]=contact(city,c.x+x*cs-z*sn,c.z+x*sn+z*cs,anterior,c,i,x)+.008
  }
  // Fit a plane to the axle midpoints and crossfall. The non-planar
  // residual belongs to the individual wheel, not the other three.
  const f=(h[0]+h[1])*.5,r=(h[2]+h[3])*.5
  const acrossF=(h[1]-h[0])/front,acrossR=(h[3]-h[2])/rear
  const grade=(f-r)/base,crossfall=(acrossF+acrossR)*.25
  c.y=mix(f,r,-b.front/base)
  c.pitch=Math.atan2(f-r,base)
  c.roll=Math.atan(crossfall)
  const cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),cr=Math.cos(c.roll),sr=Math.sin(c.roll)
  // En una rampa el giro del chasis desplaza el contacto también en X y Z.
  // Proyectar el apoyo sobre el plano de la calzada. Si los dos ejes
  // tienen distinto peralte (bordillo), manda la altura de cada rueda.
  const plane=1-smooth(.012,.065,Math.abs(acrossF-acrossR))
  const along=mix(sp,grade,plane)
  const across=mix(cp*sr,crossfall+sr*(1/cp-1),plane)
  const up=mix(cp*cr,cr/cp+sr*crossfall,plane)
  for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*(i<2?front:rear),z=b.axles[i>>1]
    s.offsets[i]=clamp((h[i]-c.y+along*z-across*x+s.offsets[i])/up,-.139,.119)
  }
  // Sprung mass follows the ground with independent heave, pitch and
  // roll rates. A taller body carries more load across the outside tyres.
  const tall=clamp((b.y-1.39)/.59,0,1),hz=mix(1.95,1.31,tall)
  const dive=clamp(longitudinal*(.0023+.0015*tall),-.032,.026)
  const lean=clamp(lateral*(.0046+.0031*tall),-.063,.063)
  c.heave=follow(s.bounce,c.y,.079,hz,.61,dt)
  c.dive=follow(s.pitch,c.pitch+dive,.043,hz*1.14,.66,dt)+dive
  c.lean=follow(s.roll,c.roll+lean,.069,hz*1.27,.64,dt)+lean
  return s
}
