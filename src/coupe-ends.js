import { mix,pose,TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { curvedLine, patch, rounded, sample } from './surface.js'

export const nose=-2.276,tailgate=2.242
const black=0x101419,graphite=0x282f36,steel=0x9ca5ac
// Each light, seal and grille is fitted to the same section as its bumper.
export function endZ(end,x,y){
  const across=x/.94,front=end<0
  const inset=(front?.066:.044)*across*across+.135*across**8
  const height=(y-(front?.393:.56))/(front?.381:.479)
  return end+Math.sign(end)*((front?.034:.041)-inset-.046*height*height)
}
const face=(x,y,d=0)=>[x,y,endZ(nose,x,y)-d]
const back=(x,y,d=0)=>[x,y,endZ(tailgate,x,y)+d]
const ease=x=>Math.max(0,1-x**8)**.296

function plate(m,front){
  const y=front?.378:.505,s=front?-1:1,z=front?-2.313:2.287
  m.at(pose(0,y,z,0,Math.PI*.5),()=>rounded(m,0,0,0,.546,.027,.134,.015,graphite,M.rubber))
  const p=(u,v)=>[u*s,y+v,z+.015*s]
  m.quad(p(-.26,-.055),p(.26,-.055),p(.26,.055),p(-.26,.055),0xffffff,M.decal,[.001,.002,.499,.108])
  for(const sign of [-1,1])m.tube(p(sign*.249,0),p(sign*.249,0).map((v,i)=>i===2?v+s*.002:v),.004,.003,steel,M.chrome,8)
}

const lamp=(s,u,v,d)=>{
  const x=.348+.528*u
  const k=Math.max(0,1-(2*u-1)**6)**.27
  return face(s*x,.576+.064*u+(v-.5)*(.126-.028*u)*k,d)
}
const tail=(s,u,v,d)=>{
  const x=.239+.651*u
  return back(x*s,.758+.035*u*u+(v-.5)*(.128+.027*u)*ease(2*u-1),d)
}

// An aspherical projector under the smoked cover. The bezel follows the
// local curvature instead of sticking out through the outer end of the lens.
function projector(m,s,u,r){
  const [x,y]=lamp(s,u,.436,0)
  const ring=(a,t,d)=>face(x+Math.cos(a)*t*r,y+Math.sin(a)*t*r*.87,d)
  const bands=[[0,.485,.023,.02,0xc0e4fb,M.head],[.485,.703,.02,.016,0x405465,M.glass],
    [.703,.803,.016,.018,steel,M.chrome],[.803,1,.018,.012,black,M.rubber]]
  for(const [a,b,z,t,color,mat] of bands)
    patch(m,(i,j)=>ring(i*TAU,mix(a,b,j),mix(z,t,j)),20,1,color,mat)
  patch(m,(i,j)=>ring(.427+i*1.974,.56+j*.09,.021),12,1,0xe6f7ff,M.head)
}

function lip(m,front){
  const point=front?face:back
  const edge=(u,v)=>{
    const x=(u*2-1)*(front?.876:.903)
    const high=front?.036+.022*x*x:.146+.017*Math.cos(8*x)
    const y=.161+.019*x*x+v*high
    return point(x,y,.001+.016*Math.sin(v*Math.PI))
  }
  patch(m,edge,52,5,black,M.rubber,false,(u,v)=>.58+.42*v)
  patch(m,(u,v)=>{
    const [x,y,z]=edge(u,0)
    return [x,y-.006*v,z+(front?1:-1)*.172*v]
  },48,1,black,M.rubber)
  curvedLine(m,sample(u=>edge(u,.236),47),.006,0x41494e,M.metal)
}

export function frontTrim(m){
  lip(m,true)
  const grille=(u,v,d=.005)=>{
    const q=2*u-1,x=q*(.557-.109*v)
    return face(x,.367-.031*q*q+(v-.5)*.274*ease(q),d)
  }
  patch(m,grille,46,9,black,M.rubber)
  for(const t of [0,1])curvedLine(m,sample(u=>grille(u,t,.009),51),.008,graphite,M.metal)
  for(let i=0;i<6;i++)patch(m,(u,v)=>grille(.018+.964*u,.081+i*.158+.032*v,.01+.004*v),
    24,1,0x363c41,M.metal)
  for(let i=0;i<15;i++)patch(m,(u,v)=>grille(.04+.065*i+.006*u,.071+.856*v,.008),1,6,0x23282d,M.metal)
  plate(m,true)
  for(const s of [-1,1]){
    const intake=(u,v,d=.006)=>{
      const x=.567+.266*u+.051*v
      return face(s*x,.333+.045*u+(v-.5)*(.194+.042*u)*ease(2*u-1),d)
    }
    patch(m,intake,21,6,black,M.rubber)
    for(const t of [0,1])curvedLine(m,sample(u=>intake(u,t,.009),26),.008,graphite,M.metal)
    for(let i=0;i<3;i++)patch(m,(u,v)=>intake(.065+.858*u,.18+i*.225+.054*v,.011+.006*v),
      12,1,i===2?0x686f75:0x363f47,M.metal)
    patch(m,(u,v)=>lamp(s,u,v,.006),32,6,black,M.rubber)
    patch(m,(u,v)=>lamp(s,.013+.973*u,.061+.878*v,.009),32,6,0x1c2a36,M.glass)
    for(const [u,r] of [[.251,.048],[.506,.045]])projector(m,s,u,r)
    const led=0xd6f4ff
    patch(m,(u,v)=>lamp(s,.071+.868*u,.811+.096*v,.019),28,1,led,M.head)
    patch(m,(u,v)=>lamp(s,.047+.029*u+.033*v,.189+.708*v,.018),2,7,led,M.head)
    for(let i=0;i<3;i++)patch(m,(u,v)=>lamp(s,.673+i*.089+.049*u+.033*v,.364+.3*v,.015),3,2,0xa1b8c5,M.chrome)
    // La junta del paragolpes sigue el color de la carrocería.
    patch(m,(u,v)=>face(s*(.29+u*.536),.501+.034*u-.028*Math.sin(Math.PI*u)+(.5-v)*.025,.003),
      19,3,0xffffff,M.paint,s<0,(u,v)=>v>0 && v<1 ? .698 : 1)
  }
}

function exhaust(m,x){
  const radius=.058,y=.253,z=endZ(tailgate,x,y)+.036
  const rim=(u,r,t)=>{
    const a=TAU*u
    return [x+r*Math.cos(a),y+r*.83*Math.sin(a),z+t-.011*Math.sin(a)]
  }
  patch(m,(u,v)=>rim(u,radius,mix(-.129,0,v)),26,1,steel,M.chrome)
  patch(m,(u,v)=>rim(u,radius-.009*v,.002*Math.sin(Math.PI*v)),26,3,steel,M.chrome)
  patch(m,(u,v)=>rim(u,(radius-.009)*v,-.025*(1-v)),26,3,0x090b0e,M.rubber)
}
export function rearTrim(m){
  lip(m,false)
  const band=(u,v,d)=>{
    const q=u*2-1
    return back(q*.913,.76+.037*q*q+(v-.5)*.189*ease(q),d)
  }
  patch(m,(u,v)=>band(u,v,.007),56,8,0x15191e,M.metal)
  patch(m,(u,v)=>band(.022+.956*u,.588+.076*v,.013),44,1,0xe21e19,M.brake)
  patch(m,(u,v)=>band(.016+.968*u,.922+.034*v,.012),48,1,0x414448,M.chrome)
  patch(m,(u,v)=>back((u-.5)*.319,.718+.099*v,.019),14,2,black,M.rubber)
  m.quad([-.141,.734,2.305],[.141,.734,2.305],[.141,.805,2.305],[-.141,.805,2.305],0xffffff,M.decal,[.511,.003,.997,.108])
  const recess=(u,v,d)=>{
    const q=2*u-1
    return back(q*(.394+.083*v),.507+.029*q*q+.19*(v-.5)*ease(q),d)
  }
  patch(m,(u,v)=>recess(u,v,.005),32,5,0x292a30,M.metal)
  curvedLine(m,sample(u=>recess(u,1,.006),42),.006,black,M.rubber)
  plate(m,false)
  for(const s of [-1,1]){
    const bar=(a,b,t,h,color,mat,d)=>patch(m,(u,v)=>tail(s,mix(a,b,u),t+h*v,d),
      Math.max(2,Math.round((b-a)*32)),2,color,mat)
    bar(0,1,0,1,0x871615,M.body,.016)
    bar(.029,.971,.633,.195,0xec1712,M.brake,.023)
    bar(.029,.971,.657,.044,0xff7660,M.brake,.025)
    bar(.059,.286,.28,.189,0xf5f9f8,M.reverse,.022)
    for(let i=0;i<11;i++){
      const u=.323+i*.056
      bar(u,u+.043,.241,.237,0xf32a1e,M.brake,.023)
    }
    patch(m,(u,v)=>back(s*(.644+.198*u),.408+.027*u+.025*v,.008),12,1,0xa81517,M.brake)
    for(const x of [.494,.813]){
      const [u,y,z]=back(x*s,.497,.003)
      m.tube([u,y,z-.007],[u,y,z+.004],.014,.014,graphite,M.rubber,11)
      m.tube([u,y,z+.003],[u,y,z+.005],.011,.011,0xbfbfbf,M.paint,11)
    }
    for(const x of [.617,.756])exhaust(m,x*s)
    for(const x of [.132,.362])patch(m,(u,v)=>{
      const z=2.035+.269*u
      return [s*(x+.021*u),.164+.079*v+.046*(1-u),z]
    },8,2,0x222930,M.rubber)
    m.box(.19*s,.578,2.295,.061,.007,.01,0xf2eee3,M.lamp)
  }
}

export function turnSignals(){
  const m=new Mesh(246)
  for(const s of [-1,1]){
    const dir=s<0?M.blinkerL:M.blinkerR
    patch(m,(u,v)=>tail(s,.19+.769*u,.04+.115*v,.025),26,2,0xf5791b,dir)
    patch(m,(u,v)=>lamp(s,.604+.336*u,.12+.113*v,.019),17,2,0xf38b25,dir)
  }
  return m
}
