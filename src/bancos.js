import { walkLevel } from './suelo.js'
import { Grid, mix, mul, offset, point, pose, smooth, TAU } from './math.js'
import { cafeTable, seatHeight } from './mobiliario.js'
import { reserveBenches } from './bancos-barrio.js'
import { M, Mesh } from './mesh.js'
import { vaso } from './americano.js'

// Un mismo banco sirve para el modelo, la altura de la pelvis y el
// apoyo de los zapatos. Descarta los que miran a una pared o a un bordillo.
export function* seatNeighbours(city){
  yield* reserveBenches(city)
  const groups=city.benches=new Grid(42)
  for(const group of city.tables||[]){
    const {x,z}=group
    groups.insert(group,{x0:x,x1:x,z0:z,z1:z})
  }
  let count=0
  for(const seat of city.streetProps){
    if(seat.type!=='bench')continue
    if(++count%128===0)yield
    const {x,z,yaw}=seat,seed=seat.seed>>>0
    const y=seat.y=walkLevel(city,x,z)
    if(seat.neighbourhood || seed%10>=5 || city.land.water(x,z))continue
    const pair=seed%10<2,reader=seed%10<4 && !pair
    const at=(u,v)=>offset([x,z],u,v,yaw)
    const residents=[]
    for(const side of pair?[-1,1]:[0]){
      const u=side*.429
      const [a,b]=at(u,-.031)
      const feet=[-1,1].map(s=>walkLevel(city,...at(u+s*.126,-.445))-y)
      const front=at(u,-Math.max(.69,seat.radius+.17))
      if(feet.some(h=>Math.abs(h)>.067) || city.collision(...front,.157) ||
        city.net.surface(...front,.223,true))break
      const style=1+((seed>>>8)+(side===1?4:0))%9
      residents.push({x:a,y,z:b,yaw,style,seat:{side,feet,reader,delay:(seed%913)*.017}})
    }
    if(residents.length===(pair?2:1)){
      seat.occupied=true
      groups.insert({x,z,residents,seat},{x0:x,x1:x,z0:z,z1:z})
    }
  }
}

export function drawNeighbours(view,items,city,camera,time,occupied){
  if(!city.benches)return
  view.people.hour=camera.hour
  const [x,y,z]=camera.eye,r=view.r.gl?43:29
  const near=[]
  for(const group of city.benches.scan(x-r,z-r,x+r,z+r)){
    if(occupied && group.seat===occupied)continue
    const dx=group.x-x,dz=group.z-z,d=dx*dx+dz*dz+(group.residents[0].y-y)**2
    if(d>r*r || !camera.inside && dx*Math.sin(camera.yaw)-dz*Math.cos(camera.yaw)<-8)continue
    near.push({group,d})
  }
  near.sort((a,b)=>a.d-b.d)
  for(const {group} of near.slice(0,view.r.gl?4:2)){
    for(const p of group.residents)view.people.draw(items,p,p.style,time,false,true)
  }
}

const hand=(s,pos,up)=>({pos,up,pole:[s*.84,-1,.37],shape:'loose',weight:1})

export const sipPeriod=11.53
export function cupLift(time){
  const phase=time%sipPeriod
  return smooth(2.73,3.98,phase)*(1-smooth(5.06,6.45,phase))
}

// Las coordenadas de la vajilla se miden desde el suelo. Se aproxima el
// borde de la taza a la boca y después se inclina alrededor de ese punto.
export function sip(body,t,weight=1,{americano=false,zumo=false}={}){
  const sinAsa=americano||zumo
  const phase=t%sipPeriod
  const lift=weight*cupLift(t)
  const drink=weight*smooth(3.92,4.69,phase)*(1-smooth(4.79,5.23,phase))
  const look=1-smooth(1.7,2.52,phase)+smooth(6.7,7.23,phase)
  const lean=.011*Math.sin(t*2.15)-.201+.143*lift
  const nod=-.32+.209*lift+.207*drink+.276*look
  const torso=pose(0,body.height,0,0,body.pitch+lean)
  const face=mul(torso,pose(0,.613,-.026,0,nod-.748*body.pitch))
  const target=point(face,[0,.034,-.096])
  const {x,surface,plate,z,chair}=cafeTable
  const height=sinAsa?vaso.alto:.091,radius=sinAsa?vaso.radio:.054
  const pivot=[x,surface+plate+height,z-chair+radius].map((v,i)=>mix(v,target[i],lift))
  pivot[1]+=.082*Math.sin(Math.PI*lift)
  const pitch=lift*.154+.467*drink
  const cup=mul(pose(...pivot,0,pitch),pose(0,-height,-radius))
  const grip=point(cup,sinAsa?vaso.agarre:[.151,.06,.073])
  // El brazo se resuelve en el marco del pecho. La muñeca derecha gira
  // con el asa y la izquierda queda paralela al tablero al inclinarse.
  const table=pose(0,0,0,0,-body.pitch-lean)
  const handle=pose(0,0,0,0,pitch-body.pitch-lean)
  const right={...hand(1,grip,point(handle,[-.451,-.091,-.888])),absolute:true,
    pole:[1.127+.268*lift,-1.68,-.125+.828*lift],across:point(handle,[.888,0,-.451]),shape:'fist'}
  if(sinAsa){
    // Sin asa se alcanza más lejos. Abrir el codo al apoyar el vaso
    // deja que el antebrazo pase por encima del canto de la mesa.
    right.pole[1]+=.911*(1-smooth(0,.66,lift))
    right.grip=mul(cup,pose(...vaso.agarre,0,Math.PI/2))
    right.shape='glass'
  }
  const left={...hand(-1,[-.21,.824,-.412],point(table,[.31,.011,-.95])),absolute:true,across:point(table,[0,-1,0])}
  return {cup,americano,zumo,lean,nod,glance:look*.492*Math.sin(.636*t),twist:0,tilt:0,hands:[left,right]}
}

// Las dos personas se turnan al dejar la taza. La otra empieza a
// responder cuando su compañera puede levantar la vista de nuevo.
function conversar(rest,t,turno,hour){
  const tarde=smooth(9,15,hour)*(1-smooth(20.5,23.5,hour))
  if(!tarde)return
  const fase=t%sipPeriod
  const gesto=turno>0?fase-7.15:fase-7.77
  const hablar=tarde*smooth(0,.64,gesto)*(1-smooth(2.42,3.04,gesto))
  const escucha=turno>0?fase-1.42:fase-7.21
  const asentir=tarde*smooth(-.32,0,escucha)*(1-smooth(0,.37,escucha))
  rest.glance*=1-.92*tarde
  rest.nod-=.126*asentir
  if(!hablar)return
  const pulso=hablar*Math.sin(gesto*5.24)
  rest.speech=hablar
  rest.tilt=turno*(.053*hablar+.014*pulso)
  // Abrir el codo y girar los dedos y la palma juntos. La mano
  // derecha y el borde de la taza siguen el movimiento de sip.
  const {pos,up,across,pole}=rest.hands[0]
  pos[0]+=.058*hablar+.032*pulso
  pos[1]+=.171*hablar+.032*pulso
  pos[2]+=.047*hablar
  pole[0]-=.329*hablar
  const a=.631*hablar+.128*pulso,c=Math.cos(a),s=Math.sin(a)
  for(const eje of [up,across]){
    const y=eje[1]
    eje[1]=y*c-eje[2]*s
    eje[2]=y*s+eje[2]*c
  }
}

export function benchPosture(body,seat,time,hour=0){
  const {feet,reader,side,delay}=seat,t=time+delay
  body.height=seatHeight+.114
  for(const [i,f] of body.feet.entries()){
    f.hip[1]=body.height
    f.x=i?.126:-.126
    f.z=cafeTable.sole
    f.y=feet[i]+.087
    f.pitch=0
  }
  if(seat.cafe){
    const rest=sip(body,t)
    if(seat.turno)conversar(rest,t,seat.turno,hour)
    return rest
  }
  const breathing=.011*Math.sin(t*2.15)
  if(reader){
    const phase=t%13.8
    const u=smooth(7.84,8.98,phase)
    const angle=.21+(Math.PI-.42)*u
    const book=pose(0,.204,-.405,0,.62+breathing)
    const grip=s=>point(book,[s*.128,-.017,.106])
    const page=point(book,[.12*Math.cos(angle),.12*Math.sin(angle)+.016,.046])
    const reach=smooth(7.48,7.86,phase)*(1-smooth(8.99,9.79,phase))
    const right=grip(1).map((v,i)=>v+(page[i]-v)*reach)
    right[1]+=.133*Math.sin(Math.PI*smooth(8.99,9.79,phase))
    const up=smooth(3.14,3.8,phase)*(1-smooth(4.81,5.63,phase))
    const hold=(s,pos,lift=0)=>({
      ...hand(s,pos,[-s*.16,.47-.12*lift,-1]),
      across:[.24,-s*(1-2*lift),-.44*s]
    })
    return {book,angle,twist:0,lean:-.093+breathing,tilt:.025,
      nod:-.534*(1-up),glance:.36*up+.073*Math.sin(t*2.7),
      hands:[hold(-1,grip(-1)),hold(1,right,reach)]}
  }
  const talk=side?smooth(-.04,.61,side*Math.sin(t*TAU/9)):0
  const nod=side?.074*Math.sin(6.7*t)*(1-talk):.029*Math.cos(1.38*t)
  const hands=[-1,1].map(s=>{
    const lift=s===-side?talk:0,beat=lift*Math.sin(t*5.24)
    return hand(s,[s*(.158+.093*lift),.139+.264*lift+.057*beat,-.239-.137*lift],
      [-s*.245,-.265+.671*lift+.26*beat,-1])
  })
  return {twist:-side*(.31+.054*talk),lean:breathing-.075*talk,glance:side?-side*.756:.426*Math.sin(t*.429),
    tilt:side*.067*(1-talk),nod,hands,speech:talk}
}

function novel(renderer){
  const m=new Mesh(),page=new Mesh(),cover=0x9f4338
  function leaf(mesh,s){
    mesh.floor(.069*s,.002,0,.138,.198,0xfffae6)
    for(let i=0;i<11;i++)mesh.floor(.067*s,.0025,i*.013-.076,i===10?.062:.102,.004,0x897a67)
  }
  for(const s of [-1,1])m.at(pose(0,0,0,0,0,.21*s),()=>{
    m.box(s*.073,-.019,0,.147,.008,.214,cover)
    m.box(s*.069,-.007,0,.138,.017,.198,0xe7d7b6)
    leaf(m,s)
  })
  leaf(page,1)
  return {covers:renderer.upload(m),page:renderer.upload(page)}
}
export function drawBook(view,draw,torso,rest){
  const {covers,page}=view.book??=novel(view.renderer)
  const book=mul(torso,rest.book)
  draw(covers,book)
  draw(page,mul(book,pose(0,.002,0,0,0,rest.angle)))
}

export function coffeeCup(renderer){
  const m=new Mesh(),white=0xfffaeb
  m.post(0,0,0,.091,.032,white,M.marble,14,.054)
  m.post(0,.091,0,.001,.047,0x743c1e,M.plain,14)
  m.post(0,.032,0,.012,.042,0x157958,M.plaster,14,.044)
  let a=[.046,.078,0]
  for(let i=1;i<=9;i++){
    const u=i/9*Math.PI,b=[.046+.041*Math.sin(u),.051+.027*Math.cos(u),0]
    m.tube(a,b,.007,.007,white,M.marble,6,false)
    a=b
  }
  return renderer.upload(m)
}
