import { barDepth, barTop, barX, dock, head, standGap, stick } from './baquetas.js'
import { colors, solfa } from './eco.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mul, offset, pose } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { walkLevel } from './suelo.js'

const brass=0xecaf53,cream=0xffecc8,dark=0x20323c

export function malletMesh(renderer){
  const m=new Mesh(240)
  m.tube([0,0,.074],[0,0,-stick],.011,.008,0xefaf6a,M.iroko,8)
  m.tube([0,0,.077],[0,0,-.051],.014,.012,0x184956,M.rubber,9)
  m.tube([0,0,-stick+.027],[0,0,-stick+.056],.012,.013,brass,M.metal,9)
  m.ellipsoid(0,0,-stick,head,head,head,cream,M.cloth,12,8)
  m.tube([0,0,-stick+.005],[0,0,-stick-.005],head+.001,head+.001,0xb34321,M.cloth,12)
  return renderer.upload(m)
}

// Un mirlo de latón y una perdiz tallada se balancean sobre el listón
// posterior. El balancín gira en torno a las dos patas, fuera del golpe.
export function songbird(m,metal){
  const body=metal?0x20415a:0xbf5d2d,wing=metal?0x158486:0xf6b64e
  m.ellipsoid(0,.086,0,.113,.069,.061,body,M.plaster,12,7)
  m.ellipsoid(.045,.07,0,.077,.055,.057,metal?0x398898:cream,M.plaster,10,6)
  m.ellipsoid(.081,.144,0,.062,.063,.058,body,M.plaster,12,8)
  m.tube([.123,.133,0],[.191,.13,0],.028,.002,metal?0xffbe24:0xd43a25,M.metal,6)
  for(const s of [-1,1]){
    m.post(s*.027,-.004,0,.046,.006,brass,M.metal,6)
    m.ellipsoid(.101,.153,.053*s,.019,.019,.009,cream,M.plaster,9,6)
    m.ellipsoid(.105,.153,.06*s,.012,.013,.007,dark,M.plaster,9,6)
    m.ellipsoid(.11,.157,.066*s,.004,.004,.003,cream,M.plain,6,4)
    m.tube([-.064,.081,0],[-.2,.138,s*.036],.036,.016,body,M.plaster,7)
    m.tube([-.018,.091,s*.046],[-.139,.119,s*.057],.043,.003,wing,M.plaster,8)
    m.ellipsoid(-.019,.091,s*.057,.058,.042,.032,wing,M.plaster,10,6)
    for(let i=0;i<3;i++)m.tube([-.057+.021*i,.079,.084*s],[-.076+.021*i,.102,.083*s],.005,.004,cream,M.plaster,5)
  }
  return m
}

function frame(m,metal){
  const paint=metal?0x165555:0x894327,mat=metal?M.metal:M.iroko
  for(const s of [-1,1]){
    const x=s*.425
    m.box(x,.436,0,.081,.873,.12,paint,mat)
    m.box(x,.048,0,.114,.096,.581,dark,M.metal)
    for(const z of [-.224,.224])m.tube([x,.351,0],[x,.067,z],.024,.029,brass,M.metal,7)
    for(const y of [.137,.733])m.box(x,y,0,.093,.037,.134,brass,M.metal)
    m.box(x,.875,0,.111,.094,.582,paint,mat)
    m.box(x,.894,0,.115,.014,.586,brass,M.metal)
    m.box(0,.866,s*.084,.826,.07,.054,paint,mat)
    const [u,h]=dock(s)
    for(const v of [-.05,.121]){
      m.post(u,.922,v,h-.932,.018,brass,M.metal,9)
      for(const d of [-1,1])m.post(u+d*.016,h-.014,v,.033,.005,brass,M.metal,6)
    }
  }
  m.box(0,.218,0,.84,.061,.071,paint,mat)
  m.box(0,.901,-.274,.917,.097,.043,paint,mat)
  m.box(0,.944,-.274,.928,.018,.046,brass,M.metal)
  m.box(0,.963,-.274,.278,.023,.079,paint,mat)
}

function keyboard(m,metal){
  for(const [i,c] of colors.entries()){
    const x=barX(i),d=barDepth(i),low=.353+i*.053
    const pipe=metal?brass:0x9b4726
    m.post(x,low,0,.833-low,.036,pipe,metal?M.metal:M.iroko,11)
    m.post(x,low+.014,0,.021,.039,dark,M.metal,11)
    m.box(x,barTop-.019,0,.085,.033,d,tint(c,.6),M.plaster)
    m.box(x,barTop-.008,0,.083,.016,d-.004,c,metal?M.metal:M.plaster)
    for(const s of [-1,1]){
      m.post(x,.898,s*.084,.019,.018,dark,M.rubber,6)
      const z=s*d*.417
      m.post(x,barTop,z,.004,.009,brass,M.metal,8)
      m.post(x,barTop+.004,z,.002,.004,dark,M.metal,6)
    }
    const ink=i===1 || i===2 || i===4?dark:0xfff9ec
    letters(m,solfa[i],null,null,.073,.047,ink,(u,v)=>[x+u,barTop+.001,-d*.245-v])
  }
}

export function instrument(world,origin,tone){
  const {city}=world,[x,z,a]=origin,metal=tone==='metal'
  const name=metal?'Metalófono':'Xilófono'
  const seat=city.prop('wall',x,z,a,.24,1.04)
  seat.y=walkLevel(city,x,z)
  seat.bars={tone,name}
  city.solid(x,z,.99,.583,a,1.04)
  const base=pose(x,seat.y,z,a)
  const stands=city.instruments??=[]
  stands.push({seat,sticks:[-1,1].map(s=>mul(base,pose(...dock(s))))})
  forecourt(world,origin,({m,y})=>m.at(pose(0,seat.y-y,0),()=>{
    frame(m,metal)
    keyboard(m,metal)
  }),2,134)
  world.movingPart(songbird(new Mesh(680),metal),x,z,47,(_,active)=>{
    const pulse=active?.seat===seat?active.pulse:0
    return mul(base,pose(0,.974,-.274,.173,0,-.286*pulse))
  })
  return {key:metal?'Metalofono':'Xilofono',description:'Tocar el '+name.toLowerCase(),seat,
    access:offset(origin,0,standGap,a),face:offset(origin,-.87,-2.62,a),pitch:.207}
}
