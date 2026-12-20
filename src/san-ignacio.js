import { M, UP } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'
import { mappedBlock, districtView } from './parcelas.js'
import { playground } from './columpios.js'

const brick=0xd6916f,lime=0xfff9e9,concrete=0xe7d2bb,oak=0x875238
const iron=0x35463c,bronze=0xb88c49,glass=0x316376
const name='Iglesia de San Ignacio de Loyola'

function belfry(m,x){
  m.at(pose(x,0,-1.03),()=>{
    for(const s of [-1,1]){
      m.box(s*.946,8.296,0,.47,8.17,.791,lime,M.plaster)
      m.box(s*.945,7.248,.379,.232,6.338,.037,concrete,M.stone)
    }
    for(const y of [5.963,9.321,12.213])m.box(0,y,0,2.411,.342,.866,lime,M.plaster)
    for(const y of [8.36,11.533]){
      const r=y>10?.389:.521
      m.box(0,y,0,1.672,.146,.204,iron,M.metal)
      m.box(0,y-.123,0,r*1.105,.361,.271,oak,M.iroko)
      m.loft([[y-.23,.16,.16],[y-.321,r*.574,r*.574],[y-.741,r*.704,r*.704],
        [y-.847,r*.812,r*.812],[y-.956,r,r],[y-1.024,r,r]],bronze,M.metal,16)
      m.post(0,y-1.053,0,.139,.058,iron,M.metal,6)
      m.ellipsoid(0,y-1.123,0,.126,.159,.126,iron,M.metal,9,5)
    }
    m.box(0,13.22,0,.139,1.774,.148,iron,M.metal)
    m.box(0,13.589,0,1.024,.139,.154,iron,M.metal)
  })
}

function windowBand(m,w,bottom,h){
  const n=Math.max(2,Math.round(w/1.64)),width=w/n
  panel(m,0,bottom,.031,w-.1,h,iron)
  for(let i=0;i<n;i++){
    const u=(i+.5)*width-w/2
    panel(m,u,bottom+.068,.052,width-.095,h-.123,i%3===1?0x56808b:glass,M.glass)
    panel(m,u,bottom+h*.743,.063,width-.076,.046,iron)
    if(i>0)m.box(u-width*.5,bottom+h*.5,.136,.096,h+.313,.38,lime,M.plaster)
  }
  for(const y of [bottom,bottom+h])m.box(0,y,.074,w+.128,.174,.412,lime,M.plaster)
}

// El desembarco, los cuatro peldaños y la rampa comparten las cotas
// con las que el jugador sube desde el jardín de Sierra de Gredos.
function steps({m,city,base,yaw,point,level}){
  const top=.598,to=level(0,3.7)-.066,rise=(top-to)/4
  const slab=(x,z,w,d,h)=>{
    m.box(x,h*.5-.275,z,w,h+.55,d,concrete,M.marble)
    m.box(x,h-.046,z+d/2,.01+w,.092,.032,lime,M.marble)
    city.addStep(...point(x,z),w,d,yaw,base+h)
  }
  slab(0,1.117,7.279,2.251,top)
  for(let i=0;i<3;i++)slab(0,2.456+.431*i,7.279,.431,top-(i+1)*rise)
  const left=3.639,right=8.866,low=level(right,1.278)-.068
  const pt=(t,s,h=0)=>[left+(right-left)*t,top+(low-top)*t+h,1.182+.977*s]
  m.quad(pt(0,1),pt(1,1),pt(1,-1),pt(0,-1),concrete,M.marble,[0,0,7,2],UP)
  city.addStep(...point((left+right)*.5,1.182),right-left,1.954,yaw,base+top,u=>(u/(right-left)+.5)*(low-top))
  for(const s of [-1,1]){
    m.quad(pt(0,s,-.865),pt(1,s,-.865),pt(1,s),pt(0,s),concrete,M.plaster)
    for(let i=0;i<7;i++)m.tube(pt(i/6,s),pt(i/6,s,.928),.036,.036,iron,M.metal,7)
    for(const h of [.292,.918])m.tube(pt(0,s,h),pt(1,s,h),.046,.046,iron,M.metal,7)
    city.solid(...point((left+right)*.5,1.182+.977*s),right-left,.072,yaw,1.505)
  }
  for(const s of [-1,1]){
    const x=s*3.493
    m.box(x,2.176,.427,.213,3.148,.225,lime,M.plaster)
    city.solid(...point(x,.427),.213,.225,yaw,3.72)
    m.box(s*2.612,1.86,.125,1.624,2.502,.221,glass,M.glass)
    for(let i=0;i<4;i++)panel(m,2.611*s,1.059+.204*i,.246,1.64,.048,bronze)
  }
  m.box(0,3.467,.993,7.551,.302,2.128,lime,M.plaster)
  city.addCeiling(...point(0,.993),7.551,2.128,yaw,base+3.316)
  m.box(0,1.89,.054,3.766,2.593,.124,iron,M.metal)
  for(const s of [-1,1]){
    const x=s*.86
    panel(m,x,.628,.132,1.671,2.479,oak,M.iroko,[0,0,1.38,1.04])
    for(let i=0;i<7;i++)panel(m,x-.658+i*.219,.64,.141,.032,2.432,0x542f1d)
    m.box(s*.146,1.672,.207,.049,.794,.138,bronze,M.metal)
  }
}

function porch(site){
  const {m,w,yaw,height,tree}=site
  m.box(0,height-.051,0,w+.124,.293,.48,lime,M.plaster)
  if(w>14 && Math.abs(yaw+.525)<.02){
    belfry(m,-5.824)
    steps(site)
    panel(m,0,3.682,.076,8.205,.626,lime)
    letters(m,'SAN IGNACIO DE LOYOLA',[0,3.981,.101],[1,0],7.217,.529,iron)
    for(const s of [-1,1]){
      const x=s*5.61
      panel(m,x,.283,.027,2.733,2.929,lime,M.marble)
      for(let j=0;j<6;j++){
        const u=x-.994+.403*j
        panel(m,u,.521,.048,.322,2.397,glass,M.glass)
        for(let i=0;i<5;i++){
          const color=[0x287a91,0x31776e,0xe4b451,0xac4932][(i+j)%4],y=.665+.433*i
          m.quad([u,y,.082],[u+.149,y+.26,.082],[u,y+.397,.082],[u-.149,y+.26,.082],color,M.metal)
        }
      }
      tree(s<0?-9.66:6.39,5.364,'palm',8.63+1.6*s)
      tree(5.844*s,9.643,'bench',.84,-s*Math.PI/2)
      tree(9.871*s,8.253,'tree',6.031)
      tree(5.774*s,13.687,'lamp',4.314)
    }
  }else if(Math.sin(yaw)<-.91)windowBand(m,w,1.254,2.21)
}

export function* sanIgnacio(world){
  const ok=mappedBlock(world,1112.91,-2084.64,name,{height:8.432,color:brick,material:M.brick},site=>{
    const {w,m,yaw,height,tree}=site
    if(w>5){
      windowBand(m,w,4.412,3.251)
      m.box(0,height-.072,.036,w+.144,.317,.624,concrete,M.plaster)
      if(yaw>0 && yaw<.42){
        m.box(-2.246,4.332,.351,3.172,8.798,.552,lime,M.plaster)
        m.box(-2.246,5.212,.702,.235,5.323,.209,iron,M.metal)
        m.box(-2.246,6.374,.703,2.153,.225,.21,iron,M.metal)
        for(const x of [-5.571,5.926])tree(x,1.84,'cypress',8.65)
      }
    }
  })
  if(!ok)return
  yield
  const hall=mappedBlock(world,1122.25,-2077.95,name,{height:4.683,color:brick,material:M.brick},porch)
  yield
  const park=playground(world)
  if(hall)districtView(world.city,'Piedras Redondas','San Ignacio de Loyola',
    [1128.34,-2054.37],[1120.35,-2069.79],-.205,
    {aliases:'parroquia sierra de gredos parque infantil',angles:park?[park]:[]})
}
