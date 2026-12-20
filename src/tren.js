import { clamp, mul, pose } from './math.js'

// Vía de la maqueta, recorrida en sentido horario. La distancia se
// acumula sin reiniciar el giro de las ruedas al cruzar el origen.
export const radius=1.106,half=1.57,gauge=.052,axis=4.467,rail=.978
const straight=half*2,bend=Math.PI*radius,speed=.517,acceleration=.451
export const circuit=straight*2+bend*2
export const driveWheel=.0374,truckWheel=.023,crank=.019

export function track(s){
  s=(s%circuit+circuit)%circuit
  if(s<straight)return {x:-radius,z:half-s,yaw:0}
  if(s>=straight+bend && s<straight*2+bend)return {x:radius,z:s-straight-bend-half,yaw:Math.PI}
  const top=s<straight+bend
  const a=(s-straight*(top?1:2))/radius
  return {x:-radius*Math.cos(a),z:(top?-half:half)-radius*Math.sin(a),yaw:a}
}

// Ajusta la longitud de arco para que la cuerda entre los dos ejes
// conserve la batalla al entrar y salir de cada curva.
export function chassis(s,span){
  let d=span,front,rear
  for(let i=0;i<4;i++){
    front=track(s+d)
    rear=track(s-d)
    const error=span-.5*Math.hypot(rear.x-front.x,rear.z-front.z)
    if(Math.abs(error)<1e-8)break
    d+=error
  }
  const x=(front.x+rear.x)*.5,z=(front.z+rear.z)*.5
  const yaw=Math.atan2(front.x-rear.x,rear.z-front.z)
  return {front,rear,x,z,yaw}
}

export const trainDrive={
  railway:{axis},actionIcon:'train',
  start(){return {running:true,speed,distance:0}},
  advanceMotion(s,dt){
    const delta=clamp((s.running?speed:0)-s.speed,-acceleration*dt,acceleration*dt)
    const ramp=Math.abs(delta)/acceleration
    s.distance+=s.speed*dt+delta*(dt-.5*ramp)
    s.speed+=delta
  },
  action(s,x,z){
    if(x<1.375 || x>3.491 || Math.abs(z)>.977)return null
    return s.running?'Parar la maqueta':'Arrancar la maqueta'
  },
  operate(s,sim){
    s.running=!s.running
    if(s.running)sim.event('whistle')
  },
  frame(time,state,hour){
    const distance=state?.distance??time*speed
    const origin=this.point(axis,0),base=pose(origin[0],this.y+rail,origin[1],this.yaw)
    const wheels=[],couplings=[],cars=[]
    const phase=-distance/driveWheel
    for(let i=0;i<4;i++){
      const {x,z,yaw,front,rear}=chassis(half+.692+distance-i*.489,i?.141:.109)
      const frame=mul(base,pose(x,0,z,yaw))
      cars.push(frame)
      const r=i?truckWheel:driveWheel
      for(const axle of [front,rear])
        wheels.push(mul(base,pose(axle.x,r,axle.z,i?axle.yaw:yaw,-distance/r)))
      if(i){
        const rod=new Float32Array(frame),previous=cars[i-1]
        for(let k=0;k<3;k++){
          rod[12+k]=previous[12+k]+.088*previous[4+k]+.171*previous[8+k]
          rod[8+k]=frame[12+k]+.088*frame[4+k]-.171*frame[8+k]-rod[12+k]
        }
        couplings.push(rod)
      }
    }
    const lever=.544*(2*(state?.speed??speed)/speed-1)
    return {base,hour,cars,wheels,couplings,phase,lever}
  }
}
