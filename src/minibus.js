import { M } from './mesh.js'
import { mix,pose } from './math.js'
import { letters } from './lettering.js'
import { driverBust } from './fleet.js'
import { sample,patch,curvedLine } from './surface.js'
import { cityShield,indicator,plate,alloy,carbon,rubber } from './auto-parts.js'
import { drivingDesk } from './bus-cabin.js'
import { mini } from './bus-types.js'
import { seated } from './seated.js'

const white=0xf9f8f2,red=0xde1c2a,black=0x101419,glass=0x1d313e
const blue=0x226896,cream=0xfff1de,yellow=0xf0b741,amber=0xffb637
const doors=[[-2.431,-1.201],[3.026,3.954]]
const line=(m,x,y,z,side,w,h,t,c,mat=M.decal)=>letters(m,t,[x,y,z],[0,-side],w,h,c,null,mat)
const writing=(m,x,y,z,sign,w,h,t,c,mat=M.decal)=>letters(m,t,[x,y,z],[sign,0],w,h,c,null,mat)

// Tapered van nose with a separate windscreen, rising waist and painted
// roof cap. The top of the windscreen stays above the driver's eye line.
function bonnet(m,panes,operated){
  const screen=(q,t,depth=0)=>{
    const u=q*2-1
    return [u*mix(.947,.872,t),1.221+t*1.216+.022*u*u,-3.562+.614*t-.06*(1-u*u)-depth]
  }
  const hood=(q,t)=>{
    const u=q*2-1
    return [u*(.957+.023*t),.892+.343*t-.035*u*u+.035*(1-u*u)*Math.sin(t*3.14),
      mix(-4.207+.136*Math.abs(u)**3,-3.639+.092*u*u,t)]
  }
  patch(panes,screen,24,7,glass,M.autoGlass,true)
  patch(m,hood,27,6,white,M.body,true)
  for(const [a,b] of [[0,.057],[.796,1]])patch(m,(u,t)=>screen(u,mix(a,b,t),.008),21,2,black,M.rubber,true)
  patch(m,(q,t)=>{
    const p=hood(q,0)
    return [p[0],mix(.236,p[1],t),p[2]+.018*Math.cos(t*10)]
  },22,6,white,M.body,true)
  m.box(0,.307,-4.143,1.824,.203,.146,white,M.body)
  m.box(0,.231,-4.13,1.383,.086,.146,carbon,M.rubber)
  m.box(0,.351,-4.218,1.104,.097,.012,black,M.rubber)
  for(let i=0;i<9;i++)m.box((i-4)*.117,.35,-4.231,.012,.09,.019,carbon,M.rubber)
  plate(m,0,.369,-4.238,-1,'7284 LKM')
  patch(m,(u,t)=>{
    const x=(u*2-1)*(.435+.134*t)
    return [x,.468+.434*t,-4.233+.067*x*x]
  },16,5,black,M.rubber,true)
  for(let i=0;i<4;i++){
    const r=.431+i*.039
    curvedLine(m,sample(t=>[mix(-r,r,t),.521+.108*i,-4.247+.067*((2*t-1)*r)**2],12),.012,alloy,M.chrome,5)
  }
  m.tube([0,.699,-4.241],[0,.699,-4.269],.148,.148,alloy,M.chrome,17)
  m.tube([0,.699,-4.267],[0,.699,-4.274],.126,.126,black,M.rubber,17)
  // Original three-bar fleet badge.
  for(let i=-1;i<=1;i++)m.tube([-.043+i*.054,.641,-4.28],[.033+i*.054,.759,-4.28],.014,.016,alloy,M.chrome,6)
  for(const s of [-1,1]){
    const face=s===1?1:0
    const light=(q,h,v=0)=>[s*(.563+.354*q),.691+.053*q+(.147+.012*q)*h,-4.207+.03*q+.111*q*q-v]
    patch(m,(q,t)=>light(q,t,.034),8,3,black,M.rubber,s>0)
    curvedLine(m,sample(q=>light(q,.056,.055),8),.013,cream,M.head,6)
    for(const a of [.208,.532,.817]){
      const [x,y,z]=light(a,.581,.06)
      m.ellipsoid(x,y,z,.055,.048,.034,alloy,M.chrome,9,5)
      m.ellipsoid(x,y,z-.017,.039,.037,.026,a>.8?amber:cream,a>.8?indicator(s):M.head,9,5)
    }
    m.ellipsoid(s*.787,.404,-4.163,.086,.048,.039,0x293239,M.rubber,8,4)
    m.ellipsoid(s*.787,.409,-4.184,.057,.032,.03,cream,M.head,8,4)
    // Raised ribs above the wheel arches and bonnet vents.
    curvedLine(m,sample(t=>hood(.5+s*.362,t),7),.009,white,M.body,5)
    for(let i=0;i<4;i++){
      const p=hood(.5+s*.313,.778+i*.039)
      m.box(p[0],p[1]+.01,p[2],.235,.008,.016,carbon,M.rubber)
    }
    patch(m,(q,t)=>{
      const p=hood(face,t)
      return [mix(p[0],s*1.004,q),mix(p[1],.822,q),p[2]+.074*q]
    },5,6,white,M.body,s<0)
    patch(m,(q,t)=>{
      const p=hood(face,0)
      return [mix(p[0],s*1.01,q),mix(.239,.866,t),mix(p[2],-3.634,q)]
    },4,4,white,M.body,s>0)
    const edge=t=>screen(face,t)
    patch(m,(q,t)=>{
      const p=edge(t)
      return [mix(p[0],s*1.013,q),p[1],mix(p[2],p[2]+.146,q)]
    },4,6,white,M.body,s<0)
    patch(panes,(q,t)=>{
      const p=edge(t)
      return [s*1.013,p[1],mix(p[2]+.128,-2.45,q)]
    },4,4,glass,M.autoGlass,s>0)
    curvedLine(m,sample(edge,9),.041,black,M.rubber,7)
    const blade=t=>screen(.5+s*.226+(t-.5)*.352,.083+.054*t,.026)
    curvedLine(m,sample(blade,7),.013,black,M.rubber,5)
    m.tube(screen(.5+s*.154,.017,.041),blade(.384),.011,.013,black,M.rubber,6)
    const x=s*1.234,z=-3.347
    curvedLine(m,[[s*1.002,1.346,z+.228],[x,1.409,z+.093],[x,1.471,z]],.033,black,M.rubber)
    m.box(x,1.634,z,.188,.384,.112,rubber,M.rubber)
    m.box(x,1.635,z+.057,.168,.351,.015,alloy,M.chrome)
    m.box(x,1.576,z-.061,.159,.039,.017,amber,indicator(s))
    if(operated){
      const a=s<0?.25:.75
      m.quad([x-.082,1.461,z+.066],[x+.082,1.461,z+.066],[x+.082,1.808,z+.066],[x-.082,1.808,z+.066],
        0x97a5ad,M.mirror,[a-.057,.991,a+.057,.508])
    }
  }
  m.box(0,2.426,-2.925,1.881,.105,.211,black,M.rubber)
  m.box(0,2.561,-2.878,1.911,.21,.272,red,M.body)
  m.at(pose(0,2.314,-3.091,0,.47),()=>{
    m.box(0,0,0,1.735,.214,.057,black,M.rubber)
    writing(m,0,0,-.038,-1,1.599,.157,'1  CASCO HISTÓRICO',amber,M.signLED)
  })
  m.at(pose(0,1.067,-3.97,0,1.035),()=>{
    writing(m,-.126,0,-.021,-1,.661,.101,'SURBUS',blue)
  })
}

function side(m,panes,s){
  const x=s*1.013
  function section(z0,z1,bottom,top,c,mat=M.body,at=0,d=.054){
    m.box(x+s*at,(top+bottom)*.5,(z0+z1)*.5,d,top-bottom,z1-z0,c,mat)
  }
  for(const [a,b] of s>0?[[-3.602,-2.431],[-1.201,3.026],[3.954,4.157]]:[[-3.602,4.157]]){
    const cabin=a< -2
    section(a,b,.812,1.116,white)
    section(a,b,1.102,1.182,black,M.rubber)
    if(cabin)section(-3.602,-2.427,1.067,1.275,white)
    let last=a
    for(const z of mini.axles){
      if(z<a || z>b)continue
      if(last<z-.427){
        section(last,z-.427,.243,.821,white)
        section(last,z-.417,.321,.396,0xb7b8b2,M.metal,.035,.021)
      }
      // Separate wheel wells leave room for steering lock.
      const arc=t=>[s*1.045,.381+.438*Math.sin(t*Math.PI),z-.426*Math.cos(t*Math.PI)]
      patch(m,(u,t)=>{
        const p=arc(u)
        return [s*1.034,mix(p[1],.839,t),p[2]]
      },18,1,white,M.body,s>0)
      curvedLine(m,sample(arc,22),.027,white,M.body,6)
      curvedLine(m,sample(t=>[s*1.018,.377+.411*Math.sin(t*Math.PI),z-.417*Math.cos(t*Math.PI)],19),.023,rubber,M.rubber,6)
      last=z+.425
    }
    if(last<b){
      section(last,b,.241,.824,white)
      section(last,b,.321,.396,0xb7b8b2,M.metal,.034,.021)
    }
    const start=Math.max(-2.427,a)
    if(start<b){
      section(start,b,2.218,2.413,black,M.rubber)
      const n=Math.ceil((b-start)/1.387)
      const w=(b-start)/n
      for(let j=0;j<n;j++){
        const q=start+j*w
        section(q,q+.051,1.074,2.371,black,M.rubber)
        if(w<.25)continue
        panes.box(x+s*.014,1.691,q+w*.5,.014,1.054,w-.054,glass,M.autoGlass)
        section(q+.03,q+w-.017,2.078,2.107,black,M.rubber,.01)
        section(q+w*.5,q+w*.5+.022,2.061,2.246,carbon,M.metal,.015)
      }
    }
    section(b-.056,b,.87,2.399,black,M.rubber)
  }
  section(-2.469,-2.409,1.193,2.449,black,M.rubber)
  section(-2.94,4.179,2.379,2.588,red)
  section(-2.805,4.127,2.566,2.641,red,M.body,-.023)
  section(-3.061,-2.46,2.232,2.408,black,M.rubber,-.02)
  section(-2.439,-2.384,.578,2.413,white,M.metal)
  section(-2.636,-2.472,1.071,1.128,black,M.rubber,.045,.033)
  m.box(s*1.053,.917,-3.04,.04,.055,.14,amber,indicator(s))
  for(const z of [-2.542,1.137,2.812,4.081])m.box(x+s*.036,.444,z,.024,.044,.091,amber,M.lamp)
  for(const z of [-2.872,4.017])m.box(x+s*.034,2.492,z,.039,.037,.139,z<0?cream:red,M.lamp)
  line(m,s*1.046,2.483,.431,s,2.662,.123,'CIUDAD DE ALMERÍA',white)
  cityShield(m,[s*1.047,.79,s===1?.99:-1.052],[0,-s],1.27)
  line(m,s*1.047,.854,.09,s,1.232,.233,'SURBUS',blue)
  line(m,s*1.047,.643,.088,s,1.264,.081,'TRANSPORTE URBANO',0x444b54)
  line(m,s*1.048,.512,2.766,s,.342,.109,'10452',0x394252)
  if(s<0){
    section(-1.88,-1.621,.572,.811,white,M.metal,.034,.028)
    section(-1.795,-1.779,.608,.762,carbon,M.rubber,.051,.041)
  }else{
    for(const [lo,hi] of doors){
      for(const z of [lo,hi])section(z-.028,z+.028,.24,2.413,black,M.rubber)
      section(lo,hi,2.246,2.395,black,M.rubber)
      m.box(.926,.277,(lo+hi)*.5,.216,.047,hi-lo,yellow,M.metal)
      m.post(.836,.299,lo-.022,2.007,.019,yellow,M.metal,7)
      m.post(.822,.299,hi+.022,2.007,.019,yellow,M.metal,7)
      m.box(1.043,1.236,hi+.119,.027,.175,.102,yellow,M.rubber)
      m.box(1.061,1.236,hi+.119,.014,.083,.061,0x2170b9,M.light)
    }
    section(-.942,.427,1.927,2.203,black,M.rubber,.012)
    line(m,1.063,2.068,-.258,s,1.268,.119,'1  CASCO HISTÓRICO',amber,M.signLED)
  }
}

function end(m,panes){
  m.box(0,.413,4.113,2.071,.41,.201,white,M.body)
  m.box(0,1.073,4.092,2.056,1.033,.209,white,M.body)
  m.box(0,1.409,4.141,1.99,.243,.149,black,M.rubber)
  m.box(0,2.366,4.144,2.022,.181,.143,black,M.rubber)
  m.box(0,2.521,4.127,2.034,.235,.179,red,M.body)
  m.box(0,.277,4.177,1.893,.097,.124,carbon,M.rubber)
  m.box(0,.511,4.203,.853,.236,.069,rubber,M.rubber)
  plate(m,0,.512,4.243,1,'7284 LKM')
  panes.box(0,1.913,4.207,1.792,.819,.015,glass,M.autoGlass)
  m.box(0,2.527,4.221,.734,.073,.017,0x8c1017,M.brake)
  for(const s of [-1,1]){
    m.box(s*.948,1.884,4.154,.158,1.014,.125,black,M.rubber)
    m.box(s*.949,.939,4.192,.156,.892,.053,0x551b21,M.rubber)
    m.box(s*.93,.37,4.22,.136,.051,.039,0xb61223,M.brake)
    for(let i=0;i<5;i++){
      const mat=[M.brake,M.metal,indicator(s),M.brake,M.brake][i]
      m.box(s*.939,.611+i*.151,4.224,.121,.137,.037,i===2?amber:i===1?white:0xd71826,mat)
    }
  }
  m.box(.597,2.121,4.197,.487,.324,.049,black,M.rubber)
  writing(m,.596,2.114,4.234,1,.281,.226,'1',amber,M.signLED)
  writing(m,0,1.404,4.227,1,1.141,.121,'CASCO HISTÓRICO',white)
  cityShield(m,[0,1.12,4.209],[1,0],.987)
  writing(m,-.48,1.127,4.209,1,.644,.159,'SURBUS',blue)
  writing(m,.463,1.124,4.209,1,.572,.162,'ALSA',blue)
  writing(m,.595,.746,4.207,1,.319,.113,'10452',carbon)
  writing(m,0,.829,4.207,1,.821,.096,'ALMERÍA',red)
  m.box(0,2.622,.633,1.972,.101,7.043,red,M.body)
  m.box(0,2.693,.614,1.902,.064,6.818,white,M.metal)
  m.box(0,2.776,2.156,1.344,.128,2.486,white,M.body)
  for(const s of [-1,1]){
    m.tube([s*.294,2.834,1.778],[s*.294,2.854,1.778],.242,.242,carbon,M.rubber,16)
    for(let j=-4;j<=4;j++)m.box(s*.294+j*.044,2.858,1.778,.017,.007,.409,alloy,M.metal)
    for(let j=0;j<7;j++)m.box(s*.361,2.846,2.53+j*.065,.525,.019,.036,carbon,M.rubber)
  }
}

function inside(m,operated){
  m.box(0,.231,.432,1.974,.136,7.289,carbon,M.rubber)
  m.box(0,2.476,.613,1.982,.143,7.072,0xe5e2dc,M.plaster)
  m.box(0,.61,-3.178,1.786,.874,.669,carbon,M.rubber)
  m.box(0,.518,-3.75,1.705,.622,.71,white,M.body)
  for(const s of [-1,1]){
    m.box(s*.71,2.403,.683,.109,.029,6.241,cream,M.lamp)
    m.box(s*.412,2.133,1.307,.033,.044,4.869,yellow,M.metal)
    for(const z of mini.axles)m.box(s*.814,.547,z,.367,.512,.981,carbon,M.rubber)
    for(let j=0;j<7;j++){
      const z=-.639+j*.685
      if(s>0 && j>=5)break
      const aboard=Math.abs(z-mini.axles[1])<.657
      const y=aboard?.929:.729
      const x=s*.669
      m.box(x,y,z,.584,.095,.447,blue,M.cloth)
      m.box(x,y+.296,z+.172,.584,.585,.087,blue,M.cloth)
      m.box(x,y+.599,z+.169,.468,.033,.051,alloy,M.metal)
      if(j%3===0)m.post(s*.383,.312,z+.201,1.84,.017,yellow,M.metal,7)
      if(s<0?j===2||j===5:j===3)seated(m,x,y,z,j+(s>0?5:1))
    }
    m.box(s*.437,.498,3.869,.704,.442,.344,rubber,M.rubber)
  }
  m.box(-.556,.68,-2.327,.64,.349,.517,carbon,M.cloth)
  m.box(-.556,1.021,-2.102,.589,.989,.086,carbon,M.cloth)
  if(!operated)driverBust(m,-.556,1.706,-2.339,4)
  m.at(mini.desk,()=>drivingDesk(m,0,operated))
  m.box(.253,1.271,-1.807,.147,.175,.099,yellow,M.metal)
  m.box(.253,1.291,-1.874,.123,.071,.033,black,M.glass)
}

export function minibus(shell,windows,cabin,operated){
  bonnet(shell,windows,operated)
  for(const s of [-1,1])side(shell,windows,s)
  end(shell,windows)
  inside(cabin,operated)
}

export function microLeaves(m,g,s){
  const z=-s*.304
  for(const v of [0,z*2])m.box(0,1.284,v,.051,1.974,.055,black,M.rubber)
  for(const y of [.394,2.138])m.box(0,y,z,.059,.207,.599,black,M.rubber)
  m.box(-.044,1.082,z,.037,.034,.556,yellow,M.metal)
  m.box(-.026,.659,z,.031,.083,.572,carbon,M.rubber)
  g.box(0,1.263,z,.023,1.601,.567,glass,M.autoGlass)
}
