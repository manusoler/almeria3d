import { M, Mesh } from './mesh.js'
import { mix, TAU, pose, poseF, mul, mulLocal } from './math.js'
import { wheelAngle } from './chassis.js'
import { patch } from './surface.js'
import { letters } from './lettering.js'

export const rubber=0x171b22,alloy=0xc6cacc,carbon=0x292d32
export const indicator=side=>side<0?M.blinkerL:M.blinkerR
export function vehicleTint(v) {
  const signal=v.signal||v.indicated
  return [signal<0 || v.hazards?2:1, signal>0 || v.hazards?2:1,1,v.braking?1:0]
}

export function plate(m,x,y,z,sign,text,blue=false){
  const u=[sign,0],front=z+sign*.012
  m.box(x,y,z,.534,.125,.02,carbon,M.rubber)
  m.quad([x-sign*.259,y-.055,front],[x+sign*.259,y-.055,front],
    [x+sign*.259,y+.055,front],[x-sign*.259,y+.055,front],blue?0x125597:0xf2f1e8,M.plain)
  const flag=x-sign*.236
  m.quad([flag-.023,y-.055,front+sign*.001],[flag+.023,y-.055,front+sign*.001],
    [flag+.023,y+.055,front+sign*.001],[flag-.023,y+.055,front+sign*.001],0x104197)
  letters(m,'E',[flag,y-.022,front+sign*.002],u,.039,.037)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    m.box(flag+.0128*Math.sin(a),y+.024+.0128*Math.cos(a),front+sign*.0025,.004,.004,.002,0xecce47,M.plain,false)
  }
  letters(m,text,[x+sign*.024,y,front+sign*.003],u,.431,.113,blue?0xffffff:0x151820)
}

export function cityShield(m,origin,horizontal,scale=1){
  const [x,y,z]=origin,[dx,dz]=horizontal
  const p=(u,v,t=0)=>[x+(dx*u-dz*t)*scale,y+v*scale,z+(dz*u+dx*t)*scale]
  const coat=0xd82b31,gold=0xd7b565,blue=0x235c82
  const line=(u,v,w,h,c,t=0)=>m.quad(p(u-w*.5,v-h*.5,t),p(u+w*.5,v-h*.5,t),p(u+w*.5,v+h*.5,t),p(u-w*.5,v+h*.5,t),c,M.plain)
  line(0,0,.142,.159,gold)
  m.tri(p(-.071,-.078),p(.071,-.078),p(0,-.106),gold)
  line(0,.001,.109,.133,0xf6f5eb,.0014)
  line(0,.003,.021,.131,coat,.0028)
  line(0,.009,.11,.022,coat,.0028)
  for(const s of [-1,1]) {
    for(let i=0;i<7;i++)line(s*.0638,.069-.0231*i,.011,.013,i%2?blue:coat,.0014)
    for(let i=0;i<3;i++)line((i-1)*.039,s*.073,.018,.0092,i%2?blue:coat,.0014)
  }
  line(0,.087,.11,.014,0xa52d30)
  for(let i=-2;i<=2;i++)m.tri(p(i*.024-.015,.089),p(i*.024+.015,.089),p(i*.029,.11-.004*Math.abs(i)),gold)
}

// Tyre, tread, sidewall, machined lip, slotted rim and recessed hub.
// The hub mesh is centred on its rolling axis so the same wheel can
// steer and roll independently of the suspension and body lean.
export function roadWheel(radius,width,design=0,bus=false){
  const m=new Mesh(860),r=radius,d=width*.5
  const face=(x,k,a)=>[d*x,Math.sin(a)*k*r,Math.cos(a)*k*r]
  const ring=(x,k,u,v,c,mat=M.rubber,n=24)=>{
    patch(m,(i,j)=>face(mix(x,u,j),mix(k,v,j),TAU*i),n,1,c,mat)
  }
  ring(-.92,0,-1,.888,0x15171b)
  ring(-1,.888,-.771,.996,rubber)
  ring(-.771,.996,.773,.996,0x191b21)
  ring(.773,.996,1,.909,rubber)
  ring(1,.909,1,.709,0x24262b)
  ring(1,.709,1.043,.682,0x92999f,M.metal)
  ring(1.043,.682,1.028,.648,alloy,M.chrome)
  ring(1.028,.648,.446,.641,carbon,M.metal)
  ring(.45,.642,.45,.001,carbon,M.metal)
  if(!bus){
    // Raised sidewall bands and drainage cuts, rotating with the tyre.
    ring(1.005,.741,1.016,.752,0x35383b)
    ring(1.016,.752,1.002,.762,0x24262a)
    for(const k of [-.39,0,.39])ring(k-.042,.998,k+.042,.998,0x0b0c0f)
    for(let i=0;i<30;i++){
      const a=i/30*TAU
      for(const s of [-1,1]){
        const tread=(u,t)=>face(u*s,.999,a+s*.121*u+t*.013)
        m.quad(tread(.084,0),tread(.781,0),tread(.781,1),tread(.084,1),0x0b0c10,M.rubber)
      }
    }
  }
  if(bus) {
    ring(.47,.598,.74,.439,alloy,M.metal)
    ring(.74,.439,.981,.29,alloy,M.metal)
    ring(.981,.29,1.066,.25,0x757b80,M.metal)
    ring(1.066,.25,1.066,.001,0x666d6e,M.metal)
    for(let i=0;i<10;i++){
      const a=i/10*TAU
      m.tube(face(.61,.502,a),face(.718,.502,a),.031,.031,0x161a21,M.rubber,7)
      m.tube(face(.772,.358,a),face(1.006,.358,a),.019,.017,alloy,M.chrome,6)
    }
  }else if(design===4 || design===7){
    const utility=design===7
    ring(.624,.629,.867,.564,utility?0x4d565d:0xc2c4c6,M.metal)
    ring(.866,.564,1.022,.31,utility?0x939c9f:0xbfc4c7,M.metal)
    const n=utility?12:16
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      m.tube(face(.857,.49,a),face(1.014,.49,a),utility?.03:.021,utility?.026:.014,0x22252a,M.rubber,6)
    }
    if(utility){
      ring(1.024,.32,.998,.112,0xa9aeb2,M.metal)
      m.tube(face(1,0,0),face(1.18,0,0),.056,.058,0x3e4247,M.rubber,12)
      for(let j=0;j<5;j++)m.tube(face(1.027,.239,j/5*TAU),face(1.089,.239,j/5*TAU),.013,.014,0x626568,M.chrome,6)
    }else{
      m.ellipsoid(.971*d,0,0,.031,r*.396,r*.396,0xbec9cb,M.chrome,14,7)
      m.tube(face(1.274,0,0),face(1.32,0,0),.033,.031,0x292d34,M.rubber,12)
      ring(1.005,.799,1.006,.842,0xe3decb,M.plain)
    }
  }else{
    const dark=design===2||design===6?0x363b43:design===5?0x606468:0xaab3b8
    ring(.516,.559,.516,.124,0x747676,M.metal)
    ring(.52,.534,.52,.317,0x858782,M.metal)
    for(let j=0;j<16;j++){
      const angle=j/16*TAU
      const disk=(u,v)=>face(.523,u,angle+v)
      m.quad(disk(.471,0),disk(.521,.014),disk(.516,.048),disk(.464,.034),0x333434,M.metal)
    }
    ring(.552,.216,1.021,.17,0x555a64,M.metal,16)
    ring(1.021,.17,1.023,.022,dark,M.metal,16)
    m.tube(face(.88,0,0),face(1.066,0,0),.035,.035,0x333943,M.chrome,12)
    const n=design===5?5:design===6?8:[5,7,10,6][design%4]
    for(let i=0;i<n;i++) {
      const a=TAU*i/n
      const base=design===5?.482:design===3?.341:.203,rim=design===5?.278:design===1?.123:design===6?.044:.081
      for(const s of design===0||design===6?[-1,1]:[0]){
        const end=a+s*(design===6?.138:.211)+(design===5?.239:design===2?.158:0),b=a+s*.061
        const l=face(1.08,.14,b-base),h=face(1.08,.14,b+base)
        const x=face(1.038,.68,end-rim),v=face(1.029,.68,end+rim)
        m.quad(l,h,v,x,dark,M.metal)
        m.quad(l,x,face(.78,.637,end-rim),face(.87,.194,b-base),0x6a7280,M.metal)
        m.quad(x,l,face(1.08,.167,b-base+.068),face(1.038,.654,end-rim+.045),alloy,M.chrome)
      }
    }
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      m.tube(face(1.049,.152,a),face(1.094,.152,a),.011,.011,0x52565f,M.metal,5)
    }
  }
  return m
}

export function rollingWheels(items,v,base,mesh,axles,width,radius,flags){
  const trailer=flags.trailer
  for(let i=0;i<axles.length*2;i++){
    const s=i%2?1:-1,z=axles[i>>1],x=s*width
    const steer=i<2&&!trailer?wheelAngle(v.steer||0,axles[1]-axles[0],x):0
    const roll=(!trailer && v.wheels?v.wheels[i]:v.odometer||0)/radius
    const dy=v.chassis?.offsets[i]||0
    const giro=(s<0?Math.PI:0)+steer
    // Los aparcados conservan matrices propias: su lista no es del fotograma.
    const model=flags.parked?mul(base,pose(x,radius+dy,z,giro,-roll*s)):mulLocal(base,poseF(x,radius+dy,z,giro,-roll*s))
    items.push({...flags,mesh,model})
  }
}
