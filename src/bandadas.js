import { districts, places } from './almeria.js'
import { angle, Grid, heading, len2, offset, random, smooth, TAU } from './math.js'
import { walkLevel } from './suelo.js'

// Buscar claros junto a los accesos, incluso en el plano aproximado.
// Los aros se comprueban antes de la partida. No hay consultas al mapa
// durante el vuelo ni cambios en la simulación al repetir una cámara.
const scatter=[[.15,.06],[-.857,-.641],[1.23,-.52],[-.564,.83],[-1.661,.47],[.89,1.04]]
function orbit(b,turn){
  const a=b.yaw+b.side*turn
  const r=b.side*b.radius
  return [b.x+r*(Math.cos(b.yaw)-Math.cos(a)),b.z+r*(Math.sin(b.yaw)-Math.sin(a)),a]
}
function clear(city,b){
  for(let i=1;i<36;i++){
    const [x,z]=orbit(b,i*TAU/36)
    const h=b.y+Math.min(i,36-i,9)*.39
    if(city.collision(x,z,.56) || city.belowCeiling(x,z,h,b.y)<h || walkLevel(city,x,z)>h-.135)return false
  }
  return true
}
function flock(city,origin,yaw,id){
  const r=random(id+4079),birds=[]
  const size=4+id%3
  for(const [u,v] of scatter.slice(0,size)){
    const [x,z]=offset(origin,u+r()*.376-.188,v+r()*.365-.183,yaw+Math.sin(id)*.72)
    if(city.collision(x,z,.443) || city.net.surface(x,z,.674,true) || city.hallAt(x,z))continue
    const y=walkLevel(city,x,z)
    const side=Math.sign(u),a=yaw+side*(.23+.72*r())
    const b={x,y,z,rest:TAU*r(),seed:r()*17,delay:.149*r(),height:2.676+2.106*r(),color:birds.length%3}
    for(let i=0;i<8;i++){
      b.radius=4.773-.305*i
      b.yaw=a+side*(i<2?0:i%4<2?-.83:.49)
      b.side=i%2?-side:side
      if(clear(city,b)){
        birds.push(b)
        break
      }
    }
  }
  if(birds.length<3)return
  return {x:origin[0],z:origin[1],y:birds[0].y,birds,period:4.152+r()*.71,id}
}
export function* placeFlocks(city){
  const areas=city.flocks=new Grid(48)
  function place(p,id,open){
    const origin=p.access||p.p
    const yaw=heading(origin,p.face||p.p)
    const sites=open?[[.66*Math.sin(id),-5.3-id%4*.428],[2.43,-4.95],[-2.13,-6.14]]:
      [[7.81*Math.sin(id),-10.57],[-7.52,-8.7],[10.61,2.1]]
    for(const [u,v] of [...sites,[0,-14.5],[-5.92,-3.15],[6.79,-4.27]]){
      const o=offset(origin,u,v,yaw)
      if(city.collision(...o,1) || city.net.surface(...o,.9,true))continue
      if([...areas.near(...o,14)].some(g=>len2(o[0]-g.x,o[1]-g.z)<14))continue
      const group=flock(city,o,yaw,id)
      if(!group)continue
      areas.insert(group,{x0:o[0],z0:o[1],x1:o[0],z1:o[1]},9)
      break
    }
  }
  for(const id of [7,3,22,28,12,16,6,14,34,8,2,13,5,11,15,19,21,27,29,39,50,53,58,63,70]){
    place(city.entrances.get(id)||places[id],id,[7,3,22,28,12,16].includes(id))
    yield
  }
  for(const [i,[name]] of districts.entries()){
    const view=city.districtViews?.get(name)
    if(!view)continue
    place(view,i+100,true)
    yield
  }
}

export function startle(sim,time=sim.time){
  const {city,flights,player}=sim
  if(!city.flocks || sim.room || sim.ride || sim.passenger)return
  const {x,y,z}=player
  for(const g of city.flocks.cell(x,z)){
    if(Math.abs(y-g.y)>2.35)continue
    const d=len2(x-g.x,z-g.z),flight=flights.get(g)
    const near=sim.drive?6.6:sim.scooter?4.6:3.74
    if(!flight || time>flight.end+.15){
      if(d<near)flights.set(g,{start:time,end:time+g.period})
    }else if(d<near+1.27 && time>flight.end-2 && time<flight.end){
      // Si el jugador vuelve mientras bajan, remontan sin saltar de altura.
      flight.again=time
      flight.end+=g.period
    }
  }
}

export function pigeon(b,g,flight,time){
  const age=time-(flight?.start??Infinity)-b.delay
  const left=(flight?.end??-Infinity)+b.delay-time
  const t=b.seed+time
  const peck=Math.pow(Math.max(0,Math.sin(t*9.92)),3)*smooth(.08,.51,Math.sin(t*1.73))
  const rest={x:b.x,y:b.y,z:b.z,yaw:b.rest,bank:0,pitch:0,lift:0,open:0,peck,beat:0}
  if(age<=0 || left<=0)return rest
  const up=smooth(0,1.23,age),down=smooth(0,1.64,left)
  const resume=flight.again?smooth(0,.82,time-flight.again):1
  const prior=smooth(0,1.64,left-g.period)
  const approach=down*(prior+(1-prior)*resume)
  const lift=up*approach
  const closing=smooth(0,.224,left-g.period)
  const open=smooth(0,.19,age)*smooth(0,.224,left)*(closing+(1-closing)*resume)
  const phase=age*TAU/g.period
  const [x,z]=orbit(b,phase)
  const beat=TAU*(age*5.746+.145*Math.sin(age*3.1)+b.seed)
  const height=b.height+.212*Math.sin(2.29*t)+.023*Math.cos(beat)
  return {x,y:b.y+height*lift,z,yaw:b.rest+(angle(b.yaw-b.rest)+b.side*angle(phase))*open,
    bank:-b.side*.53*lift,pitch:open*(.064+.417*(1-up)-.117*(1-approach)),
    lift,open,peck:peck*(1-open),beat}
}
