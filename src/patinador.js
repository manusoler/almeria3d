import { drawArm, drawLeg } from './limbs.js'
import { clamp, mix, mul, offset, point, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { bone, joint } from './transfer.js'
import { axle, deck, truck, wheel } from './monopatin.js'
import { skateFloor } from './pista-ocho.js'

const azul=0x143346,oro=0xffbc2c,verde=0x17a19d,plata=0xb1b5b6,negro=0x22232c
const tip=z=>.062*(Math.max(0,Math.abs(z)-.244)/.184)**1.39

// Tabla cóncava, lija, siete láminas de arce, ejes y ruedas. El origen
// está en la cara superior. Se reutilizan las cuatro ruedas en cada vista.
function board(m){
  const half=z=>.111*Math.sqrt(1-(Math.max(0,Math.abs(z)-.314)/.114)**2)
  const p=(u,z,h=0)=>[u*half(z),h+tip(z)+.006*u*u,z]
  const n=44
  for(let i=0;i<n;i++){
    const a=(i/n-.5)*.856,b=((i+1)/n-.5)*.856
    for(let j=0;j<4;j++){
      const l=j*.5-1,r=l+.5
      const color=i===36 || i===38?oro:i===37?verde:negro
      m.quad(p(l,b),p(r,b),p(r,a),p(l,a),color,M.rubber)
      m.quad(p(l,a,-.015),p(r,a,-.015),p(r,b,-.015),p(l,b,-.015),
        i<9||i>33?azul:i%6===1?oro:verde,M.plaster)
    }
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const y=-j*.015/7,h=-(j+1)*.015/7
      m.quad(p(s,a,y),p(s,b,y),p(s,b,h),p(s,a,h),j===3?azul:j%2?0xb48353:0xe6b37b)
    }
  }
  for(const s of [-1,1]){
    const z=s*truck
    for(const i of [-1,1])for(const j of [-1,1])
      m.post(i*.031,.001,z+j*.03,.002,.006,plata,M.metal,6)
    m.box(0,-.021,z,.076,.014,.084,plata,M.metal)
    m.tube([0,-.026,z+s*.025],[0,wheel-deck,z],.02,.022,plata,M.metal,8)
    m.post(0,-.062,z-s*.016,.038,.015,0xcb5d30,M.rubber,9)
    m.tube([-.108,wheel-deck,z],[.108,wheel-deck,z],.008,.008,plata,M.chrome,8)
    m.tube([-.067,wheel-deck,z],[.067,wheel-deck,z],.014,.014,plata,M.metal,8)
  }
  for(const s of [-1,1]){
    const q=(i,r)=>[r*Math.sin(i*TAU/20),-.0164,s*.059+r*Math.cos(i*TAU/20)]
    for(let i=0;i<20;i++)m.quad(q(i,.073),q(i+1,.073),q(i+1,.042),q(i,.042),s<0?oro:azul)
  }
}

export function skateMeshes(renderer){
  const part=fn=>{
    const m=new Mesh()
    fn(m)
    return renderer.upload(m)
  }
  return {board:part(board),tyre:part(m=>{
    m.tube([-.018,0,0],[.018,0,0],wheel,wheel,0xffebc3,M.rubber,18)
    for(const s of [-1,1]){
      const x=.018*s
      m.tube([x,0,0],[x+.002*s,0,0],.024,.024,oro,M.plain,15)
      m.tube([x,0,0],[x+.005*s,0,0],.012,.011,plata,M.metal,9)
      m.box(x+.003*s,.019,0,.002,.011,.007,azul)
    }
  }),shadow:part(m=>m.shade(0,.026,0,.83,1.254,.555))}
}

// La tabla gira por debajo de los pies. Cada truco tiene un intervalo de
// recogida y otro de recepción. Los hombros miran a la salida del giro.
export function skaterPose(s,time){
  const a=s.air,t=a?clamp(a.age/a.duration,0,1):0
  const rotate=smooth(.08,.942,t)
  const tuck=smooth(0,.27,t)*smooth(1,.738,t)
  const land=Math.sin(s.land/.27*Math.PI),stumble=Math.sin(s.stumble/.49*Math.PI)
  const bend=s.press?smooth(0,.087,s.press.age):a?smooth(.122,0,a.age):0
  const load=clamp(bend+.63*tuck+.94*land+stumble,0,1)
  const shift=Math.sin(3.21*time)
  const rise=.172*Math.sin(t*TAU)*(1-t)
  const ground=pose(0,0,0,0,s.pitch,s.bank)
  const plane=mul(ground,pose(0,deck,0,0,rise))
  const board=mul(plane,pose(0,0,0,(a?.spin||0)*Math.PI*rotate,0,a?.flip?TAU*rotate:0))
  const feet=[]
  for(const k of [-1,1]){
    const lift=k<0?.224:.17
    const z=k*(k<0?.203:.236)+tuck*.042
    feet.push(mul(plane,pose(-.043+k*tuck*.046,.091+tip(z)+lift*tuck,z,k<0?1.071-.36*tuck:1.55+.18*tuck,-tuck*.18)))
  }
  let push=0
  if(s.kick){
    const {age,at,up}=s.kick
    const reach=at==null?smooth(0,.21,age):1
    const step=up==null?0:smooth(0,.227,age-up)
    push=(1-bend)*(1-step)*reach
    const [u,h,v]=point(feet[1],[0,0,0])
    const x=mix(u,.268,push)+.073*Math.sin(push*Math.PI)
    const z=mix(v,-.258+clamp(s.distance-(at??s.distance),0,.68),push)
    const floor=skateFloor(...offset([s.u,s.v],x,z,s.yaw))-s.y
    const y=mix(h,.091+floor,push)+.117*Math.sin(push*Math.PI)
    feet[1]=pose(x,Math.max(y,.091+floor),z,mix(1.55,.069,push),s.pitch*(1-push),s.bank*(1-push))
  }
  const flex=.936-.211*load-.091*stumble-.058*Math.abs(s.turn)-.038*Math.abs(s.bank)+.012*shift
  const y=Math.min(feet[0][13],feet[1][13])+flex-.171-.053*tuck-.036*push
  const hip=[-.047+.063*s.turn-.028*load+.071*push,y,.031+.046*load+.038*s.pitch-.095*push]
  const yaw=.983+.155*s.turn+.24*stumble-.087*tuck-.525*push
  const lean=-.248-.357*load-.235*stumble+.046*shift-.124*push
  const torso=pose(...hip,yaw,lean,-.151*s.turn+.107*s.pitch+.031*shift)
  const head=mul(torso,pose(0,.617,-.019,-.827+.166*s.turn+.438*push,.145-.45*lean-.192*tuck,.087*s.turn))
  return {board,feet,hip,yaw,torso,head,load,stumble,tuck,push}
}

export function drawSkater(items,rig,parts,helmet,sim){
  const {walker:p,skate:s,time}=sim
  const root=pose(p.x,p.y,p.z,p.yaw)
  const draw=(mesh,model)=>items.push({mesh,model:mul(root,model),cast:true})
  const {board,feet,hip,yaw,torso,head,load,stumble,tuck,push}=skaterPose(s,time)
  draw(parts.board,board)
  for(const k of [-1,1])for(const side of [-1,1]){
    draw(parts.tyre,mul(board,pose(axle*side,wheel-deck,k*truck,0,s.distance/wheel)))
  }
  const floor=s.rink.y+skateFloor(s.u,s.v)
  items.push({mesh:parts.shadow,model:pose(p.x,floor,p.z,p.yaw,s.air?0:s.pitch,s.air?0:s.bank),blend:true})
  draw(rig.chest,torso)
  draw(rig.head.animated(time),head)
  if(rig.head.cap)draw(rig.head.cap,head)
  draw(helmet,head)
  const right=[Math.cos(yaw),0,Math.sin(yaw)]
  for(const k of [-1,1]){
    const shoe=feet[k>0?1:0]
    const ankle=point(shoe,[0,0,0])
    const ball=hip.map((x,i)=>x+k*.095*right[i])
    const [knee,end]=joint(ball,ankle,[1-push*.73,-.114,k*.28-.455-push*.66],.451,.445)
    drawLeg(draw,rig,k,bone(ball,knee,right),bone(knee,end,right))
    draw(rig.foot,shoe)
    const shoulder=point(torso,[k*rig.shoulder,.433,0])
    const spread=.156+.224*tuck+.167*Math.abs(s.turn)+.104*stumble
    const wrist=point(torso,[k*(rig.shoulder+spread),.008+.298*tuck+.291*stumble+.068*k*s.turn,
      -.094-.104*load+k*(.164+.074*Math.sin(3.736*time)-push*feet[1][14]*1.18)])
    const [elbow,hand]=joint(shoulder,wrist,[k*.312,-1,.517],.29,.261)
    const lower=bone(elbow,hand,right)
    drawArm(draw,rig,k,bone(shoulder,elbow,right),lower)
    draw(rig.hands.loose[k>0?1:0],mul(lower,pose(0,-.261,0,-k*.41)))
  }
}
