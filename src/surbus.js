import { drivingDesk, informationDisplay } from './bus-cabin.js'
import { M, Mesh } from './mesh.js'
import { clamp, mix, mul, offset, pose, TAU } from './math.js'
import { curvedLine, patch, sample } from './surface.js'
import { letters } from './lettering.js'
import { cityShield, indicator, plate, roadWheel, rollingWheels, rubber, alloy, carbon, vehicleTint } from './auto-parts.js'
import { microLeaves,minibus } from './minibus.js'
import { seated } from './seated.js'
import { driverBust } from './fleet.js'

const stone=0xf5f2eb,red=0xe22b29,black=0x12161a,glass=0x182433,steel=0x687278
const blue=0x1665a7,yellow=0xf0bd3a,white=0xf8f8f3,orange=0xff952d
const w=1.264,r=.465,step=.33
import { articulated, design, electric, mini, trailer, pivot, tow } from './bus-types.js'
export { articulated, electric, mini, trailer }
export function trailerPose(bus){
  const yaw=bus.yaw+clamp(bus.busAngle||0,-.719,.719)
  const hitch=offset([bus.x,bus.z],0,pivot,bus.yaw)
  const [x,z]=offset(hitch,0,tow,yaw)
  return {x,z,yaw}
}
const directions=(m,f,x,y,z,width,height,text,c=white,mat=M.decal)=>
  letters(m,text,[x,y,z],f==='front'?[-1,0]:f==='rear'?[1,0]:[0,-f],width,height,c,null,mat)

function emblem(m,s,y,z) {
  // Accessible entrance marker on the glass next to the central door.
  const x=s*(w+.025)
  m.tube([x,y,z],[x+.009*s,y,z],.085,.085,blue,M.plain,14)
  const p=(u,v)=>[x+.012*s,y+v,z-s*u]
  const bar=(a,b)=>m.tube(a,b,.006,.006,white,M.plain,4,false)
  const wheel=sample(t=>p(-.016+.037*Math.cos(.09+5.23*t),-.023-.037*Math.sin(.09+5.23*t)),10)
  curvedLine(m,wheel,.006,white,M.plain,4)
  m.ellipsoid(...p(-.022,.052),.009,.013,.013,white,M.plain,6,3)
  bar(p(-.024,.033),p(-.015,-.013))
  bar(p(-.015,-.013),p(.024,-.013))
  bar(p(.024,-.013),p(.051,-.049))
  bar(p(-.017,.014),p(.013,.014))
}

function flank(m,windows,b,s) {
  const x=w*s,front=b.start,back=b.end,first=b!==trailer,last=b!==articulated
  const lo=front+(first?.219:0),hi=back-(last?.211:0)
  const doors=s>0?b.doors:[]
  const cuts=[lo,hi]
  for(const z of b.axles)cuts.push(z-.566,z+.566)
  for(const z of doors)cuts.push(z-.676,z+.676)
  for(const z of [1.459,1.93])if(z>lo && z<hi)cuts.push(z)
  cuts.sort((p,q)=>p-q)
  const panel=(a,d,y,h,c,mat=M.body,depth=0)=>{
    const u=x+depth*s
    m.quad([u,y,a],[u,y,d],[u,y+h,d],[u,y+h,a],c,mat,undefined,[s,0,0])
  }
  const redEnd=b===trailer?-.979:b===articulated?-1.789:-1.415
  const whiteEnd=b===electric?3.645:b===trailer?2.104:100
  const colorAt=z=>z<redEnd?stone:z<whiteEnd?red:b===electric?red:stone
  // Fixed glazing is cut around moving door leaves. There is a genuine
  // gap under each arch, including on the trailing half of the 18 m bus.
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],d=cuts[i],z=(a+d)*.5
    if(doors.some(v=>Math.abs(v-z)<.675))continue
    const wheel=b.axles.find(v=>Math.abs(v-z)<.565)
    const coat=colorAt(z)
    const stripe=bound=>{
      const aa=clamp(bound-.29,a,d),bb=clamp(bound+.33,a,d)
      if(aa===bb)return false
      const upper=1.255,bottom=.233
      const left=colorAt(bound-.5),right=colorAt(bound+.5)
      const p=(z,h)=>[x,h,z]
      m.quad(p(a,bottom),p(aa,bottom),p(bb,upper),p(a,upper),left,M.body,undefined,[s,0,0])
      m.quad(p(aa,bottom),p(d,bottom),p(d,upper),p(bb,upper),right,M.body,undefined,[s,0,0])
      return true
    }
    if(wheel!=null){
      const shape=(u,t)=>{
        const z=mix(a,d,u),v=Math.abs(z-wheel)
        const y=v>.54?.47-(v-.54)*8.71:.47+.527*Math.sqrt(1-(v/.54)**2)
        return [x,mix(y,1.255,t),z]
      }
      patch(m,shape,34,2,coat,M.body,s>0)
      const edge=(u,t)=>[s*(w+.012+.008*t),.463+Math.sin(u*Math.PI)*(.543+.032*t),wheel+Math.cos(u*Math.PI)*(.547+.042*t)]
      patch(m,edge,24,1,coat,M.body)
      patch(m,(u,t)=>{
        const p=edge(u,0)
        p[0]-=s*.312*t
        return p
      },22,1,rubber,M.rubber)
      m.tube([s*.722,r,wheel],[s*.998,r,wheel],.544,.539,0x11151c,M.rubber,16)
    }else if(!stripe(redEnd)&&!stripe(whiteEnd))panel(a,d,.226,1.029,coat)
    panel(a,d,1.232,.057,black,M.rubber,.008)
    panel(a,d,2.52,.449,black,M.rubber)
    if(d-a>.096)panel(a,d,.223,.022,carbon,M.rubber,.003)
    if(wheel==null && d-a>.64){
      const n=Math.max(1,Math.round((d-a)/1.613))
      for(let j=0;j<n;j++){
        const f=mix(a,d,j/n)
        panel(f,f+.009,.242,.984,steel,M.rubber,.007)
        m.box(x+s*.009,.418,f+.262,.02,.046,.128,orange,M.lamp)
      }
    }
  }
  const spaces=[]
  let pos=lo
  for(const z of doors){
    spaces.push([pos,z-.676])
    pos=z+.676
    m.box(s*w,2.74,z,.055,.478,1.434,black,M.rubber)
    m.box(s*w,2.508,z,.089,.057,1.438,alloy,M.metal)
    for(const dir of [-1,1])m.box(s*w,1.394,z+dir*.673,.075,2.338,.093,black,M.metal)
    m.box(s*1.133,.3,z,.398,.089,1.326,carbon,M.rubber)
    m.box(s*1.328,.339,z,.036,.027,1.296,yellow,M.lamp)
    m.box(s*(w+.044),1.31,z+.783,.079,.153,.092,0x184d94,M.metal)
    m.ellipsoid(s*(w+.081),1.328,z+.78,.02,.031,.029,0xeef9d4,M.lamp,7,3)
    if(z===b.doors[1]){
      directions(m,s,x+.04,2.733,z,1.367,.136,'ACCESO PREFERENTE')
      emblem(m,s,1.44,z+.856)
    }
  }
  spaces.push([pos,hi])
  for(const [a,d] of spaces){
    if(d-a<.08)continue
    const n=Math.max(1,Math.round((d-a)/1.671)),len=(d-a)/n
    for(let i=0;i<n;i++) {
      const z=a+len*i
      windows.quad([x,1.271,z],[x,1.271,z+len],[x,2.542,z+len],[x,2.542,z],glass,M.autoGlass,undefined,[s,0,0])
      m.box(x,1.881,z,.073,1.33,.059,black,M.rubber)
      if(len>1.04){
        panel(z+.04,z+len-.04,2.273,.024,black,M.metal,.009)
        if(i%2===1){
          panel(z+.04,z+len-.04,2.469,.038,steel,M.metal,.017)
          m.box(x+s*.012,2.315,z+.176,.035,.067,.093,black,M.rubber)
        }
      }
    }
  }
  panel(lo,hi,2.926,.102,red,M.body)
  if(first){
    directions(m,s,x+s*.036,2.744,front+1.6,1.54,.346,'SURBUS',white)
    if(s<0)cityShield(m,[x+s*.032,.827,front+.965],[0,-s],1.28)
    if(s<0)directions(m,s,x+s*.039,.536,front+1.009,.727,.137,'ALMERÍA',black)
    if(s>0){
      const end=b.axles[0]+1.561
      m.box(x+.008,.837,end,.019,.538,1.764,stone,M.metal)
      cityShield(m,[x+.026,.893,end+.664],[0,-1],1.107)
      directions(m,s,x+.038,.853,end-.172,1.332,.217,'ALMERÍA',0x213f5b)
      directions(m,s,x+.034,1.429,front+3.683,2.747,.223,'ALMERÍA MÁS VERDE',white)
    }
  }
  if(last){
    const vent=s>0 && b===electric?.414:1.144
    panel(hi-vent,hi-.07,.618,.586,0x262a2e,M.metal,.012)
    for(let i=0;i<11;i++)panel(hi-vent+.02,hi-.081,.634+.051*i,.022,steel,M.metal,.016)
    directions(m,s,x+s*.044,2.734,hi-2.78,1.087,.34,'ALSA',white)
    directions(m,s,x+s*.04,1.618,hi-2.961,1.007,.302,'ECO',white)
  }
}


function front(m,windows,b,operated){
  const z=b.start
  const screen=(u,t,v=0)=>{
    const x=u*2-1
    return [x*(1.206-.043*t),mix(.876+.308*x*x,2.447,t),
      z-.029-.127*(1-x*x)+.121*t*t-v]
  }
  patch(windows,screen,25,8,0x1d303f,M.autoGlass)
  patch(m,(u,t)=>{
    const p=screen(u,0)
    return [p[0],mix(.257,p[1],t),p[2]-.047*Math.sin(t*5.79)+.022]
  },21,6,stone,M.body)
  patch(m,(u,t)=>screen(u,t*.1,.004),22,1,black,M.rubber)
  for(const s of [-1,1]){
    const p=s===1?1:0
    patch(m,(u,t)=>{
      const a=screen(p,t)
      return [mix(a[0],s*w,u),a[1],mix(a[2],z+.237,u)]
    },4,7,black,M.rubber)
    patch(m,(u,t)=>{
      const p=screen((s+1)*.5,0)
      const b=p[1]*t+.257*(1-t)
      return [s*(1.206+.058*Math.sin(u*Math.PI*.5)),b,mix(p[2]-.047*Math.sin(t*5.79)+.021,z+.221,u)]
    },6,6,stone,M.body,s<0)
    m.box(s*1.214,.694,z+.207,.092,.936,.072,stone,M.body)
    m.box(s*1.19,2.722,z+.094,.166,.571,.369,black,M.rubber)
    m.box(s*1.169,1.751,z+.014,.072,1.537,.18,black,M.rubber)
    m.box(s*1.19,2.923,z+.093,.194,.181,.413,red,M.body)
    const lamp=(u,t,v=0)=>[s*(.722+u*.425),.528+.184*u+t*(.148+.112*u),
      z-.157+.071*u-v]
    patch(m,(u,t)=>lamp(u,t,.016),8,2,black,M.rubber)
    curvedLine(m,sample(t=>lamp(t,.99,.02),9),.012,alloy,M.chrome,5)
    for(const i of [0,1]){
      const [x,y,a]=lamp(.287+i*.404,.5,.031)
      m.ellipsoid(x,y,a,.067,.067,.033,alloy,M.chrome,10,5)
      m.ellipsoid(x,y,a-.016,.055,.052,.04,0xfff6df,M.head,10,4)
    }
    curvedLine(m,sample(t=>lamp(.16+.694*t,0,.026),7),.018,ivoryColor,M.head,6)
    m.box(s*1.102,.928,z-.13,.094,.084,.043,orange,indicator(s))
    m.box(s*.977,.365,z-.087,.273,.097,.142,black,M.rubber)
    m.box(s*.962,.378,z-.162,.167,.043,.045,0xfff0d7,M.head)
    // Two long arms sit well above the pedestrian path on the nearside.
    const edge=s>0?1.556:operated?1.727:1.482
    const arm=[[s*1.183,2.586,z+.312],[s*1.302,2.688,z+.136],[s*edge,2.623,z-.242],[s*edge,2.448,z-.324]]
    curvedLine(m,arm,.041,rubber,M.rubber,7)
    m.box(s*edge,2.263,z-.324,.198,.427,.143,red,M.body)
    m.box(s*edge,2.263,z-.251,.186,.401,.053,black,M.rubber)
    m.box(s*edge,2.265,z-.219,.161,.365,.021,alloy,M.chrome)
    if(operated){
      const a=s<0?.25:.75,x=s*edge
      m.quad([x-.081,2.082,z-.207],[x+.081,2.082,z-.207],[x+.081,2.448,z-.207],[x-.081,2.448,z-.207],
        0x97a5ad,M.mirror,[a-.057,.991,a+.057,.508])
    }
    const blade=t=>screen(.5+s*.221+(t-.5)*.28,.062+.19*t,.046)
    curvedLine(m,sample(blade,7),.013,black,M.rubber,5)
    m.tube(screen(.5+s*.154,.017,.041),blade(.417),.012,.013,black,M.rubber,6)
  }
  m.box(0,2.694,z+.004,2.44,.563,.248,black,M.rubber)
  m.box(0,2.981,z+.019,2.461,.083,.293,red,M.body)
  m.box(0,.271,z-.082,1.915,.087,.175,carbon,M.rubber)
  m.box(0,.485,z-.127,1.386,.051,.095,steel,M.chrome)
  m.box(0,.893,z-.162,1.101,.062,.047,steel,M.chrome)
  directions(m,'front',0,.714,z-.176,.957,.233,'SURBUS',black)
  plate(m,0,.408,z-.17,-1,b===electric?'5314 MJG':'2181 LPR')
  directions(m,'front',.872,1.057,z-.119,.243,.095,b===electric?'127':'152',white)
}

const ivoryColor=0xfff5e1

function rear(m,b){
  const z=b.end
  m.box(0,1.612,z-.107,2.533,2.813,.236,red,M.body)
  m.box(0,2.056,z+.015,2.314,1.558,.093,black,M.metal)
  m.box(0,1.947,z+.061,2.079,1.148,.037,glass,M.glass)
  directions(m,'rear',0,1.716,z+.084,1.357,.312,'SURBUS',white)
  for(const s of [-1,1]){
    m.box(s*1.138,1.092,z+.053,.171,.965,.078,black,M.rubber)
    for(let i=0;i<5;i++){
      const mat=[M.brake,M.metal,indicator(s),M.brake,M.brake][i]
      const c=[0xe5292d,ivoryColor,orange,0xff4139,0xec1716][i]
      m.tube([s*1.137,.762+i*.178,z+.084],[s*1.137,.762+i*.178,z+.109],.062,.062,c,mat,12)
    }
    m.box(s*.83,2.854,z+.052,.191,.056,.049,0xda2423,M.brake)
    m.box(s*.883,.308,z+.072,.292,.05,.024,0xe8392e,M.brake)
  }
  m.box(0,.813,z+.037,1.799,.444,.058,carbon,M.rubber)
  for(let i=0;i<8;i++)m.box(0,.612+.058*i,z+.079,1.817,.032,.031,0x902527,M.metal)
  m.box(0,.524,z+.043,1.119,.042,.022,alloy,M.metal)
  plate(m,0,.385,z+.064,1,b===electric?'5314 MJG':'2181 LPR')
  m.box(0,1.21,z+.047,.967,.201,.039,stone,M.metal)
  directions(m,'rear',0,1.216,z+.071,.877,.167,'ALMERÍA',red)
}

function seats(m,b,operated) {
  const size=b.end-b.start,mid=(b.start+b.end)*.5
  m.box(0,.271,mid,2.412,.134,size-.069,carbon,M.rubber)
  m.box(0,2.642,mid,2.383,.158,size-.092,0xcacdd0,M.plaster)
  for(const s of [-1,1]){
    m.box(s*.553,2.531,mid,.115,.038,size-.391,0xfff1d8,M.lamp)
    const inset=b===trailer?0:1.027
    m.box(s*.447,2.329,mid+inset*.5,.036,.042,size-.431-inset,yellow,M.metal)
    for(const z of b.axles){
      m.box(s*.953,.777,z,.547,.578,1.336,0x353942,M.rubber)
    }
    const start=b===trailer?b.start+.51:b.start+1.971
    const skip=b===trailer?1:2
    for(let i=0;i<16;i++){
      const z=start+i*.774
      if(z>b.end-.525)break
      if(s>0 && b.doors.some(a=>Math.abs(a-z)<1.02))continue
      if(s<0 && Math.abs(z)<skip*.671)continue
      const high=b.axles.some(p=>Math.abs(z-p)<1.05) || (b!==articulated && z>b.end-2.27)
      const y=high?1.032:.78
      m.box(s*.839,y,z,.794,.1,.451,blue,M.cloth)
      m.box(s*.841,y+.304,z+.199,.829,.593,.077,0x1e476a,M.cloth)
      m.box(s*.844,y+.605,z+.188,.716,.04,.063,alloy,M.metal)
      if(i%3===0)m.post(s*.456,.323,z+.204,2.011,.019,yellow,M.metal,6)
      if((i*3+(s>0?1:6))%4===0){
        seated(m,s*.876,y,z,i+(s<0?5:1)+(b===trailer?11:0))
      }
    }
  }
  for(const p of b.doors){
    for(const s of [-1,1])m.post(1.054,.312,p+.696*s,2.108,.019,yellow,M.metal,6)
  }
  if(b!==trailer){
    m.box(-.67,.824,b.start+.418,1.035,.436,.462,rubber,M.rubber)
    m.box(-.692,.931,b.start+1.356,.701,1.272,.124,carbon,M.cloth)
    if(!operated)driverBust(m,-.705,1.783,b.start+1.061,4)
    drivingDesk(m,b.start,operated)
    m.post(.342,.34,b.start+1.684,1.287,.026,alloy,M.metal,6)
    m.box(.331,1.333,b.start+1.71,.183,.263,.173,yellow,M.metal)
    m.box(.331,1.356,b.start+1.61,.156,.121,.043,black,M.glass)
  }
}

function roof(m,b){
  const n=b.end-b.start,z=(b.start+b.end)*.5
  const stop=b===electric?1.358:1.04
  m.box(0,2.978,z,2.548,.094,n-.045,red,M.body)
  m.box(0,3.073,z,2.401,.136,n-.382,stone,M.metal)
  m.box(0,3.198,z-.387,1.957,.238,n-stop-.872,stone,M.plaster)
  for(let i=-1;i<=1;i++)m.box(.579*i,3.323,z-.337,.432,.019,n-stop-1.841,steel,M.metal)
  m.box(0,3.152,b.end-1.026,1.889,.231,1.351,stone,M.plaster)
  for(const x of [-.51,.51]){
    m.post(x,3.261,b.end-1.02,.083,.392,carbon,M.rubber,14)
    for(let i=0;i<7;i++)m.box(x,3.352,b.end-1.02+(i-3)*.092,.55,.013,.028,alloy,M.metal)
  }
}

function leaf(m,glassMesh,s){
  // The yellow bar and the window both travel with the door, around
  // a vertical shaft just inside the edge of the frame.
  const length=.647,center=-s*length*.5
  for(const z of [0,-s*length])m.box(0,1.396,z,.063,2.179,.053,carbon,M.rubber)
  for(const y of [.398,2.387])m.box(0,y,center,.059,.187,length,black,M.rubber)
  glassMesh.box(0,1.394,center,.016,1.938,length-.051,glass,M.autoGlass)
  m.box(-.056,1.15,center,.04,.035,length,yellow,M.metal)
  m.box(-.029,.584,center,.032,.141,length,carbon,M.rubber)
  m.box(.026,.353,center,.042,.026,length,alloy,M.chrome)
}

export const busEnds={
  1:['CASCO HISTÓRICO','RAMBLA'],2:['TORRECÁRDENAS','CENTRO'],3:['TORRECÁRDENAS','NUEVA ALMERÍA'],4:['UNIVERSIDAD','TORRECÁRDENAS'],
  5:['C.C. TORRECÁRDENAS','LA SALLE'],6:['PESCADERÍA','EL PUCHE'],7:['PIEDRAS REDONDAS','ACEBO'],
  8:['C.C. TORRECÁRDENAS','LA SALLE'],11:['UNIVERSIDAD','RAMBLA'],12:['UNIVERSIDAD','RAMBLA'],
  15:['COSTACABANA','RES. ALBORÁN'],18:['COSTACABANA','TORRECÁRDENAS'],19:['UNIV. NORTE','LA SALLE'],
  20:['HOSPITAL EL TOYO','LA SALLE'],30:['RETAMAR','ALMERÍA'],31:['RETAMAR DIRECTO','LA SALLE']
}
function destinationBoard(m,line,returning,b){
  const number=String(line)
  const destination=busEnds[line]?.[Number(returning)]||'ALMERÍA'
  const led=(face,x,y,z,width,height,text)=>directions(m,face,x,y,z,width,height,text,0xffbb39,M.signLED)
  if(b!==trailer) {
    led('front',.918,2.7,b.start-.129,.467,.398,number)
    led('front',-.24,2.7,b.start-.129,1.768,.283,destination)
    led(1,w+.023,2.694,b.start+3.508,1.909,.218,number+'  '+destination)
  }
  if(b!==articulated){
    m.box(0,2.561,b.end+.063,.632,.346,.076,black,M.rubber)
    led('rear',0,2.562,b.end+.111,.51,.36,number)
  }
}

function bellows(m){
  // Accordion ribs meet on the turntable. Each one follows a fraction
  // of the rotation between the two independent rigid bodies.
  m.box(0,1.62,0,2.28,2.779,.176,0x353439,M.rubber)
  for(const s of [-1,1]){
    m.box(s*1.162,1.627,0,.063,2.846,.056,0x6a686f,M.rubber)
    m.box(s*1.192,1.627,0,.031,2.857,.022,0x8e8f91,M.metal)
  }
  m.box(0,3.012,0,2.388,.075,.062,steel,M.rubber)
}

export class Surbus {
  constructor(r,operated=false){
    this.r=r
    this.operated=operated
    this.bodies=new Map()
    this.signs=new Map()
    this.displays=new Map()
    const m=new Mesh()
    this.leaves=[-1,1].map(s=>{
      const side=new Mesh(),glass=new Mesh()
      leaf(side,glass,s)
      return {s,frame:r.upload(side),pane:r.upload(glass)}
    })
    bellows(m)
    this.rib=r.upload(m)
    this.wheel=r.upload(roadWheel(.465,.292,0,true))
  }
  body(b){
    if(!this.bodies.has(b)){
      const shell=new Mesh(3328),windows=new Mesh(),inside=new Mesh(2048),shade=new Mesh()
      if(b===mini)minibus(shell,windows,inside,this.operated)
      else{
        for(const s of [-1,1])flank(shell,windows,b,s)
        if(b!==trailer)front(shell,windows,b,this.operated)
        if(b!==articulated)rear(shell,b)
        roof(shell,b)
        seats(inside,b,this.operated)
      }
      const length=b.end-b.start,z=(b.start+b.end)*.5
      shade.floor(0,.046,z,4.52,length*1.317,0x10121a,M.shade)
      shade.floor(0,.047,z,3.644,length*1.185,0x12141a,M.shade)
      this.bodies.set(b,{shell:this.r.upload(shell),glass:this.r.upload(windows),cabin:this.r.upload(inside),shadow:this.r.upload(shade)})
    }
    return this.bodies.get(b)
  }
  sign(b,line,returning){
    const key=[b.start,line,returning].join('_')
    if(!this.signs.has(key)){
      const m=new Mesh()
      destinationBoard(m,line,returning,b)
      this.signs.set(key,this.r.upload(m))
    }
    return this.signs.get(key)
  }
  half(items,b,v,model,dist){
    const mesh=this.body(b)
    const flags={cast:dist<99,vehicle:v,model}
    const open=(v.door||0)*1.264
    items.push({...flags,mesh:mesh.shell,tint:vehicleTint(v)})
    items.push({mesh:mesh.shadow,model,blend:true})
    if(dist<95)items.push({mesh:mesh.cabin,model})
    if(v.carrying && b!==trailer)items.push({mesh:informationDisplay(this.r,v,this.displays),model:b.desk?mul(model,b.desk):model})
    items.push({mesh:mesh.glass,model,blend:true})
    if(b!==mini)items.push({mesh:this.sign(b,v.line||11,v.outbound===false),model})
    if(b===mini && !this.micro){
      this.smallWheel=this.r.upload(roadWheel(.372,.222,0,true))
      this.micro=[-1,1].map(s=>{
        const m=new Mesh(),glass=new Mesh()
        microLeaves(m,glass,s)
        return {s,frame:this.r.upload(m),pane:this.r.upload(glass)}
      })
    }
    for(const z of b.doors)for(const {frame,pane,s} of b===mini?this.micro:this.leaves){
      const width=b!==mini?.651:z<0?.614:.463
      const local=pose(b.width*.5-.019,0,z+s*width,-s*open)
      if(b===mini)for(let k=8;k<11;k++)local[k]*=width/.612
      const hinge=mul(model,local)
      items.push({...flags,mesh:frame,model:hinge})
      items.push({mesh:pane,model:hinge,blend:true})
    }
    if(b===mini)rollingWheels(items,v,model,this.smallWheel,b.axles,b.hubX,.372,flags)
    else rollingWheels(items,v,model,this.wheel,b.axles,b.hubX,r,{...flags,trailer:!!b.trailer})
  }
  draw(items,v,model,dist){
    if(!v.articulated){
      this.half(items,design(v),v,model,dist)
      return
    }
    this.half(items,articulated,v,model,dist)
    const p=trailerPose(v)
    const rearModel=pose(p.x,v.trailerY??v.y,p.z,p.yaw,v.trailerPitch??v.pitch,v.roll)
    this.half(items,trailer,v,rearModel,dist)
    const bend=p.yaw-v.yaw,rel=mul(model,pose(0,0,pivot))
    const ribs=dist<64?13:8
    for(let i=0;i<ribs;i++){
      const t=i/(ribs-1)
      const angle=bend*t
      const ring=mul(rel,pose(-Math.sin(angle)*(t-.5)*.982,0,(t-.5)*.982*Math.cos(angle),angle))
      items.push({mesh:this.rib,model:ring,cast:dist<70})
    }
  }
}

// For collision and queueing, use the actual rear body rather than
// extending the front rectangle through the inside of a turn.
export function busHit(bus,x,z,radius){
  const collision=(p,b)=>{
    const dx=x-p.x,dz=z-p.z
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    const u=dx*c+dz*s,v=dz*c-dx*s
    const side=Math.max(0,Math.abs(u)-b.width*.5+.056)
    const end=Math.max(0,b.start-v,v-b.end)
    return end*end+side*side<radius*radius || !end && !side
  }
  if(!bus.articulated)return collision(bus,design(bus))
  if(collision(bus,articulated)||collision(trailerPose(bus),trailer))return true
  const p=offset([bus.x,bus.z],0,pivot,bus.yaw)
  return (p[0]-x)**2+(p[1]-z)**2<(radius+1.191)**2
}

export function towRear(a) {
  const hitch=offset([a.x,a.z],0,pivot,a.yaw)
  // Pull the rear axle from its previous contact point. At low speed
  // the bellows stay bent even after the leading section straightens out.
  const heading=a.rearAxle?Math.atan2(hitch[0]-a.rearAxle[0],a.rearAxle[1]-hitch[1]):a.yaw
  const diff=heading-a.yaw
  a.busAngle=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-.719,.719)
  const rear=trailerPose(a)
  a.rearAxle=offset(hitch,0,tow+trailer.axles[0],rear.yaw)
  return rear
}
export function followHitch(a,city){
  towRear(a)
  const hitchY=a.y-(a.pitch||0)*pivot
  const rearY=city.land.base(...a.rearAxle)+.018
  a.trailerPitch=Math.atan2(hitchY-rearY,tow+trailer.axles[0])
  a.trailerY=rearY+Math.tan(a.trailerPitch)*trailer.axles[0]
}

export function busCall(a,time,dt){
  let limit=Infinity
  if(a.waitUntil>time){
    limit=0
  }else{
    // A platform can be on a three-metre way just beyond a crossing.
    // Look ahead through successive road segments when braking.
    const lead=-design(a).doors[0]
    let travelled=-a.dist-lead,link=a.service||a
    for(let i=0;i<24 && travelled<24 && link;i++){
      const {e,reverse}=link
      for(const stop of link.calls||e.stops||[]){
        if(stop===a.lastStop || stop.reverse!==reverse || stop.lines?.length && !stop.lines.includes(a.line))continue
        const d=travelled+(reverse?e.len-stop.d:stop.d)
        if(d>22 || d< -1.265)continue
        if(d<.19){
          a.waitUntil=time+(a.carrying?5.12:3.4)
          a.lastStop=stop
          limit=0
          break
        }
        limit=Math.min(limit,Math.sqrt(6.33*d),3.7*d)
      }
      if(!limit)break
      travelled+=e.len
      link=link.next
    }
  }
  const open=a.speed<.225 && a.waitUntil>time+.814
  a.door=clamp((a.door||0)+dt*(open?1.77:-1.47),0,1)
  a.hazards=a.waitUntil>time
  return a.door>.01?0:limit
}
