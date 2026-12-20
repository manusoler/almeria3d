import { letters } from './lettering.js'
import { rollingStock } from './locomotora.js'
import { mul, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { axis, circuit, gauge, radius, rail, track } from './tren.js'

const cream=0xffefcf,metal=0x343b3c,red=0xb34a25,brass=0xc6924a
const oak=0xaa6438,wood=0x75462f,blue=0x214662,green=0x2d5947,stone=0xcfa975
const w=1.532,d=3.046

function rails(m){
  const n=248
  const end=(p,x,y)=>[p.x+x*Math.cos(p.yaw),y,p.z+x*Math.sin(p.yaw)]
  for(let i=0;i<n;i++){
    const p=track(circuit*i/n),q=track(circuit*(i+1)/n)
    m.quad(end(p,-.132,-.021),end(p,.132,-.021),end(q,.132,-.021),end(q,-.132,-.021),
      0x827464,M.dirt,[0,0,.92,.19])
    m.at(pose(p.x,-.016,p.z,p.yaw),()=>m.box(0,0,0,.129,.011,.022,wood,M.iroko))
    for(const x of [-gauge/2,gauge/2]){
      m.quad(end(p,x-.004,0),end(p,x+.004,0),end(q,x+.004,0),end(q,x-.004,0),0xb2b1a3,M.metal)
      m.quad(end(p,x,-.011),end(p,x,0),end(q,x,0),end(q,x,-.011),metal,M.metal)
    }
  }
}

function town(m){
  // Casas escalonadas bajo una alcazaba pequeña, junto al embarcadero.
  m.box(-.033,-.024,-1.79,1.58,.021,1.04,0x378fad,M.plaster)
  for(let i=0;i<15;i++){
    const x=(i%5-2)*.281,z=-1.047+.259*Math.floor(i/5)
    const h=.125+.133*((i*17)%7)/6
    m.box(x,h*.5-.028,z,.242,h,.228,i%3?cream:0xeadaad,M.plaster)
    m.box(x,h-.018,z,.258,.019,.246,i%5?red:oak,M.plaster)
    for(const u of [-.075,.075])m.box(x+u,h-.092,z+.117,.04,.063,.008,green,M.plaster)
    m.box(x,.044,z+.117,.054,.107,.008,wood,M.plaster)
    m.box(x-.122,h-.083,z,.011,.053,.041,green,M.plaster)
  }
  for(const s of [-1,1]){
    m.box(s*.339,.039,-1.573,.018,.137,1.353,metal,M.metal)
    for(let i=0;i<6;i++)m.post(s*.39,-.023,-1.128-.187*i,.152,.014,red,M.metal,6)
  }
  m.box(0,.122,-1.654,.802,.042,.909,wood,M.iroko)
  for(let i=0;i<7;i++)m.box((i-3)*.116,.156,-1.654,.028,.041,.884,metal,M.metal)
  for(let i=0;i<5;i++){
    const x=-.135+.049*i,z=.074+.256*i
    m.ellipsoid(x,.036,z,.717-.059*i,.228+.055*i,.468,stone,M.rock,11,5)
    const h=.45+.069*i
    for(const s of [-1,1]){
      m.box(x+s*.265,h*.5,z,.142,h,.14,0xd18c45,M.plaster)
      for(const u of [-.05,.05])for(const v of [-.05,.05])m.box(x+s*.265+u,h+.021,z+v,.04,.041,.04,stone,M.plaster)
      if(i<4)m.box(x+s*.265+.025,h*.5-.041,z+.131,.069,h,.264,sandstone(i),M.plaster)
    }
    if(i===4 || !i)m.box(x,h*.5-.054,z,.453,h,.079,stone,M.plaster)
  }
}
const sandstone=i=>i%2?0xc5854e:0xd9a778

function bridge(m){
  for(const s of [-1,1]){
    const x=s*.252
    m.box(x,.248,0,.091,.579,.264,stone,M.ashlar)
    const z=s*.134
    for(let i=0;i<12;i++){
      const p=a=>[.207*Math.cos(a),.294+.192*Math.sin(a),z]
      const l=p(i*Math.PI/12),r=p((i+1)*Math.PI/12)
      m.quad(l,r,[r[0],.529,z],[l[0],.529,z],sandstone(i),M.plaster)
      m.tube(l,r,.014,.014,cream,M.plaster,4,false)
    }
  }
  m.box(0,.533,0,.687,.047,.314,stone,M.plaster)
  m.box(0,.601,.131,.663,.095,.044,cream,M.plaster)
  m.box(0,.601,-.131,.663,.095,.044,cream,M.plaster)
}

function scene(m){
  m.box(0,-.061,0,2*w,.063,2*d,0xc3ac78,M.grass)
  rails(m)
  town(m)
  m.at(pose(radius,0,.568),()=>bridge(m))
  for(let j=0;j<3;j++){
    const x=-.591+.418*j
    m.box(x,.093,1.754,.371,.244,.326,cream,M.plaster)
    m.box(x,.22,1.754,.416,.043,.382,red,M.plaster)
    for(const u of [-.101,.101])m.box(x+u,.123,1.921,.069,.096,.008,green,M.plaster)
    m.box(x-.188,.055,1.739,.012,.141,.098,wood,M.plaster)
    for(const z of [1.626,1.867])m.box(x-.188,.151,z,.013,.081,.06,blue,M.plaster)
    m.box(x-.138,.257,1.643,.05,.106,.064,cream,M.plaster)
  }
  for(let i=0;i<19;i++){
    const a=TAU*i/19,x=.798*Math.sin(a),z=2.104*Math.cos(a),h=.201+.069*Math.sin(i*1.35)
    if(z< -1.152 || x>.66 && Math.abs(z-.568)<.346)continue
    m.post(x,-.036,z,.172,.012,wood,M.plaster,6)
    m.ellipsoid(x,h*.644,z,.079,h*.53,.066,green,M.grass,7,4)
  }
  m.box(-.857,.011,0,.214,.077,1.672,cream,M.plaster)
  m.box(-.952,.047,0,.021,.009,1.682,0xffbd3f,M.plaster)
}

export function modelRailway(m,r){
  r.block(axis,0,2*w,2*d,1.277)
  r.block(axis-w-.111,0,.39,.893,1.058)
  m.at(pose(axis,0,0),()=>{
    m.box(0,.428,0,2*w-.185,.867,2*d-.18,wood,M.iroko)
    m.box(0,.837,0,2*w,.171,2*d,oak,M.iroko)
    for(const s of [-1,1]){
      m.box(s*w,.94,0,.079,.161,2*d+.086,wood,M.plaster)
      m.box(s*w,1.034,0,.086,.029,2*d+.078,brass,M.metal)
      m.box(0,.94,s*d,2*w-.016,.161,.079,wood,M.plaster)
      m.box(0,1.034,s*d,2*w-.014,.029,.086,brass,M.metal)
      for(const u of [-1.766,1.766])m.at(pose(w*s,.549,u,-s*Math.PI/2),()=>{
        m.box(0,0,0,1.613,.286,.036,green,M.plaster)
        letters(m,'ALMERÍA',[0,0,.023],[1,0],1.406,.217,cream)
      })
    }
    m.at(pose(-w,.841,0,Math.PI/2),()=>{
      m.box(0,-.019,.133,.724,.191,.326,green,M.plaster)
      m.box(0,.074,.147,.74,.026,.338,brass,M.metal)
      letters(m,'MARCHA',[0,-.021,.312],[1,0],.585,.115,cream)
    })
    m.at(pose(0,rail,0),()=>scene(m))
  })
  const lever=new Mesh(128)
  lever.post(0,0,0,.213,.019,metal,M.metal)
  lever.ellipsoid(0,.201,0,.049,.049,.049,red,M.plaster)
  r.mobiles.push({mesh:lever,motion(time,s,f){
    return mul(f.base,pose(-w-.162,.915-rail,0,Math.PI/2,0,f.lever))
  }})
  rollingStock(r)
}
