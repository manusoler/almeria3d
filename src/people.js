import { deportista } from './ropa-deporte.js'
import { coachPeople } from './coach-people.js'
import { taxiClient } from './taxista.js'
import { CycleView } from './ciclistas.js'
import { cyclist } from './bicicleta.js'
import { dibujarKart, mallasKart } from './kart-malla.js'
import { ScooterView } from './scooter-mesh.js'
import { bone, drawTransfer, joint } from './transfer.js'
import { M, Mesh, tint } from './mesh.js'
import { basisF, mulF, mulLocal, point, poseF, serieMatrices, smooth, TAU } from './math.js'
import { placeHips, posture } from './marcha.js'
import { apoyarCaida, apoyarManos, caidaPose, caidaPostura, separarPose } from './golpes.js'
import { hopFrame } from './rayuela.js'
import { pilotoCometa } from './cometa.js'
import { shotActor, shotPosture } from './lanzador.js'
import { drawFootballs } from './futbol.js'
import { drawHop, hopMeshes, hopPosture } from './saltos.js'
import { restPose } from './descanso.js'
import { benchActor, sitPosture } from './sentarse.js'
import { benchPosture, coffeeCup, drawBook } from './bancos.js'
import { churroMesh } from './desayuno.js'
import { cherigan, mediaAtun, panTomate } from './cherigan.js'
import { cajaParaLlevar, manosPizza } from './pizza-mitades.js'
import { americano, zumoNaranja } from './americano.js'
import { malletMesh } from './laminas.js'
import { drawArm, drawLeg, flexible } from './limbs.js'

import { buildLook, torso, thigh, shin as lowerLeg, sneaker, suelaPeaton, sleeve, forearm as lowerArm } from './ropa.js'
import { createHands } from './manos.js'
import { arms,greetingPosture } from './saludos.js'
import { sculpt } from './rostros.js'
import { lightRig } from './peatones.js'
import { drawQuartet } from './interpretes.js'
import { dibujarBoda } from './boda-burlo.js'
import { stringMeshes } from './violines.js'
import { drawSkater, skateMeshes } from './patinador.js'
import { drawHelm, drawPianist } from './posturas-litoral.js'

// Top, trousers, complexion, hair, footwear, head. Choose once per browser.
const players=[
  [0x2d9393,0x334560,0xd59f83,0x673c29,0xf5ebd6,3],
  [0xc75342,0x34445b,0xe6b28a,0x99693d,0xf8ede3,6],
  [0xe3aa43,0x314669,0xc08d72,0x39271b,0xfcf1db,8]
]
export function playerAppearance(saved,random=Math.random){
  return Number.isInteger(saved) && players[saved]?saved:Math.floor(random()*players.length)
}
const pedestrians=[
  [0x286171,0x2d303c,0xbd845e,0x31201b,0xeee7d7,1],
  [0xeca65c,0xeee0ca,0xd59f83,0x69402c,0x493128,3],
  [0xb44f40,0x353544,0x804d37,0x201c1a,0xeeeedd,4],
  [0x49666c,0xa99c8b,0xc4896a,0x8c8275,0x303339,5],
  [0xd9e0db,0x44698a,0xe6b28a,0x9b6946,0xf4f3df,6],
  [0x38435c,0x1d2534,0xb27b61,0x201c1a,0xc7cbc6,7],
  [0xebd2bf,0x4c5f6e,0xc08d72,0x39271b,0xf6eeeb,8],
  [0xb68660,0x364358,0xbd8b72,0x382522,0xcac7c4,2],
  [0x8e3545,0x2d3242,0xd79c7c,0x74675a,0x272429,9],
  [0x9abedc,0x2c3749,0xc48d6b,0x291e1a,0x483027,10],
  [0x1a2243,0x394b60,0xdca48b,0x352623,0xdae2e0,11],
  [0xc6212c,0xc6212c,0xc9977b,0x513728,0x1f2125,12],
  [0x222124,0x474e59,0xdba48a,0x33231e,0xf7f4e7,13],
  [0xf8d665,0x202331,0xe0aa8c,0x3c2b23,0x315677,14],
  [0x9e352b,0xc6b399,0xd89a79,0x342421,0xe9e9dc,15],
  [0x303036,0x293d53,0xc99477,0x312726,0x49332b,0]
]

function scaled(model,size){
  if(size && size!==1)for(let i=0;i<12;i++)model[i]*=size
  return model
}

function basketball(renderer){
  const m=new Mesh()
  m.ellipsoid(0,0,0,1,1,1,0xf77926,M.rubber,32,18)
  // Two great circles and a pair of curving seams show the backspin.
  for(const path of [(x,y)=>[x,y,0],(x,y)=>[0,y,x],...[-1,1].map(s=>(x,y)=>{
    const z=s*(.38+.37*y*y),r=Math.sqrt(1-z*z)
    return [x*r,y*r,z]
  })]){
    const p=a=>path(Math.cos(a),Math.sin(a))
    for(let i=0;i<32;i++)m.tube(p(i*TAU/32),p((i+1)*TAU/32),.025,.025,0x35231d,M.plain,5,false)
  }
  const shadow=new Mesh(4)
  shadow.shade(0,0,0,.49,.49,.72)
  return {mesh:renderer.upload(m),shadow:renderer.upload(shadow)}
}
function buildRig(index,renderer,colors) {
  const look=buildLook(index,colors)
  const {skin,hair,portrait,shoulder}=look
  const mesh=fn=>{const m=new Mesh();fn(m);return renderer.upload(m)}
  const chest=mesh(m=>torso(m,look))
  const head=sculpt(renderer,portrait,skin,hair,look.detail)
  const foot=mesh(m=>sneaker(m,look))
  const gripArm=()=>mesh(m=>{
    lowerArm(m,look)
    m.ellipsoid(0,-.256,0,.026,.027,.031,skin,M.skin,12,6)
  })
  // Las prendas compartidas por una multitud usan segmentos rígidos instanciados.
  const limbs=look.detail && renderer.update?{
    trouser:flexible(renderer,m=>thigh(m,look,true),.451,.124),
    sleeve:flexible(renderer,m=>sleeve(m,look,true),.29,.096),
    gripArm:index===0?gripArm():null
  }:{
    upper:mesh(m=>thigh(m,look)),
    shin:mesh(m=>lowerLeg(m,look)),
    arm:mesh(m=>sleeve(m,look)),
    gripArm:gripArm()
  }
  const grips=[-1,1].map(s=>mesh(m=>{
    m.ellipsoid(.007*s,.027,.024,.044,.026,.044,skin,M.cloth,13,7)
    for(let i=0;i<4;i++){
      const x=(i-1.42)*.0196*s
      const d=(i===3?.008:i===0?.003:0)
      m.ellipsoid(x,.028,-.006+d,.011,.013,.028,skin,M.cloth,10,6)
      m.tube([x,.028,-.016+d],[x,.003,-.029+d],.0104,.0096,skin,M.cloth,9)
      m.ellipsoid(x,.005,-.028+d,.01,.014,.01,tint(skin,.949),M.cloth,8,6)
      m.tube([x,-.002,-.027+d],[x,-.019,-.017+d],.0096,.0083,skin,M.cloth,8)
    }
    m.tube([-.012*s,.027,.046],[-.045*s,.007,.023],.018,.015,skin,M.cloth,10)
    m.tube([-.045*s,.007,.023],[-.047*s,-.019,.011],.015,.013,skin,M.cloth,10)
    m.ellipsoid(-.047*s,-.018,.007,.014,.011,.017,tint(skin,.939),M.cloth,10,6)
  }))
  const hands=createHands(mesh,look)
  return {chest,head,...limbs,foot,grips,hands,shoulder,look}
}

// Distancia a la que una figura de 1,75 m baja de 24 píxeles de alto.
// Por debajo, las perneras y mangas flexibles, los dedos y el párpado
// ya no se distinguen del modelo ligero: en 720p son unos 47 m con la
// vista a pie y en un móvil de 844 × 390 en Fluido, unos 41 m.
export const alcanceDetalle=(alto,fov)=>alto*1.75/(48*Math.tan(fov*.5))

export class People {
  // With `staged`, the caller runs build() and may yield between figures.
  constructor(renderer,staged=false,appearance=0){
    this.scooters=new ScooterView(renderer)
    this.scooters.people=this
    this.cycles=new CycleView(this)
    this.renderer=renderer
    this.far=[]
    this.piezas=[]
    this.usadas=this.serie=0
    this.ligeros=new WeakSet()
    this.rigs=[]
    this.outfits=[players[appearance]||players[0],...pedestrians]
    if(!staged)for(const _ of this.build()){}
    const shade=(w,d,y,opacity)=>{
      const m=new Mesh(4)
      m.shade(0,y,-.041,w,d,opacity)
      return renderer.upload(m)
    }
    this.shadow=shade(1.11,1.41,.03,.572)
    this.high=shade(1.46,1.68,.03,.276)
    this.contacts=[.24,.5,.75,1].map(k=>shade(.312,.549,.014,k))
  }
  *build(){
    for(let i=this.rigs.length;i<this.outfits.length;i++){
      this.rigs.push(buildRig(i,this.renderer,this.outfits[i]))
      yield
    }
  }
  rigAt(p,style){
    if(p.kick)return deportista(this,style,'penaltis')
    if(p.atleta)return deportista(this,style,'pista')
    if(style===0 || style>=10 && !p.sport || !this.eye)return this.rigs[style]
    const range=this.renderer.gl?18+4*this.renderer.quality:12+3*this.renderer.quality
    if((p.x-this.eye[0])**2+(p.y-this.eye[1])**2+(p.z-this.eye[2])**2<range**2)return this.rigs[style]
    return this.far[style]??=lightRig(this.rigs[style],this.renderer)
  }
  // Los vecinos conservan el modelo detallado mientras se aprecia. Al
  // alejarse lo cambian una vez y no lo recuperan hasta acercarse un
  // 10 % más, para que no alterne quien pasea junto al umbral.
  vecinoLejano(a,d2,camera){
    if(a.style<10 || a.sport || a.kick || a.atleta)return null
    const r=Math.max(alcanceDetalle(this.renderer.height,camera.fov),this.renderer.gl?18+4*this.renderer.quality:12+3*this.renderer.quality)
    const lejos=d2>(this.ligeros.has(a)?.9*r:r)**2
    if(!lejos){
      this.ligeros.delete(a)
      return null
    }
    this.ligeros.add(a)
    return this.far[a.style]??=lightRig(this.rigs[a.style],this.renderer)
  }
  // La sombra se proyecta en paralelo: solo llega al mapa quien está
  // dentro de su prisma, mida lo que mida la sombra sobre el suelo. Los
  // 5 m de margen cubren el cuerpo tendido, lo que lleve en las manos y
  // el ajuste del mapa al texel. Así el recorte de la pasada de sombras
  // ya habría descartado todo lo que aquí se omite y nada aparece de golpe.
  lanza(p){
    const s=this.sombra
    if(!s)return true
    const x=p.x-s.center[0],y=p.y-s.center[1],z=p.z-s.center[2],r=s.radius+5
    return !(Math.abs(x*s.right[0]+y*s.right[1]+z*s.right[2])>=r || Math.abs(x*s.up[0]+y*s.up[1]+z*s.up[2])>=r)
  }
  drawSports(items,sports,camera,time){
    this.eye=camera.eye
    for(const a of sports.actors){
      if((a.x-camera.eye[0])**2+(a.z-camera.eye[2])**2<125**2)this.draw(items,a,a.style,time)
    }
    for(const {x,y,z,yaw,spin,radius,floor} of sports.balls){
      if((x-camera.eye[0])**2+(z-camera.eye[2])**2>100**2)continue
      const {mesh,shadow}=this.basketball??=basketball(this.renderer)
      items.push({mesh,model:scaled(poseF(x,y,z,yaw,spin),radius),cast:true})
      items.push({mesh:shadow,model:poseF(x,floor+.021,z),blend:true})
    }
  }
  keeperRig(){
    return this.keeper??=buildRig(11,this.renderer,[0x27db94,0x203045,0xc9977b,0x281613,0xeafe47,11])
  }
  drink(order){
    if(order.zumo)return this.zumo??=zumoNaranja(this.renderer)
    if(order.americano)return this.americano??=americano(this.renderer)
    return this.cup??=coffeeCup(this.renderer)
  }
  drawPlayer(items,sim,camera,reparto=false){
    this.eye=camera.eye
    if(camera.room?.actuar?.(items,this,sim,camera))return
    if(camera.room?.juego?.actores(items,this,camera))return
    if(camera.voyage)return drawHelm(items,this.rigs[0],camera)
    if(camera.roomState?.conductor){
      drawQuartet(items,this.rigs,this.strings??=stringMeshes(this.renderer),camera)
      if(camera.roomState.playing)return
    }
    if(camera.roomState?.piano && camera.roomState.playing)return drawPianist(items,this.rigs[0],camera)
    const ground=sim.walkFloor||((x,z)=>sim.groundY(x,z))
    const activity=sim.walker.bench
    if(!sim.room && sim.city.instruments)for(const {seat,sticks} of sim.city.instruments){
      if(activity?.t && activity.seat===seat)continue
      if((seat.x-this.eye[0])**2+(seat.z-this.eye[2])**2<43**2)
        for(const model of sticks)items.push({mesh:this.mallet??=malletMesh(this.renderer),model,cast:true})
    }
    // Las tazas de las mesas libres siguen en sus platos aunque se
    // desactiven los peatones. La del jugador pasa a la mano al sentarse.
    if(!sim.room && sim.city.cafeSeats)for(const seat of sim.city.cafeSeats){
      if(activity?.cafe && activity.seat===seat)continue
      if((seat.x-this.eye[0])**2+(seat.z-this.eye[2])**2<31**2){
        items.push({mesh:this.drink(seat.cafe),model:seat.cafe.cup,cast:true})
        if(seat.cafe.churro)items.push({mesh:this.churro??=churroMesh(this.renderer),model:seat.cafe.churro,cast:true})
        if(seat.cafe.tomate)items.push({mesh:this.tomate??=panTomate(this.renderer),model:seat.cafe.tomate,cast:true})
        if(seat.cafe.tostada)items.push({mesh:this.tostada??=mediaAtun(this.renderer),model:seat.cafe.tostada,cast:true})
        if(seat.cafe.cherigan)items.push({mesh:this.cherigan??=cherigan(this.renderer),model:seat.cafe.cherigan,cast:true})
      }
    }
    if(!sim.room && sim.sports)this.drawSports(items,sim.sports,camera,sim.time)
    if(!sim.room && sim.city.bodaBurlo)dibujarBoda(items,this,sim.city,camera,sim.time)
    if(!sim.room)for(const a of sim.neighbours?.cast||[]){
      const d=(a.x-camera.eye[0])**2+(a.z-camera.eye[2])**2
      if(d<93**2)this.draw(items,a,a.style,sim.time,false,false,d<18**2?ground:null,false,this.vecinoLejano(a,d,camera))
    }
    if(sim.car.work?.kind==='taxi' && !sim.room)taxiClient(this,items,sim)
    if(sim.car.bus && !sim.room){
      coachPeople(this,items,sim,camera)
      if(sim.drive)return
    }
    const kart=sim.city.parqueTrafico?.kart
    if(!sim.room && kart && (sim.kart || Math.hypot(camera.eye[0]-kart.x,camera.eye[2]-kart.z)<95)){
      dibujarKart(items,this.kart??=mallasKart(this.renderer),this,sim,camera)
      if(sim.kart)return
    }
    if(!sim.room && sim.city.penaltySpots)drawFootballs(items,this,sim,camera)
    if(sim.penalties)return this.draw(items,shotActor(sim.penalties),0,sim.time,!!camera.hideActor)
    if(sim.cometa)return this.draw(items,pilotoCometa(sim.walker,sim.cometa),0,sim.time,!!camera.hideActor,false,ground,!!camera.hideActor)
    if(sim.bike)return this.cycles.draw(items,cyclist(sim.walker,sim.bike),sim.time,camera.inside)
    if(sim.skate)return drawSkater(items,this.rigs[0],this.board??=skateMeshes(this.renderer),this.scooters.helmet,sim)
    if(sim.rayuela){
      const actor=hopFrame(sim.rayuela)
      drawHop(items,this.hops??=hopMeshes(this.renderer),actor)
      return this.draw(items,actor,0,sim.time)
    }
    if(sim.passenger)this.draw(items,{...sim.walker,speed:0},0,sim.time,camera.inside,true)
    else if(sim.scooter)this.drawScooter(items,sim.walker,sim.scooter,0,sim.time,camera.inside,camera.hideActor)
    else if(sim.ride)this.draw(items,sim.walker,0,sim.time,camera.inside,true)
    else if((sim.transfer||sim.drive) && !camera.inside && !camera.hideActor)drawTransfer(items,sim,this.rigs[0],this.shadow)
    else if(!sim.drive){
      const deporte=sim.training?'pista':camera.room?.juego?.modo
      const pizza=reparto && !sim.transfer && !sim.walker.golpe && !activity && !deporte
      const hands=camera.inside && !!(pizza || activity?.seat.exercise || activity?.seat.cafe || activity?.seat.bars)
      const actor=pizza?{...sim.walker,pizza}:benchActor(sim.walker)
      this.draw(items,actor,0,sim.time,camera.inside||camera.hideActor,false,sim.walker.onDeck?null:ground,hands,
        deporte && deportista(this,0,deporte))
    }
  }
  // Objeto de una pieza. Mientras se monta la lista del fotograma sale de
  // una lista propia que se reutiliza en el siguiente, con los mismos
  // campos siempre. Las mallas que nombra son de esta clase. Fuera de ese
  // tramo (pruebas, garaje) se crea el literal de siempre.
  pieza(mesh,model,cast,hidden,blend){
    const serie=serieMatrices()
    if(!serie)return blend?{mesh,model,blend}:hidden===undefined?{mesh,model,cast}:{mesh,model,cast,hidden}
    if(this.serie!==serie){
      // Soltar las que sobraron del fotograma anterior. Las demás se
      // sobrescriben al avanzar y no retienen nada más de un dibujo.
      this.piezas.length=Math.min(this.piezas.length,this.usadas)
      this.serie=serie
      this.usadas=0
    }
    const o=this.piezas[this.usadas++]??={mesh:null,model:null,cast:false,hidden:false,blend:false}
    o.mesh=mesh;o.model=model;o.cast=cast;o.hidden=hidden;o.blend=blend
    return o
  }
  drawScooter(items,p,s,style,time,inside=false,hidden=false){
    this.scooters.draw(items,this.rigAt(p,style),this.shadow,p,s,style,time,inside,hidden)
  }
  draw(items,p,style=0,time=0,hidden=false,seated=false,ground=null,showArms=false,uniform=null) {
    const rig=uniform||this.rigAt(p,style)
    const fallen=p.golpe?.rumbo!=null
    let root=scaled(fallen?caidaPose(p):poseF(p.x,p.y,p.z,p.yaw),p.size)
    if(!p.pushing && style>0 && style<10){
      const height=1+([1,.997,.952,1.043,1.019,.921,.96,.976,1.036,.946][style]-1)*(1-Number(seated))
      // Tras una caída el eje del cuerpo ya no es vertical.
      if(fallen)for(let i=4;i<7;i++)root[i]*=height
      else root[5]=height
    }
    const paso=fallen && p.golpe.paso
    const body=posture(paso||p,time,fallen?null:ground,Number(seated))
    const {jump}=body
    const rest=fallen?caidaPostura(body,p,placeHips,root):p.kick?shotPosture(body,p):p.hop?hopPosture(body,p):
      p.seat?benchPosture(body,p.seat,time,this.hour):p.settle?sitPosture(body,p,time):!seated && style===0 && restPose(p)
    const [twist,lean,dip,tilt]=rest?[rest.twist,rest.lean,rest.nod,rest.tilt]:greetingPosture(p)
    if(rest){
      body.look+=rest.glance
      body.hands=rest.hands
    }
    if(p.pizza)body.hands=manosPizza
    if(fallen)apoyarCaida(root,body,p,rig.look.detail?null:suelaPeaton)
    const chest=poseF(body.sway,body.height,body.along,
      body.twist+twist,body.pitch+lean,body.roll+tilt*.186)
    let torso=mulF(root,chest)
    if(fallen){
      apoyarManos(torso,body,p)
      if(p.golpe.plano){
        root=mulLocal(p.golpe.plano,root)
        torso=mulLocal(p.golpe.plano,torso)
        const {ang,alto,resalte}=p.golpe
        const apoyo=resalte*smooth(.28,1.31,ang)*(1-smooth(.02,.2,alto))
        root[13]+=apoyo
        torso[13]+=apoyo
      }
    }
    const cast=this.lanza(p)
    const draw=(mesh,model)=>items.push(this.pieza(mesh,model,cast,hidden))
    const arm=showArms?(mesh,model)=>items.push(this.pieza(mesh,model,cast)):draw
    draw(rig.chest,torso)
    if(p.pizza)arm(this.cajaPizza??=cajaParaLlevar(this.renderer),mulLocal(torso,poseF(0,.239,-.628)))
    if(rest?.book)drawBook(this,draw,torso,rest)
    if(rest?.cup)arm(this.drink(rest),mulF(root,rest.cup))
    if(rest?.churro)arm(this.churro??=churroMesh(this.renderer),mulF(root,rest.churro))
    if(rest?.tomate)arm(this.tomate??=panTomate(this.renderer),mulF(root,rest.tomate))
    if(rest?.tostada)arm(this.tostada??=mediaAtun(this.renderer),mulF(root,rest.tostada))
    if(rest?.cherigan)arm(this.cherigan??=cherigan(this.renderer),mulF(root,rest.cherigan))
    if(rest?.sticks)for(const model of rest.sticks)arm(this.mallet??=malletMesh(this.renderer),mulF(root,model))
    const head=mulLocal(torso,poseF(0,.613,-.026,(p.glance||0)+body.look,
      -.748*body.pitch+(p.nod||0)+dip-.087*body.land,tilt-.328*body.roll))
    scaled(head,p.headScale)
    if(rig.head.cap)draw(rig.head.cap,head)
    let speech=rest?.speech??p.speech
    // Los labios se separan como máximo 8,7 mm. En la terraza el gesto
    // de la mano sigue siendo visible cuando esa separación ya es menor
    // que un píxel. Evitar entonces la actualización de la malla de la cara.
    if(speech && p.seat?.turno && this.eye && this.renderer.height){
      const d=Math.hypot(head[12]-this.eye[0],head[13]-this.eye[1],head[14]-this.eye[2])
      speech*=1-smooth(.005,.008,d/this.renderer.height)
    }
    draw(rig.head.animated(time,speech),head)
    if(p.casco)draw(p.casco,head)
    // La costura de las perneras y la inclinación de la sombra siguen
    // el paso aunque la vista permanezca de frente.
    const giroPaso=fallen || seated?0:p.motion?.giroPaso||0
    const eje=giroPaso?[Math.cos(giroPaso),0,Math.sin(giroPaso)]:[1,0,0]
    if(!hidden && !seated){
      const elevated=p.bench?.swing && ground
      const y=elevated?ground(p.x,p.z):p.y-(p.jump||0)
      // Durante una caída la pendiente ya está en golpe.plano. La
      // rotación de los tobillos al levantarse es relativa al cuerpo.
      const incline=fallen?0:(body.feet[0].incline+body.feet[1].incline)*.5
      const roll=fallen?0:(body.feet[0].roll+body.feet[1].roll)*.5
      let model=scaled(poseF(p.x,y,p.z,fallen?p.golpe.rumbo:p.yaw+giroPaso,incline,roll),p.size)
      if(fallen){
        const largo=1+.64*Math.sin(p.golpe.ang)
        for(let i=8;i<11;i++)model[i]*=largo
        separarPose(model,p)
        if(p.golpe.plano)model=mulLocal(p.golpe.plano,model)
      }
      const alta=jump>.27 || elevated && p.bench.t>1.17 || fallen && p.golpe.alto>.18
      items.push(this.pieza(alta?this.high:this.shadow,model,undefined,undefined,true))
    }
    for(const s of [-1,1]) {
      const f=body.feet[s>0?1:0]
      const pole=[Math.sin(f.yaw)+s*.094,0,-Math.cos(f.yaw)]
      const [knee,foot]=joint(f.hip,[f.x,f.y,f.z],pole,.451,.445)
      drawLeg(draw,rig,s,mulLocal(root,bone(f.hip,knee,eje,basisF)),mulLocal(root,bone(knee,foot,eje,basisF)))
      draw(rig.foot,mulLocal(root,poseF(foot[0],foot[1],foot[2],f.yaw,f.pitch,f.roll)))
      if(!hidden && !seated && !fallen && (ground || rig.look.detail)){
        // Al saltar, la distancia al apoyo ya incluye la altura del vuelo.
        const weight=Math.round(4-26*(f.clearance+(p.airY==null?p.jump||0:0)))
        if(weight>0){
          const centre=poseF(f.x,f.floor+f.shadowLift,f.z,f.yaw,f.incline,f.roll)
          const offset=.144*Math.sin(f.pitch-f.incline)
          const model=mulLocal(root,mulLocal(centre,poseF(0,0,offset)))
          items.push(this.pieza(this.contacts[weight-1],model,undefined,undefined,true))
        }
      }
      if(p.pushing){
        const shoulder=point(torso,[s*rig.shoulder,.433,0])
        const wrist=point(root,[.212*s,1.027,-.391])
        const [elbow,hand]=joint(shoulder,wrist,[s*.68,-1,.504],.29,.261)
        const right=[root[0],root[1],root[2]]
        drawArm(draw,rig,s,bone(shoulder,elbow,right,basisF),bone(elbow,hand,right,basisF))
        draw(rig.grips[s>0?1:0],mulLocal(root,poseF(.212*s,1.007,-.44)))
        continue
      }
      arms(arm,rig,torso,s,p,time,body,chest)
    }
  }
}
