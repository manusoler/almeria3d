import { athleticsApron, fieldEvents } from './anexo-pruebas.js'
import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { bounds, len2, offset, pose } from './math.js'
import { pitch } from './stadium.js'
import { letters } from './lettering.js'
import { entrance } from './plots.js'
import { annex, inner, length, width, outside, lapPoint, lapLength } from './sports-plan.js'

const white=0xfffff9, metal=0x9ca9aa, graphite=0x434d52, azure=0x1675b7, course=0x338ecd
const half=length*.5
export function athletics(m,gl,measured=false){
  const rubber=measured?0x1e58af:course
  const k=52
  // Sector coordinates are shared between the grass, kerb, lanes and apron.
  // Leave the tangent straight in one piece so no drift accumulates along it.
  const path=[]
  for(const s of [-1,1])for(let i=0;i<=k;i++){
    const a=i*Math.PI/k
    path.push((r,h)=>[-s*Math.cos(a)*r,h,s*(half+r*Math.sin(a))])
  }
  for(let i=0;i<path.length;i++){
    const p=path[i],q=path[(i+1)%path.length]
    const strip=(a,b,h,c,mat,uv)=>m.quad(p(a,h),p(b,h),q(b,h),q(a,h),c,mat,uv,UP)
    strip(0,inner,.016,0x568b3f,M.grass,[0,0,9,i%(k+1)===k?21:.58])
    strip(inner-.14,inner+.087,.059,0xe3e6e2,M.metal)
    strip(inner,outside,.035,rubber,M.lanes,[0,0,8,1])
    strip(outside,outside+1.12,.025,measured?0x418dc2:azure,M.rubber)
    strip(outside+1.12,outside+1.35,.04,metal,M.metal)
    if(!gl)for(let l=0;l<=8;l++){
      const r=inner+width*l
      strip(r-.034,r+.034,.045,white,M.stripe)
    }
  }
  // Home straight, photo finish, staggered 400 m starts plus relay marks.
  if(measured)athleticsApron(m,gl)
  else m.floor(inner+width*4,.014,0,width*8,131,course,M.lanes,[0,0,8,1])
  const marker=(d,r,a,b,c,h=.068)=>{
    const [u,v,t]=lapPoint(d,r)
    m.at(pose(u,h,v,t),()=>m.floor(0,0,0,a,b,c,M.stripe))
  }
  for(let i=0;i<8;i++){
    const r=inner+width*(i+.5), la=inner+i*width+(i?.20:.30)
    marker(0,r,width,.10,white)
    marker((lapLength(la)-400)*(r/la),r,width,.073,white)
    for(const d of [87,187,287])marker((lapLength(la)-400+d),r,width,.085,0xffd340)
    for(const d of [102,202,302])marker((lapLength(la)-400+d),r,width,.09,0xca4e39)
    for(let j=0;j<10;j++)marker(-13.72-9.14*j,r+.466,.21,.103,white)
    m.floor(r,.057,100-half,width,.078,white,M.stripe)
    // Numbers lie flat and read from the 100 m starting line.
    for(const z of [-half+1.26,100-half+1.2]){
      m.at(pose(r,.064,z,0,-Math.PI/2),()=>letters(m,String(i+1),[0,0,0],[1,0],.965,1.98))
    }
  }
  for(const d of [-1,1]){
    for(const u of [inner-.19,outside+.57]){
      m.box(u,.581,-half*d,.115,1.09,.119,white,M.metal)
      m.box(u,.772,-half*d,.121,.254,.123,graphite)
    }
  }
  // Different coloured take-off areas at the two ends of the oval.
  if(!measured)for(const z of [-1,1]){
    m.floor(0,.026,z*65,36,13,azure,M.rubber)
    for(const u of [-12,11]){
      m.floor(u,.043,z*65,1.26,12.41,course,M.rubber)
      m.floor(u,.047,z*64,1.27,.14,white,M.stripe)
    }
    for(const x of [-30,-24,-18,-12,-6,6,12,18,24,30]){
      m.post(x,.043,z*56,.23,.112,0xed7131,M.plain,6,.037)
      m.post(x,.154,z*56,.045,.086,white,M.plain,6,.073)
    }
  }
  // Long jump runway, takeoff board, white perimeter and two sand pits.
  m.floor(-48.9,.012,0,2.973,96,course,M.rubber)
  for(const s of [-1,1]){
    m.floor(-48.9+s*.61,.024,0,.055,96,white,M.stripe)
    m.floor(-48.9,.024,s*33.88,1.24,.19,white,M.stripe)
    m.floor(-48.9,.026,s*42.31,3.1,9.3,white,M.stripe)
    m.floor(-48.9,.032,s*42.31,2.92,9.1,0xe8cda5,M.sand,[0,0,.64,2])
  }
}

function spectators(m) {
  // A pair of blocks of 35 seats, five rows and a centre stair.
  for(const side of [-1,1]){
    const z=side*9.38
    for(let j=0;j<5;j++){
      const x=-52.52-.82*j,y=.195+j*.4
      m.box(x,y*.5-.09,z,.83,y+.18,17.55,0xbfb5a4,M.plaster)
      for(let k=0;k<35;k++){
        const a=z+(.5+k-17.5)*.49
        const hue=j===2?white:(k%6===1?0x146898:0x1d7aaa)
        m.box(x+.008,y+.207,a,.46,.12,.438,hue,M.plaster)
        m.box(x-.203,y+.431,a,.064,.412,.426,hue,M.plaster)
        m.box(x,y+.101,a,.26,.192,.28,graphite,M.metal)
      }
    }
  }
  for(let i=0;i<10;i++)m.box(-52.317-.41*i,.099*i-.024,0,.414,.198*i+.18,1.6,0xc0ad8e,M.plaster)
  for(let z=-18.7;z<19;z+=6.23){
    m.post(-56.77,0,z,5.77,.135,graphite,M.metal)
    m.tube([-56.77,5.331,z],[-51.02,6.11,z],.129,.11,graphite,M.metal,6,false)
    m.tube([-56.77,3.814,z],[-52.05,5.954,z],.124,.068,graphite,M.metal,6,false)
  }
  m.box(-56.77,1.42,0,.19,3.17,37.83,0xddd8cd,M.plaster)
  m.at(pose(-54,5.886,0,0,0,.133),()=>{
    m.box(0,0,0,6.64,.177,38.3,0xe8e8e2,M.metal)
    for(let k=-3;k<4;k++)m.box(k,-.139,0,.052,.132,38.2,0xa0a8a6,M.metal)
  })
  m.box(-50.688,6.25,0,.15,.61,38.3,0x226288,M.metal)
  letters(m,'ALMERÍA    ·    ANEXO',[ -50.585,6.25,0],[0,-1],16,.712)
  for(const s of [-1,1]){
    for(let i=0;i<11;i++)m.post(-52.18,0,s*(1.027+i*1.728),1.13,.027,metal,M.metal,5)
    m.tube([-52.18,1.13,s*1.022],[-52.18,1.13,s*18.34],.043,.043,metal,M.metal,6,false)
    m.tube([-52.16,.981,s*.928],[-56.14,2.914,s*.928],.042,.042,metal,M.metal,6)
    for(let i=0;i<=5;i++)m.post(-52.16-.79*i,.375*i,s*.928,1.029,.031,metal,M.metal,5)
  }
}

function fence(m,city,t){
  const world=(u,v)=>offset([t.x,t.z],u,v,t.yaw)
  const section=(a,b)=>{
    const [u,v]=world(...a),[x,z]=world(...b)
    const w=len2(u-x,v-z)
    const yaw=Math.atan2(z-v,x-u),cx=(u+x)*.5,cz=(v+z)*.5
    if(!city.site(cx,cz,w+.1,.33,yaw,0))return
    city.solid(cx,cz,w+.1,.19,yaw,1.43)
    const d=Math.atan2(b[1]-a[1],b[0]-a[0])
    m.at(pose((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,d),()=>{
      m.box(0,.038,0,w,.42,.34,0xd4cbbc,M.plaster)
      for(const h of [.33,1.26])m.box(0,h,0,w,.058,.066,0x5e7580,M.metal)
      const n=Math.ceil(w/2.3)
      for(let i=0;i<n;i++)m.post(-w/2+i*w/n,.24,0,1.11,.039,0x536e76,M.metal,5)
    })
  }
  const lines=(a,b)=>{
    const n=Math.ceil(len2(b[0]-a[0],b[1]-a[1])/15)
    const p=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]
    for(let i=0;i<n;i++)section(p(i),p(i+1))
  }
  for(const s of [-1,1]){
    for(const d of [-1,1]) {
      const x=s>0?52:-59.61
      lines([x,d*5.25],[x,d*64])
      lines([x,d*64],[s*28,d*93])
      lines([s*28,d*93],[s*4.2,d*93])
    }
    const p=world(s*4.24,93)
    if(city.survey || city.site(...p,.46,.46,0,0)){
      city.prop('wall',...p,0,.245,4.22)
      m.box(s*4.24,2.06,93,.31,4.31,.31,0x35668a,M.metal)
    }
  }
  m.box(0,3.88,93,8.91,.934,.232,0x164264,M.metal)
  letters(m,'PISTA DE ATLETISMO',[0,3.889,93.122],[1,0],8.12,.874)
}

export function runningTrack(world) {
  const {city}=world,t=city.land.annex,{x,z,y,yaw}=t
  const p=(u,v)=>offset([x,z],u,v,yaw)
  // Never lay the pitch over a through street from a newer map.
  if(city.map.source!=='local' && t.source==='local'){
    const corners=[p(-46,-80),p(46,-80),p(46,80),p(-46,80)]
    if(!city.available(corners,bounds(corners)))return
  }
  const playing=new LandmarkMesh(),panels=new LandmarkMesh()
  playing.at(pose(x,y,z,yaw),()=>{
    athletics(playing,!!world.renderer.gl,city.survey)
    if(city.survey)fieldEvents(playing,city,t)
    pitch(playing,city,1,!!world.renderer.gl,t)
  })
  panels.at(pose(x,y,z,yaw),()=>{
    const q=p(-54.5,0)
    if(city.site(...q,5.22,38.12,yaw,0)){
      spectators(panels)
      for(const s of [-1,1])city.solid(...p(-54.5,9.98*s),5.24,18.04,yaw,3.35)
      city.solid(...p(-56.615,0),.312,2.014,yaw,3.355)
      city.addStep(...p(-54.288,0),4.358,2.016,yaw,t.y,u=>{
        const i=Math.min(9,Math.max(0,Math.floor((2.176-u)/.41)))
        return .066+.198*i
      })
      city.addCeiling(...p(-54.046,0),6.611,38.3,yaw,t.y+5.669)
      if(city.survey)trackWings(panels,city,t)
    }
    fence(panels,city,t)
  })
  city.track=t
  entrance(city,36,annex,[x,z,1,yaw])
  if(city.survey && t.source!=='local'){
    const entry=city.entrances.get(36)
    Object.assign(entry,{access:p(0,103.1),face:p(0,54.2),pitch:-.027,
      carAccess:[2425.1,218.61],roadside:[...p(0,91.3),-.04]})
  }
  world.attachLandmark(x,z,playing,108,522,.32).overhead=1035
  world.attachLandmark(x,z,panels,109,416,.36).overhead=907
}

// The long narrow changing rooms on the west straight continue behind the
// blue grandstand. Alternating bays keep the doors visible from lane eight.
function trackWings(m,city,t){
  const pt=(u,v)=>offset([t.x,t.z],u,v,t.yaw)
  const wall=0xe6e1d7,blue=0x266891
  for(const s of [-1,1]){
    const v=32.858*s
    city.solid(...pt(-59.76,v),7.58,27.17,t.yaw,3.54)
    m.box(-59.76,1.49,v,7.58,3.788,27.17,wall,M.plaster)
    m.box(-59.76,3.497,v,8.247,.228,27.58,metal,M.metal)
    m.box(-56.713,3.494,v,5.819,.149,27.53,0xe9ebe6,M.metal)
    m.box(-53.876,3.43,v,.21,.468,27.62,blue,M.metal)
    m.box(-55.951,.166,v,.22,.38,27.19,graphite,M.metal)
    for(let i=0;i<6;i++){
      const z=v+(i-2.5)*4.513
      m.post(-54.18,-.21,z-1.833,3.75,.092,graphite,M.metal,6)
      m.box(-55.904,2.438,z, .182,.863,3.95,graphite,M.metal)
      m.box(-55.81,2.447,z,.064,.748,3.81,0x446374,M.glass)
      for(const q of [-1,1])m.box(-55.753,2.431,z+q*.711,.042,.82,.057,metal,M.metal)
      if(i%2===0){
        m.box(-55.739,1.122,z+.334,.18,2.284,1.65,blue,M.metal)
        m.box(-55.619,1.01,z-.232,.101,.092,.209,wall,M.metal)
        m.box(-55.781,1.722,z-.98,.131,.391,.589,blue,M.metal)
        letters(m,String(1+i+(s>0?1:0)),[-55.687,1.722,z-.98],[0,-1],.253,.398)
      }
      m.box(-54.914,3.357,z,.225,.083,1.811,white,M.lamp)
    }
  }
  city.solid(...pt(-60.21,0),6.611,38.67,t.yaw,3.26)
  m.box(-60.21,1.42,0,6.611,3.537,38.67,wall,M.plaster)
  m.box(-60.21,3.325,0,7.04,.276,38.67,metal,M.metal)
  for(const d of [-1,1])for(const s of [-1,1]){
    const x=s>0?46:-51,z=60.16*d
    if(!city.site(...pt(x,z),1.25,1.25,0,0))continue
    city.prop('wall',...pt(x,z),0,.265,18.3)
    m.post(x,-.3,z,18.58,.184,graphite,M.metal,7,.112)
    const a=Math.atan2(x,-z)
    m.at(pose(x,18.2,z,a),()=>{
      m.box(0,0,0,3.726,.243,.281,graphite,M.metal)
      for(let j=-2;j<=2;j++) {
        m.box(j*.713,.076,0,.678,.758,.426,metal,M.metal)
        m.box(j*.713,.074,.227,.612,.669,.059,white,M.lamp)
      }
    })
  }
}
