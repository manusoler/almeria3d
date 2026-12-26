import { ellipse,sections,lightTower,stadiumSkin,stadiumAccess } from './estadio-piel.js'
import { gameField } from './estadio-campo.js'
import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { bounds, len2, mix, pose, TAU, offset } from './math.js'
import { letters } from './lettering.js'
import { entrance as registerGate } from './plots.js'
import { fitMesh } from './architecture.js'
import { flag } from './brisa.js'
import { goal, penaltySpots } from './porteria.js'

const pearl=0xf5f2e9, red=0xd71f2a, wine=0x8e121f, steel=0x82919b, dark=0x303a42
const x=2545, z=-4, N=sections, inc=TAU/N
function run(i,k){
  const [u,v]=ellipse(i,k), [a,b]=ellipse(i+1,k)
  return [u,v,a,b,len2(a-u,b-v),Math.atan2(b-v,a-u)]
}
function shape(i,s,angle=0) {
  return [[i,0],[i+1,0],[i+1,1],[i,1]].map(([j,k])=>{
    const [u,v]=ellipse(j,k)
    return offset([x,z],s*u,s*v,angle)
  })
}
// Imported paths vary, especially in the concourse. Cut additional walkways
// through the affected bays instead of removing the entire building.
function layout(city){
  let best,score=-Infinity
  for(const s of [1,.94,.87,.79,.71,.64]) {
    const gaps=new Set()
    for(let i=0;i<N;i++){
      if(i%24===0 || i%24===23)continue
      const p=shape(i,s,city.stadiumAngle)
      if(!city.available(p,bounds(p)))gaps.add(i)
    }
    const value=s-2.8*gaps.size/N
    if(value>score){best={s,gaps};score=value}
    if(value>.91 || score>s)break
  }
  return best
}

export function pitch(m,city,s,gl,at=null,layout='regular'){
  const white=0xffffff
  // UVs in pitch metres keep the markings stable even when the stand is rescaled.
  if(!at)m.floor(0,.026,0,80,118,0x558738,M.turf,[-40,-59,40,59])
  // The main ground and the Anexo share a 105 × 68 m pitch.
  // Los Molinos uses the smaller F-11 dimensions recorded by the RFAF.
  const [A,B,turf]=layout==='campra'?[31.5,50,M.campra]:layout==='cortes'?[29,49.5,M.cortes]:[34,52.5,M.turf]
  const lineStep=(B+.048)/9
  const field={
    id:at?.id??(layout==='cortes'?61:at?36:9),kind:'football',x:at?.x??x,z:at?.z??z,
    y:(at?.y??city.land.pitchHeight)+goal.turf*s,yaw:at?.yaw??city.stadiumAngle??0,s,w:A,d:B,
    stadium:!at,track:!!at&&layout!=='cortes'
  }
  const margin=field.stadium?6:1
  city.addStep(field.x,field.z,2*(A+margin)*s,2*(B+margin)*s,field.yaw,field.y)
  city.pitches.push(field)
  city.courts.push(field)
  if(field.stadium)city.penaltySpots=penaltySpots(field,city.survey && s===1)
  for(let i=-9;i<9;i++){
    m.floor(0,goal.turf,(i+.5)*lineStep,A*2+.066,lineStep+.001,i%2?0x689f40:0x558938,turf,[-A-.033,i*lineStep,A+.033,(i+1)*lineStep])
  }
  const line=(u,v,w,d)=>{if(!gl)m.floor(u,.055,v,w,d,white,M.stripe)}
  const arc=(u,v,r,from=0,to=TAU,steps=64)=>{
    if(gl)return
    const p=(a,r)=>[u+Math.sin(a)*r,.055,v+Math.cos(a)*r]
    for(let i=0;i<steps;i++){
      const a=mix(from,to,i/steps),b=mix(from,to,(i+1)/steps)
      m.quad(p(a,r-.063),p(a,r+.063),p(b,r+.063),p(b,r-.063),white,M.stripe)
    }
  }
  for(const d of [-1,1]){
    line(d*A,0,.12,B*2+.12)
    line(0,d*B,A*2,goal.line)
    for(const [w,l] of [[40.32,16.5],[18.32,5.5]]){
      line(0,d*(B-l),w,.12)
      for(const i of [-1,1])line(i*w/2,d*(B-l/2),.12,l)
    }
    const angle=Math.acos(5.5/9.15),start=d<0?0:Math.PI
    arc(0,d*(B-goal.mark),9.15,start-angle,start+angle,23)
    line(0,d*(B-goal.mark),.26,.26)
    for(const j of [-1,1]){
      const a=Math.atan2(-j,-d)
      arc(j*A,d*B,1,a-TAU/8,a+TAU/8,9)
      m.post(j*A,0,d*B,1.55,.026,pearl,M.metal,6)
      flag(m,j*A,1.55,d*B,.384,.28,[0xff7623],{pointed:true})
    }
    m.at(pose(0,0,d*B,d<0?Math.PI:0),()=>{
      const {half,bar,net:depth,roof,post}=goal
      const net=(a,b)=>m.tube(a,b,.011,.011,0xd1d4cf,M.cloth,3,false)
      for(const j of [-1,1]){
        const u=j*half
        m.post(u,0,0,bar+post,post,white,M.metal,10)
        const pos=at?offset([at.x,at.z],u*s,B*s*d,at.yaw):offset([x,z],u*s,B*s*d,city.stadiumAngle||0)
        if(city.site(...pos,.12,.12,0,0))city.prop('wall',...pos,0,.068*s,2.52*s)
        m.tube([u,bar,0],[u,bar,roof],.035,.035,pearl,M.metal,7)
        m.tube([u,bar,roof],[u,0,depth],.03,.03,pearl,M.metal,7)
        for(let i=1;i<=15;i++){
          const h=bar*i/15
          net([u,h,0],[u,h,mix(depth,roof,i/15)])
        }
        for(let i=1;i<=9;i++)net([u,bar,i*roof/10],[u,0,i*depth/10])
      }
      m.tube([-half-post,bar,0],[half+post,bar,0],post,post,white,M.metal,10)
      for(let i=0;i<15;i++){
        const h=bar*i/15,z=mix(depth,roof,i/15)
        net([-half,h,z],[half,h,z])
      }
      for(let i=-22;i<=22;i++){
        const u=half*i/22
        net([u,0,depth],[u,bar,roof])
        net([u,bar,roof],[u,bar,0])
      }
    })
  }
  line(0,0,A*2,.12); line(0,0,.31,.31)
  arc(0,0,9.15)
}
function tier(m,i,opening,rise){
  const pos=(j,k,h)=>{
    const [u,v]=ellipse(j,k)
    return [u,h+k*k*rise,v]
  }
  const span=(k,h,k2,h2,c,mat=M.plaster,end=i+1)=>{
    const a=pos(i,k,h),b=pos(end,k,h),d=pos(i,k2,h2),e=pos(end,k2,h2)
    m.quad(b,a,d,e,c,mat,[0,0,Math.round(len2(a[0]-b[0],a[2]-b[2])/.49),1],null,[.7,.7,1,1])
  }
  const end=i%4===0?i+.77:i+1
  const gap=i%8===3
  const rows=(offset,n,bottom,delta,rise,upper)=>{
    for(let j=0;j<n;j++){
      const k=offset+j*delta, y=bottom+j*rise, aisle=gap && (upper?j<7:j>n-6)
      const behind=k+delta
      const color=aisle?0x402c31:(i%12===6 || i%12===5) && upper && j>n-5?pearl:
        (j%3===0?0xd4202a:0xdf2330)
      span(k,y,behind,y,aisle?0x352931:0xa9a199)
      span(behind,y,behind,y+rise,aisle?0x3f3434:0x928e8b)
      span(k+.004,y+.06,k+.006,y+rise+.27,color,aisle?M.metal:M.seat,end)
      span(k+.006,y+rise+.27,behind,y+rise+.021,aisle?0x3d292d:0x981427,M.metal,end)
    }
  }
  if(!opening){
    span(0,-.25,0,.91,0x263244,M.metal)
    rows(0,16,.91,.021,.36,false)
    span(.336,6.67,.43,6.67,0x9a8b81)
  } else {
    span(.336,5.45,.43,5.45,0x736969)
    span(.336,5.45,.336,6.67,wine,M.metal)
  }
  span(.43,5.4,.43,7.53,0x303337)
  span(.416,6.67,.416,7.43,red,M.metal)
  span(.416,7.43,.416,7.58,pearl,M.metal)
  rows(.43,22,7.53,.022,.418,true)
  span(.914,16.726,1,16.726,dark)
  span(.95,16.72,.95,20.05,0x425968,M.glass)
  span(.92,19.93,.92,20.34,pearl,M.metal)
  if(i>=66 && i<78) {
    // The press boxes are recessed above the central grandstand.
    span(.793,14.33,.793,14.87,pearl,M.plaster)
    span(.793,14.87,.793,18.3,0x284451,M.glass)
    span(.775,18.3,.935,18.72,pearl,M.metal)
    m.tube(pos(i,.794,14.2),pos(i,.794,18.62),.13,.13,pearl,M.metal,5,false)
  }
  if(i%2===0 && !opening){
    const [u,v,a,b,w,t]=run(i,.415)
    const word=['ALMERÍA','ANDALUCÍA','ALMERÍA','MEDITERRÁNEO'][(i/2)%4]
    letters(m,word,[(u+a)/2,7.03+.415*.415*rise,(v+b)/2],[-Math.cos(t),-Math.sin(t)],w*.91,.94)
  }
}

// El muro acompaña la curva de las gradas en tramos cortos. Las franjas
// usan los mismos cortes y se separan de él hacia el paso.
function tunnel(m,i,side,rise){
  const lip=.336,cuts=[0,.067,.134,.201,.268,lip,.469,.602,.735,.868,1]
  const p=(k,h,out=0)=>{
    const [u,v]=ellipse(i,k),[a,b]=ellipse(i+side*.05,k),d=len2(a-u,b-v)
    return [u+(a-u)/d*out,h+k*k*rise,v+(b-v)/d*out]
  }
  const wall=k=>mix(-3,6.91,Math.min(1,k/lip)),edge=k=>mix(.91,6.91,Math.min(1,k/lip))
  const band=(k,q,low,high,paint,out)=>
    m.quad(p(k,low,out),p(q,low,out),p(q,high,out),p(k,high,out),paint,M.metal)
  for(let j=1;j<cuts.length;j++){
    const k=cuts[j-1],q=cuts[j]
    if(k)m.quad(p(k,-3),p(q,-3),p(q,wall(q)),p(k,wall(k)),0xafa59c,M.plaster)
    else m.tri(p(k,-3),p(q,-3),p(q,wall(q)),0xafa59c,M.plaster)
    if(k<lip)m.quad(p(k,wall(k)),p(q,wall(q)),p(q,edge(q)),p(k,edge(k)),wine,M.plaster)
    band(k,q,.47,.73,red,.03)
    if(k>=lip)band(k,q,1.66,2.1,wine,.03)
  }
}

function roof(m,i) {
  const pos=(j,k,h)=>{
    const [u,v]=ellipse(j,mix(.385,.982,(k-.436)/.694))
    return [u,21.6+1.57*Math.sin(j*inc)**2+h,v]
  }
  const panel=(k,y,k2,y2,c)=>m.quad(pos(i,k,y),pos(i+1,k,y),pos(i+1,k2,y2),pos(i,k2,y2),c,M.metal)
  panel(1.13,0,.436,1.69,i%3===0?0xe4e5e3:pearl)
  panel(1.13,-1,1.13,.05,pearl)
  panel(.436,.89,.436,1.69,0xb7bdbe)
  panel(.436,.72,.436,.98,pearl)
  const bar=(j,a,b,v,w,r,c)=>m.tube(pos(j,a,b),pos(j,v,w),r,r,c,M.metal,5,false)
  bar(i,1.122,.05,.436,1.721,.113,pearl)
  bar(i,1.13,-.78,.947,-2.17,.142,steel)
  bar(i,.947,-2.17,.436,1.32,.142,pearl)
  for(let n=0;n<4;n++){
    const d=.94-.124*n
    bar(i,d,-2.13+n*.855,d-.065,.392+n*.31,.094,steel)
    bar(i,d-.124,-1.275+n*.855,d-.065,.392+n*.31,.094,pearl)
  }
  if(i%2===0){
    const [u,v,a,b,w,t]=run(i,.448)
    m.at(pose((u+a)/2,pos(i,.448,0)[1],(v+b)/2,t),()=>{
      m.box(0,0,0,w*.69,.87,.43,0x515969,M.metal)
      for(let j=-1;j<2;j++)m.box(j*w*.205,0,-.245,w*.191,.64,.063,pearl,M.lamp)
    })
  }
}
export function* stadium(world){
  const city=world.city, y=city.land.pitchHeight
  const angle=city.stadiumAngle=city.survey?.055:0
  const {s,gaps}=layout(city), ring=new LandmarkMesh(),inside=new LandmarkMesh()
  const gate=i=>i%24===0 || i%24===23 || gaps.has((i+N)%N)
  registerGate(city,9,[x,z,0],[x,z,s,angle])
  const rise=(city.land.concourse||0)/s
  ring.at(pose(x,y+rise,z,angle),()=>{
    for(let i=0;i<N;i++){
      const open=gate(i)
      stadiumSkin(ring,i,open,rise)
      roof(ring,i)
      if(!open)city.solidShape(shape(i,s,angle),20*s)
      if(i%24===12)lightTower(ring,i)
      if(i%24===0)stadiumAccess(ring,i)
    }
  })
  yield
  inside.at(pose(x,y,z,angle),()=>{
    pitch(inside,city,s,!!world.renderer.gl)
    if(city.survey && s===1)gameField(inside,city,world,x,y,z,angle)
    for(let i=0;i<N;i++){
      tier(inside,i,gate(i),rise)
      if(gate(i)!==gate(i-1))tunnel(inside,i,gate(i)?1:-1,rise)
    }
  })
  yield
  fitMesh(ring,x,y,z,s)
  fitMesh(inside,x,y,z,s)
  world.attachLandmark(x,z,ring,139,1450,.73)
  world.attachLandmark(x,z,inside,123,238,.67).overhead=1296
}
