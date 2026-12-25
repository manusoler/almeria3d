import { canApproach } from './paseos.js'
import { clamp, damp, distance, heading, mix, offset, smooth } from './math.js'

// Distancias medidas por el eje del circuito. Los recintos comparten
// las dimensiones de los aparatos, las marcas del suelo y la trayectoria.
export const laneTop=.012
export const ramp={half:3.72,top:1.04,height:.917}
export const tunnel={half:2.24,radius:.827,base:.233,rib:.054}
export const hoop={y:1.01,radius:.694}
export const hurdle=.361
export const poleHeight=1.39
export const flight=1.69
const height=.556
export const paceMix=speed=>smooth(1.95,6.36,speed)
export const stride=run=>mix(1.09,2.1,run)
const halfTime=Math.sqrt(2*height/9.81)
const airborneSpeed=flight/halfTime
const dodge=1.96

const obstacles={
  valla:['Valla','jump'],aro:['Aro','jump'],tunel:['Túnel'],rampa:['Pasarela'],
  izq:['Zigzag','left'],der:['Zigzag','right']
}

export function dogCourse(origin,long=false){
  if(long)return layout(origin,{name:'Andarax',dog:'Trufa',long:true,coat:1,
    title:'Pista del Andarax',area:'Vega de Acá',gap:6.24,w:10.3,d:27.7},[
    [[9,'aro'],[19,'rampa'],[29,'valla'],[39,'tunel']],
    [[8,'valla'],[16,'der'],[21.6,'izq'],[27.2,'der'],[36.5,'aro']],
    [[9,'tunel'],[17,'valla'],[26.5,'rampa'],[36,'aro'],[44,'valla']]
  ])
  return layout(origin,{name:'Bizet',dog:'Canela',long:false,coat:0,
    title:'Parque canino de Bizet',area:'Cortijo Grande',gap:9.72,w:11,d:19},[
    [[7.67,'valla'],[16.34,'tunel'],[24.42,'aro']],
    [[9.38,'rampa'],[20.6,'valla'],[27.41,'aro']]
  ])
}

export function gloriaCourse(origin){
  return layout(origin,{name:'Gloria Fuertes',dog:'Nube',long:false,coat:2,
    title:'Parque canino de Gloria Fuertes',area:'Nueva Andalucía',gap:7.52,w:8.81,d:12.32,desnivel:true},[
    [[6.07,'tunel'],[12.22,'aro']],
    [[3.92,'izq'],[9.02,'der'],[13.95,'valla']]
  ])
}

function layout(origin,plan,rows){
  const {d,gap}=plan,lanes=rows.length
  const radius=gap/2,end=d-radius-1.72,bend=Math.PI*radius
  const straight=end*2,leg=straight+bend
  const start=[-gap*(lanes-1)/2,d-3.76]
  const lead=start[1]-end
  const total=lead*2+(lanes-1)*leg+straight
  const marks=[]
  for(const [i,parts] of rows.entries()){
    for(const [at,kind] of parts){
      const [name,command]=obstacles[kind]
      const side=kind==='izq'?-1:kind==='der'?1:0
      const extent=side?dodge:command?flight:kind==='tunel'?tunnel.half:ramp.half
      marks.push({at:i*leg+at,kind,name,command,side,extent})
    }
  }
  const access=offset(origin,start[0],d+1.62,origin[2])
  const poles=marks.filter(m=>m.side).map(m=>m.at)
  return {...plan,origin,access,lanes,radius,end,bend,straight,leg,start,lead,total,marks,poles}
}

// En las dos medias vueltas el radio de giro es la mitad de la distancia
// entre filas. Cada arco conserva la tangente de las dos rectas.
export function trackPoint(course,s){
  const {start,lanes,lead,leg,gap,straight,radius,end}=course
  const lane=clamp(Math.floor((s-lead)/leg),0,lanes-1)
  const dir=lane%2?-1:1,dist=s-lead-lane*leg,x=start[0]+lane*gap
  if(dist<=straight || lane===lanes-1)return [x,dir*(end-dist),lane%2?Math.PI:0]
  const a=(dist-straight)/radius
  return [x+radius*(1-Math.cos(a)),-dir*(end+radius*Math.sin(a)),dir===1?a:Math.PI-a]
}

export function rampLevel(d){
  return ramp.height*clamp((ramp.half-Math.abs(d))/(ramp.half-ramp.top),0,1)
}

// Las cuatro patas muestrean la misma pasarela que se dibuja en el parque.
export function coursePose(course,s){
  let [u,v,yaw]=trackPoint(course,s)
  let y=0,pitch=0,jump=0,air=0,weave=0,tube=0
  for(const mark of course.marks){
    const t=s-mark.at
    if(Math.abs(t)>mark.extent+2.7)continue
    if(mark.kind==='rampa'){
      y=rampLevel(t)
      pitch=Math.atan((rampLevel(t+.32)-rampLevel(t-.32))/.64)
    }else if(mark.kind==='tunel')tube=smooth(tunnel.half+2.68,tunnel.half,Math.abs(t))
    else if(mark.side){
      if(Math.abs(t)>=dodge)continue
      const phase=t*Math.PI/dodge
      const x=mark.side*.361*(1+Math.cos(phase))
      ;[u,v]=offset([u,v],x,0,yaw)
      weave=Math.atan(-mark.side*.361*Math.PI/dodge*Math.sin(phase))
    }else if(Math.abs(t)<=flight){
      air=(1+t/flight)*.5
      jump=4*height*air*(1-air)
      pitch=-.39*(t/flight)*smooth(0,.29,jump)
    }
  }
  const [x,z]=offset(course.origin,u,v,course.origin[2])
  return {x,z,y:course.y+laneTop+y+jump,yaw:course.origin[2]+yaw+weave,pitch,jump,air,tube,weave}
}

export function nearbyCourse(sim){
  if(!sim.city.courses || !canApproach(sim))return
  const p=sim.walker
  return sim.city.courses.find(c=>distance([p.x,p.z],c.access)<2.13 && Math.abs(p.y-c.y)<.38)
}

export function startCourse(sim,course){
  if(!course || sim.drive)return false
  const old=sim.agility
  const best=sim.bests[course.name]
  sim.agility={course,best,camera:old?.camera||0,progress:0,index:0,time:0,speed:0,finish:false,
    phase:0,run:0,started:false,ready:false,waiting:false,flightEnd:0,stops:0}
  Object.assign(sim.walker,{speed:0,gait:0,vx:0,vz:0,motion:null,stance:null,gesture:0})
  sim.neighbours.reset()
  return true
}

export function cue(race){
  const m=race.course.marks[race.index]
  if(!m)return
  const before=m.at-m.extent-race.progress
  const prompt=m.command && before>=-1e-6 && before<=4.88
  return {mark:m,before,prompt:prompt&&!race.ready}
}

export function signalDog(race,command){
  const hint=cue(race)
  if(!hint?.prompt || hint.mark.command!==command)return false
  race.ready=true
  race.waiting=false
  return true
}

// Sin orden de salto o giro, el perro espera en la huella de batida.
// El impulso en el aire se conserva incluso si se suelta la palanca.
export function courseStep(sim,dt,input){
  const race=sim.agility
  if(race.finish)return
  const {course,progress}=race
  const next=course.marks[race.index]
  const forward=clamp(input.forward??0,0,1)
  if(!race.started){
    if(forward<=.12)return
    race.started=true
    sim.event('startRun')
  }
  const side=input.right || input.turn
  if(Math.abs(side)>.29 && next?.side)signalDog(race,side<0?'left':'right')
  let pace=input.run?6.36:3.98
  if(next?.side)pace=Math.min(pace,3.8)
  const missing=next?.command && !race.ready
  const limit=missing?next.at-next.extent:course.total
  let speed=Math.min(pace*forward,Math.sqrt(Math.max(0,limit-progress)*22))
  const air=race.flightEnd>progress
  speed=air?airborneSpeed:clamp(speed,race.speed-dt*13,race.speed+dt*9.76)
  let step=(air?speed:(speed+race.speed)/2)*dt
  if(next?.command==='jump' && race.ready && progress<=next.at-flight && progress+step>=next.at-flight){
    race.flightEnd=next.at+flight
    const toJump=next.at-flight-progress
    step=toJump+airborneSpeed*dt*(1-toJump/Math.max(1e-9,step))
    speed=airborneSpeed
  }
  const actual=Math.min(limit-progress,step)
  race.progress+=actual
  race.time+=race.progress>=course.total?dt*actual/Math.max(1e-9,step):dt
  // Las parejas de apoyos se oyen al mismo ritmo que se dibujan.
  // Al despegar se mantiene la fase, pero no se pisa hasta el aterrizaje.
  const beat=Math.floor(2*race.phase)
  race.run=damp(race.run,paceMix(speed),14,dt)
  race.phase+=actual/stride(race.run)
  if(race.progress>=race.flightEnd && (air || Math.floor(2*race.phase)>beat)){
    const onMark=next && Math.abs(next.at-race.progress)<next.extent
    sim.event('paw',onMark && next.kind==='rampa'?'ramp':onMark && next.kind==='tunel'?'tunnel':course.long?'grass':'sand')
  }
  race.speed=speed
  if(missing && race.progress>=limit){
    if(!race.waiting){
      race.stops++
      sim.event('dogWait')
    }
    race.waiting=true
    race.speed=0
  }
  if(next && race.progress>=next.at+next.extent){
    race.index++
    race.ready=false
    sim.event('splitRun')
  }
  if(race.progress>=course.total){
    race.finish=true
    race.arrived=sim.time
    race.speed=0
    race.record=race.best==null || race.time<race.best
    if(race.record){
      race.best=race.time
      sim.bests[course.name]=race.time
    }
    sim.event('finishRun')
  }
}

export function courseView(sim,aspect){
  const {course,camera,progress,finish,arrived}=sim.agility
  const p=coursePose(course,progress)
  const base=p.y-p.jump,yaw=p.yaw-p.weave
  const narrow=smooth(1.21,.48,aspect)
  const scale=1+.37*narrow
  const side=camera===1
  const high=camera===2
  const turn=finish && !sim.calm?smooth(.14,2.36,sim.time-arrived):0
  const start=sim.calm?0:smooth(4.62,0,progress)
  const dist=(high?4.3:side?2.99:mix(2.84,1.94,turn))*scale
  const angle=side?yaw+2.24:high?yaw:yaw-.466*start-2.875*turn
  // En las curvas seguir el eje, sin barrer el aro ni salir de la valla
  // al alejar la cámara en pantallas estrechas.
  const chase=!side && !high && !start && !turn
  const axis=s=>{
    const [u,v]=trackPoint(course,s)
    return offset(course.origin,u,v,course.origin[2])
  }
  const [x,z]=chase?axis(progress-dist):offset([p.x,p.z],0,dist,angle)
  const [u,v]=chase?axis(progress+1.07):offset([p.x,p.z],0,high?-.83:side?-.19:mix(-1.07,-.12,turn),yaw)
  // Bajar antes del primer arco y salir por debajo del último. La cámara
  // trasera recorre el túnel una distancia de seguimiento después del perro.
  const low=side||high?0:Math.max(p.tube,coursePose(course,progress-dist).tube)
  let lift=high?7.46*scale:mix(mix(1.363,.723,turn),.647,low)
  if(side){
    const [a,b]=offset([0,0],x-course.origin[0],z-course.origin[1],-course.origin[2])
    const edge=Math.min(course.w-Math.abs(a),course.d-Math.abs(b))
    lift=1.09+Math.max(3.46*p.tube,1.3*scale*smooth(2.62,-.69,edge))
  }
  // Mantener una sola altura durante el zigzag. El poste que acaba de
  // pasar queda por debajo de la visual al pedir la siguiente orden.
  const poles=course.poles
  const slalom=poles.length?smooth(-5.4,-1.3,progress-poles[0])*smooth(7.5,3.8,progress-poles.at(-1)):0
  const clearance=high?lift:mix(lift,(side?3.83:2.53)*poleHeight*scale,slalom)
  const h=base+clearance+(sim.calm||high?0:p.jump*(side?.71:.27))
  const aim=high?.24:side?.53+.58*p.jump:mix(mix(.606,.486,turn),.46,low)
  return {eye:[x,h,z],target:[u,base+aim,v],yaw:heading([x,z],[u,v]),hour:sim.hour,fov:high?1.06:.983}
}
