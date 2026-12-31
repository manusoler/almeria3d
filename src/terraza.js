import { cupLift, sip, sipPeriod } from './bancos.js'
import { bite, biteLift, onPlate, tieneBocado, tipoBocado } from './desayuno.js'
import { placeHips } from './marcha.js'
import { clamp, mix, mul, offset, pose, smooth } from './math.js'
import { cafeTable, seatHeight } from './mobiliario.js'

// La sombrilla ocupa un lado de la mesa. Las dos sillas se abordan por
// el lado opuesto, que queda a la izquierda o la derecha según el asiento.
const gap=.987,front=-.105
export function freeTable(city,pos,y,yaw,{order,side=1,bebida=order}={}){
  const {chair,x,z,surface,plate}=cafeTable
  const seats=city.cafeSeats??=[]
  for(const s of [-1,1]){
    const heading=yaw+(s<0?Math.PI:0)
    const p=offset(pos,0,s*chair,yaw)
    const seat=city.prop('wall',...p,heading,.254,.872)
    seat.y=y
    const stand=offset(p,-s*gap,front,heading)
    const cup=mul(pose(seat.x,y,seat.z,heading),pose(x,surface+plate,z-chair))
    seat.cafe={side:-s,stand,cup}
    if(order==='churros')seat.cafe.churro=mul(pose(seat.x,y,seat.z,heading),onPlate)
    if(order==='cherigan' || order==='tostada' || order==='tomate')seat.cafe[order]=mul(pose(seat.x,y,seat.z,heading),onPlate)
    if(bebida==='americano' || bebida==='zumo')seat.cafe[bebida]=true
    seats.push(seat)
  }
  return seats.at(side<0?-2:-1)
}

// Si se pide salir a mitad del sorbo, primero se devuelve la taza al plato.
const stop=.739
export function cafeStep(b,dt){
  const cycle=b.cafe
  if(!b.rising){
    cycle.time+=dt
    return 0
  }
  if(!cupLift(cycle.time) && !(tieneBocado(b.seat.cafe) && biteLift(cycle.time%sipPeriod)))return dt
  cycle.brake+=dt
  return clamp(cycle.brake-stop,0,dt)
}

export function cafeActor(p){
  const {seat,t}=p.bench,{side}=seat.cafe
  const bend=smooth(.249,.94,t),move=smooth(0,1.109,t)
  const feet=[-1,1].map(s=>{
    const lead=s!==side
    const first=lead?smooth(0,.334,t):smooth(.265,.581,t)
    const last=lead?smooth(.628,.962,t):smooth(.928,1.215,t)
    const x=mix(mix(side*gap+s*.119,side*.541+s*.126,first),s*.126,last)
    const z=mix(front+s*.037,cafeTable.sole,first)
    return {x,z,advance:first,lift:.072*Math.sin((first+last)*Math.PI)**2}
  })
  const u=(feet[0].x+feet[1].x)*.5,v=front*(1-bend)+.066*Math.sin(bend*Math.PI)
  const [x,z]=offset([seat.x,seat.z],u,v,seat.yaw)
  return {...p,x,z,y:mix(p.y,seat.y,move),settle:{feet,u,v,move,bend}}
}

export function cafePosture(body,p){
  const {seat,t,cafe,startFeet,feet}=p.bench,{u,v,bend,move}=p.settle
  body.sway*=1-move
  body.twist*=1-move
  body.roll*=1-move
  body.sit=bend
  body.height=mix(.961,seatHeight+.114,bend)
  for(const [i,f] of body.feet.entries()){
    const s=i?1:-1,step=p.settle.feet[i]
    f.x=step.x-u
    f.z=step.z-v
    f.floor=seat.y-p.y+mix(startFeet[i],feet[i],step.advance)
    f.clearance=step.lift
    f.y=f.floor+.087+f.clearance
    f.yaw=s*.097
    f.pitch=f.incline=0
  }
  body.height=placeHips(body.feet,body.height,body.sway)
  const weight=1-smooth(0,stop,cafe?.brake||0)
  const rest=sip(body,cafe?.time||0,weight,seat.cafe)
  const comida=cafe && tipoBocado(seat.cafe)
  if(comida)bite(body,rest,cafe.time%sipPeriod,weight,comida)
  // Mientras se entra o sale, la taza permanece sobre el tablero y se
  // dibuja con las demás. La mano toma el asa al terminar de sentarse.
  if(!cafe)rest.cup=null
  const hold=smooth(.219,.823,t),reach=smooth(.756,1.227,t)
  for(const h of rest.hands){
    h.weight=hold
    h.pos[1]+=.238*(1-reach)
    h.pos[2]+=.181*(1-reach)
  }
  rest.lean=rest.lean*bend-.267*Math.sin(bend*Math.PI)
  rest.glance*=hold
  return rest
}
