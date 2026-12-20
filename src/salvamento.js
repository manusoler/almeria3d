import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { seated } from './seated.js'
import { beachBlock } from './paseo-mar.js'
import { flag } from './brisa.js'

const white=0xf5f4ed,cream=0xe6e1d2,slate=0x20333b,bronze=0xad8a68,glass=0x417888
const scarlet=0xdf3126,green=0x3e9b64,gold=0xfccb29,steel=0xa7aeb1

function ring(m,u,y,z){
  const pt=t=>[u+.296*Math.cos(t),y+.296*Math.sin(t),z]
  for(let i=0;i<24;i++)m.tube(pt(i*TAU/24),pt((i+1)*TAU/24),.076,.076,i%6<2?white:0xff591e,M.plaster,8,false)
}

function town(m,x,y,z){
  m.box(x,y,z,.287,.387,.019,0x972d32,M.plaster)
  m.box(x,y,z-.012,.216,.303,.019,white,M.plaster)
  m.box(x,y,z-.023,.052,.319,.018,scarlet,M.plaster)
  m.box(x,y,z-.023,.217,.048,.018,scarlet,M.plaster)
  m.box(x,y+.216,z,.334,.051,.035,gold,M.metal)
  for(const s of [-1,0,1])m.ellipsoid(x+s*.11,y+.271,z,.039,.043,.039,gold,M.metal,6,3)
  letters(m,'ALMERÍA',[x-.936,y+.14,z-.013],[-1,0],1.324,.318,slate)
  letters(m,'CIUDAD',[x-.72,y-.12,z-.013],[-1,0],.829,.212,slate)
}

function tender(m){
  // Inflatable rescue boat with rubber rubbing strip, console and outboard.
  const tube=(p,q,r=.226)=>m.tube(p,q,r,r,0xf8c126,M.plaster,12)
  m.box(0,.419,.038,1.21,.317,2.533,cream,M.plaster)
  m.box(0,.594,.112,1.104,.097,2.609,0x706158,M.rubber)
  for(const s of [-1,1]){
    tube([s*.659,.613,-1.452],[s*.659,.613,.905])
    tube([s*.659,.613,.905],[s*.511,.752,1.312])
    tube([s*.511,.752,1.312],[0,.872,1.603])
    m.tube([s*.874,.612,-1.383],[s*.874,.612,.871],.037,.036,slate,M.rubber,7)
    m.tube([s*.659,.613,-1.451],[s*.659,.613,-1.614],.225,.101,slate,M.rubber,10)
    for(let i=0;i<3;i++)m.box(.672*s,.853,i*.69-.98,.113,.051,.304,slate,M.rubber)
    m.box(s*.414,.286,-.245,.164,.19,2.594,bronze,M.iroko)
    m.box(s*.389,.164,-.203,.266,.263,.083,slate,M.rubber)
  }
  m.box(0,.785,.354,.403,.411,.436,white,M.plaster)
  m.box(0,1.121,.47,.441,.326,.081,glass,M.window)
  m.box(0,.873,-1.29,.386,.632,.374,slate,M.metal)
  m.box(0,1.067,-1.294,.405,.071,.396,scarlet,M.plaster)
}

function rescueStation(zone,u,v,a,label){
  const {m,ground,city,p}=zone
  const pt=(x,z)=>offset([u,v],x,z,a)
  const rect=(x,z,w,d,h)=>zone.rect(...pt(x,z),w,d,h,a)
  const y=ground(u,v-2.27)+.136
  const w=7.682,d=4.125,cx=-1.582
  city.land.beachDeck(...p(u,v),13.3,5.455,.66+a,y+.003,4.162)
  const signZ=-d*.5-.076
  const leg=(x,z,h)=>{
    m.box(x,h*.5-.367,z,.123,h+.734,.124,white,M.metal)
    zone.prop(...pt(x,z),.107,h)
  }
  m.at(pose(u,y,v,a),()=>{
    m.box(0,-.669,0,13.153,1.321,5.403,0xb7afa4,M.plaster)
    m.floor(0,.007,0,13.14,5.396,0xb19c85,M.iroko,[0,0,16,6.1])
    m.box(cx,1.57,0,w,3.126,d,cream,M.plaster)
    rect(cx,0,w,d,3.134)
    for(let j=0;j<20;j++)for(const s of [-1,1]){
      m.box(cx,j*.146+.168,s*(d*.5+.019),w+.043,.137,.049,j%5?white:cream,M.plaster)
    }
    m.box(cx,1.377,signZ,3.579,2.132,.033,cream,M.plaster)
    town(m,cx+.638,2.091,signZ-.03)
    letters(m,'EDIFICIO S.O.S.',[cx,1.433,signZ-.046],[-1,0],2.866,.365,slate)
    letters(m,label,[cx,.949,signZ-.046],[-1,0],3.164,.387,slate)
    m.box(cx-2.789,1.346,signZ,1.238,2.612,.121,white,M.metal)
    m.box(cx-2.789,1.864,signZ-.076,.919,1.161,.036,glass,M.window)
    for(const s of [-1,1]){
      const x=cx+s*w*.5
      m.box(x,1.826,0,.068,1.567,3.429,glass,M.window)
      for(let j=-2;j<=2;j++)m.box(x+s*.058,1.832,j*.792,.108,1.762,.078,white,M.metal)
      m.box(x+s*.217,1.047,0,.529,.144,3.611,white,M.plaster)
    }
    for(let i=-3;i<=3;i++){
      m.box(cx+i*1.011,1.839,d*.5+.091,.978,1.542,.137,glass,M.window)
      m.box(cx+i*1.011,1.837,d*.5+.177,1.002,.051,.055,white,M.metal)
    }
    m.box(cx,2.799,2.245,w+.109,.101,.455,white,M.plaster)
    ring(m,cx+3.161,.646,-2.323)
    ring(m,cx-3.23,.587,2.374)
    for(const x of [-6.25,2.477,6.25])for(const s of [-1,1])leg(x,s*2.39,3.373)
    for(const s of [-1,1])m.box(.197,3.336,s*2.675,14.279,.207,.158,white,M.metal)
    for(let n=-8;n<=8;n++){
      m.box(n*.815+.151,3.448,0,.128,.139,6.572,white,M.metal)
      if(n<8)for(const s of [-1,1]){
        m.box(n*.815+.565,3.572,s*1.21,.776,.079,2.374,0x344c5e,M.window)
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)m.box(-5.547+i*1.522,.493,s*2.599,.054,.913,.056,white,M.metal)
      for(const h of [.347,.647,.938])m.box(-2.436,h,s*2.599,6.436,.053,.056,white,M.metal)
      rect(-2.436,s*2.599,6.436,.066,.969)
    }
    m.at(pose(4.527,0,.093,.017),()=>tender(m))
    rect(4.527,.043,1.792,3.328,1.22)
    const x=-6.791
    m.post(x,-.291,.744,7.838,.061,steel,M.metal,7,.044)
    flag(m,x,7.31,.744,.916,.725,[green])
    m.box(x,5.477,.714,1.047,1.043,.093,white,M.plaster)
    m.box(x,5.477,.714,.221,.837,.103,scarlet,M.plaster)
    m.box(x,5.477,.714,.84,.221,.103,scarlet,M.plaster)
    zone.prop(...pt(x,.744),.091,7.82)
  })
  city.addStep(...p(u,v),13.1,5.358,.66+a,y+.007)
  city.addCeiling(...p(u,v),14.38,6.571,.66+a,y+3.202)
}

export function lookout(zone,u,v,a){
  const {m,prop,at}=zone
  at(u,v,a,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])m.tube([s*.893,-.36,t*.891],[s*.729,3.413,t*.722],.073,.056,white,M.metal)
      m.tube([s*.626,2.517,-.684],[s*.728,-.202,-2.106],.058,.061,white,M.metal)
      m.box(.831*s,2.877,0,.077,.074,1.757,white,M.metal)
      m.tube([s*.851,.153,-.853],[-s*.684,2.294,-.707],.047,.048,white,M.metal,6)
    }
    for(let i=0;i<9;i++)m.box(0,.124+i*.253,-1.917+i*.135,1.289,.111,.276,0xb69471,M.iroko)
    m.box(0,2.232,0,1.86,.159,1.738,white,M.metal)
    m.box(0,2.527,-.029,1.147,.084,.422,white,M.metal)
    m.box(0,2.757,-.281,1.143,.515,.073,white,M.metal)
    m.at(pose(0,2.531,.056,Math.PI),()=>seated(m,0,0,0,2))
    m.box(0,2.819,.859,1.737,.392,.063,scarlet,M.metal)
    letters(m,'SOCORRISTA',[0,2.834,.896],[1,0],1.562,.291,white)
    for(const s of [-1,1])for(const t of [-1,1])m.post(s*.73,2.938,t*.725,1.318,.049,white,M.metal)
    m.box(0,4.21,0,2.17,.128,2.131,0xf9ebe6,M.plaster)
    m.box(0,4.318,0,2.228,.102,2.186,scarlet,M.metal)
    m.post(-.93,.155,.699,5.526,.038,steel,M.metal,6)
    flag(m,-.93,5.534,.699,1.023,.681,[green])
    ring(m,0,1.466,.805)
    for(const d of [-1,1])for(const t of [-1,1])prop(...offset([u,v],.875*d,.885*t,a),.118,3.85)
  })
  zone.rect(...offset([u,v],0,-1.351,a),1.297,1.413,2.2,a)
}

export function cabin(zone,u,v,w,d,a){
  const {m,at}=zone
  at(u,v,a,()=>{
    m.box(0,1.071,0,w,3.33,d,white,M.plaster)
    m.box(0,2.882,0,w+.384,.369,d+.329,white,M.metal)
    for(let s of [-1,1]){
      m.box(0,2.116,s*d*.5,w+.015,.308,.094,0x697984,M.metal)
      const n=Math.floor(w/1.557)
      for(let i=0;i<n;i++){
        const x=(i+.5-n*.5)*w/n
        m.box(x,1.121,s*(d*.5+.066),1.108,2.157,.081,0x9abdb9,M.metal)
        m.box(x,1.505,s*(d*.5+.113),.35,.372,.042,0x155d86,M.plaster)
        letters(m,'WC',[x,1.51,s*(d*.5+.139)],[s,0],.308,.179,white)
      }
      letters(m,'ASEOS',[0,2.538,(d*.5+.011)*s],[s,0],w*.68,.349,0x2d687e)
    }
  })
  zone.rect(u,v,w,d,3.074,a)
}

export function lifeguards(world){
  beachBlock(world,-731,-627,s=>{
    rescueStation(s,-659.2,12.681,-.027,'SAN MIGUEL')
    lookout(s,-686.37,27.772,-.063)
  })
  beachBlock(world,-72,62,s=>{
    rescueStation(s,-10.761,9.685,.003,'EL PALMERAL')
    lookout(s,1.892,22.654,0)
  })
  beachBlock(world,834,930,s=>{
    rescueStation(s,897.451,55.06,.061,'NUEVA ALMERÍA')
    lookout(s,877.313,64.16,.037)
  })
  beachBlock(world,96,143,s=>{
    cabin(s,117.25,10.447,6.076,3.357,0)
    cabin(s,113.341,15.77,6.343,3.551,-Math.PI*.5)
    cabin(s,121.637,15.687,6.277,3.474,Math.PI*.5)
  })
  beachBlock(world,506,552,s=>cabin(s,532.82,15.026,6.264,3.533,.061))
  beachBlock(world,-943,-737,s=>lookout(s,-840.94,28.31,.021))
  beachBlock(world,-459,-228,s=>lookout(s,-367.15,20.009,-.017))
  beachBlock(world,684,757,s=>lookout(s,711.76,47.274,.053))
}
