import { wingMirror } from './mirrors.js'
import { M, Mesh, STRIDE } from './mesh.js'
import { handle,lineDoor } from './doors.js'
import { clamp, mix, pose, poseF, TAU, mul, mulF, mulLocal, seedAt } from './math.js'
import { curvedLine, interp, patch, rounded, sample } from './surface.js'
import { alloy, carbon, indicator, plate, roadWheel, rollingWheels, rubber, vehicleTint } from './auto-parts.js'
import { lightBox, taxiDoor, cabInterior, tripCounter } from './taxi.js'
import { cargoDoors,cargoSide } from './panelvan.js'
import { classicDetails,smallDetails,vanNose,plateHeight,sportDetails,accent } from './car-styles.js'
import { bodySpec,halfTrack,wheelDesign } from './body-spec.js'
export { bodySpec }

const dark=0x141920,steel=0x7d8992,ivory=0xf5f2e9,tail=0xd51b21
const registry=['9341 LTV','6823 JHL','3231 JTM','8372 LDS','6704 NJJ','3319 HDM',
  '5608 LFK','5877 HCT','2104 MVB','8007 MRK','7512 HDK','5622 NLM','5103 LHV','3802 JWN']

function wheelCut(z,b){
  const g=Math.min(Math.abs(z-b.front),Math.abs(z-b.rear))
  const radius=b.r+.039
  if(g>=radius+.022)return .182
  if(g>radius)return mix(b.r,.182,(g-radius)/.022)
  return b.r+Math.sqrt(Math.max(0,radius*radius-g*g))
}

// A ring of sections carries the bonnet, wheel arch cuts, shoulder line
// and sculpted lower doors. Split it at each arch to avoid tall needles.
function* buildBody(m,glass,b,color,style){
  const {w,n,r,front,rear,a,b:end,belt,tall,type,axles,hinge,split,jamb}=b
  const glassZ=Math.max(a,-1.18)
  const leading=b.van?.859:tall?.81:type===2?.693:.71,back=belt+(tall?.04:.066)
  const profile=[
    [-n,w*.786,leading-.031],[-n+.073,w*.93,leading+.044],
    [-n+.291,w*.994,leading+.101],[front,w,belt-.047],
    [glassZ,w*.989,belt],[.108,w*.981,belt+.006],
    [rear,w,belt+.049],[Math.min(n-.126,Math.max(end,rear+.19)),w*.99,back],
    [n-.109,w*.935,back-.032],[n,w*.832,back-.074]
  ]
  const width=z=>interp(profile,z,1),height=z=>interp(profile,z,2)
  accent(m,b,height,width,color)
  function skin(z,t,s){
    const y=mix(height(z)-.056,wheelCut(z,b),t)
    const flare=Math.exp(-((z-front)**2)*7)+Math.exp(-((z-rear)**2)*7)
    const waist=.023*Math.sin(t*5.53)-.017*t+.027*Math.exp(-((t-.882)**2)*118)
    return [s*(width(z)+waist+.024*t*flare),y,z]
  }
  for(const s of [-1,1]){
    for(const [lo,hi] of [[-n,a],[end,n]])patch(m,(u,v)=>{
      const z=mix(lo,hi,u),h=height(z)
      return [s*width(z)*.862*v,h+(.033-.012*(z>0))*(1-v*v)-.006*Math.exp(-((v-.67)**2)*378),z]
    },lo<0?14:6,8,color,M.body,s<0)
    const doors=b.openings?.[s]
    const gap=r+.061
    const rails=doors?[[-n,hinge,m],[hinge,split,doors.front],[split,jamb,doors.rear],[jamb,n,m]]:[[-n,n,m]]
    for(const [lo,hi,panel] of rails)patch(panel,(u,v)=>{
      const z=mix(lo,hi,u)
      return [s*width(z)*(.862+.138*Math.sin(v*Math.PI*.5)),height(z)-.056*(1-Math.cos(v*Math.PI*.5)),z]
    },doors?17:58,4,color,M.body,s<0)
    yield
    const cuts=[-n,front-gap,hinge,jamb,rear+gap,n]
    const outside=(z,t)=>skin(z,t,s)
    const opening=z=>[s*w*.87,belt-.009+.06*(z-a)/(end-a),z]
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i]
      if(doors && i===3){
        for(const [l,h,panel] of [[lo,split,doors.front],[split,hi,doors.rear]]){
          patch(panel,(u,t)=>skin(mix(l,h,u),t,s),14,7,color,M.body,s<0,(_,t)=>1-.42*t*t*t)
          lineDoor(panel,s,l,h,w,outside,opening,color)
        }
      }else patch(m,(u,t)=>skin(mix(lo,hi,u),t,s),i%2?(i===3?18:9):34,7,color,M.body,s<0,(_,t)=>1-.42*t*t*t)
    }
    for(const zc of axles) {
      // Inner fender, lip and a dark wheelhouse under the sheet metal.
      const contour=(t,v,d)=>{
        const h=t*Math.PI,z=zc+(r+.044+.019*v)*Math.cos(h)
        return [s*(width(z)+d),r+(r+.046+.022*v)*Math.sin(h),z]
      }
      patch(m,(u,v)=>contour(u,v,.023-.008*v),21,1,tall?carbon:color,tall?M.rubber:M.body,s<0)
      patch(m,(u,v)=>contour(u,-.28,.022-.281*v),23,1,dark,M.rubber,s>0)
      m.tube([s*(w-.327),r,zc],[s*(w-.252),r,zc],r+.048,r+.048,dark,M.rubber,16)
    }
    const u=hinge+.022,v=jamb-.028
    m.box(s*(w-.032),.185,(u+v)*.5,.108,.074,v-u,tall?carbon:color,tall?M.rubber:M.body)
    m.box(s*w,.237,(u+v)*.5,.019,.016,v-u,alloy,M.metal,false)
    for(const [z,panel] of [[hinge,doors?.front],[split,doors?.front],[jamb,doors?.rear]]){
      if(z===jamb && (b.coupe || b.van))continue
      const ps=sample(t=>{const p=skin(z,t,s);p[0]+=s*.003;return p},12)
      curvedLine(panel||m,ps,.0034,carbon,M.rubber,4)
    }
    handle(doors?.front||m,s,outside,split-.149,type===0?alloy:color,M.body,!!doors)
    if(!b.coupe && !b.van)handle(doors?.rear||m,s,outside,jamb-.154,type===0?alloy:color,M.body,!!doors)
    if(b.van || b.coupe){
      const c=b.van?carbon:type===7?0xf9eedb:0x9e2f20
      for(const [l,h,panel] of [[hinge,split,doors?.front],[split,jamb,doors?.rear]]){
        patch(panel||m,(u,v)=>{
          const z=mix(l,h,u),y=(b.van?.495:.328)+(v-.5)*(b.van?.097:.037)
          const t=(height(z)-.056-y)/(height(z)-.238)
          const p=skin(z,t,s)
          return [p[0]+s*.005,y,z]
        },13,3,c,b.van?M.rubber:M.body,s>0)
      }
    }
    if(b.taxi){
      const surface=(z,h)=>{
        const t=clamp((height(z)-.056-h)/(height(z)-.238),0,1)
        const p=skin(z,t,s)
        return [p[0]+s*.012,h,z]
      }
      taxiDoor(doors?.front||m,s,surface,u+.001,.137,belt-.079,.243,true,b.licence)
    }
    yield
  }
  m.box(0,.202,0,w*1.474,.167,n*1.916,dark,M.rubber)
  for(const s of [-1,1]){
    const z=s*n
    m.box(0,.207,z*.944,w*1.617,.099,.272,dark,M.rubber)
    patch(m,(u,t)=>{
      const x=u*2-1,q=Math.abs(x)
      const [edge,h]=skin(z,t,1)
      // Tuck the valance in under the bumper. Its outermost vertices
      // meet the side skin at exactly the same seven cross-sections.
      return [x*edge,h,z+s*(1-q*q)*(.042+.024*Math.sin(t*5.96))]
    },24,7,color,M.body,s>0,(_,t)=>1-.47*t*t)
    patch(m,(u,v)=>{
      const x=u*2-1,q=Math.abs(x)
      const y=height(z)+.033*(1-q*q)-.007*(s>0?1:0)
      return [x*(width(z)*mix(.862,1,v)),mix(y,height(z)-.056,v),z+s*.042*v*(1-q*q)]
    },16,2,color,M.body,s>0)
    for(const dir of [-1,1]){
      const arc=t=>[dir*width(z)*(.862+.138*Math.sin(t*Math.PI*.5)),height(z)-.056*(1-Math.cos(t*Math.PI*.5)),z]
      for(let j=0;j<4;j++)m.tri(arc(j/4),arc((j+1)/4),[dir*width(z)*.862,height(z)-.056,z],color,M.body,[0,0,s])
    }
  }
  yield
  cabin(m,glass,b,color,style)
  yield
  bumpers(m,b,style,color)
}


function cabin(m,windows,b,color,style){
  const {w,a,b:end,c,d,y,belt,tall,taxi,type}=b
  const shoulder=w*.868,top=w*b.roof
  const glass=0x20323f,head=y-.037
  // The windscreens bow outwards. A single shared boundary carries
  // the glass, A-pillars, weatherstrips and the edge of the roof.
  const wind=(f,u,t)=>{
    const x=2*u-1,q=1-x*x
    const l=f>0?end:a,r=f>0?d:c
    return [x*mix(shoulder,top,t),mix(belt+(f>0?.051:-.009)+.026*q,head+.031*q,t),
      mix(l,r,t)+f*.051*Math.sin(t*Math.PI)*q]
  }
  for(const s of [-1,1]){
    if(s>0 && b.van)cargoDoors(m,b,wind,color)
    else patch(windows,(u,t)=>wind(s,u,t),12,5,glass,M.autoGlass,s<0)
    for(const v of [0,1]) {
      const strip=sample(t=>wind(s,t,v),10)
      curvedLine(m,strip,.023,rubber,M.rubber,5)
    }
    for(const u of [0,1]){
      const left=wind(s,u,0),right=wind(s,u,1)
      m.tube(left,right,s>0?.069:.041,s>0?.074:.039,color,M.body,8)
    }
    const side=(u,t,extra=0)=>[
      s*(mix(shoulder,top,t)+.018*Math.sin(Math.PI*t)+extra),
      mix(mix(belt-.009,belt+.051,u),head,t),
      mix(mix(a,end,u),mix(c,d,u),t)
    ]
    const leaf=b.openings?.[s]
    if(b.van)cargoSide(m,leaf?leaf.frontPane:windows,b,s,side,color)
    else if(leaf){
      const section=(z,t)=>(z-mix(a,c,t))/(mix(end,d,t)-mix(a,c,t))
      for(const [lo,hi,pane] of [[-4,b.split,leaf.frontPane],[b.split,.954,leaf.rearPane],[.954,4,windows]]){
        patch(pane,(u,t)=>side(mix(clamp(section(lo,t),0,1),clamp(section(hi,t),0,1),u),t),7,4,0x182937,M.autoGlass,s>0)
      }
    }else patch(windows,(u,t)=>side(u,t),9,4,0x182937,M.autoGlass,s>0)
    const strut=(l0,r0,l1,r1,t0,t1,mat,coat,thick=.009)=>{
      patch(m,(i,j)=>{
        const t=mix(t0,t1,j)
        return side(mix(mix(l0,l1,t),mix(r0,r1,t),i),t,thick)
      },3,4,coat,mat,s>0)
    }
    strut(0,.044,0,.071,0,1,M.body,color)
    if(!b.van){
      const midL=((b.coupe?.388:.113)-a)/(end-a),midH=((b.coupe?.445:.126)-c)/(d-c)
      strut(midL-.028,midL+.029,midH-.038,midH+.043,0,1,M.rubber,dark)
      strut(midL-.005,midL+.004,midH-.005,midH+.004,0,1,M.metal,steel,.016)
      if(!b.coupe && !b.classic)strut(tall?.887:.81,tall?.904:.833,tall?.892:.823,tall?.921:.86,0,1,M.rubber,carbon)
      strut(tall?.937:.9,1,tall?.93:.854,1,0,1,M.body,color)
    }
    strut(0,1,0,1,-.005,.047,M.metal,alloy,.015)
    strut(0,1,0,1,.933,1.016,M.rubber,rubber,.014)
    if(tall && !b.van || type===11){
      const x=s*top*.838
      for(const z of [c+.216,d-.32])m.box(x,y+.045,z,.069,.096,.212,rubber,M.rubber)
      m.tube([x,y+.105,c+.114],[x,y+.105,d-.231],.031,.033,alloy,M.metal,6)
    }
    if(leaf)leaf.front.at(pose(s*(w-.901),b.lift||0,0),()=>wingMirror(leaf.front,s))
    else stockMirror(m,b,s,shoulder,color)
    const blade=t=>{
      const x=.49+s*.232
      const p=wind(-1,x+.214*(t-.46),.065+.106*t)
      p[2]-=.019
      return p
    }
    curvedLine(m,sample(blade,5),.008,dark,M.rubber,4)
  }
  function stockMirror(m,b,s,shoulder,color){
    const mx=s*(w+.062),my=belt+.084,mz=a+.313
    m.tube([s*(shoulder-.034),belt+.044,mz+.054],[mx,my-.043,mz],.052,.029,carbon,M.rubber,6)
    m.ellipsoid(mx,my,mz,.123,.07,.084,color,M.body,10,5)
    m.ellipsoid(mx,my,mz+.049,.114,.064,.043,dark,M.rubber,10,4)
    m.ellipsoid(mx,my,mz+.082,.104,.057,.022,0xd3dbdf,M.chrome,10,5)
    m.box(mx+s*.049,my-.006,mz-.073,.101,.017,.024,0xef9946,indicator(s))
  }
  patch(m,(u,t)=>{
    const q=2*u-1
    return [q*top*(1+.024*Math.sin(t*Math.PI)),head+(.031+.027*Math.sin(t*Math.PI))*(1-q*q),mix(c,d,t)]
  },12,8,b.roofColor??color,M.body,true)
  m.box(0,y-.059,(c+d)*.5,top*1.94,.035,d-c,carbon,M.cloth)
  if(style===4||style===5||style===11){
    m.box(0,y+.016,(c+d)*.5-.069,top*1.392,.026,(d-c)*.542,dark,M.rubber)
    m.floor(0,y+.031,(c+d)*.5-.069,top*1.341,(d-c)*.512,0x283647,M.glass)
  }
  if(taxi){
    lightBox(m,y+.023,b.occupied)
    if(b.occupied||b.openings)cabInterior(m,b.licence,!!b.openings)
  }
  if(!b.classic && (tall || type>=2)) {
    m.box(0,head+.004,d+.061,top*1.97,.071,.18,color,M.body)
    m.box(0,head-.008,d+.155,.441,.024,.021,tail,M.brake)
  }
  const antenna=[0,y+.013,d-.206]
  m.tube(antenna,[0,y+.153,d-.035],.021,.009,dark,M.rubber,6)
  // Soft dashboard and head restraints remain visible through the glass.
  if(b.openings && !taxi)m.at(pose(0,b.lift,0),()=>cabInterior(m,null,true,b))
  if(b.van)m.box(0,1.3,.267,1.52,1.128,.058,carbon,M.cloth)
  if(!b.openings)m.box(0,belt-.131,(end+a)/2,shoulder*2.097,.187,end-a,carbon,M.cloth)
  else{
    m.box(0,.255,.044,1.688,.101,2.638,0x1b1d21,M.cloth)
    m.box(0,.426,.203,.212,.211,1.412,0x212329,M.rubber)
    for(const s of [-1,1]){
      m.box(s*.376,.404+(b.lift||0),.048,.566,.166,.496,carbon,M.cloth)
      m.box(s*.375,.413,.787,.572,.164,.361,carbon,M.cloth)
    }
  }
  m.box(0,belt-.043,a+.287,shoulder*1.937,.137,.508,dark,M.rubber)
  for(const s of [-1,1]){
    m.box(s*.374,belt-.061,.311,.527,.463,.184,0x343840,M.cloth)
    m.ellipsoid(s*.374,belt+.221,.336,.142,.118,.087,carbon,M.cloth,9,5)
    if(b.van)continue
    m.box(s*.381,belt-.077,d-.128,.539,.429,.169,carbon,M.cloth)
    m.ellipsoid(s*.381,belt+.141,d-.13,.129,.114,.092,carbon,M.cloth,8,4)
  }
  if(b.openings)return
  const steering=t=>[-.385+.176*Math.cos(t),belt+.168*Math.sin(t),a+.648-.044*Math.sin(t)]
  curvedLine(m,sample(t=>steering(t*TAU),12),.018,dark,M.rubber,5)
  m.tube([-.378,belt-.143,a+.33],[-.385,belt,a+.648],.054,.068,carbon,M.rubber,7)
  m.box(0,head-.089,c+.083,.244,.079,.049,carbon,M.rubber)
}

export function roadParts(style,occupied,color=ivory,lift=0){
  const b=bodySpec(style),body=new Mesh(7342),glass=new Mesh()
  const door=()=>({front:new Mesh(),rear:new Mesh(),frontPane:new Mesh(),rearPane:new Mesh()})
  b.occupied=occupied
  b.lift=lift
  b.privateCar=!b.taxi
  b.openings={[-1]:door(),1:door()}
  for(const _ of buildBody(body,glass,b,color,style)){}
  return {body,glass,openings:b.openings}
}

export function driverBust(m,x,eye,z,style=0){
  const tone=[0xce946b,0xe6b18e,0x955e47,0xd19778][style%4]
  const shirt=[0x3f647a,0xe4e1d4,0x684d3f,0x4a5565][style%4]
  m.ellipsoid(x,eye-.298,z,.224,.24,.122,shirt,M.cloth,9,6)
  m.post(x,eye-.14,z,.159,.059,tone,M.cloth,7)
  m.ellipsoid(x,eye-.005,z-.014,.09,.122,.103,tone,M.cloth,10,6)
  m.ellipsoid(x,eye+.051,z,.094,.084,.103,style%3?0x37291e:0x171516,M.cloth,9,5)
  m.box(x,eye+.012,z-.109,.156,.036,.03,dark,M.glass)
  for(const s of [-1,1]){
    const shoulder=[x+s*.173,eye-.217,z]
    const elbow=[x+s*.237,eye-.379,z-.195]
    const hand=[x+s*.159,eye-.276,z-.439]
    m.tube(shoulder,elbow,.069,.045,shirt,M.cloth,6)
    m.tube(elbow,hand,.044,.032,tone,M.cloth,6)
    m.ellipsoid(...hand,.038,.045,.045,tone,M.cloth,7,4)
  }
  m.tube([x-.184,eye-.171,z-.073],[x+.144,eye-.485,z-.12],.021,.021,rubber,M.cloth,4)
}

function bumpers(m,b,style,color){
  const {w,n,belt,type,taxi,tall}=b
  const headY=tall?.672:.594, rearY=belt-.173,black=0x101419
  const front=plateHeight(b,true),back=plateHeight(b,false)
  if(b.openings || taxi){
    plate(m,0,front,-n-(b.classic?.123:b.van?.108:.083),-1,registry[style])
    plate(m,0,back,n+(b.van?.076:.061),1,registry[style],taxi)
  }
  if(b.classic)return classicDetails(m,b)
  if(type===2 || type===7)return smallDetails(m,b,color)
  if(b.van)return vanNose(m,b)
  if(type===0 || type===9 || type===10)return sportDetails(m,b,color)
  const span=tall?.594:.473
  const grille=(u,t,extra)=>{
    const x=(u-.5)*2
    return [x*mix(span+.046,span-.074,t),mix(.287,headY+.037,t),
      -n-.061+.034*x*x-extra]
  }
  patch(m,(u,t)=>grille(u,t,0),9,2,black,M.rubber)
  for(const t of [0,.974])curvedLine(m,sample(u=>grille(u,t,.006),8),.013,alloy,M.chrome,5)
  for(let i=1;i<6;i++)curvedLine(m,sample(u=>grille(u,i/6,.004),5),.008,0x353942,M.metal,4)
  for(const s of [-1,1]){
    const window=(u,t,d=0)=>{
      const x=w*(mix(tall?.47:.412,.989,u)+.018*(t-.5))
      const h=headY-.064+.024*u+.115*u**4
      const z=-(n+.057)+.035*u+.165*u**6
      return [s*x,h+t*(tall?.158:.126)*(1-.29*u**5),z-d]
    }
    patch(m,(u,v)=>window(u,v),16,4,dark,M.metal)
    for(const t of [0,1]){
      patch(m,(u,v)=>window(u,t,.001-v*.098),14,1,color,M.body)
      curvedLine(m,sample(i=>window(i,t,.002),14),.009,carbon,M.rubber,5)
    }
    for(const i of [0,1]){
      const [x,y,z]=window(.217+i*.343,.532,.003)
      m.ellipsoid(x,y,z,.069,.049,.027,alloy,M.chrome,10,5)
      m.ellipsoid(x,y,z-.023,.052,.036,.023,0xe5f1fc,M.head,10,5)
      m.ellipsoid(x,y,z-.043,.021,.022,.008,ivory,M.head,8,4)
    }
    curvedLine(m,sample(i=>window(i,.081+.48*i**7,.022),14),.012,0xe7fbff,M.head,5)
    curvedLine(m,sample(i=>window(.689+i*.294,.853,.026),7),.012,0xf59331,indicator(s),6)
    const mx=w*.72*s
    m.box(mx,.351,-n-.004,.241,.15,.062,rubber,M.rubber)
    for(let i=-1;i<2;i++)m.box(mx,.342+.037*i,-n-.041,.224,.011,.029,carbon,M.metal)
    m.ellipsoid(mx,.336,-n-.053,.053,.044,.027,steel,M.chrome,8,4)
    m.box(mx,.424,-n-.035,.267,.015,.033,alloy,M.chrome)
    const lamp=(u,t,v=0)=>{
      const x=s*w*(.41+u*.554),a=rearY+.055*u
      return [x,a+.114*t,n+.052-.018*u-.076*u**6+v]
    }
    patch(m,(u,t)=>lamp(u,t,.004),7,3,0x780e17,M.metal)
    for(const i of [.146,.877])curvedLine(m,sample(t=>lamp(t,i,.016),8),.016,0xe52130,M.brake,5)
    curvedLine(m,sample(t=>lamp(.01+t*.257,.524,.021),5),.016,ivory,M.reverse,5)
    curvedLine(m,sample(t=>lamp(.328+t*.507,.514,.014),6),.016,0xff9638,indicator(s),5)
    m.box(s*w*.716,.311,n+.023,.177,.034,.033,tail,M.metal)
    m.tube([s*.546,.221,n-.139],[s*.546,.221,n+.027],.064,.057,alloy,M.chrome,12)
    m.tube([s*.546,.221,n+.027],[s*.546,.221,n+.029],.047,.048,black,M.rubber,12)
  }
  m.box(0,.274,n+.022,1.251,.128,.082,rubber,M.rubber)
  m.box(0,.332,n+.068,.948,.018,.032,steel,M.metal)
  m.box(0,headY+.003,-n-.06,.127,.067,.033,alloy,M.chrome)
  m.box(0,headY+.005,-n-.081,.067,.036,.012,0x202a33,M.metal)
  m.box(0,belt-.19,n+.045,.286,.023,.051,alloy,M.chrome)
}

const alphabet='BCDFGHJKLMNPRSTVWXYZ'
// Use a limited, shared pool of fictional registrations so that two
// identical cars in adjacent bays can still be distinguished up close.
export function registration(v,parked=false){
  const n=parked?seedAt(v.x*8,v.z*8):((v.id??v.style??0)+1)*6719
  const key=(Math.abs(n)*37)%509
  let code=key*1597+116
  const str=String(code%10000).padStart(4,'0')
  let suffix=''
  for(let i=0;i<3;i++){
    suffix+=alphabet[code%20]
    code=Math.floor(code/20)
  }
  return str+' '+suffix
}
const perRenderer=new WeakMap()
// Ocho metros de margen son unos 16 dibujos a 54 km/h y 30 fps.
const advance=8
export function fleet(renderer) {
  let bank=perRenderer.get(renderer)
  if(!bank){bank=new Fleet(renderer);perRenderer.set(renderer,bank)}
  return bank
}

function draft(style,color,occupied,previous=null){
  const b=bodySpec(style),m=previous?.m??new Mesh(6800),glass=previous?.glass??new Mesh(512)
  if(previous){m.clear();glass.clear()}
  b.occupied=occupied
  return {style,color,b,m,glass,work:buildBody(m,glass,b,b.taxi?ivory:color,style)}
}

class Fleet {
  constructor(renderer){
    this.r=renderer
    this.models=[]
    this.tyres=new Map()
    this.trip={}
    this.numbers=new Map()
    this.discard()
  }
  discard(){
    this.draft=null
    this.next=-1
    this.paint=0
    this.gap=advance
  }
  // El tráfico y los aparcamientos comparten el mismo turno. Solo guardar
  // el modelo y la pintura, sin retener vehículos ni calles del mapa.
  approach(style,color,gap){
    if(gap>=this.gap || this.models[style])return
    this.gap=gap
    this.next=style
    this.paint=color
  }
  // Una sola carrocería en preparación. Hasta que se vea de cerca no
  // subir nada al motor ni preparar ruedas, matrícula o conductor.
  prime(spare){
    const style=this.next,color=this.paint
    this.next=-1
    this.gap=advance
    if(!spare || style<0 || this.models[style])return
    if(this.draft?.style!==style || this.draft.color!==color)this.draft=draft(style,color,false,this.draft)
    const plan=this.draft
    if(plan.work?.next().done)plan.work=null
  }
  load(style,color,occupied=false){
    const index=style+(occupied?16:0)
    if(this.models[index])return this.models[index]
    // Un giro de cámara, una foto o el tráfico pueden necesitar el mismo
    // modelo antes de que terminemos. Completarlo en ese mismo dibujo.
    const ready=!occupied && this.draft?.style===style && this.draft.color===color
    const {b,m,glass,work}=ready?this.draft:draft(style,color,occupied)
    if(ready)this.draft=null
    if(work)for(const _ of work){}
    const driver=new Mesh()
    driverBust(driver,-.378,b.belt+.269,-.037,style)
    const design=wheelDesign(style)
    const key=b.r+'-'+design
    if(!this.tyres.has(key))this.tyres.set(key,this.r.upload(roadWheel(b.r,b.tyreWidth,design)))
    const model={body:this.r.upload(m),spec:b,pane:this.r.upload(glass),driver:this.r.upload(driver),wheels:this.tyres.get(key)}
    // A parked car has no running lights, including after sunset.
    for(let i=15;i<m.n*STRIDE;i+=STRIDE){
      const lamp=m.bytes[i]
      if(lamp===M.head || lamp===M.brake || lamp===M.reverse || lamp===M.blinkerL || lamp===M.blinkerR)m.bytes[i]=M.metal
    }
    model.parked=this.r.upload(m)
    this.models[index]=model
    return model
  }
  draw(items,v,transform,color,parked=false) {
    const style=v.modelId??(parked?v.variant:v.style)
    const model=this.load(style,color,!!v.hire),b=model.spec
    const flags=parked?{parked:true,cast:true,box:v.box}:{vehicle:v,cast:true}
    // Las listas de coches aparcados pueden durar más de un fotograma:
    // solo los que circulan usan la reserva.
    const base=parked?transform:mulF(transform,poseF(0,0,0,0,v.dive||0,v.lean||0))
    // Los que se han detenido en doble fila dejan los cuatro
    // intermitentes puestos, aunque se desactive la circulación.
    const apagado=parked && !v.hazards
    items.push({...flags,mesh:apagado?model.parked:model.body,model:base,tint:apagado?undefined:vehicleTint(v)})
    if(!b.taxi){
      const code=registration(v,parked)
      if(!this.numbers.has(code)){
        const m=new Mesh(320)
        plate(m,0,0,0,1,code)
        this.numbers.set(code,this.r.upload(m))
      }
      const mesh=this.numbers.get(code)
      for(const s of [-1,1]){
        const gap=s<0?(b.classic?.123:b.van?.108:.083):b.van?.076:.061
        const y=plateHeight(b,s<0),z=s*(b.n+gap),giro=s>0?0:Math.PI
        items.push({...flags,mesh,model:parked?mul(base,pose(0,y,z,giro)):mulLocal(base,poseF(0,y,z,giro)),cast:false})
      }
    }
    if(v.hire)items.push({mesh:tripCounter(this.r,v,this.trip),model:base})
    if(!parked)items.push({...flags,mesh:model.driver,model:base,cast:false})
    rollingWheels(items,v,transform,model.wheels,b.axles,halfTrack(b,true),b.r,flags)
    items.push({...flags,mesh:model.pane,model:base,blend:true,cast:false})
  }
}
