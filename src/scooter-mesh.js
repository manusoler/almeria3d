import { M, Mesh } from './mesh.js'
import { TAU, clamp, mix, mul, point, pose, smooth } from './math.js'
import { joint,bone } from './transfer.js'
import { curvedLine } from './car.js'
import { scooterRadius as tyre,wheelbase } from './scooter.js'
import { letters } from './lettering.js'

const wheel=wheelbase/2,stemZ=-wheel+.116,handleY=1.203
const dark=0x20232b,black=0x141820,alloy=0xc4c9c7,amber=0xff993a
const aqua=0x189f94,white=0xf8f2e7
export const scooterColors=[aqua,0xec6d29,0x546a82]
const screen=pose(0,handleY+.029,stemZ,.0,.592)
const ring=(m,x,r,t,c,k=0)=>m.tube([x-t*.5,0,0],[x+t*.5,0,0],r,r,c,k,26)

function tyreMesh(m){
  ring(m,0,tyre,.048,black,M.rubber)
  for(const s of [-1,1]){
    m.tube([s*.023,0,0],[s*.036,0,0],tyre,.11,black,M.rubber,28)
    ring(m,s*.036,.097,.004,alloy,M.chrome)
    ring(m,s*.039,.088,.004,dark,M.metal)
    for(let i=0;i<10;i++){
      const a=i*TAU/10
      m.at(pose(s*.042,0,0,0,a),()=>{
        m.box(0,.069,0,.005,.033,.011,alloy,M.metal)
        m.box(0,.081,.017,.007,.016,.005,0x444854,M.metal)
      })
    }
    ring(m,s*.043,.061,.005,0x68717a,M.metal)
    ring(m,s*.047,.021,.013,alloy,M.chrome)
    m.box(s*.038,.103,0,.003,.008,.036,amber,M.metal)
  }
  for(let i=0;i<28;i++)m.at(pose(0,0,0,0,TAU*i/28),()=>m.box(0,.127,0,.048,.003,.003,0x292c33,M.rubber))
}
function guard(m,front){
  const z=front?0:wheel
  for(let i=0;i<18;i++){
    const a=front?-.284+i*.082:-1.394+i*.177
    m.at(pose(0,tyre,z,0,a),()=>{
      m.box(0,.149,0,.087,.013,front?.014:.029,dark,M.rubber)
      for(const s of [-1,1])m.box(.039*s,.142,0,.008,.012,front?.014:.029,black,M.rubber)
    })
  }
}

// Deck geometry can also be drawn into the same mesh as a parked scooter.
function deck(m,color,parked=false){
  m.box(0,.111,0,.187,.089,.641,dark,M.rubber)
  m.box(0,.141,0,.195,.037,.645,color,M.paint)
  m.box(0,.162,0,.181,.019,.627,black,M.rubber)
  for(let i=0;i<28;i++)m.box(0,.172,.022*i-.298,.164,.0026,.004,0x343b40,M.rubber)
  for(const s of [-1,1]){
    m.box(s*.097,.135,.205,.01,.025,.11,amber,M.metal)
    m.box(s*.097,.115,-.216,.011,.014,.114,alloy,M.metal)
    m.tube([.071*s,.141,.233],[s*.059,tyre,wheel],.028,.018,dark,M.metal,9)
    m.tube([s*.078,tyre,wheel],[s*.059,tyre,wheel],.03,.024,color,M.paint,10)
    m.tube([s*.036,.111,-.233],[s*.015,.325,-wheel+.024],.034,.029,dark,M.metal,10)
  }
  guard(m,false)
  m.tube([0,.288,-wheel+.019],[0,.415,-wheel+.031],.041,.039,color,M.paint,14)
  m.box(0,.181,wheel+.143,.069,.037,.016,0x761b21,M.rubber)
  m.box(0,.181,wheel+.153,.061,.023,.009,0xe3312c,parked?M.metal:M.brake)
}
function steering(m,color,parked=false){
  // Origin of the fork is the front hub. A single pivot also turns the
  // grips, brake cable, lever, bell and display with the hands.
  guard(m,true)
  const h=handleY,b=stemZ+wheel
  for(const s of [-1,1]){
    m.tube([s*.055,tyre,0],[s*.052,.317,.011],.022,.025,black,M.metal,9)
    m.tube([s*.059,.166,0],[s*.062,.217,0],.022,.022,color,M.paint,9)
    m.tube([s*.052,.302,.011],[0,.34,.021],.027,.023,black,M.metal,9)
    m.tube([.087*s,tyre,0],[.053*s,tyre,0],.023,.024,dark,M.metal,9)
    m.ellipsoid(.085*s,tyre,0,.004,.012,.014,alloy,M.chrome,9,5)
  }
  m.tube([0,.299,.015],[0,h,b],.025,.022,color,M.paint,16)
  m.tube([0,.414,.034],[0,.473,.035],.033,.031,0x44494c,M.metal,14)
  m.tube([0,.473,.035],[0,.485,.036],.032,.032,amber,M.paint,14)
  m.box(0,.452,.073,.047,.082,.021,black,M.metal)
  m.tube([-.286,h,b],[.286,h,b],.014,.014,alloy,M.chrome,13)
  m.tube([0,h-.089,b-.01],[0,h,b],.03,.028,dark,M.metal,12)
  m.tube([0,h-.021,b-.014],[0,h-.021,b-.061],.029,.026,black,M.rubber,14)
  m.tube([0,h-.021,b-.061],[0,h-.021,b-.064],.021,.021,0xfffcf4,parked?M.chrome:M.scooterHead,16)
  m.ellipsoid(0,h-.011,b,.058,.035,.057,dark,M.rubber,20,8)
  m.at(pose(0,h+.029,b,0,.592),()=>{
    m.box(0,-.013,0,.091,.022,.083,0x242931,M.rubber)
    m.box(0,-.004,0,.082,.008,.076,0x0c1720,M.glass)
    for(let i=0;i<4;i++)m.floor((i-1.5)*.014,.001,.024,.011,.007,0x79f7bd,M.light)
    letters(m,'KM/H',null,null,.026,.008,0xaed8df,(u,v)=>[u,.0012,.012-v],M.decal)
  })
  for(const s of [-1,1]){
    m.tube([.16*s,h,b],[.318*s,h,b],.019,.021,0x272b2f,M.rubber,12)
    m.tube([.318*s,h,b],[.322*s,h,b],.021,.021,color,M.metal,12)
    m.tube([.135*s,h,b],[.157*s,h,b],.028,.028,black,M.metal,10)
    for(let i=0;i<9;i++){
      const u=(.281+i*.004)*s
      m.tube([u,h,b],[u+.0016*s,h,b],.021,.023,0x555559,M.rubber,11)
    }
  }
  m.box(.173,h-.018,b+.022,.036,.034,.013,black,M.rubber)
  m.box(.173,h-.017,b+.03,.016,.015,.006,amber,M.paint)
  m.post(-.125,h,b,.031,.009,dark,M.metal,10)
  m.ellipsoid(-.125,h+.034,b,.03,.021,.03,alloy,M.chrome,15,7)
  m.tube([-.123,h+.017,b],[-.157,h+.023,b+.036],.007,.009,dark,M.metal)
  curvedLine(m,[[-.137,h,b],[-.161,h-.009,b-.061],[-.243,h-.021,b-.073],[-.296,h-.026,b-.058]],.007,dark,M.metal,8)
  curvedLine(m,[[-.137,h,b-.021],[-.169,h-.13,b-.153],[-.094,h-.234,b-.143],[-.024,h-.299,.034],[0,.32,0]],.0048,black,M.rubber)
}
function helmet(m){
  m.loft([[.089,.107,.116,0,.018],[.117,.12,.143,0,.009],[.136,.119,.144,0,.007]],black,M.rubber,24)
  m.loft([[.119,.123,.149,0,.006],[.17,.126,.159,0,.003],[.206,.115,.145],[.239,.089,.114],[.261,.059,.074],[.273,.014,.026]],white,M.paint,28)
  m.ellipsoid(0,.139,-.132,.119,.012,.061,dark,M.metal,22,6)
  m.ellipsoid(0,.131,.149,.046,.017,.013,dark,M.metal,16,6)
  m.box(0,.133,.161,.048,.008,.006,0xfa4931,M.brake)
  for(const s of [-1,1]){
    m.ellipsoid(s*.05,.253,.003,.013,.008,.072,black,M.rubber,13,6)
    m.ellipsoid(s*.119,.172,.022,.007,.008,.058,dark,M.rubber,13,5)
    m.ellipsoid(s*.062,.172,.134,.021,.012,.011,black,M.rubber,10,5)
    curvedLine(m,[[.096*s,.134,.07],[.093*s,.023,-.006],[.077*s,-.033,-.027],[.032*s,-.063,-.043],[0,-.063,-.05]],.008,black,M.rubber)
    m.tube([s*.093,.013,-.009],[s*.093,.127,-.072],.008,.008,black,M.rubber)
    m.box(s*.093,.013,-.011,.012,.017,.02,amber,M.metal)
  }
  const a=[0,.029,.064,.095,.126,.145]
  for(let i=1;i<a.length;i++){
    const u=a[i-1],v=a[i],f=z=>.274-.113*(z/.158)**2
    m.quad([-.014,f(u),u],[.014,f(u),u],[.014,f(v),v],[-.014,f(v),v],aqua,M.metal,undefined,[0,1,1])
  }
}

function display(m,speed,on,assist){
  m.floor(-.031,.0014,-.01,.006,.015,on?0x80eaff:0x37484e,on?M.light:M.plain)
  if(assist)for(const u of [.029,.035])m.floor(u,.0014,-.01,.0025,.019,0x88ffb6,M.light)
  const digits=[63,6,91,79,102,109,125,7,127,111]
  for(let side=0;side<2;side++){
    const bits=digits[side?speed%10:Math.floor(speed/10)]
    const x=side?.012:-.012
    for(let k=0;k<7;k++){
      const horizontal=k===0||k===3||k===6
      const u=x+(horizontal?0:k<3?.007:-.007)
      const z=-.011+(horizontal?(k===0?-.014:k===3?.014:0):k===1||k===5?-.007:.007)
      m.floor(u,.002,z,horizontal?.013:.00342,horizontal?.00342:.013,(bits>>k)&1?0xc6faff:0x1e2d38,(bits>>k)&1?M.light:M.plain)
    }
  }
}

export function parkedScooter(m,color=aqua){
  m.at(pose(0,.001,0,0,0,.155),()=>{
    deck(m,color,true)
    m.at(pose(0,0,-wheel,.22),()=>{
      steering(m,color,true)
      m.at(pose(0,tyre,0),()=>tyreMesh(m))
    })
    m.at(pose(0,tyre,wheel),()=>tyreMesh(m))
    m.tube([-.068,.123,.134],[-.194,.024,.166],.012,.01,dark,M.metal,8)
    m.box(-.194,.024,.166,.054,.014,.039,black,M.rubber)
  })
}

export class ScooterView{
  constructor(renderer){
    this.r=renderer
    this.parts=[]
    this.digits=[]
  }
  load(style){
    const id=style%3
    if(this.parts[id])return this.parts[id]
    const color=scooterColors[id]
    const create=fn=>{const m=new Mesh();fn(m);return this.r.upload(m)}
    this.tyre??=create(tyreMesh)
    this.helmet??=create(helmet)
    return this.parts[id]={body:create(m=>deck(m,color)),fork:create(m=>steering(m,color))}
  }
  draw(items,rig,shadow,p,s,style=0,time=0,inside=false,hidden=false){
    const {body,fork}=this.load(s.finish??style)
    const flags={cast:true,hidden,tint:[1,1,1,s.brake?1:s.lights?0:-.43]}
    const root=pose(p.x,p.y+.006,p.z,p.yaw,s.pitch,s.lean)
    const draw=(mesh,local,hide=false)=>items.push({...flags,mesh,model:mul(root,local),hidden:hidden || hide})
    const bar=pose(0,0,-wheel,s.steer),headset=mul(bar,pose(0,0,wheel))
    items.push({...flags,mesh:body,model:root})
    draw(fork,bar)
    draw(this.tyre,mul(bar,pose(0,tyre,0,0,s.spin)))
    draw(this.tyre,pose(0,tyre,wheel,0,s.spin))
    if(!hidden)items.push({mesh:shadow,model:pose(p.x,p.y+.006,p.z,p.yaw,s.pitch),blend:true})
    if(inside){
      const k=clamp(Math.round(Math.abs(s.speed)*3.6),0,25)
      const id=k+(s.lights?26:0)+(s.lane?52:0)
      if(!this.digits[id]){const m=new Mesh();display(m,k,s.lights,!!s.lane);this.digits[id]=this.r.upload(m)}
      draw(this.digits[id],mul(headset,screen))
    }
    // A planted right foot at rest. Lift it during push-off, then brace
    // both feet on the deck. Solve the knees and elbows after steering.
    const moving=smooth(.03,.347,s.crouch)
    const lean=-.077-.166*s.crouch-.022*s.accel
    const bob=Math.sin(time*2.15)*.0034+Math.sin(s.push*4.77)*.0019
    const hipHeight=mix(.916,1.046,moving)-s.crouch*.064-Math.abs(s.lean)*.053+bob
    const hips=pose(.017*(1-moving),hipHeight,.102-.041*s.crouch)
    const torso=mul(hips,pose(0,0,0,.121-s.steer*.282,lean,-.151*s.lean))
    const head=mul(torso,pose(0,.617,-.019,-.121+s.steer*.721,-lean-.079,-s.lean*.418))
    draw(rig.chest,torso,inside);draw(rig.head.animated(time),head,inside)
    if(rig.head.cap)draw(rig.head.cap,head,inside)
    draw(this.helmet,head,inside)
    for(const k of [-1,1]){
      const push=s.speed<0?Math.sin(s.push)*.121:0
      const sole=k===-1?[-.038,.262,-.082]:[mix(.195,.031,moving),mix(.087,.262,moving)+Math.sin(Math.PI*moving)*.072,mix(.017+push,.221,moving)]
      const ball=point(hips,[k*.096,0,0]),right=[1,0,0]
      const [knee,foot]=joint(ball,sole,[k*.144,0,-1],.451,.445)
      draw(rig.upper,bone(ball,knee,right));draw(rig.shin,bone(knee,foot,right))
      draw(rig.foot,pose(...foot,k===-1?.109:.432))
      const shoulder=point(torso,[rig.shoulder*k,.433,0])
      const wrist=point(headset,[.237*k,handleY+.019,stemZ+.047])
      const [elbow,hand]=joint(shoulder,wrist,[k*.53,-1,.591],.29,.261)
      const shoulderPoint=inside?[.314*k,elbow[1]+.049,elbow[2]+.276]:shoulder
      draw(rig.arm,bone(shoulderPoint,elbow,right))
      draw(rig.gripArm,bone(elbow,hand,right))
      draw(rig.grips[k>0?1:0],mul(headset,pose(.237*k,handleY,stemZ)))
    }
  }
}
