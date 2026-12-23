import { M, Mesh } from './mesh.js'
import { mul, point, pose } from './math.js'
import { drawArm, drawLeg } from './limbs.js'
import { bone, joint } from './transfer.js'
import { bikeCranks, bikeFork, bikeFrame, bikePedal, bikeWheel } from './bicycle.js'
import { delantera, eje, posturaCiclista, rueda, trasera } from './pedaleo.js'

const colors=[0xdb5621,0x1d8f8b,0x3e608b,0xf2bc32]
const right=[1,0,0]

// Ruedas, pedales y bielas se comparten entre todos los acabados.
export class CycleView{
  constructor(people){
    this.people=people
    this.models=[]
  }
  load(detail,id){
    const make=fn=>{
      const m=new Mesh()
      fn(m,detail)
      return this.people.renderer.upload(m)
    }
    const parts=this.models[+detail]??={
      wheel:make(bikeWheel),cranks:make(bikeCranks),pedal:make(bikePedal),frames:{},forks:{},
      helmet:detail?this.people.scooters.helmet:make(m=>{
        m.ellipsoid(0,.154,.006,.118,.115,.15,0xf4f2e7,M.paint,10,5)
        m.ellipsoid(0,.111,.008,.119,.052,.151,0x1f595c,M.rubber,10,4)
      })
    }
    parts.frames[id]??=make(m=>bikeFrame(m,id,detail))
    parts.forks[id]??=make(m=>bikeFork(m,id,detail))
    return parts
  }
  draw(items,a,time,inside=false){
    const people=this.people,rig=people.rigAt(a,a.style)
    const id=a.finish??colors[a.style%colors.length]
    const parts=this.load(rig===people.rigs[a.style],id)
    const {torso,cabeza,horq,lado}=posturaCiclista(a,time)
    const root=pose(a.x,a.y,a.z,a.yaw,a.pitch,a.lean*(1-a.cycle.apoyo))
    const tint=[1,1,1,a.brake?1:0]
    const draw=(mesh,local)=>items.push({mesh,model:mul(root,local),cast:true,tint})
    items.push({mesh:parts.frames[id],model:root,cast:true,tint})
    items.push({mesh:people.shadow,model:pose(a.x,a.y+.006,a.z,a.yaw,a.pitch),blend:true})
    draw(parts.forks[id],horq)
    draw(parts.wheel,pose(0,rueda,trasera,0,a.spin))
    draw(parts.wheel,mul(horq,pose(0,rueda,delantera,0,a.frontSpin)))
    draw(parts.cranks,pose(...eje,0,-a.cycle.t))
    if(!inside){
      draw(rig.chest,torso)
      draw(rig.head.animated(time),cabeza)
      if(rig.head.cap)draw(rig.head.cap,cabeza)
      draw(parts.helmet,cabeza)
    }
    for(const s of [-1,1]){
      const {cadera,plataforma,zapato,tobillo,mano,muñeca}=lado(s)
      draw(parts.pedal,plataforma)
      const [knee,foot]=joint(cadera,tobillo,[s*.124,0,-1],.451,.445)
      drawLeg(draw,rig,s,bone(cadera,knee,right),bone(knee,foot,right))
      draw(rig.foot,zapato)
      const shoulder=point(torso,[rig.shoulder*s,.433,0])
      const [elbow,hand]=joint(shoulder,muñeca,[s*.53,-1,.591],.29,.261)
      const forearm=bone(elbow,hand,right)
      if(inside && rig.gripArm)draw(rig.gripArm,forearm)
      else drawArm(draw,rig,s,bone(shoulder,elbow,right),forearm)
      draw(rig.grips[s>0?1:0],mano)
    }
  }
}
