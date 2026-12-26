import { M, tint } from './mesh.js'
import { mix, pose } from './math.js'

// The wrist is the pivot. Fingers point down the local negative Y axis,
// with the thumb towards the front and the palm towards the body.
export function palm(m,look,s,shape='loose'){
  const {skin,detail}=look
  const n=detail?11:7
  m.loft([[-.101,.01,.03],[-.091,.019,.04],[-.067,.023,.043],
    [-.043,.021,.04],[-.019,.02,.034],[.013,.024,.031]],skin,M.skin,n)
  m.ellipsoid(-s*.011,-.049,-.021,.014,.032,.02,tint(skin,.974),M.skin,n,5)
  const open=shape==='open',point=shape==='point',glass=shape==='glass',bent=shape==='fist'||point||glass
  const curl=bent?1:open?.025:.312
  for(let i=0;i<4;i++){
    const c=point&&i===0?0:curl
    const start=[0,-.091+(i===3?.008:i===0?.003:0),-.029+i*.0193]
    const len=[.077,.085,.081,.064][i]
    const spread=(open?.16:.024)*(i-1.42)
    let [x,y,z]=start
    let r=.0102-.00051*i
    for(let j=0;j<3;j++){
      // Con el vaso entre pulgar y dedos no se cierra el puño del asa.
      const bend=glass?[1.046,1.661,1.78][j]:c*[1.02,2.617,3.719][j]+.043
      const d=len*[.481,.307,.212][j]
      const b=[x-s*Math.sin(bend)*d,y-Math.cos(bend)*d,z+Math.sin(spread)*d]
      const r1=r*.91
      m.tube([x,y,z],b,r,r1,skin,M.skin,detail?7:5,false)
      if(detail||j===2)m.ellipsoid(...b,r1,r1*1.03,r1,tint(skin,.955),M.skin,detail?7:5,detail?4:3)
      if(detail && j===2 && !bent){
        m.ellipsoid(b[0]+s*r1*.89,b[1]+r1*.38,b[2],.0016,r1*.778,r1*.643,
          tint(skin,1.103),M.skin,6,3)
      }
      r=r1
      x=b[0];y=b[1];z=b[2]
    }
  }
  const thumb=[-s*.017,-.048,-.027]
  const middle=glass?[-.03,-.021,-.043]:[-s*mix(.026,.043,curl),-.078,open?-.061:-.046]
  const tip=glass?[-.059,-.012,-.032]:[-s*mix(.025,.055,curl),-.102,open?-.081:bent?-.019:-.053]
  m.tube(thumb,middle,.0163,.012,skin,M.skin,n,false)
  m.ellipsoid(...middle,.012,.013,.012,skin,M.skin,n,4)
  m.tube(middle,tip,.012,.01,skin,M.skin,n,false)
  m.ellipsoid(...tip,.01,.011,.01,skin,M.skin,n,5)
}

export function wristwatch(m){
  m.post(0,0,0,.026,.037,0x382625,M.rubber,16)
  m.at(pose(0,.013,.037,0,Math.PI*.5),()=>{
    m.post(0,-.005,0,.011,.022,0xd1bb93,M.metal,24)
    m.post(0,.006,0,.002,.019,0x303743,M.plain,24)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      m.tube([.014*Math.cos(a),.0083,.014*Math.sin(a)],[.017*Math.cos(a),.0083,.017*Math.sin(a)],
        .0007,.0007,0xf5ebd0,M.plain,4)
    }
    m.tube([-.006,.0089,-.009],[.009,.0089,.013],.00093,.00074,0xfffcf4,M.plain,4)
    m.tube([0,.009,0],[.008,.009,-.007],.001,.001,0xffcc88,M.plain,5)
  })
}

export function createHands(mesh,look){
  const pair=mode=>[-1,1].map(s=>mesh(m=>palm(m,look,s,mode)))
  const wrist=look.index===11||look.index===10||look.rider?mesh(wristwatch):null
  const loose=pair('loose'),open=look.detail?pair('open'):loose
  const fist=look.detail?pair('fist'):loose
  const point=look.index===10||look.index===11?pair('point'):loose
  const glass=look.index===0?[loose[0],mesh(m=>palm(m,look,1,'glass'))]:loose
  return {loose,open,fist,point,wrist,glass}
}
