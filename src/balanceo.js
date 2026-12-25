import { district } from './almeria.js'
import { damp, mix, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { walkLevel } from './suelo.js'

// El eje está en el travesaño. Las medidas verticales llegan hasta la
// cara superior del asiento. También se usan al colocar cadera y manos.
const iron=0x323839,steel=0xc8d1d2,red=0xda493b
export const parkSwing={length:2.214,base:.345,top:.508,width:.787,depth:.417}
export const smallSwing={length:1.886,base:.279,top:.279,width:.584,depth:.29,fork:true}
export const strapSwing={length:1.958,base:.274,top:.34,width:.64,depth:.305}
export const nestSwing={length:1.842,base:.452,top:.812,width:1.364,depth:1.364,basket:true}

function seatMesh({length,base,top,width,depth,basket,fork}){
  const m=new Mesh(512)
  for(const s of [-1,1]){
    const x=base*s,a=[top*s,0,0]
    m.tube([a[0],0,-.078],[a[0],0,.078],.052,.052,iron,M.metal,8)
    if(basket){
      for(const d of [-1,1])m.tube(a,[x,-length-.037,d*base],.017,.02,iron,M.rubber,6)
    }else{
      const k=fork?.266:0
      m.tube(a,[x,-length+k,0],.014,.016,steel,M.chrome,6)
      if(fork)for(const z of [-.118,.118])m.tube([x,-length+k,0],[x,-length,z],.013,.013,steel,M.chrome,6)
      m.box(x,-length+.012,0,.048,.114,depth,iron,M.rubber)
    }
  }
  if(basket){
    const p=a=>[.637*Math.cos(a),-length-.05,.637*Math.sin(a)]
    for(let i=0;i<32;i++)m.tube(p(TAU*i/32),p(TAU*(i+1)/32),.057,.057,i%8<2?red:iron,M.rubber,7)
    for(let j=-5;j<=5;j++){
      const a=j*.106,b=Math.sqrt(.637**2-a*a)
      for(const s of [-1,1]){
        m.tube([s*b,-length-.047,a],[0,-length-.142,a],.011,.01,red,M.rubber,5)
        m.tube([a,-length-.047,s*b],[a,-length-.141,0],.01,.01,iron,M.rubber,5)
      }
    }
  }else{
    m.box(0,-length-.048,0,width,.081,depth,iron,M.rubber)
    m.box(0,-length-.009,0,width-.034,.018,depth-.017,fork?red:0x43525a,M.rubber)
    for(let j=-1;j<=1;j++)m.box(0,-length,j*.065,width-.118,.008,.015,iron,M.rubber)
  }
  return m
}

function idle(seat,time){
  const {length}=seat.swing
  const p=(seat.seed%6283)*.001
  return Math.sin(time*Math.sqrt(9.81/length)+p)*(.065+.042*Math.sin(.51*time+p))
}

// Un solo modelo por pareja. Cada cuerda termina en el mismo punto
// del asiento independientemente del ángulo y del número de cámaras.
export function hangSwings(world,model,x,y,z,yaw,centres){
  const {city}=world
  const motions=centres.map(u=>{
    const [a,b]=offset([x,z],u,0,yaw)
    const seat=city.prop('wall',a,b,yaw,model.width*.527,.79)
    seat.swing=model
    seat.axis=y
    city.swings??=[]
    city.swings.push(seat)
    return (time,active)=>pose(a,y,b,yaw,active?.seat===seat?active.angle:idle(seat,time))
  })
  world.movingPart(seatMesh(model),x,z,164,...motions)
  return city.swings.at(-centres.length)
}

export function swingStops(city){
  const stops=city.swingStops=new Map()
  for(const seat of city.swings||[]){
    const {x,z,yaw,axis,swing}=seat
    if(swing.basket)continue
    seat.y=walkLevel(city,x,z)
    const at=v=>offset([x,z],0,v,yaw)
    const name=district(x,z),access=at(-1.152)
    const height=axis-swing.length-seat.y
    if(height<.359 || height>.703 || city.collision(...access,.356) ||
      city.net.surface(...access,.378,true) || Math.abs(walkLevel(city,...access)-seat.y)>.156)continue
    seat.swingHeight=height
    if(!stops.has(name) || seat.swingPark){
      const face=offset(access,swing===strapSwing?-8.314:-5.56,8.314,yaw)
      const description=seat.swingPark?'Columpios de '+seat.swingPark:'Columpios del parque'
      stops.set(name,{seat,p:access,access,face,pitch:.13,description,...(seat.carAccess && {carAccess:seat.carAccess})})
    }
  }
}

// El balanceo se va amortiguando al coger las cadenas. Al soltar el
// asiento vuelve, sin salto, al movimiento ligero del resto del parque.
export function swingFrame(b,time){
  const {seat}=b
  const k=1-smooth(0,.444,b.t)
  const angle=idle(seat,time)*k+(b.swing?.angle||0)
  return {seat,angle}
}

export function swingStep(b,dt,calm){
  const swing=b.swing
  swing.time+=dt
  if(b.rising)swing.brake+=dt
  const {time,brake}=swing
  const omega=Math.sqrt(9.81/(b.seat.swing.length-.421))
  const stop=1.479
  const extent=smooth(0,2.93,time)*(1-smooth(0,stop,brake))
  const target=calm?.104:.356
  swing.amplitude=damp(swing.amplitude??target,target,4,dt)
  swing.angle=swing.amplitude*extent*Math.sin(time*omega)
  swing.push=extent*Math.sin(time*omega+.62)
  return Math.min(dt,Math.max(0,brake-stop))
}

export function swingPosture(body,p,rocking){
  const {swing,seat,t}=p.bench
  const {move,bend}=p.settle
  const angle=swing?.angle||0,push=swing?.push||0
  // Recoge los pies antes de tomar impulso. Al frenar vuelve a apoyar
  // cada suela a su propia altura, incluso sobre una plataforma inclinada.
  const weight=smooth(1.02,1.23,t)
  for(const f of body.feet){
    f.z=mix(f.z,-.406-.338*push,weight)
    f.y=mix(f.y,body.height-.451+.147*Math.max(0,push),weight)
    f.clearance=f.y-f.floor-.087
    f.pitch=weight*(.131+.609*push)
  }
  const {length,base,top}=seat.swing
  const grip=.617,across=base+(top-base)*grip/length
  const y=body.height+(grip-.114)*Math.cos(angle)
  const z=(grip-.114)*Math.sin(angle)-p.settle.v-(length-.114)*Math.sin(angle)
  const hands=[-1,1].map(s=>({
    pos:[s*(across-.012),y-.053,z+.016],absolute:true,
    pole:[s*.56,-1,-.38],weight:smooth(.58,.963,move)*smooth(.08,.51,bend),
    up:[0,1,-.29],shape:'fist'
  }))
  return {twist:0,lean:-.381*rocking+.078*bend+angle*.847+push*.084,
    tilt:0,nod:-.084*rocking-.395*angle,glance:0,hands}
}
