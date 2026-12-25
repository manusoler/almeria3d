import { arcadeTop, masonry } from './architecture.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { ovalBed } from './landscape.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'
import { machinery, millDrive } from './molienda.js'
import { districtView, mappedBlock } from './parcelas.js'
import { districtRooms, registerRoom } from './rooms.js'

const lime=0xffeed3,stone=0xcfac85,clay=0xac5534,wood=0x6a3824,iron=0x292f2e,blue=0x225050
const name='Molino de la Torre',door=1.874,windows=[-11.47,-7.04,-2.678,6.525,11.06]
const w=14.32,d=7.682,h=5.61

// Las dos caras de la portada y los ventanales comparten las mismas
// luces. El paño exterior da a la calle y el interior mira hacia la nave.
function opening(m,gate,inside){
  const r=gate?1.49:.761,y=gate?2.54:1.75,band=gate?.294:.151
  const p=(a,r,z)=>[Math.cos(a)*r,y+Math.sin(a)*r,z]
  const color=gate?blue:inside?0xffe6ab:0x31464b
  const mat=gate?M.iroko:inside?M.light:M.glass
  m.box(0,y/2,.048,2*r,y,.069,color,mat)
  for(let i=0;i<19;i++){
    const a=i*Math.PI/19,b=(i+1)*Math.PI/19
    m.tri([0,y,.081],p(a,r,.081),p(b,r,.081),color,mat)
    const col=gate?tint(i===9?lime:0xe9bc89,.96+.038*(i%3)):stone
    const z=gate?.272:.162
    m.quad(p(a,r,z),p(b,r,z),p(b,r+band,z),p(a,r+band,z),col,M.plaster)
    m.quad(p(a,r,.029),p(b,r,.029),p(b,r,z),p(a,r,z),tint(col,.73),M.plaster)
    m.quad(p(a,r+band,z),p(b,r+band,z),p(b,r+band,0),p(a,r+band,0),col,M.plaster)
    if(gate && i%2===1){
      const t=(a+b)/2
      m.at(pose(...p(t,r+band/2,z),0,0,t+Math.PI/4),()=>{
        m.box(0,0,0,.151,.151,.019,clay,M.plaster)
        m.box(0,0,.02,.092,.092,.034,lime,M.plaster)
      })
    }
  }
  for(const s of [-1,1]){
    const x=s*(r+band/2)
    m.box(x,y/2,.099,band,y,gate?.343:.217,gate?0xeac498:stone,M.plaster)
    m.box(x,y-.04,.153,band*1.48,.142,.318,lime,M.plaster)
    if(gate){
      m.box(x,.23,.118,.5,.46,.437,stone,M.ashlar)
      m.box(x,.487,.157,.56,.091,.487,lime,M.plaster)
      for(let j=0;j<7;j++)m.at(pose(x,.716+j*.252,.269,0,0,Math.PI/4),()=>{
        m.box(0,0,0,.139,.139,.019,clay,M.plaster)
        m.box(0,0,.014,.078,.078,.025,lime,M.plaster)
      })
      for(let j=0;j<6;j++){
        m.box(s*(j+.5)*r/6,y/2,.091,r/6-.014,y,.046,tint(blue,.92+j%3*.076),M.iroko)
      }
      for(const u of [.31,1.71,2.369]){
        m.box(s*(r-.55),u,.127,1.1,.089,.056,iron,M.metal)
        for(let i=1;i<=5;i++)m.box(s*(r-.19*i),u,.161,.033,.036,.034,0xe0b874,M.metal)
      }
      m.box(s*.18,1.15,.137,.106,.284,.064,iron,M.metal)
      m.ellipsoid(s*.18,1.151,.214,.057,.058,.068,0xeaac47,M.metal,8,4)
    }
  }
  if(gate){
    m.box(0,y,.156,r*2,.184,.131,blue,M.iroko)
    m.box(0,y/2,.133,.08,y,.069,blue,M.iroko)
    for(let i=1;i<=8;i++)m.tube([0,y,.13],p(i*Math.PI/9,r,.13),.034,.022,iron,M.metal,5)
    m.box(0,-.013,.152,3.54,.088,.486,stone,M.ashlar)
  }else{
    for(let j=-4;j<=4;j++){
      const x=j*.16
      m.post(x,0,.17,y+Math.sqrt(r*r-x*x),.019,iron,M.metal,5)
    }
    for(const u of [.21,.927,y])m.box(0,u,.18,r*2,.047,.044,iron,M.metal)
    m.box(0,-.081,.162,r*2+.48,.163,.42,lime,M.ashlar)
  }
}

function front(m,inside){
  m.at(pose(door,0,0,inside?Math.PI:0),()=>opening(m,true,inside))
  for(const x of windows)m.at(pose(x,1.122,0,inside?Math.PI:0),()=>opening(m,false,inside))
  const z=inside?-1:1
  m.at(pose(door,4.81,0,inside?Math.PI:0),()=>{
    m.box(0,0,.09,4.692,.751,.223,blue,M.plaster)
    m.box(0,0,.207,4.547,.637,.043,lime,M.porcelain)
    letters(m,inside?'SALIDA':name,[0,0,.24],[1,0],4.21,.491,blue)
  })
  for(const s of [-1,1]){
    const x=door+s*2.347
    m.box(x,3.04,z*.238,.062,.083,.46,iron,M.metal)
    m.post(x,2.599,z*.399,.062,.201,iron,M.metal,6)
    m.post(x,2.66,z*.399,.317,.144,0xffd785,M.lamp,6,.189)
    m.post(x,2.977,z*.399,.158,.232,iron,M.metal,6,.051)
  }
}

// El adelantado cubre el tramo final de la acequia. Las paredes retienen
// el agua por encima de la pendiente y delimitan el paso en ambas orillas.
function channel({m,point,city,yaw}){
  const length=15.4,span=1.37
  if(!city.site(...point(0,(length+.12)/2),3.68,length-.12,yaw,0))return false
  city.solid(...point(0,length/2),3.57,length,yaw,1.31)
  city.solid(...point(0,1.52),6.316,3.04,yaw,5.9)
  for(const s of [-1,1]){
    const x=s*1.546
    masonry(m,x,-.78,length/2,.399,1.679,length,stone,M.stone,2.94)
    m.box(x,.928,length/2,.484,.133,length,0xe9c291,M.ashlar)
    masonry(m,s*(span+.865),-.712,1.513,1.73,5.739,3.04,stone,M.stone,3.51)
    for(const z of [1.71,3.53])m.box(s*2.54,1.83,z-.35,.809,4.529,.51,stone,M.ashlar)
  }
  arcadeTop(m,0,1.379,3.018,span,5.031,3.045,.279,stone,clay,17)
  m.box(0,5.079,1.5,6.747,.192,3.539,lime,M.ashlar)
  m.box(0,5.228,1.5,6.81,.114,3.691,clay,M.brick)
  m.box(0,3.88,3.07,3.09,.815,.243,lime,M.plaster)
  letters(m,'ACEQUIA ROA',[0,3.88,3.215],[1,0],2.96,.437,blue)
  m.box(0,1.68,.041,2.692,2.194,.229,0x302a22)
  for(let i=-5;i<=5;i++)m.post(i*.214,.41,.553,2.47,.038,iron,M.metal,6)
  m.box(0,1.747,.537,2.774,.094,.174,iron,M.metal)
  m.box(0,.122,length/2,2.763,.971,length,0x32756d,M.stone)
  m.floor(0,.616,length/2,2.773,length,0x488984,M.lake)
  masonry(m,0,-.59,length,3.52,1.483,.631,stone,M.stone)
  m.box(0,.938,length,3.64,.129,.728,lime,M.ashlar)
  for(let j=-1;j<=1;j++){
    m.box(j*.713,.877,length-.256,.382,.207,.655,iron,M.metal)
    m.tube([j*.713,.9,length-.582],[j*.713,.573,length-1.11],.084,.108,0xa0e0df,M.jet,7)
  }
  return true
}

function facade(o){
  const {m,w,base,level,point,city,yaw,height}=o
  const y=level(0)
  masonry(m,0,Math.min(y,level(w/2),level(-w/2))-.674,.03,w+.08,1.44,.106,0xc0a284,M.stone,3.09)
  m.box(0,height-.53,.081,w+.14,.147,.196,stone,M.plaster)
  m.box(0,height-.142,.133,w+.25,.223,.519,wood,M.iroko)
  m.box(0,height+.03,.122,w+.42,.173,.776,clay,M.brick)
  const n=Math.floor(w/.598)
  for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),height-.294,.164,.123,.149,.456,wood,M.iroko)
  if(w>28){
    const sill=level(door)-.057
    m.at(pose(0,sill,0),()=>front(m,false))
    return {point,yaw,y:base+sill}
  }
  if(w>11 && w<11.5 && Math.cos(yaw)<0 && channel(o))return {channel:o}
  const count=Math.floor(w/4.636)
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    m.box(x,3.768,.038,1.417,.947,.144,stone,M.plaster)
    m.box(x,3.778,.144,1.21,.746,.079,0x293f3e,M.glass)
    for(let j=-2;j<=2;j++)m.box(x+.209*j,3.773,.226,.047,.819,.088,iron,M.metal)
    m.box(x,3.265,.103,1.633,.132,.399,lime,M.ashlar)
  }
}

function draw(m,r,roof){
  m.floor(0,0,0,2*w,2*d,0xd8b18d,M.tile,[0,0,15,8])
  for(const s of [-1,1]){
    masonry(roof,s*(w+.15),-.11,0,.3,h+.11,2*d,lime,M.plaster)
    masonry(roof,0,-.11,s*(d+.15),2*w+.6,h+.11,.3,lime,M.plaster)
    m.box(s*(w-.036),.281,0,.094,.562,2*d,stone,M.ashlar)
    m.box(0,.281,s*(d-.036),2*w,.562,.094,stone,M.ashlar)
  }
  m.at(pose(0,0,d-.106),()=>front(m,true))
  for(const s of [-1,1])r.block(door+s*1.637,d-.306,.56,.45,2.7)
  roof.box(0,h,0,2*w,.21,2*d,0xaf6941,M.iroko)
  // Dos líneas de arcos transversales y el entramado de alfarjías.
  for(let i=-27;i<=27;i++)roof.box(i*.513,h-.201,0,.134,.198,2*d,wood,M.iroko)
  const spacing=2*w/5,radius=spacing/2-.313
  for(const z of [-5.55,1.853]){
    for(let i=0;i<=5;i++){
      const x=(i-2.5)*spacing
      m.box(x,2.651,z,.626,5.318,.682,stone,M.ashlar)
      m.box(x,.31,z,.842,.622,.867,0xa77b59,M.stone)
      m.box(x,2.297,z,.856,.217,.869,lime,M.plaster)
      m.box(x,2.444,z,.914,.096,.959,clay,M.plaster)
      r.block(x,z,.843,.868)
      if(i<5)for(const s of [-1,1])m.at(pose(x+spacing/2,0,z,s<0?Math.PI:0),()=>{
        arcadeTop(m,0,2.419,.347,radius,h-.328,.348,.236,lime,clay)
      })
    }
    roof.box(0,h-.387,z,2*w,.246,.944,wood,M.iroko)
  }
  machinery(m,r)
}

export function molino(world){
  const {city}=world,site={}
  if(!mappedBlock(world,2916.31,-277.61,name,{height:5.174,color:lime,roof:0xbf704e},
    o=>Object.assign(site,facade(o))) || !site.point)return
  const {point,y,yaw}=site
  const back=site.channel?.point
  if(back){
    const bed=new LandmarkMesh()
    for(const s of [-1,1]){
      const x=s*6.084
      ovalBed(city,bed,...back(x,8.912),1.983,5.515,site.channel.yaw,s<0?1:2)
      site.channel.tree(x,5.94,'tree',6.82)
      site.channel.tree(x,11.353,'tree',5.784)
      site.channel.tree(x*.635,16.584,'cypress',7.601)
    }
    if(bed.count)world.attachLandmark(...back(0,9),bed,13,258)
  }
  registerRoom(city,districtRooms.mill,[...point(0,-d),1,yaw],y,{
    name,label:'Molino',title:'Sala de molienda',hint:'Molino · Acércate al volante para regular el agua',
    w:w-.106,d:d-.124,h:h-.442,doors:[[door,d+1.689,3.398]],
    entry:[-.24,4.257,.039,.037],exit:[door,d-.28],exitLabels:['Salir a la calle'],
    exitAt:(x,z)=>Math.abs(x-door)<2.06 && z>d-2.36?0:null,draw,...millDrive
  })
  const angles=back?[{key:'Acequia',description:'Acequia de la Roa',access:back(-2.217,10.137),face:back(.586,3.126),pitch:.221}]:[]
  districtView(city,'El Puche',name,point(-3.914,12.5),point(door,0),-.099,{
    roomId:districtRooms.mill,angles,aliases:'molino torre molinos molienda trigo harina acequia roa'
  })
}
