import { M, UP } from './mesh.js'
import { offset, pose, TAU, mix } from './math.js'
import { letters } from './lettering.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { ferial, ferialLocal } from './sports-plan.js'

const cyan=0x187589, blue=0x1265a3, dark=0x253448, white=0xfffdf2, timber=0xe5b579
const height=.051
const basketX=12.425,basketY=3.097,floorY=.044
export const schoolBasket={inset:1.475,y:3.082,floor:.04}
export const schoolBack=1.303
function boundary(m,sx,sz,color,y=height,thick=.056){
  for(const s of [-1,1]){
    m.floor(s*sx,y,0,thick,sz*2,color,M.stripe)
    m.floor(0,y,s*sz,2*sx,thick,color,M.stripe)
  }
}
function arc(m,x,z,r,start=0,end=TAU,w=.052,y=height,color=white){
  const pt=(a,d)=>[x+Math.cos(a)*d,y,z+Math.sin(a)*d]
  const n=Math.ceil((end-start)*r*3.1)
  for(let i=0;i<n;i++){
    const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n)
    m.quad(pt(a,r-w*.5),pt(b,r-w*.5),pt(b,r+w*.5),pt(a,r+w*.5),color,M.stripe,nullUV,UP)
  }
}
const nullUV=[0,0,1,1]
function hoop(m,outdoor) {
  if(outdoor){
    m.box(15.37,1.69,0,.172,3.39,.172,0x236259,M.metal)
    m.box(14.09,3.322,0,2.574,.145,.15,0x236259,M.metal)
    for(const s of [-1,1])m.tube([15.36,2.37,0],[12.86,3.526,s*.62],.046,.042,0x38766e,M.metal)
  }else{
    m.box(15.83,.41,0,1.411,.734,1.23,blue,M.metal)
    m.tube([16.42,.84,0],[15.51,2.733,0],.122,.096,dark,M.metal)
    m.tube([15.49,2.782,0],[12.839,3.151,0],.124,.105,dark,M.metal)
    m.tube([15.69,2.35,0],[12.826,3.492,0],.049,.048,white,M.metal)
    m.box(15.016,1.113,0,.4,2.166,1.02,blue,M.cloth)
  }
  m.box(12.81,3.487,0,.069,1.05,1.8,outdoor?0xf9f3dc:0xb0c4c6,outdoor?M.metal:M.glass)
  const stripe=outdoor?0x293f46:white
  for(const [w,h,y] of [[1.8,1.05,3.487],[.59,.45,3.337]])for(const s of [-1,1]){
    m.box(12.76,y+h*.5*s,0,.045,.045,w,stripe)
    m.box(12.76,y,w*.5*s,.045,h,.045,stripe)
  }
  m.box(12.692,basketY,0,.28,.05,.15,0xe45221,M.metal)
  net(m,basketX,basketY)
  if(outdoor)return
  m.box(12.829,4.27,0,.244,.44,.68,0x1d1923,M.metal)
  letters(m,'24',[12.699,4.29,0],[0,1],.615,.54,0xff8844)
}
function net(m,x,y){
  const circle=(i,r,h)=>[x+r*Math.cos(i*TAU/18),h,r*Math.sin(i*TAU/18)]
  for(let i=0;i<18;i++){
    const a=circle(i,.225,y)
    m.tube(a,circle(i+1,.225,y),.014,.014,0xe84012,M.metal,5,false)
    for(const s of [-1,1])m.tube(a,circle(i+2*s,.174,y-.394),.0054,.0054,white,M.cloth,3,false)
  }
}
export function basketball(m,wall,wood=false,outdoor=false){
  if(!wood && !outdoor)m.floor(0,.034,0,39.6,22.64,blue,M.plain)
  if(outdoor)m.floor(0,floorY,0,28,15,0x427e73,M.rubber,[0,0,14,7.5])
  else m.floor(0,floorY,0,28,15,timber,M.iroko,[0,100,15,128])
  boundary(m,14,7.5,white)
  m.floor(0,height,0,.054,15,white,M.stripe)
  arc(m,0,0,1.8)
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.floor(11.1,.049,0,5.75,4.88,outdoor?0xb65740:blue)
      for(const d of [-1,1]){
        m.floor(11.105,height,d*2.45,5.75,.055,white,M.stripe)
        for(let i=0;i<4;i++)m.floor(12.05-.86*i,height,d*2.54,.06,.22,white,M.stripe)
        m.floor(12.52,height,6.6*d,2.95,.053,white,M.stripe)
        m.floor(13.14,height,d*1.25,1.33,.059,white,M.stripe)
      }
      arc(m,basketX,0,6.75,Math.PI-1.36,Math.PI+1.36)
      arc(m,8.2,0,1.8)
      arc(m,basketX,0,1.25,Math.PI*.5,Math.PI*1.5)
      m.floor(8.2,.056,0,.056,4.91,white,M.stripe)
      hoop(m,outdoor)
    })
    if(outdoor)wall(s*15.37,0,.19,.19,3.39)
    else wall(s*15.61,0,1.95,1.28,2.4)
  }
}

export function streetCourts(world){
  const {city}=world,local=city.map.source==='local'
  if(!local && !city.survey)return
  const origin=local?ferialLocal:ferial
  const [x,z,yaw]=origin
  if(!city.site(x,z,34,39,yaw,0))return
  const y=city.land.platform(x,z,18,20,yaw,5)
  const m=new LandmarkMesh()
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,-.093,0,34,.25,39,0xb96e53,M.rubber)
    for(const side of [-1,1]){
      const v=side*9.75
      const [u,w]=offset(origin,0,v,yaw)
      const court={kind:'street',x:u,z:w,y:y+floorY,w:14,d:7.5,yaw,s:1,rim:basketX,rimY:y+basketY}
      city.courts.push(court)
      if(side===1)city.pickup=court
      const block=(a,b,width,depth,h)=>city.solid(...offset(origin,a,v+b,yaw),width,depth,yaw,h)
      m.at(pose(0,0,v),()=>basketball(m,block,false,true))
    }
  })
  city.addStep(x,z,34,39,yaw,y+floorY)
  world.attachLandmark(x,z,m,28,440,.17)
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

// El mismo par de porterías y soportes en patios abiertos y cerrados.
export function schoolGoals(block,x,z,width,angle,handball=false){
  for(const s of [-1,1]){
    const depth=handball?schoolBack:1.12
    for(const j of [-1,1])block(...offset([x,z],s*(width*.5+depth*.5-.08),j*1.5,angle),depth,.135,2.2,angle)
    const back=offset([x,z],s*(width*.5+schoolBack),0,angle)
    if(handball)block(...back,.105,3,2.127,angle)
    else block(...back,.19,.19,3.55,angle)
  }
}

export function schoolHoop(m){
  m.post(schoolBack,.01,0,3.34,.097,0x336463,M.metal,6)
  m.tube([schoolBack,3.32,0],[-1.056,3.32,0],.084,.084,0x336463,M.metal,6)
  m.box(-1.06,3.46,0,.084,1.08,1.85,white,M.plaster)
  for(const j of [-1,1]){
    m.box(-1.109,3.347,j*.291,.019,.459,.048,0x363738)
    m.box(-1.109,3.347+j*.219,0,.019,.053,.619,0x363738)
  }
  m.box(-1.188,3.056,0,.216,.04,.196,0xd5a557,M.metal)
  net(m,-schoolBasket.inset,schoolBasket.y)
}

// Mixed-use school court. A pair of backboards is supported behind the
// handball goals, leaving the full centre strip navigable on foot.
export function playground(m,width=40,depth=20,track=false,{
  court=0x488072,key=0xad5443,border=0xad5443,handball=false,line=handball?0x8c4334:white,area
}={}){
  const red=0xad5443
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
  m.floor(0,.033,0,width+2.32,depth+1.66,border)
  m.floor(0,schoolBasket.floor,0,width,depth,court)
  boundary(m,w,d,line)
  m.floor(0,.053,0,.066,depth,line,M.stripe)
  arc(m,0,0,2.52,0,TAU,.052,height,line)
  for(const s of [-1,1]){
    m.at(pose(s*w,0,0,s===1?0:Math.PI),()=>{
      // Reducir el área en las pistas infantiles para no pintar el
      // arco por encima de las bandas. En las mixtas hay dos marcajes.
      if(handball || area){
        const radio=Math.min(6,d-1.566)
        if(area)m.floor(-radio/2,.045,0,radio,3,area)
        for(const z of [-1.5,1.5]){
          const a=z>0?Math.PI*.5:Math.PI
          if(area){
            const pt=i=>[radio*Math.cos(a+i*Math.PI/32),.045,z+radio*Math.sin(a+i*Math.PI/32)]
            for(let i=0;i<16;i++)m.tri([0,.045,z],pt(i+1),pt(i),area,M.plain,UP)
          }
          arc(m,0,z,radio,a,a+Math.PI*.5,.062,height,line)
        }
        m.floor(-radio,height,0,.063,3,line,M.stripe)
      }else m.floor(-2.885,.045,0,5.75,4.87,key)
      for(const j of [-1,1]){
        if(!handball)m.floor(-2.875,.054,2.43*j,5.75,.066,white,M.stripe)
        for(let i=0;i<=10;i++)m.box(0,i*.19+.14,j*1.5,.085,.19,.085,i%2?white:0xb72d2e,M.metal)
        const x=handball?schoolBack:1.12
        m.tube([0,2.08,j*1.5],[x,.06,j*1.5],.034,.034,white,M.metal,5)
        for(let i=1;i<16;i++){
          const y=.124*i,d=handball?x-y*.266:1.115-y*.5
          m.quad([0,y,j*1.502],[d,y,j*1.502],[d,y+.017,j*1.502],[0,y+.017,j*1.502],white)
        }
      }
      for(let i=-7;i<=7;i++)m.box(0,2.168,i*.204,.089,.092,.205,(i&1)?white:0xb72d2e,M.metal)
      if(handball){
        for(let j=0;j<20;j++){
          const z=(j-9.5)*.15
          m.tube([.751,2.123,z],[schoolBack,.072,z],.007,.007,white,M.cloth,3,false)
          m.tube([0,2.123,z],[.751,2.123,z],.007,.007,white,M.cloth,3,false)
        }
        for(let j=1;j<=16;j++){
          const y=.124*j
          m.box(schoolBack-y*.266,y,0,.012,.012,3.007,white,M.cloth)
        }
        return
      }
      m.floor(-5.726,.054,0,.06,4.91,white,M.stripe)
      arc(m,-5.7,0,1.8)
      arc(m,-1.573,0,6.75,Math.PI*.56,Math.PI*1.44,.056)
      schoolHoop(m)
    })
  }
}
