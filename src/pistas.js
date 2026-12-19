import { angle, heading, mix, offset, smooth } from './math.js'
import { terms } from './search.js'
import { cadence } from './marcha.js'
import { racePose } from './cronometro.js'
import { length, width } from './sports-plan.js'
import { courtPoint, pickup, solo } from './baloncesto.js'

function destination(city,activity,name,description,keywords,p,access,pitch,carAccess){
  if(!carAccess){
    const road=city.net.nearest(...p,{drive:true,radius:150,filter:e=>!e.road.private})
    if(road)carAccess=[road.x,road.z]
  }
  const search=terms(['pistas deporte',name,description,keywords].join(' ')).join(' ')
  return {activity,name,description,search,p,access,face:p,pitch,carAccess,icon:'friends'}
}

function player(entry,style,size=1,headScale=1){
  return {entry,style,size,headScale,sport:true,speech:0}
}

// Al llegar a la banda, encuadra la jugada completa por encima del
// protagonista. El primer movimiento devuelve la cámara al hombro.
export function courtView(camera,sim,aspect){
  const {court,leaving}=sim.camera
  const t=leaving==null?1:1-smooth(0,.52,sim.time-leaving)
  const school=court===sim.city.adela
  const [x,z]=courtPoint(court,school?2.77:3.72,school?.79:1.04)
  const eye=camera.eye.slice()
  eye[1]=mix(eye[1],court.y+4.14+Math.max(0,1-aspect),t)
  const from=[eye[0],eye[2]],to=[x,z],yaw=camera.yaw+angle(heading(from,to)-camera.yaw)*t
  const incline=mix((camera.target[1]-camera.eye[1])/sim.camera.length,
    (court.y+1.63-eye[1])/Math.hypot(x-eye[0],z-eye[2]),t)
  const target=[eye[0]+Math.sin(yaw),eye[1]+incline,eye[2]-Math.cos(yaw)]
  const fov=mix(camera.fov,2*Math.atan(Math.max(school?.304:.275,.397/aspect)),t)
  return {...camera,eye,target,yaw,fov}
}

// Una misma escena por partida. Los datos del corredor y de los balones
// se calculan a partir del reloj de simulación, nunca al mover la cámara.
export class Sports{
  constructor(sim){
    this.list=[]
    this.actors=[]
    this.balls=[]
    const {city}=sim
    if(!city.survey && city.map.source!=='local')return
    const {adela,track,pickup:court}=city
    if(adela){
      const entry=destination(city,'manu','Manu · 10 años','Baloncesto · CEIP Adela Díaz',
        'hijos colegio patio canastas basket',courtPoint(adela,3.2,.7),courtPoint(adela,1.52,6.41),.086)
      this.list.push(entry)
      this.manu=player(entry,14,.777,1.192)
      this.smallBall={radius:.108}
    }
    if(track){
      const entry=destination(city,'antonio','Antonio · 5 años','Vueltas de 400 m · Pista de atletismo del Anexo',
        'hijos carrera correr 400m estadio juegos mediterráneos',[track.x,track.z],null,.208,city.entrances.get(36)?.carAccess)
      this.list.push(entry)
      const runner=this.antonio=player(entry,15,.598,1.36)
      const speed=2.65/runner.size
      runner.speed=2.65
      runner.gait=1
      runner.motion={speed,run:smooth(2.139,4.84,speed),locks:[]}
    }
    if(court){
      const friends=['pedro','paco','antonio','lucas'].map(id=>sim.friends.lookup(id))
      if(friends.every(Boolean)){
        const entry=destination(city,'partido','Partido de los amigos','Baloncesto · Parque de las Familias y Auditorio Maestro Padilla',
          'Pedro Paco Antonio Lucas dos contra dos 2x2 basket canastas antiguo recinto ferial veo fosforito',
          courtPoint(court,3.68,0),courtPoint(court,4.18,9),.103)
        this.list.push(entry)
        this.team=friends.map(({friend,name,style})=>player({friend,name,activity:entry.activity,p:entry.p},style))
        this.pedro=this.team[0]
        Object.assign(this.pedro.entry,{line:'Veo fosforito!',voice:'fosforito',duration:1.02})
        this.ball={radius:.12}
      }
    }
  }
  lookup(name){
    return this.list.find(q=>q.activity===name?.trim().toLowerCase())
  }
  matches(words){
    return this.list.filter(q=>words.every(w=>q.search.includes(w)))
  }
  update(sim,p=sim.player){
    const {city,time}=sim
    const {adela,track,pickup:court}=city
    this.actors.length=this.balls.length=0
    const near=c=>(p.x-c.x)**2+(p.z-c.z)**2<170**2
    if(this.manu && near(adela)){
      solo(adela,this.manu,this.smallBall,time)
      this.actors.push(this.manu)
      this.balls.push(this.smallBall)
    }
    if(this.antonio){
      const a=this.antonio,d=356+time*a.speed
      // Se mide la calle uno a 30 cm del bordillo, igual que en la prueba
      // cronometrada. La zancada continúa al cruzar la meta.
      Object.assign(a,racePose(track,400,d))
      a.meters=d%400
      a.phase=d/a.size*cadence(a.motion.speed)
      const ahead=racePose(track,400,d+4.96),face=racePose(track,400,d+2.42)
      a.entry.p=[a.x,a.z]
      // En las curvas hay colchonetas, carros de vallas y una jaula
      // de lanzamiento. Llega por el exterior, entre las calles 3 y 4.
      const bend=(d+4.96)%200<200-length
      a.entry.access=offset([ahead.x,ahead.z],bend?3*width-.3:-3.68,0,ahead.yaw)
      a.entry.face=[face.x,face.z]
      if(near(a) && (sim.training?.track!==track || sim.training.meters!==400))this.actors.push(a)
    }
    if(this.team && near(court)){
      pickup(court,this.team,this.ball,time)
      this.actors.push(...this.team)
      this.balls.push(this.ball)
    }
  }
}
