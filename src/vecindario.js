import { angle, clamp, damp, heading, len2, mix, offset, smooth, turn } from './math.js'
import { cadence, settleFeet } from './marcha.js'
import { pendienteCaida } from './golpes.js'
import { entersPlayer, radioVecino, tocaTendido } from './contactos.js'

// El segundo punto indica la orientación en la acera. También permite
// buscar un tramo despejado en el trazado del plano aproximado.
const stops=[
  [10,[828.617,-843.59],[825.976,-837.972],1.042,'¡Vaya forma de cruzar la calle!'],
  [11,[883.149,1220.04],[885.258,1214.231],2.667,'Tú con tanta prisa y el mar aquí al lado.','zapillo'],
  [12,[1442.975,-244.039],[1448.919,-246.011],2.772,'¡Del Almería desde los campos de tierra!'],
  [13,[1382.14,31.921],[1381.543,37.504],1.421,'¿Una vuelta más por el barrio?']
]
const candidates=new WeakMap()

function site(city,raw,access){
  if(city.survey)return [raw,access]
  // On the hand-drawn plan the original coordinates can be inside
  // a simplified building. Find a safe pair of points in that block.
  for(let i=0;i<340;i++){
    const p=offset(raw,0,Math.sqrt(i)*1.356,i*2.39996)
    if(city.collision(...p,.642) || city.net.surface(...p,.156,true))continue
    for(let j=0;j<10;j++){
      const aim=heading(raw,access)+j*2.39996
      const clear=d=>!city.collision(...offset(p,0,-d,aim),.411)
      if([.57,1,1.52,2.1,2.62,3.2,3.82,4.4,4.91,5.43,5.93].every(clear))
        return [p,offset(p,0,-5.93,aim)]
    }
  }
}

function locations(city){
  if(candidates.has(city))return candidates.get(city)
  const list=[]
  if(city.survey || city.map.source==='local'){
    for(const [style,raw,start,duration,line,invitacion] of stops){
      const pair=site(city,raw,start)
      if(!pair)continue
      const [p,toward]=pair
      list.push({style,p,toward,duration,line,invitacion,legacyMarker:true})
    }
    if(city.bahiaGate)list.push({...city.bahiaGate,style:16,voice:'bienvenida',
      line:'¡Espero que estés disfrutando del juego!',duration:1.88})
  }
  candidates.set(city,list)
  return list
}

function clearSight(city,p,q,d){
  // Ignore kerbs and steps. Keep a door or another building between
  // people from triggering the encounter from inside an adjacent street.
  for(let i=.28;i<d-.25;i+=.29){
    const t=i/d,x=mix(p.x,q.x,t),z=mix(p.z,q.z,t)
    if(city.buildingAt(x,z,.079,1.42))return false
    const o=city.objectAt(x,z,.071)
    if(o && (o.height || (o.type==='parked'?1.66:0))>1.3)return false
  }
  return true
}

function pedestrian(sim,entry){
  const [x,z]=entry.p
  const rest=heading(entry.p,entry.toward)+(entry.style%2?.98:-1.22)
  return {x,z,y:sim.groundY(x,z),yaw:rest,rest,phase:0,gait:0,speed:0,turn:0,
    style:entry.style,speech:0,gesture:0,glance:0,nod:0,entry}
}

// Tras levantarse, volver andando al lugar del encuentro. Si el coche
// sigue en medio, esperar hasta que quede libre el siguiente paso.
function regresar(sim,a,dt){
  if(a.golpe){
    a.y=sim.groundY(a.x,a.z)
    pendienteCaida(a,(x,z)=>sim.groundY(x,z,a.y))
    return
  }
  const [x,z]=a.entry.p
  const dx=x-a.x,dz=z-a.z,d=len2(dx,dz)
  const paso=Math.min(1.38*dt,d)
  const next=paso===d?{x,z}:{x:a.x+dx*paso/d,z:a.z+dz*paso/d}
  if(d>0)a.yaw=turn(a.yaw,Math.atan2(dx,-dz),7,dt)
  if(sim.city.collision(next.x,next.z,radioVecino) ||
     entersPlayer(sim.traffic,a,next,'walker',sim.player,sim.car,sim.rider)){
    a.gait=a.speed=0
    return
  }
  a.x=next.x;a.z=next.z
  a.regreso=paso<d
  a.speed=a.regreso?1.38:0
  a.gait=Number(a.regreso)
  a.phase+=paso*cadence(1.38)
  a.y=sim.groundY(a.x,a.z)
}

export class Neighbours{
  constructor(sim){
    this.city=sim.city
    this.cast=locations(sim.city).map(q=>pedestrian(sim,q))
    this.reset()
  }
  reset(){
    this.near=this.contact=this.message=null
    this.zoom=0
    this.still=0
    this.override=false
  }
  blocks(x,z,r=.32,from=null){
    const d=r+radioVecino
    for(const a of this.cast){
      if(a.golpe){
        if(tocaTendido(a,x,z,r,radioVecino,from))return true
        continue
      }
      if(Math.abs(x-a.x)>=d)continue
      const gap=(x-a.x)**2+(z-a.z)**2
      // Una partida anterior puede haber quedado guardada justo en el nuevo saludo.
      if(gap<d*d && (!from || gap<=(from.x-a.x)**2+(from.z-a.z)**2))return true
    }
    if(this.athletes)for(const a of this.athletes){
      if(Math.abs(x-a.x)>=d)continue
      const gap=(x-a.x)**2+(z-a.z)**2
      // Si un jugador en movimiento alcanza al peatón, permite el paso
      // que los separe aunque sus radios todavía se solapen.
      if(gap<(r+.285*a.size)**2 && (!from || gap<=(from.x-a.x)**2+(from.z-a.z)**2))return true
    }
    return false
  }
  greet(sim,again=false){
    const a=this.contact
    if(!a || sim.room || sim.ride || sim.passenger || sim.training)return false
    const {line,duration}=a.entry
    this.message={who:a,start:sim.time,duration,until:sim.time+Math.max(4.93,3.54+.088*line.length)}
    if(again)this.override=false
    sim.event('greet')
    return true
  }
  atCourt(sim){
    const {sports,player:p}=sim
    if(!sports)return null
    for(const a of sports.actors){
      if(a.squad && !a.entry)continue
      const d=len2(p.x-a.x,p.z-a.z)
      if(d>(a===sports.runner?24:16) || Math.abs(a.y-p.y)>2 || !clearSight(sim.city,a,p,d))continue
      a.distance=d
      if(!a.entry)return a
      // La distancia al grupo mantiene el saludo activo aunque quien habla
      // cambia de posición. Hay que alejarse para dispararlo de nuevo.
      const [x,z]=a.entry.p
      const center=len2(p.x-x,p.z-z)
      const closest=Math.min(...sports.team.map(q=>len2(q.x-p.x,q.z-p.z)))
      a.distance=Math.min(center,closest)
      if(this.contact===a && center>8.5 && closest>6.3)this.contact=null
      if(this.contact!==a && (center<5.35 || closest<3.6) && !sim.transfer && Math.abs(p.speed)<(sim.drive?3.9:7.67)){
        this.contact=a
        this.greet(sim)
      }
      const t=this.message?.who===a?sim.time-this.message.start:99
      a.speech=smooth(.113,.24,t)*(1-smooth(a.entry.duration-.086,a.entry.duration+.059,t))
      const look=clamp(angle(Math.atan2(p.x-a.x,a.z-p.z)-a.yaw),-.946,.946)
      a.glance=mix(a.glance,look,a.speech)
      return a
    }
    return null
  }
  update(sim,dt){
    const p=sim.player
    if(sim.room || sim.training || sim.passenger || sim.ride || sim.camera.scope || p.onDeck || p.bench){
      sim.walker.gesture=0
      this.reset()
      return
    }
    let near=null
    const idle=Math.abs(p.speed)<.35 && !sim.drive && !sim.rider && !sim.transfer
    for(const a of this.cast){
      if(a.regreso){
        regresar(sim,a,dt)
        continue
      }
      const dx=p.x-a.x,dz=p.z-a.z
      if(Math.abs(dx)>24 || Math.abs(dz)>24)continue
      const d=len2(dx,dz)
      const sight=d<13.48 && Math.abs(a.y-p.y)<2 && clearSight(sim.city,a,p,d)
      if(sight)near=a
      const face=Math.atan2(dx,-dz)
      // Glance first, follow with shoulders, turn on the feet if needed.
      const k=sight?1-smooth(5.41,11.67,d):0
      const desired=a.rest+angle(face-a.rest)*k
      const before=a.yaw
      a.yaw=turn(a.yaw,desired,3.29,dt)
      settleFeet(a,dt,before)
      a.turn=damp(a.turn,clamp(angle(a.yaw-before)/(dt||1),-4,4),9.2,dt)
      a.glance=damp(a.glance,clamp(angle(face-a.yaw)*k,-.893,.893),8,dt)
      a.nod=damp(a.nod,clamp(Math.atan2(p.y-a.y-(sim.drive?.41:0),Math.max(.45,d)),-.465,.452)*k,8.48,dt)
      if(sight){
        const slow=Math.abs(p.speed)<(sim.drive?3.9:7.67)
        const r=sim.drive?5.66:3.47
        if(d<=r && this.contact!==a && slow && !sim.transfer){
          this.contact=a
          this.greet(sim)
        }
        if(d>r+1.328 && this.contact===a)this.contact=null
        a.distance=d
      }
      const now=this.message?.who===a?sim.time-this.message.start:100
      const act=Math.max(0,now-(a.entry.voice?.05:.31)),duration=a.entry.duration
      const u=act/duration,pose=act/Math.max(duration,2.184)
      a.speech=smooth(.063,.22,act)*(1-smooth(.97,1.123,u))
      a.gesture=smooth(.011,.384,act)*(1-smooth(.84,1.195,pose))
      a.elapsed=act
    }
    near??=this.atCourt(sim)
    this.near=near
    if(near!==this.contact){
      this.contact=null
      this.override=false
      this.still=0
    }
    if(this.message && (sim.time>this.message.until || this.message.who!==near || near.distance>8.3))this.message=null
    const a=this.contact
    const t=this.message?sim.time-this.message.start:99
    p.gesture=!sim.drive && !sim.rider && !p.jump && a && a.distance>.95 && p.speed<2.66?smooth(.063,.418,t)*(1-smooth(.911,1.444,t)):0
    p.elapsed=t
    const looking=a && Math.abs(angle(sim.camera.yaw-heading([p.x,p.z],[a.x,a.z])))<.94
    const pause=a && !a.sport && idle && !sim.lookBack && !p.jump && looking && sim.view===0 && !this.override
    this.still=pause?this.still+dt:0
    const zoom=this.still>.248 && this.message?.who===a
    this.zoom=damp(this.zoom,zoom?1:0,zoom?4.7:8.4,dt)
    if(!a || sim.drive || sim.rider || sim.view!==0 || sim.lookBack)this.zoom=0
  }
  view(camera,aspect){
    const t=this.zoom,a=this.contact
    if(!a || t<.008)return camera
    const ease=smooth(.008,.989,t)
    const target=[a.x,a.y+1.36,a.z]
    // Aim from just beyond the player's shoulder. A long zoom along
    // the chase camera axis would put the player's head over the speaker.
    const dist=Math.min(2.59,Math.max(1.278,a.distance+.373))
    const dx=camera.eye[0]-a.x,dz=camera.eye[2]-a.z
    const l=dx*Math.cos(a.yaw)+dz*Math.sin(a.yaw)
    let eye
    const width=Math.max(.589,.962*(1-smooth(1.2,3.54,a.distance)))
    for(const scale of [1,-1,.591,-.591,.15]){
      const [x,z]=offset([a.x,a.z],(l<0?-1:1)*width*scale,-dist,a.yaw)
      if(!clearSight(this.city,a,{x,z},Math.hypot(x-a.x,z-a.z)+.22))continue
      eye=[x,a.y+1.576,z]
      break
    }
    const to=eye||camera.eye
    const pos=camera.eye.map((v,i)=>mix(v,to[i],ease))
    const len=Math.max(.31,Math.hypot(...to.map((v,k)=>v-target[k])))
    const fov=clamp(2*Math.atan2(.705/Math.min(1,aspect*1.35),len),.208,1.278)
    const focus=camera.target.map((v,i)=>mix(v,target[i],ease))
    const yaw=heading([pos[0],pos[2]],[focus[0],focus[2]])
    return {...camera,hideActor:camera.hideActor || (ease>.433 && a.distance<.944),eye:pos,target:focus,yaw,fov:mix(camera.fov,fov,ease),talking:true}
  }
}
