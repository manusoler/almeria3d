import { drawArm, drawLeg } from './limbs.js'
import { M, Mesh } from './mesh.js'
import { TAU, clamp, mix, mul, point, pose } from './math.js'
import { riderPose } from './equilibrio.js'
import { joint,bone } from './transfer.js'
import { curvedLine, interp, patch, rounded, sample } from './surface.js'
import { scooterRadius as tyre,wheelbase } from './scooter.js'
import { letters } from './lettering.js'

const wheel=wheelbase/2,stemZ=-wheel+.116,handleY=1.203
const dark=0x20232b,black=0x141820,alloy=0xc4c9c7,amber=0xff993a
const aqua=0x189f94,white=0xf8f2e7
export const scooterColors=[aqua,0xec6d29,0x546a82]
const screen=pose(0,handleY+.029,stemZ,.0,.592)
const ring=(m,x,r,t,c,k=0)=>m.tube([x-t*.5,0,0],[x+t*.5,0,0],r,r,c,k,26)

function tyreMesh(m){
  const profile=[[0,.128],[.017,.127],[.028,.123],[.035,.112],[.036,.094]]
  const tread=(x,a,d=0)=>{
    const r=interp(profile,Math.abs(x),1)+d
    return [x,r*Math.cos(a),r*Math.sin(a)]
  }
  patch(m,(u,v)=>tread(.072*(v-.5),u*TAU),36,12,0x1b1c20,M.rubber)
  for(const s of [-1,1]){
    for(let i=0;i<32;i++){
      const a=i/32*TAU
      patch(m,(u,v)=>tread(s*(.003+.026*u),a+.116*u+.019*v,.0007),3,1,0x0d0e10,M.rubber)
    }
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
}
function guard(m,front){
  const z=front?0:wheel
  const n=front?17:32
  const arch=(u,v)=>{
    const x=2*v-1,a=front?mix(-.321,1.144,u):mix(-1.47,1.71,u)
    const r=.155-.015*x**4
    return [.046*x,tyre+r*Math.cos(a),z+r*Math.sin(a)]
  }
  patch(m,arch,n,9,dark,M.rubber)
  for(const v of [0,1])curvedLine(m,sample(u=>arch(u,v),n),.004,black,M.rubber,5)
}

// Deck geometry can also be drawn into the same mesh as a parked scooter.
function deck(m,color,parked=false){
  rounded(m,0,.111,0,.187,.089,.641,.041,dark,M.rubber)
  rounded(m,0,.141,0,.195,.037,.645,.043,color,M.paint)
  rounded(m,0,.162,0,.181,.019,.627,.039,black,M.rubber)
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
    rounded(m,0,-.013,0,.091,.022,.083,.012,0x242931,M.rubber)
    rounded(m,0,-.004,0,.082,.008,.076,.008,0x0c1720,M.glass)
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
  const cable=[[0,-.137,h,b-.021],[.18,-.171,h-.102,b-.113],[.31,-.129,h-.207,b-.114],
    [.48,-.032,h-.334,.048],[.83,-.027,.466,.025],[1,0,.32,0]]
  curvedLine(m,sample(t=>[1,2,3].map(i=>interp(cable,t,i)),22),.0048,black,M.rubber)
}
function helmet(m){
  // Higher cut over the brow, extended rear shell around the occiput.
  // Vents and the reflective strip share the curvature of the moulding.
  const shell=(a,t,d=0)=>{
    const ca=Math.cos(a),q=t*Math.PI*.5,r=Math.cos(q)**.825
    const base=.112+.027*ca-.016*(ca<0?ca*ca:0)
    return [Math.sin(a)*(.115+d)*r,mix(base,.269+d,Math.sin(q)),.009-ca*(.148+d)*r-.017*t]
  }
  patch(m,(u,v)=>shell(TAU*u,v*.999),46,16,white,M.paint,true)
  patch(m,(u,v)=>shell(TAU*u,.107*v-.085,-.002),46,5,black,M.rubber,true)
  curvedLine(m,sample(u=>shell(TAU*u,.092,.001),46),.0041,dark,M.rubber,6)
  patch(m,(u,v)=>shell((u-.5)*TAU,.082+.021*v,.002),46,1,aqua,M.metal)
  patch(m,(u,v)=>{
    const x=2*u-1
    return [.108*x,.124+.018*(1-x*x)-.012*v,-.079-(.056+.052*v)*(1-x*x)]
  },26,5,dark,M.rubber)
  for(const s of [-1,1]){
    for(const [a,t,width,length] of [[.77,.32,.068,.174],[1.32,.594,.127,.237],[1.77,.329,.059,.298],[2.65,.43,.091,.169]]){
      const vent=(u,v)=>{
        const x=u*2-1,w=Math.sqrt(Math.max(.001,1-x*x))
        return shell(s*(a+length*x),t+.063*x+(v-.5)*width*w,.0025)
      }
      patch(m,vent,14,4,0x15191e,M.rubber)
      curvedLine(m,sample(t=>vent(t,.013),14),.0014,0x575955,M.metal,4)
    }
    curvedLine(m,[[.089*s,.116,.07],[.087*s,.018,.012],[.074*s,-.013,-.009],
      [.05*s,-.034,-.039],[.023*s,-.039,-.062],[0,-.038,-.068]],.0062,black,M.rubber)
    m.tube([s*.086,.014,.006],[s*.078,.131,-.057],.0061,.0071,black,M.rubber)
    m.box(s*.086,.014,.006,.009,.012,.016,amber,M.metal)
  }
  m.ellipsoid(0,.117,.148,.041,.018,.012,dark,M.metal,18,8)
  m.ellipsoid(0,.117,.155,.032,.009,.008,0xfa4931,M.brake,16,6)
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
  get helmet(){
    if(!this.shell){
      const m=new Mesh()
      helmet(m)
      this.shell=this.r.upload(m)
    }
    return this.shell
  }
  load(style){
    const id=style%3
    if(this.parts[id])return this.parts[id]
    const color=scooterColors[id]
    const create=fn=>{const m=new Mesh();fn(m);return this.r.upload(m)}
    this.tyre??=create(tyreMesh)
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
    draw(this.tyre,mul(bar,pose(0,tyre,0,0,s.frontSpin)))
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
    const {hips,torso,lean,foot:f}=riderPose(s,time)
    const head=mul(torso,pose(0,.617,-.019,-.096+s.steer*.287,-lean-.062,-s.lean*.467))
    draw(rig.chest,torso,inside);draw(rig.head.animated(time),head,inside)
    if(rig.head.cap)draw(rig.head.cap,head,inside)
    draw(this.helmet,head,inside)
    for(const k of [-1,1]){
      const sole=k===-1?[-.021,.262,-.082]:[f.x,f.y,f.z]
      const ball=point(hips,[k*.096,0,0]),right=[1,0,0]
      const [knee,foot]=joint(ball,sole,[k*.144,0,-1],.451,.445)
      drawLeg(draw,rig,k,bone(ball,knee,right),bone(knee,foot,right))
      draw(rig.foot,k<0?pose(...foot,.122):pose(...foot,f.yaw,f.pitch,-s.lean*(1-f.load)))
      const shoulder=point(torso,[rig.shoulder*k,.433,0])
      const wrist=point(headset,[.237*k,handleY+.019,stemZ+.047])
      const [elbow,hand]=joint(shoulder,wrist,[k*.53,-1,.591],.29,.261)
      const lower=bone(elbow,hand,right)
      if(inside)draw(rig.gripArm,lower)
      else drawArm(draw,rig,k,bone(shoulder,elbow,right),lower)
      draw(rig.grips[k>0?1:0],mul(headset,pose(.237*k,handleY,stemZ)))
    }
  }
}
