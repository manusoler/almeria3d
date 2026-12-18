import { M,tint } from './mesh.js'
import { mix,TAU } from './math.js'
import { patch,sample,curvedLine } from './car.js'
import { alloy,carbon,indicator,rubber } from './auto-parts.js'

const amber=0xe29a31,tail=0xd51b21,white=0xf5ebd7,cold=0xd4e7ef
const dark=0x202225,smoke=0x101521,gunmetal=0x5c6269

export function plateHeight(b,front){
  switch(b.type){
    case 2:case 7:return front?.341:.517
    case 6:return front?.369:.594
    case 8:return front?.391:.579
    case 9:return front?.463:.544
    case 10:return front?.371:.486
    case 0:case 5:return front?.41:.582
    default:return front?.433:b.type%2===0?.562:.503
  }
}

// A stepped bezel, reflector, lens and lamp filament. Sign faces forward
// (-Z) or rearward (+Z), independently of the shape of the surrounding panel.
function projector(m,x,y,z,r,sign,coat,kind,vintage=false){
  const disc=(depth,a,b,t,color,mat)=>{
    m.tube([x,y,z+depth*r*sign],[x,y,z+(depth+t)*r*sign],a*r,b*r,color,mat,16)
  }
  disc(-.654,1.128,1.137,.638,dark,M.rubber)
  disc(-.018,1.114,1.057,.122,vintage?alloy:gunmetal,M.chrome)
  disc(.104,.934,.87,.083,smoke,M.metal)
  disc(.184,.848,.567,-.069,alloy,M.chrome)
  m.ellipsoid(x,y,z+.13*r*sign,.716*r,.718*r,.181*r,coat,kind,12,6)
  if(vintage){
    for(let i=-2;i<=2;i++)m.box(x+r*i*.231,y,z+r*sign*.312,.004,r*(1.337-.09*i*i),.003,alloy,M.chrome)
  }else{
    curvedLine(m,sample(t=>[x+Math.cos(t*TAU)*r*.865,y+Math.sin(t*TAU)*r*.865,z+sign*r*.219],18),
      .054*r,coat,kind,5)
  }
}
function exhaust(m,x,z,r=.054){
  m.tube([x,.223,z-.145],[x,.223,z+.059],r*1.014,r,alloy,M.chrome,12)
  m.tube([x,.223,z+.059],[x,.223,z+.063],r*.829,r*.829,smoke,M.rubber,12)
}

export function classicDetails(m,b){
  const {w,n}=b
  // Chrome bumpers with a black rubber strip, four sealed beams, tinted
  // directional glass, a recessed grille and cassette-like tail lights.
  for(const s of [-1,1]){
    m.box(0,.381,n*s,w*1.93,.137,.188,alloy,M.chrome)
    m.box(0,.388,(n+.086)*s,1.641,.057,.036,carbon,M.rubber)
    for(const dir of [-1,1]){
      m.box(dir*w*.929,.383,(n-.117)*s,.079,.122,.337,dark,M.rubber)
      m.box(dir*.458,.375,(n+.061)*s,.054,.17,.129,smoke,M.rubber)
    }
    m.box(.96*s*w,.51,-.008,.099,.063,2.025,carbon,M.rubber)
    m.box(1.018*s*w,.541,-.008,.011,.014,1.927,alloy,M.chrome)
    for(const z of [-1.745,1.702])m.box(.976*s*w,.514,z,.072,.054,.173,dark,M.rubber)
    const x=s*.48
    m.box(s*.53,.573,-n-.003,.47,.228,.088,dark,M.rubber)
    for(const i of [0,1])projector(m,x+s*(i*.191-.052),.577,-n-.053,.083,-1,white,M.head,true)
    m.box(.731*s,.573,-n+.008,.075,.172,.078,amber,indicator(s))
    m.box(.491*s,.255,-n-.036,.223,.061,.084,rubber,M.rubber)
    m.box(.491*s,.264,-n-.085,.198,.046,.039,0xfcecbe,M.head)
    m.box(s*.512,.586,n+.017,.469,.223,.068,smoke,M.rubber)
    for(const [u,c,k] of [[.352,white,M.reverse],[.46,tail,M.brake],[.568,tail,M.brake],[.676,amber,indicator(s)]]){
      for(const h of [-.045,.045])m.box(s*u,.586+h,n+.057,.104,.085,.029,c,k)
    }
    m.box(.534*s,.836,n-.124,.26,.012,.023,alloy,M.chrome)
  }
  m.box(0,.585,-n-.041,.631,.217,.059,rubber,M.rubber)
  for(let i=-2;i<=2;i++)m.box(0,.585+i*.04,-n-.071,.597,.009,.009,i===2?alloy:gunmetal,M.metal)
  m.box(0,.593,-n-.078,.057,.098,.029,alloy,M.chrome)
  m.box(0,.74,n+.039,1.334,.018,.041,alloy,M.metal)
  exhaust(m,-.55,n,.039)
}

export function smallDetails(m,b,color){
  const {n,w,type}=b
  const vintage=type===7
  const grille=(u,v)=>{
    const x=u*2-1,g=1-.109*Math.abs(x)**3
    return [x*mix(.444,.35,v)*g,.423+.199*v*g,-n-.075+x*x*.018]
  }
  patch(m,grille,14,4,dark,M.rubber)
  for(const t of [0,.5,1])curvedLine(m,sample(u=>grille(u,t),11),.011,vintage?alloy:gunmetal,M.chrome,5)
  m.box(0,.525,-n-.081,.128,.081,.017,vintage?alloy:color,M.body)
  m.box(0,.252,-n-.003,1.209,.067,.148,rubber,M.rubber)
  m.box(0,.269,n+.018,1.36,.129,.114,rubber,M.rubber)
  m.box(0,.699,n+.042,.201,.028,.018,alloy,M.chrome)
  for(const s of [-1,1]){
    const x=w*s*.688
    projector(m,x,.57,-n-.026,vintage?.128:.113,-1,vintage?white:cold,M.head,vintage)
    projector(m,x,.341,-n-.043,.055,-1,white,M.head)
    m.box(x,.409,-n-.043,.159,.023,.034,amber,indicator(s))
    m.box(x,.342,n+.027,.15,.029,.026,tail,M.metal)
    if(vintage){
      const a=s*w*.711
      m.ellipsoid(a,.612,n+.016,.131,.208,.04,rubber,M.rubber,10,5)
      m.ellipsoid(a,.616,n+.042,.117,.191,.026,alloy,M.chrome,10,5)
      m.ellipsoid(a,.612,n+.051,.099,.181,.024,tail,M.brake,10,5)
      m.box(a,.614,n+.076,.175,.038,.015,amber,indicator(s))
      m.box(a,.528,n+.076,.118,.023,.012,white,M.reverse)
    }else{
      projector(m,x,.687,n+.038,.108,1,tail,M.brake)
      projector(m,x,.48,n+.048,.063,1,amber,indicator(s))
      projector(m,x-.139*s,.482,n+.048,.049,1,white,M.reverse)
    }
  }
  exhaust(m,-.499,n,.044)
}

// Upright utility van with a full-width running strip and split tailgate.
export function vanNose(m,b){
  const {w,n}=b
  m.box(0,.298,-n-.013,w*1.832,.207,.158,carbon,M.rubber)
  m.box(0,.316,-n-.088,w*1.344,.062,.015,rubber,M.rubber)
  m.box(0,.614,-n-.038,1.009,.276,.059,rubber,M.rubber)
  for(let i=-2;i<=2;i++)m.box(0,.611+i*.056,-n-.069,.923,.023,.035,i===2?alloy:gunmetal,M.metal)
  m.box(0,.619,-n-.087,.099,.125,.027,alloy,M.chrome)
  for(const s of [-1,1]){
    const pt=(t,u,d=0)=>[s*(.449+.423*t),.539+.072*t+.193*u,-n-.068+.118*t*t-d]
    patch(m,pt,7,3,smoke,M.rubber)
    curvedLine(m,sample(t=>pt(t,.898,.019),8),.017,white,M.head,5)
    for(const i of [.225,.609]){
      const [x,y,z]=pt(i,.49)
      m.ellipsoid(x,y,z-.016,.082,.046,.023,white,M.head,9,4)
    }
    m.box(s*.817,.689,-n-.007,.061,.139,.043,amber,indicator(s))
    m.box(s*.725,.316,-n-.09,.128,.056,.031,0xe9ebdb,M.head)
  }
}

// A taller bonnet, split daylight signature and a lower skid plate on
// the two all-road versions. The low three-door has a continuous rear LED.
export function sportDetails(m,b,color){
  const {w,n,type}=b
  const road=type===10,fast=type===9
  const face=road?.583:.693,grilleWidth=w*(road?.604:.669)
  const grille=(u,t,d=0)=>{
    const x=2*u-1
    return [x*grilleWidth*(.91+.091*Math.sin(t*Math.PI)-.08*(road?t:1-t)),
      mix(.297,face,t)-.046*t*x*x,-n-.065+.031*x*x-d]
  }
  patch(m,grille,14,6,smoke,M.rubber)
  for(const u of [0,1])curvedLine(m,sample(t=>grille(u,t,.006),7),.015,gunmetal,M.chrome,5)
  for(const t of [0,1])curvedLine(m,sample(u=>grille(u,t,.009),15),.015,road?0xda7141:alloy,M.chrome,5)
  if(road||fast){
    for(let i=0;i<20;i++){
      const u=(i+.45)/20
      m.tube(grille(u,.042,.006),grille(u,.94,.006),.008,.012,road?carbon:gunmetal,M.metal,5)
    }
  }else{
    for(const t of [.18,.43,.69,.814])curvedLine(m,sample(u=>grille(u,t,.006),7),.012,alloy,M.chrome,4)
  }
  if(!road){
    m.box(0,.224,-n-.027,1.008,.082,.14,gunmetal,M.metal)
    for(let i=-2;i<=2;i++)m.box(i*.147,.226,-n-.097,.037,.056,.017,alloy,M.metal)
    for(const s of [-1,1])m.box(s*(w+.021),.195,-.04,.126,.069,1.809,carbon,M.rubber)
  }
  m.box(0,face-.046,-n-.077,.121,.092,.032,alloy,M.chrome)
  m.box(0,face-.05,-n-.095,.074,.071,.016,rubber,M.rubber)
  for(const s of [-1,1]){
    const lamp=(u,t,extra=.016)=>{
      const x=.448+.53*u
      const lift=.012+.014*u+.069*u**4
      return [s*w*x,face+lift+t*(road?.1:.073)-.078*(1-u),-n-.061+.021*u+.175*u**5-extra]
    }
    patch(m,(u,t)=>lamp(u,t,.009),16,5,smoke,M.rubber)
    for(const t of [0,1])patch(m,(u,v)=>lamp(u,t,.008-.101*v),16,2,color,M.body,t===1)
    for(const u of [0,1])patch(m,(t,v)=>lamp(u,t,.008-.101*v),3,2,carbon,M.rubber)
    curvedLine(m,sample(u=>lamp(u,.89),15),.012,cold,M.head,5)
    for(const i of [0,.072])curvedLine(m,[lamp(.102+i,.965),lamp(.267+i,.12)],.009,cold,M.head,5)
    curvedLine(m,sample(u=>lamp(.683+.308*u,.137),6),.012,amber,indicator(s),5)
    const x=.728*w*s
    m.box(x,.402,-n-.01,.251,.201,.072,rubber,M.rubber)
    for(const dy of [-.049,0,.049]){
      if(road)m.box(x,.406+dy,-n-.046,.173,.019,.035,carbon,M.metal)
      else m.box(x+s*dy,.413,-n-.049,.037,.143,.024,dy===0?cold:alloy,dy===0?M.head:M.chrome)
    }
    if(!road){
      const x2=s*.674
      projector(m,x2,.569,-n-.039,.062,-1,cold,M.head)
      if(!fast)projector(m,x2+s*.124,.57,-n-.011,.043,-1,cold,M.head)
    }
    const led=(t,u,d=0)=>[s*w*(.024+.934*t),b.belt-.193+.073*u+.052*t*t,
      n+.063-.037*t*t-.064*t**12+d]
    patch(m,(t,u)=>led(t,u),15,4,0x651522,M.metal)
    for(const u of [.167,.837])curvedLine(m,sample(t=>led(t,u,.016),14),.012,tail,M.brake,6)
    if(road){
      for(const h of [.501,.583,.665,.747])curvedLine(m,[led(h,.94,.021),led(h+.05,.052,.021)],.012,tail,M.brake,4)
    }else{
      curvedLine(m,[led(.795,.919,.024),[s*w*.813,b.belt-.279,n+.049]],.022,tail,M.brake,4)
    }
    curvedLine(m,sample(t=>led(.763+.188*t,.492,.021),6),.011,amber,indicator(s),5)
    curvedLine(m,sample(t=>led(.299+t*.171,.512,.024),5),.013,white,M.reverse,5)
    m.box(.618*s,.324,n+.041,.245,.042,.037,tail,M.metal)
    exhaust(m,.569*s,n,.059)
    if(road)exhaust(m,.441*s,n)
  }
  m.box(0,.257,n+.016,.681,.119,.122,carbon,M.rubber)
  for(let i=-2;i<=2;i++)m.box(i*.135,.231,n+.069,.019,.157,.075,gunmetal,M.metal)
  m.box(0,b.belt-.153,n+.075,.136,.081,.017,alloy,M.chrome)
  m.box(0,b.belt-.151,n+.086,.091,.044,.017,smoke,M.rubber)
}

export function accent(m,b,height,width,color){
  if(b.type===7 || b.type===10){
    const white=b.type===7?0xf9eedb:0x9e2f20
    const stripe=(z,v,s)=>{
      const w=width(z),x=s*(.135+.074*v),q=x/(w*.862)
      return [x,height(z)+.037-.033*q*q,z]
    }
    for(const s of [-1,1]){
      patch(m,(t,v)=>stripe(mix(-b.n+.019,b.a-.037,t),v,s),14,2,white,M.body,s<0)
      m.box(s*b.w,.328,-.029,.026,.037,1.661,white,M.body)
    }
  }
  // Body-coloured flap, with a separate dark reveal instead of an
  // extra rectangle that sticks out of the side panel.
  const z=b.rear+.131,y=b.belt-.093
  for(const d of [0,.004]){
    m.tube([width(z)+d,y,z],[width(z)+d+.004,y,z],.081-d,.081-d,
      d?color:carbon,d?M.body:M.rubber,14)
  }
}
