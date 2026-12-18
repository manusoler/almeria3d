import { M, UP } from './mesh.js'
import { pose, TAU, mix } from './math.js'
import { letters } from './lettering.js'

const cyan=0x187589, blue=0x1265a3, dark=0x253448, white=0xfffdf2, timber=0xe5b579
const height=.051
function boundary(m,sx,sz,color,y=height,thick=.056){
  for(const s of [-1,1]){
    m.floor(s*sx,y,0,thick,sz*2,color,M.stripe)
    m.floor(0,y,s*sz,2*sx,thick,color,M.stripe)
  }
}
function arc(m,x,z,r,start=0,end=TAU,w=.052,y=height){
  const pt=(a,d)=>[x+Math.cos(a)*d,y,z+Math.sin(a)*d]
  const n=Math.ceil((end-start)*r*3.1)
  for(let i=0;i<n;i++){
    const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n)
    m.quad(pt(a,r-w*.5),pt(b,r-w*.5),pt(b,r+w*.5),pt(a,r+w*.5),white,M.stripe,nullUV,UP)
  }
}
const nullUV=[0,0,1,1]
function hoop(m) {
  m.box(15.83,.41,0,1.411,.734,1.23,blue,M.metal)
  m.tube([16.42,.84,0],[15.51,2.733,0],.122,.096,dark,M.metal)
  m.tube([15.49,2.782,0],[12.839,3.151,0],.124,.105,dark,M.metal)
  m.tube([15.69,2.35,0],[12.826,3.492,0],.049,.048,white,M.metal)
  m.box(15.016,1.113,0,.4,2.166,1.02,blue,M.cloth)
  m.box(12.81,3.487,0,.069,1.05,1.8,0xb0c4c6,M.glass)
  for(const [w,h,y] of [[1.8,1.05,3.487],[.59,.45,3.337]])for(const s of [-1,1]){
    m.box(12.76,y+h*.5*s,0,.045,.045,w,white)
    m.box(12.76,y,w*.5*s,.045,h,.045,white)
  }
  m.box(12.692,3.097,0,.28,.05,.15,0xe45221,M.metal)
  const circle=(i,r,y)=>[12.425+r*Math.cos(i*TAU/18),y,r*Math.sin(i*TAU/18)]
  for(let i=0;i<18;i++){
    const a=circle(i,.225,3.097)
    m.tube(a,circle(i+1,.225,3.097),.014,.014,0xe84012,M.metal,5,false)
    for(const s of [-1,1])m.tube(a,circle(i+2*s,.174,2.703),.0054,.0054,white,M.cloth,3,false)
  }
  m.box(12.829,4.27,0,.244,.44,.68,0x1d1923,M.metal)
  letters(m,'24',[12.699,4.29,0],[0,1],.615,.54,0xff8844)
}
export function basketball(m,wall,wood=false){
  if(!wood)m.floor(0,.034,0,39.6,22.64,blue,M.plain)
  m.floor(0,.044,0,28,15,timber,M.iroko,[0,100,15,128])
  boundary(m,14,7.5,white)
  m.floor(0,height,0,.054,15,white,M.stripe)
  arc(m,0,0,1.8)
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.floor(11.1,.049,0,5.75,4.88,blue)
      for(const d of [-1,1]){
        m.floor(11.105,height,d*2.45,5.75,.055,white,M.stripe)
        for(let i=0;i<4;i++)m.floor(12.05-.86*i,height,d*2.54,.06,.22,white,M.stripe)
        m.floor(12.52,height,6.6*d,2.95,.053,white,M.stripe)
        m.floor(13.14,height,d*1.25,1.33,.059,white,M.stripe)
      }
      arc(m,12.425,0,6.75,Math.PI-1.36,Math.PI+1.36)
      arc(m,8.2,0,1.8)
      arc(m,12.425,0,1.25,Math.PI*.5,Math.PI*1.5)
      m.floor(8.2,.056,0,.056,4.91,white,M.stripe)
      hoop(m)
    })
    wall(s*15.61,0,1.95,1.28,2.4)
  }
}
export function volleyball(m,wall){
  m.floor(0,.034,0,32,18,0x179395)
  m.floor(0,.044,0,18,9,0xec8749)
  boundary(m,9,4.5,white)
  for(const x of [-3,0,3])m.floor(x,height,0,.051,9,white,M.stripe)
  for(const s of [-1,1]){
    m.post(0,0,5.32*s,2.701,.11,blue,M.cloth)
    m.post(0,2.327,s*4.52,.977,.013,0xff5831,M.plaster,5)
    for(let i=0;i<5;i++)m.post(0,2.327+i*.2,s*4.52,.103,.015,white,M.plaster,5)
    for(const x of [-9,9])m.floor(x,.057,s*5,.057,.27,white,M.stripe)
  }
  for(const h of [2.484,1.483])m.box(0,h,0,.054,.072,10.64,white,M.cloth)
  for(let i=1;i<10;i++)m.box(0,1.482+i*.1,0,.009,.009,9.97,dark)
  for(let i=-49;i<=49;i++)m.box(0,1.98,i*.1,.01,1,.01,dark)
  for(const d of [-1,1])wall(0,2.6*d,.13,5.4,2.5)
  for(const s of [-1,1]){
    m.at(pose(s*14,.062,0,s*Math.PI/2,-Math.PI/2),()=>letters(m,'ALMERÍA',[0,0,0],[1,0],6,1.35))
  }
}

function sections(m,wall,orientation,w,v,rows,steps,gate,side,palette) {
  const pitch=.782,depth=pitch*rows,dl=(w-gate*.5)/steps,gap=.943
  const toWorld=(x,z,a,b,h)=>{
    if(!orientation)wall(x*side,z*side,a,b,h)
    else wall(z*side,x*side,b,a,h)
  }
  for(const s of [-1,1]) {
    const center=(w+gate*.5)*.5
    toWorld(s*center,v+depth*.5,w-gate*.5,depth,rows*.433+.972)
    m.box(s*center,.433*rows*.5,v+depth,w-gate*.5,rows*.433+.124,.18,0xcac1b2,M.plaster)
    for(const x of [s*w,s*gate*.5]){
      const a=[x,.13,v],b=[x,.433*rows+.76,v+depth]
      m.tri(a,b,[x,.036,v+depth],0xa49c98,M.plaster)
      m.tube([x,1.147,v],[x,.433*rows+1.263,v+depth],.049,.049,0x677380,M.metal,5,false)
    }
    for(let i=0;i<rows;i++){
      const z=v+pitch*i,y=.396+i*.433
      m.box(s*center,y-.219,z+pitch*.5,w-gate*.5,.436,pitch,0xb3ada1,M.plaster)
      for(let j=0;j<steps;j++){
        const a=s*(gate*.5+dl*(j+.5))
        const size=dl-gap,color=palette[(i===Math.floor(rows*.69)||i===0)?0:1+(j+i%2)%2]
        const cells=Math.round(size/.497)
        m.box(a,y+.154,z+.532,size,.218,.476,color,M.plaster)
        m.quad([a-size*.5,y+.164,z+.666],[a+size*.5,y+.164,z+.666],[a+size*.5,y+.754,z+.731],[a-size*.5,y+.754,z+.731],color,M.seat,[0,0,cells,1],[0,.08,-1],[.67,.67,1,1])
        m.box(a,y+.715,z+.755,size,.083,.073,color,M.plaster)
        const stairs=a-dl*.5+gap*.5
        m.box(stairs,y-.303,z-.169,gap*.92,.178,.331,0xc2bdb6,M.plaster)
        m.box(stairs,y+.003,z+.033,gap*.92,.03,.067,0xfacd65,M.plain)
      }
    }
  }
  m.box(0,.433*rows-.513,v+depth*.5,gate+.1,1.2,depth+.15,0xdddfd8,M.plaster)
  m.box(0,3.88,v-.088,gate+.3,.48,.147,0x14446e,M.metal)
  letters(m,'SALIDA',[0,3.89,v-.187],[-1,0],2.42,.56,white)
}

export function display(m,x,y){
  m.box(x,y,0,.344,3.98,7.91,0x121b25,M.metal)
  const s=Math.sign(x)
  const label=(title,h,d,size,color)=>letters(m,title,[x-s*.181,y+h,d],[0,s],6.88,size,color)
  label('ALMERÍA',1.45,0,.63,0x8cceff)
  label('00.00',.339,0,1.34,0xffdf77)
  for(const j of [-1,1]){
    label(j<0?'LOCAL':'VISITA',-.687,s*j*1.986,.487,white)
    label('0',-1.38,s*j*1.986,.798,0xff5735)
  }
}

export function sportsFloor(m,wall,large=true,volley=large) {
  const [a,b]=large?[55.5,38.5]:[29.95,24.95]
  m.floor(0,.001,0,a*2,b*2,0xc5c6c3,M.tile,[0,0,a/1.76,b/1.76])
  m.floor(0,.024,0,51,large?34:32,0xc39c70,M.iroko,[0,50,32,101])
  if(volley)volleyball(m,wall)
  else basketball(m,wall)
  const palette=large?[0xe4eced,0x1f6a97,0x347ba6]:[white,0x114f87,0x2868a8]
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      sections(m,wall,0,large?35:25,large?17:15.9,large?16:9,large?4:3,7.72,s,palette)
    })
    if(large){
      m.at(pose(0,0,0,-s*Math.PI*.5),()=>{
        sections(m,wall,1,15.87,26.67,15,2,7.72,s,palette)
      })
    }
    display(m,s*(large?40:29.183),large?10.3:9.2)
    if(large)for(const d of [-1,1]){
      const u=s*35.244,v=d*25
      m.box(u,3.92,v,.264,7.81,6.5,0xe1e0df,M.plaster)
      wall(u,v,.29,6.52,7.85)
    }
  }
}

// Steel space frame, service catwalks and suspended arrays of lights.
export function roofStructure(m,w,d,eave,rise) {
  const top=z=>eave+rise*(1-(z/d)**2)
  const lines=10
  for(let i=0;i<=lines;i++){
    const x=(i/lines-.5)*w*1.923
    for(let j=-8;j<8;j++){
      const z=d*j/8,q=z+d/8,y=top(z),y2=top(q)
      const rod=(a,b,r=.062)=>m.tube(a,b,r,r,0x9ca5a6,M.metal,4,false)
      rod([x,y-.224,z],[x,y2-.224,q],.098)
      rod([x,y-1.75,z],[x,y2-1.75,q],.104)
      rod([x,y-(j%2?.224:1.75),z],[x,y2-(j%2?1.75:.224),q])
      if(i===0)m.box(0,y-.308,z,w*1.96,.204,.167,0x737e85,M.metal)
      if(i%2!==0 && j%3===0){
        const h=y-2.147
        m.box(x,h,z,w*.102,.217,1.27,0x596069,M.metal)
        m.box(x,h-.16,z,w*.094,.106,1.164,0xfff8ea,M.light)
      }
    }
  }
}

// Mixed-use school court. A pair of backboards is supported behind the
// handball goals, leaving the full centre strip navigable on foot.
export function playground(m,width=40,depth=20,track=false){
  const red=0xad5443,edge=0xd5a557,green=0x488072
  const w=width*.5,d=depth*.5
  if(track){
    const r=d+1.85
    for(const s of [-1,1]){
      m.floor(0,.01,s*(r+1.64),width,3.28,red)
      for(let i=0;i<4;i++)m.floor(0,.023,s*(r+i*1.082),width,.047,white,M.stripe)
      const curve=(i,k)=>[s*(w+Math.cos(i)*k),.01,Math.sin(i)*k]
      for(let i=0;i<36;i++){
        const a=i/36*Math.PI-Math.PI/2,b=a+Math.PI/36
        m.quad(curve(a,r),curve(a,r+3.28),curve(b,r+3.28),curve(b,r),red,M.plain,nullUV,UP)
      }
      const a=s>0?-Math.PI/2:Math.PI/2
      for(let i=0;i<4;i++)arc(m,s*w,0,r+i*1.082,a,a+Math.PI,.048,.024)
    }
  }
  m.floor(0,.033,0,width+2.32,depth+1.66,red)
  m.floor(0,.04,0,width,depth,green)
  boundary(m,w,d,white)
  m.floor(0,.053,0,.066,depth,white,M.stripe)
  arc(m,0,0,2.52)
  for(const s of [-1,1]){
    m.at(pose(s*w,0,0,s===1?0:Math.PI),()=>{
      m.floor(-2.885,.045,0,5.75,4.87,red)
      for(const j of [-1,1]){
        m.floor(-2.875,.054,2.43*j,5.75,.066,white,M.stripe)
        for(let i=0;i<=10;i++)m.box(0,i*.19+.14,j*1.5,.085,.19,.085,i%2?white:0xb72d2e,M.metal)
        m.tube([0,2.08,j*1.5],[1.12,.06,j*1.5],.034,.034,white,M.metal,5)
        for(let i=1;i<16;i++){
          const y=.124*i
          m.quad([0,y,j*1.502],[1.115-y*.5,y,j*1.502],[1.115-y*.5,y+.017,j*1.502],[0,y+.017,j*1.502],white)
        }
      }
      for(let i=-7;i<=7;i++)m.box(0,2.168,i*.204,.089,.092,.205,(i&1)?white:0xb72d2e,M.metal)
      m.floor(-5.726,.054,0,.06,4.91,white,M.stripe)
      arc(m,-5.7,0,1.8)
      arc(m,-1.573,0,6.75,Math.PI*.56,Math.PI*1.44,.056)
      m.post(1.303,.01,0,3.34,.097,0x336463,M.metal,6)
      m.tube([1.303,3.32,0],[-1.056,3.32,0],.084,.084,0x336463,M.metal,6)
      m.box(-1.06,3.46,0,.084,1.08,1.85,white,M.plaster)
      for(const j of [-1,1]){
        m.box(-1.109,3.347,j*.291,.019,.459,.048,0x363738)
        m.box(-1.109,3.347+j*.219,0,.019,.053,.619,0x363738)
      }
      m.box(-1.188,3.056,0,.216,.04,.196,edge,M.metal)
      for(let i=0;i<14;i++){
        const p=j=>[-1.475+.226*Math.cos(j*TAU/14),3.082,.226*Math.sin(j*TAU/14)]
        m.tube(p(i),p(i+1),.018,.018,0xdd4a19,M.metal,4,false)
      }
    })
  }
}
