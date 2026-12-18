import { M, Mesh } from './mesh.js'
import { mix, TAU } from './math.js'
import { letters } from './lettering.js'
import { cityShield, rubber, alloy } from './auto-parts.js'

const white=0xf7f7f2,red=0xc51f2b,navy=0x143d65

// Municipal identification is confined to the front doors. Clip the
// eight-centimetre diagonal to the door edges, in metres in the panel plane.
export function taxiDoor(m,side,skin,z0,z1,top,bottom,detail=true,number='278'){
  const depth=top-bottom,length=z1-z0
  const pad=.04*Math.hypot(length,depth)
  const dz=pad/depth
  // Slice along the pressings in the lower door. A single flat quadrilateral
  // would disappear behind the bulge under the door handle.
  const n=detail?22:2
  const strip=t=>{
    const z=mix(z0,z1,t),y=mix(top,bottom,t)
    return [skin(Math.max(z-dz,z0),y),skin(Math.min(z+dz,z1),y)]
  }
  for(let i=0;i<n;i++){
    const [a,b]=strip(i/n),[c,d]=strip((i+1)/n)
    m.quad(a,b,d,c,red,M.plain,undefined,[side,0,0])
  }
  if(!detail)return
  const horizontal=[0,-side]
  const at=(u,v)=>{
    const p=skin(mix(z0,z1,u),mix(bottom,top,v))
    p[0]+=side*.003
    return p
  }
  cityShield(m,at(.72,.636),horizontal,.767)
  letters(m,'TAXI',at(.284,.42),horizontal,.29,.118,navy)
  letters(m,number,at(.284,.222),horizontal,.214,.105,navy)
}

export function lightBox(m,y,occupied=false,detail=true){
  const z=-.082
  m.box(0,y+.024,z,.599,.057,.168,rubber,M.rubber)
  m.box(-.073,y+.097,z,.368,.121,.156,0xfff4d0,M.lamp)
  m.box(.217,y+.09,z,.125,.116,.159,occupied?0x263e39:0x26cb83,occupied?M.metal:M.light)
  m.box(.121,y+.092,z,.102,.127,.164,rubber,M.metal)
  for(const s of [-1,1]){
    m.box(s*.288,y+.082,z,.021,.131,.173,alloy,M.metal)
    for(const dir of [-1,1])m.tube([s*.176,y-.022,z+dir*.049],[s*.165,y+.025,z+dir*.049],.019,.017,rubber,M.rubber,5)
    letters(m,'TAXI',[-.085,y+.094,z+.081*s],[s,0],.318,.136,0x1e252b)
    if(detail)letters(m,'1',[.123,y+.091,z+.085*s],[s,0],.072,.106,0xffc954,null,M.signLED)
  }
  m.box(0,y+.164,z,.574,.017,.167,white,M.metal)
  if(detail){
    m.box(.12,y+.169,z,.118,.016,.131,0x82919c,M.metal)
    m.tube([.19,y-.031,z-.06],[.196,y+.068,z-.08],.008,.008,rubber,M.rubber,4)
  }
}

// View from the front passenger seat. The counter reports kilometres
// travelled in the game and never uses a real-world fare.
export function cabInterior(m,number,operated=false,b=null){
  const upper=b?.classic?0x49332a:b?.type===7?0x37424b:0x32353a
  const lower=0x151719,trim=b?.classic?0xbf945d:b?.coupe?0xb85134:0x818087,back=0x15364d
  const tag=(x,y,z,t,w,h,c=white,mat=M.decal)=>letters(m,t,[x,y,z],[1,0],w,h,c,null,mat)
  m.box(0,.801,-.669,1.534,.286,.116,upper,M.rubber)
  m.box(.423,.673,-.648,.598,.17,.082,lower,M.rubber)
  m.box(.397,.748,-.598,.151,.02,.031,0x44484e,M.rubber)
  m.box(0,.884,-.61,1.493,.028,.023,trim,M.metal)
  m.box(.39,.862,-.596,.654,.004,.004,0x8097b3,M.lamp)
  for(const u of [-.643,.633,.096,-.096]){
    m.box(u,.936,-.637,.159,.059,.084,rubber,M.rubber)
    for(let i=0;i<5;i++)m.box(u,.912+i*.01,-.59,.147,.004,.019,0x696d72,M.metal)
    m.box(u,.926,-.581,.017,.031,.011,alloy,M.metal)
  }
  m.box(.065,.762,-.571,.362,.28,.123,lower,M.rubber)
  m.box(.063,.779,-.503,.298,.157,.021,back,M.glass)
  if(operated){
    m.quad([-.078,.702,-.488],[.204,.702,-.488],[.204,.855,-.488],[-.078,.855,-.488],0xffffff,M.dashboard)
  }else tag(.063,.822,-.49,'RADIO',.201,.036,0xe3f6fe,M.backlit)
  if(!operated)tag(.063,.756,-.49,'ALMERÍA',.206,.047,0xe3f6fe,M.backlit)
  for(const x of [-.078,.192]){
    m.tube([x,.669,-.535],[x,.669,-.478],.028,.028,alloy,M.metal,10)
    m.tube([x,.669,-.475],[x,.669,-.464],.022,.022,lower,M.rubber,10)
  }
  for(let i=0;i<6;i++)m.box(-.023+i*.031,.671,-.501,.023,.023,.029,i===2?0xa63324:upper,M.rubber)
  for(const x of [-.497,-.302]){
    m.tube([x,.989,-.888],[x,.989,-.677],.099,.089,rubber,M.rubber,14)
    for(let i=0;i<19;i++){
      const a=i/18*4.55-2.27
      m.box(x+Math.sin(a)*.078,.989+Math.cos(a)*.078,-.67,.008,.009,.006,i>15?0xfc3e20:white,M.light)
    }
    if(!operated)m.tube([x,.989,-.665],[x-.048,1.027,-.662],.003,.002,0xec452c,M.light,5)
  }
  if(number){
    // Passenger identification card and illuminated trip indicator.
    m.box(.395,.804,-.588,.216,.121,.011,0xf6f1e7,M.plaster)
    m.box(.395,.853,-.579,.213,.023,.013,navy,M.plaster)
    tag(.395,.853,-.57,'ALMERÍA',.169,.022)
    cityShield(m,[.327,.793,-.57],[1,0],.316)
    tag(.419,.816,-.566,'LICENCIA',.127,.019,navy)
    tag(.419,.781,-.566,number,.092,.043,navy)
    m.box(.043,.971,-.792,.091,.092,.105,rubber,M.rubber)
    m.box(.043,1.043,-.773,.291,.122,.121,upper,M.metal)
    m.box(.043,1.043,-.709,.277,.108,.015,0x0d1116,M.rubber)
    tag(.046,1.069,-.698,'TRAYECTO',.188,.024,0xf7dfb3,M.backlit)
    tag(.121,1.027,-.698,'KM',.046,.029,0xe8c06e,M.signLED)
    for(let j=0;j<3;j++)m.box(-.08+j*.011,1.073,-.699,.008,.009,.004,j===0?red:0x527560,M.light)
  }else{
    // Keep the glove box accessible, including the lock, seam and trim.
    m.box(.447,.74,-.594,.473,.015,.022,trim,M.metal)
    m.box(.387,.728,-.579,.144,.039,.03,lower,M.rubber)
    for(let i=0;i<5;i++){
      m.box(.342+i*.034,.718,-.564,.031,.004,.006,trim,M.metal)
    }
    const label=b.van?'CARGA':b.classic?'CLÁSICO':b.coupe?'SPORT':b.tall?'4X4':'ALMERÍA'
    tag(.523,.82,-.604,label,.133,.029,0xe7dacb)
    m.box(0,.587,-.198,.221,.106,.277,lower,M.rubber)
    m.box(0,.632,-.173,.17,.036,.219,trim,M.chrome)
    m.box(0,.649,-.176,.144,.013,.193,rubber,M.rubber)
    m.tube([0,.649,-.187],[0,.771,-.137],.026,.018,alloy,M.chrome,9)
    m.ellipsoid(0,.77,-.137,.045,.052,.044,lower,M.rubber,9,6)
    for(const s of [-1,1])m.tube([s*.06,.906,-.665],[s*.06,.957,-.601],.01,.014,trim,M.metal,6)
    for(let i=0;i<3;i++)m.box(-.111+i*.089,.567,-.516,.064,.062,.047,upper,M.rubber)
  }
  m.box(0,1.351,-.345,.211,.065,.037,rubber,M.rubber)
  m.box(0,1.352,-.325,.203,.053,.008,0x859195,M.chrome)
  if(operated){
    m.box(-.398,1.017,-.676,.117,.090,.094,0x151b21,M.rubber)
    tag(-.392,.991,-.625,'KM/H',.062,.012,0xdcf3fa,M.signLED)
    m.quad([-.098,1.327,-.319],[.098,1.327,-.319],[.098,1.377,-.319],[-.098,1.377,-.319],0x81949e,M.mirror,[.004,.492,.996,.008])
    m.tube([-.381,.92,-.593],[-.381,.851,-.312],.071,.058,0x2d3034,M.rubber,9)
    return
  }
  for(let s of [-1,1]){
    m.box(s*.819,.641,.079,.075,.531,1.494,upper,M.rubber)
    m.box(s*.793,.721,.079,.091,.117,.928,lower,M.plaster)
    m.box(s*.758,.887,-.15,.048,.045,.244,trim,M.metal)
    m.box(s*.777,.667,.1,.047,.021,.703,trim,M.metal)
    m.box(s*.751,.773,-.038,.052,.007,.058,0x78797e,M.metal)
  }
  m.tube([-.381,.92,-.593],[-.381,.923,-.505],.071,.058,0x2d3034,M.rubber,9)
  for(let j=0;j<3;j++){
    const a=TAU*(j+.26)/3
    m.tube([-.381,.923,-.554],[-.381+Math.sin(a)*.171,.923+Math.cos(a)*.164,-.562],.024,.016,upper,M.rubber,6)
  }
}
export function tripCounter(renderer,v,store){
  const digits=((v.odometer||0)/1000).toFixed(2).replace('.',',')
  if(store.text!==digits){
    if(store.mesh)renderer.free(store.mesh)
    const m=new Mesh()
    letters(m,digits,[.008,1.024,-.697],[1,0],.168,.059,0xff884e,null,M.signLED)
    store.text=digits
    store.mesh=renderer.upload(m)
  }
  return store.mesh
}
