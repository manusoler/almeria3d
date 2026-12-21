import { arcadeTop } from './architecture.js'
import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { districtView, mappedBlock } from './parcelas.js'
import { plazaEspana } from './plaza-espana.js'
import { hangBells } from './repique.js'
import { panel } from './viviendas.js'

const name='Iglesia de San Antonio de Padua'
const lime=0xfffbee,cream=0xe6d4b8,sand=0xcfac87,red=0xc25c37,rust=0x9b4428
const iron=0x303636,wood=0x5c3022,bronze=0xad8641,glass=0x254652
const axis=2.436,eave=5.573,porch=2.813,apron=.066,landing=apron+3*.151

function tiles(m,x,y,z,w,d,rise,n){
  const pt=(i,t)=>[x+w*(i/n-.5),y+rise*t,z-d*t]
  m.quad(pt(0,0),pt(n,0),pt(n,1),pt(0,1),rust,M.brick,[0,0,w/3.2,d/1.94])
  for(let i=0;i<=n;i++)
    m.tube(pt(i,0),pt(i,1),.093,.079,i%4?red:0xdb814a,M.plaster,5,false)
  m.tube(pt(0,0),pt(n,0),.074,.074,rust,M.plaster,7)
}

function lattice(m,x,y,z,r,h,gate){
  const n=gate?9:4
  for(let i=-n;i<=n;i++){
    const u=i*r/(n+.45)
    const top=y+Math.sqrt(r*r-u*u)
    m.box(x+u,(top+h)*.5,z,i===0?.046:.026,top-h,.039,iron,M.metal)
  }
  for(const yy of [h+.144,y-.546,y-.429,y])
    m.box(x,yy,z+.022,2*r,.039,.037,iron,M.metal)
  if(gate)for(const s of [-1,1]){
    m.tube([x+s*.021,h+.16,z],[x+s*r,h+.16+(y-h-.733)*.63,z],.026,.028,iron,M.metal,5)
    m.box(x+s*.115,h+1.052,z+.057,.061,.335,.06,bronze,M.metal)
  }
}

function windowArch(m,x,y,z,r,h){
  const arc=i=>[x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r,z]
  for(let i=0;i<12;i++){
    m.tri([x,y,z],arc(i),arc(i+1),glass,M.glass)
    m.tube(arc(i),arc(i+1),.071,.071,cream,M.plaster,5,false)
  }
  panel(m,x,y-h,z,2*r,h,glass,M.glass)
  for(const s of [-1,1])m.box(x+r*s,y-h/2,z,.131,h,.177,cream,M.plaster)
  m.box(x,y-h,z,2*r+.342,.17,.354,sand,M.stone)
  lattice(m,x,y,z+.055,r,y-h,false)
}

function door(m,x,w){
  const z=-porch+.095
  m.box(x,1.966,z,w+.336,3.407,.179,cream,M.stone)
  m.box(x,1.853,z+.073,w,3.14,.176,wood,M.iroko)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)m.box(x+s*w*.25,.674+i*.716,z+.176,w*.398,.566,.074,0x814829,M.iroko)
    m.box(x+s*.142,1.467,z+.253,.078,.426,.114,bronze,M.metal)
    for(const y of [.607,2.873])m.box(x+s*w*.353,y,z+.225,w*.252,.079,.047,iron,M.metal)
  }
}

function portico({m,base,point,yaw,city,w}){
  // El rellano une los dos bordillos de la esquina. Las tres losas se
  // ensanchan hacia la plaza para poder subir también por los lados.
  m.box(.31,apron-.223,2.904,w+1.217,.446,5.808,cream,M.tile)
  city.addStep(...point(.31,2.904),w+1.217,5.808,yaw,base+apron)
  for(let i=0;i<3;i++){
    const span=w-2.423+i*.824,d=2.202+.414*i,y=landing-i*.151
    m.box(.291,y-.407,d/2,span,.814,d,cream,M.stone)
    m.box(.291,y-.041,d/2,span+.02,.082,d+.022,0xf5ebd6,M.marble)
    city.addStep(...point(.291,d/2),span,d,yaw,base+y)
  }
  m.box(0,landing-.358,-porch/2,w,.716,porch,cream,M.stone)
  m.box(0,eave-.144,-porch/2,w,.288,porch,lime,M.plaster)
  const span=4.318
  const bays=(l,r,n,main)=>{
    const step=(r-l)/n,rad=step*.401,y=main?3.168:2.916
    for(let i=0;i<n;i++){
      const x=l+step*(i+.5)
      const mid=main && i===1
      arcadeTop(m,x,y,.069,rad,eave,.587,.063,lime,0xf5ebd7)
      lattice(m,x,y,-.089,rad,landing,true)
      for(const sign of [-1,1]){
        const u=x+sign*(step*.25+rad*.5),width=step*.5-rad
        m.box(u,eave*.5-.16,-.222,width,eave+.32,.582,lime,M.plaster)
        m.box(u,.619,-.211,width,.683,.623,cream,M.stone)
        m.box(u,y-.016,-.207,width+.103,.146,.716,lime,M.plaster)
      }
      if(mid || !main && i===n-1)m.at(pose(0,landing-.279,0),()=>door(m,x,mid?2.54:1.415))
      else windowArch(m,x,2.576,-porch+.033,.546,1.294)
      m.box(x,5.235,-1.62,.692,.187,.404,0xffd782,M.lamp)
    }
  }
  bays(-w/2,axis-1.5*span,3,false)
  bays(axis-1.5*span,axis+1.5*span,3,true)
  bays(axis+1.5*span,w/2,2,false)
  m.box(0,eave-.121,.078,w+.206,.226,.381,cream,M.plaster)
  m.box(0,eave+.212,-1.38,w,.425,2.821,lime,M.plaster)
  tiles(m,0,eave+.051,.346,w+.625,3.461,1.134,128)
}

function rose(m){
  for(const [z,r,c,mat] of [[.055,1.612,cream,M.stone],[.148,1.441,lime,M.plaster],[.214,1.284,glass,M.glass],
    [.286,.44,bronze,M.metal],[.313,.329,0xf1c466,M.lamp]])
    m.tube([0,0,z-.11],[0,0,z],r,r,c,mat,32)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    const p=(angle,r)=>[r*Math.cos(angle),r*Math.sin(angle),.238]
    m.tube(p(a,.401),p(a,1.297),.035,.059,cream,M.plaster,6)
    m.tube(p(a,.9),p(a+TAU/16,.9),.044,.044,cream,M.plaster,5,false)
  }
}

function gable(m,w,d,e,rise){
  const roof=e+rise
  for(const s of [-1,1]){
    m.tri([-w/2,e,d/2*s],[w/2,e,d/2*s],[0,roof,d/2*s],lime,M.plaster)
    m.at(pose(s*w/2,0,0,-s*Math.PI/2),()=>tiles(m,0,e,.231,d+.727,w/2+.24,rise,Math.ceil(d/.26)))
    for(const t of [-1,1])m.tube([0,roof,s*(d/2+.353)],[w*.5*t,e,s*(d/2+.353)],.067,.067,red,M.plaster,6)
  }
  m.tube([0,roof,-d/2-.437],[0,roof,d/2+.437],.172,.172,red,M.plaster,8)
}

function nave(m){
  const z=-17.218,w=11.416,d=28.904
  m.box(axis,8.07,z,w,4.994,d,lime,M.plaster)
  m.at(pose(axis,0,z),()=>gable(m,w,d,10.567,1.913))
  m.at(pose(axis,8.508,-2.765),()=>rose(m))
  m.box(axis,12.964,-2.653,.134,1.834,.153,iron,M.metal)
  m.box(axis,13.276,-2.653,1.063,.128,.145,iron,M.metal)
  for(const s of [-1,1]){
    m.at(pose(axis+w/2*s,0,z,-s*Math.PI*.5),()=>{
      for(let j=-2;j<=2;j++)windowArch(m,j*4.86,8.621,.035,.651,1.251)
      m.box(0,10.369,0,d,.243,.281,cream,M.plaster)
    })
    const u=s>0?14.948:-14.46,span=Math.abs(u-axis)-w/2
    m.at(pose(u,0,-18.68,-s*Math.PI*.5),()=>{
      m.box(0,eave+.105,-span/2,30.692,.215,span,lime,M.plaster)
      tiles(m,0,eave+.213,.225,30.872,span+.262,1.018,109)
    })
  }
  m.box(.278,7.592,-31.959,27.807,4.278,9.638,lime,M.plaster)
  m.at(pose(.278,0,-31.959,Math.PI/2),()=>gable(m,9.638,27.807,9.731,1.576))
  // Tambor de seis caras sobre el crucero. Los dos faldones llegan
  // hasta el tambor sin atravesar la linterna.
  m.at(pose(axis,0,-31.95),()=>{
    m.at(pose(0,0,0,Math.PI/6),()=>{
      m.post(0,9.572,0,3.337,6.077,lime,M.plaster,6)
      m.post(0,12.765,0,.261,6.263,cream,M.plaster,6)
    })
    m.loft([[13.026,6.219,6.219],[14.045,5.867,5.867],[15.535,4.372,4.372],
      [16.483,2.446,2.446],[16.746,.829,.829]],0xfaf1d9,M.plaster,6)
    for(let i=0;i<6;i++)m.at(pose(0,0,0,i*TAU/6),()=>{
      m.tube([6.211,13.018,0],[5.875,14.045,0],.106,.102,sand,M.stone,6)
      m.tube([5.875,14.045,0],[4.377,15.542,0],.106,.102,sand,M.stone,6)
      m.tube([4.377,15.542,0],[2.43,16.474,0],.106,.102,sand,M.stone,6)
      m.tube([2.43,16.474,0],[.698,16.77,0],.106,.102,sand,M.stone,6)
    })
    m.post(0,16.663,0,.687,.852,lime,M.plaster,6)
    m.post(0,17.35,0,.85,.951,red,M.plaster,6,.007)
  })
}

function apse(m){
  m.at(pose(axis,0,-39.438),()=>{
    const r=5.781,h=8.536
    m.post(0,eave,0,h-eave,r,lime,M.plaster,24)
    m.post(0,h-.291,0,.264,r+.151,cream,M.plaster,24)
    m.post(0,h-.03,0,1.788,r+.271,rust,M.plaster,24,.771)
    for(let i=0;i<60;i++){
      const a=i*TAU/60
      m.tube([Math.sin(a)*(r+.283),h,Math.cos(a)*(r+.283)],[.738*Math.sin(a),h+1.732,.738*Math.cos(a)],
        .091,.043,red,M.plaster,5,false)
    }
    for(const i of [-2,-1,0,1,2])m.at(pose(0,0,0,Math.PI+i*TAU/12),()=>{
      windowArch(m,0,7.357,r+.021,.396,1.164)
    })
  })
  for(const z of [-55.882,-46.798])m.box(-6.54,eave+.229,z,15.768,.494,.297,lime,M.plaster)
  for(const x of [-14.115,1.152])m.box(x,eave+.216,-51.341,.278,.462,9.34,lime,M.plaster)
  m.box(-10.728,eave+1.032,-52.862,5.778,2.117,4.729,lime,M.plaster)
  m.at(pose(-10.728,0,-52.862),()=>gable(m,5.778,4.729,eave+2.09,1.079))
  m.at(pose(-10.728,0,-50.498),()=>windowArch(m,0,eave+1.247,.044,.429,.946))
}

function tower(world,{m,point,base,yaw}){
  const x=-6.374,z=-6.094,w=5.356,y=15.67,positions=[]
  m.at(pose(x,0,z),()=>{
    m.box(0,9.629,0,w,8.524,w,lime,M.plaster)
    for(const [h,wide] of [[13.38,5.638],[13.828,5.844],[17.676,5.776],[17.949,5.958]])
      m.box(0,h,0,wide,.24,wide,cream,M.plaster)
    m.box(0,17.781,0,w,.474,w,lime,M.plaster)
    for(const side of [0,1,2,3])m.at(pose(0,0,0,side*Math.PI/2),()=>{
      const v=w*.5,rad=1.28
      m.box(-v+.696,15.66,v-.718,1.392,3.796,1.435,lime,M.plaster)
      m.box(v-.696,15.66,v-.416,1.392,3.796,.838,lime,M.plaster)
      arcadeTop(m,0,15.842,v,rad,17.664,.815,.066,lime,cream)
      windowArch(m,0,11.027,v+.064,.41,1.232)
      const apex=[0,20.028,0]
      m.tri([-v-.303,18.103,v+.316],[v+.303,18.103,v+.316],apex,red,M.brick)
      for(let j=-11;j<=11;j++){
        const u=j*(v+.301)/11
        m.tube([u,18.087,v+.311],apex,.112,.031,j%2?red:0xd77942,M.plaster,5,false)
      }
      if(side>1)return
      m.tube([-1.511,y,v-.419],[1.511,y,v-.419],.072,.072,iron,M.metal,8)
      const [u,t]=point(x-(side?v-.419:0),z+(side?0:v-.419))
      positions.push([u,base+y,t,yaw+side*Math.PI/2])
    })
    m.post(0,19.917,0,1.425,.067,iron,M.metal,8)
    m.box(0,20.949,0,.748,.104,.129,iron,M.metal)
  })
  hangBells(world,positions)
}

function side({m,w,level}){
  const n=Math.floor(w/4.517)
  const y=Math.min(level(0),level(w/2),level(-w/2))
  m.box(0,y+.171,.052,w,.996,.128,cream,M.stone)
  m.box(0,eave-.148,.043,w,.249,.259,cream,M.plaster)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n-w*.5
    windowArch(m,x,3.817,.069,.821,1.797)
    if(i>0)m.box(x-w/n*.5,2.293,.068,.62,5.883,.386,lime,M.plaster)
  }
}

export function* sanAntonio(world){
  const {city}=world
  const front=w=>Math.abs(w-29.05)<.19
  let site
  mappedBlock(world,953.01,848.38,name,{height:eave,color:lime,roof:0xf0e3c9,recess:w=>front(w)?porch:0},s=>{
    if(!front(s.w)){side(s);return}
    site=s
    portico(s)
    nave(s.m)
    apse(s.m)
    tower(world,s)
  })
  if(!site)return
  const {point:p,tree}=site
  for(const u of [-14.167,14.427])tree(u,4.457,'lamp',4.763)
  yield
  const angles=[{key:'Portico',description:'Rejas y pórtico',access:p(-9.146,4.016),face:p(1.157,-1.621),pitch:-.164}]
  const garden=city.plazaEspana && (yield* plazaEspana(world,site))
  if(garden)angles.push(...garden.angles)
  districtView(city,'Ciudad Jardín',name,p(-4.537,25.79),p(1,0),-.266,{
    aliases:'Plaza de España San Antonio de Padua campanario'+(garden?' pérgolas parque infantil quiosco terraza café fuentes ejercicio biosaludable esquí de fondo timón ruedas caminador':''),
    angles,bench:garden?.bench})
}
