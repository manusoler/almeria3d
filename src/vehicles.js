import { bodySpec } from './body-spec.js'
import { taxiDoor, lightBox } from './taxi.js'
import { M, UP, tint } from './mesh.js'
import { mix, TAU } from './math.js'

// Passenger cars share the same wheelbase convention as the player. Segments
// around the belt line keep the silhouettes distinct from the distant impostors.
export function passengerCar(m,color,style){
  const spec=bodySpec(style),estate=spec.tall,hatch=spec.b>1.675,mini=spec.n<1.98
  const {w,y,belt:shoulder,a:front,b:deck,c:first,d:last,n:z1}=spec
  const fw=.87*w,z0=-z1
  const dark=0x1c2028,glass=0x263645,alloy=0xc6cacf,low=tint(color,.73)
  const edge=(z,h,x)=>[z,h,x]
  const sections=[
    edge(z0,.683,w*.735),edge(z0+.074,.726,w*.903),edge(z0+.24,.773,w*.98),
    edge(Math.min(front-.022,z0+.57),.82,w),edge(front,shoulder,w),edge(.12,shoulder+.023,w),
    edge(deck,shoulder+.062,w),edge(Math.max(z1-.132,deck+.019),shoulder+.032,w*.966),edge(z1,shoulder-.034,w*.824)
  ]
  const outer=(sec,s)=>[s*sec[2]*.94,sec[1]-.027,sec[0]]
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    m.quad(outer(a,-1),outer(a,1),outer(b,1),outer(b,-1),color,M.body,undefined,UP)
    for (const s of [-1,1]){
      const normal=[s*.737,.676,0],side=[s,0,0]
      const path=sec=>[outer(sec,s),[sec[2]*s,sec[1]-.103,sec[0]],
        [sec[2]*s*.998,.405,sec[0]],[sec[2]*s*.94,.222,sec[0]]]
      const p=path(a),q=path(b)
      for(let j=0;j<3;j++)m.quad(p[j],q[j],q[j+1],p[j+1],j===2?low:color,M.body,undefined,j?side:normal,j===2?[1,1,.54,.54]:null)
    }
  }
  const roofW=w*spec.roof, yy=y-.034, windshield=shoulder-.018
  const sill=(s,t)=>[s*fw,mix(windshield,windshield+.06,t),mix(front,deck,t)]
  const roof=(s,t)=>[s*roofW,yy,mix(first,last,t)]
  m.quad(sill(-1,0),sill(1,0),roof(1,0),roof(-1,0),glass,M.glass)
  m.quad(sill(1,1),sill(-1,1),roof(-1,1),roof(1,1),glass,M.glass)
  m.floor(0,y,(first+last)/2,roofW*1.83,last-first,spec.roofColor??color,M.body)
  for(const s of [-1,1]){
    m.quad(sill(s,0),sill(s,1),roof(s,1),roof(s,0),glass,M.glass)
    const strut=(a,b,u,v,t,r,coat,mat,offset=.013)=>{
      const A=sill(s,a),B=sill(s,b),C=roof(s,v),D=roof(s,u)
      for(const p of [A,B,C,D])p[0]+=s*offset
      const interp=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]
      m.quad(interp(A,D,t),interp(B,C,t),interp(B,C,r),interp(A,D,r),coat,mat)
    }
    strut(0,.034,0,.063,0,1,color,M.body)
    strut(.482,.532,.378,.452,0,1,dark,M.rubber)
    if(spec.van)strut(.425,1,.291,1,0,1,color,M.body,.023)
    strut(estate?.914:.886,1,.84,1,0,1,color,M.body)
    strut(0,1,0,1,0,.052,0xbfc4c1,M.metal,.021)
    strut(0,1,0,1,.944,1,dark,M.rubber,.019)
    m.quad(roof(s,0),roof(s,1),[s*roofW*.91,y,last],[s*roofW*.91,y,first],color,M.body)
    m.tube(sill(s,0),roof(s,0),.044,.045,color,M.body,5,false)
    m.tube(sill(s,1),roof(s,1),.072,.053,color,M.body,5,false)
    m.tube(roof(-1,s===1?1:0),roof(1,s===1?1:0),.048,.044,color,M.body,6,false)
    if(estate && !spec.van) m.tube([s*roofW*.91,yy+.075,first+.12],[s*roofW*.91,yy+.075,last-.1],.031,.031,0x939b9e,M.metal,4)
    for(const z of [.076,Math.min(deck-.33,.934)]){
      m.box(s*w,shoulder-.157,z,.024,.036,.176,0x9ca5a8,M.chrome,false)
      m.box(s*w*.997,.578,z+.225,.009,.467,.011,dark,M.rubber,false)
    }
    m.box(s*w*.982,.294,0,.04,.055,z1*1.4,dark,M.rubber,false)
    const mx=s*(w+.05),my=shoulder+.096,mz=front+.316
    m.box(mx,my,mz,.219,.096,.137,color,M.body,false)
    m.box(mx,my-.034,mz+.069,.186,.08,.019,0x687278,M.chrome,false)
    m.box(s*fw,my-.046,mz,.19,.04,.08,dark,M.rubber,false)
    const x=s*(w-.315),headY=.553
    const frontL=[x-s*.18,headY,z0-.019],frontR=[x+s*.203,headY+.016,z0+.033]
    m.quad(frontL,frontR,[frontR[0],.684,z0+.058],[frontL[0],.639,z0-.021],0xfffce9,M.head)
    m.quad(frontL,frontR,[frontR[0],.52,z0+.026],[frontL[0],.518,z0-.021],dark,M.rubber)
    const X=s*(w-.298),a=shoulder-.235
    for(let i=0;i<2;i++){
      const lo=a+i*.092,hi=lo+(i===0?.077:.067)
      m.quad([X-s*.18,lo,z1+.016],[X+s*.172,lo,z1+.016],[X+s*.172,hi,z1+.017],[X-s*.18,hi,z1+.017],
        i===0 && mini?0xffba57:0xd32327,M.brake)
    }
    m.box(X,a-.022,z1,.334,.021,.042,dark,M.rubber)
  }
  for(const s of [-1,1]){
    const z=s*z1,d=s>0?w*.825:w*.735
    m.quad([-d*.946,.219,z],[d*.946,.219,z],[d,s===1?shoulder-.059:.656,z],[-d,s===1?shoulder-.059:.656,z],color,M.body,undefined,[0,0,s])
    m.box(0,.292,z+s*.012,d*1.99,.136,.07,dark,M.rubber)
    if(s<0) {
      m.box(0,.462,z-.019,.79,.24,.046,dark,M.rubber)
      m.box(0,.57,z-.045,.801,.018,.019,alloy,M.metal)
    }
    const l=s<0?.397:.466,f=z+s*.048
    m.quad([-s*.248,l,f],[s*.248,l,f],[s*.248,l+.114,f],[-s*.248,l+.114,f],0xffffff,M.decal,[.002,.003,.498,.108])
  }
  if(hatch || estate)m.box(0,y-.012,last+.04,roofW*2,.063,.17,color,M.body,false)
  if(spec.taxi){
    lightBox(m,y,false,false)
    for(const s of [-1,1])taxiDoor(m,s,(z,h)=>[s*(w+.006),h,z],-.9,.277,.777,.29,false)
  }
  m.box(0,.209,0,w*1.76,.112,z1*1.8,dark,M.rubber)
  for(const z of spec.axles) for(const s of [-1,1]){
    const radius=spec.r
    const x=s*(w+.012)
    m.tube([s*(w-.202),radius,z],[x,radius,z],radius,radius,0x11151a,M.rubber,14,true)
    const rim=radius*.637
    const spoke=(a,r)=>[x+.008*s,radius+Math.sin(a)*r,z+Math.cos(a)*r]
    for(let i=0;i<10;i++){
      const a=i/10*TAU
      m.quad(spoke(a,rim*.9),spoke(a+TAU/10,rim*.9),spoke(a+TAU/10,rim),spoke(a,rim),0x969da4,M.metal)
      m.quad(spoke(a-.52,rim*.151),spoke(a+.52,rim*.151),spoke(a+.11,rim*.94),spoke(a-.087,rim*.94),alloy,M.metal)
    }
  }
}
