import { arcadeTop } from './architecture.js'
import { planter } from './balcones.js'
import { linen } from './brisa.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { along, area, distance, offset, pose, TAU } from './math.js'
import { table } from './merenderos.js'
import { M, Mesh } from './mesh.js'
import { cafeTable } from './mobiliario.js'
import { districtView } from './parcelas.js'
import { walkLevel } from './suelo.js'
import { drawFronts } from './tiendas.js'
import { panel } from './viviendas.js'

const white=0xfff8e6,green=0x136c50,light=0x45a684,teal=0x215e53
const wall=0xe7a369,cream=0xffd184,clay=0xc37d54,brass=0xc79858
const outline=b=>b.outer||(area(b.points)>0?b.points.slice().reverse():b.points)

function arch(m,x,y){
  panel(m,x,y,.021,1.314,2.139,0x456367,M.window)
  arcadeTop(m,x,y+1.49,.117,.642,y+2.214,.093,.092,wall,cream,12)
  for(const s of [-1,1]){
    m.box(x+.69*s,y+.745,.124,.103,1.49,.194,cream,M.plaster)
    m.box(x+.608*s,y+.74,.076,.059,1.486,.044,white,M.metal)
    for(let i=1;i<=3;i++)m.tube([x,y+1.49,.081],
      [x+Math.sin(i*.423)*.631*s,y+1.49+.631*Math.cos(i*.423),.081],.014,.014,white,M.metal,5)
  }
  m.box(x,y+.743,.068,.054,1.49,.046,white,M.metal)
  m.box(x,y+1.48,.078,1.302,.083,.061,white,M.metal)
  m.box(x,y,.111,1.56,.116,.289,cream,M.plaster)
}

// Las dos plantas tienen contornos independientes. La primera conserva el
// chaflán sobre la terraza y la baja mantiene la puerta de la calle lateral.
function shell(m,city,b,top,upper){
  const ring=outline(b)
  for(let i=0;i<ring.length;i++){
    const a=ring[i],q=ring[(i+1)%ring.length],w=distance(a,q)
    const [x,z]=along(a,q,.5),yaw=Math.atan2(q[1]-a[1],q[0]-a[0])
    const bottom=upper?top-(b.height-b.minHeight)-.012:Math.min(city.land.base(...a),city.land.base(...q))-1.15
    m.at(pose(x,bottom,z,yaw),()=>{
      const h=top-bottom
      panel(m,0,0,0,w,h,wall,M.plaster)
      m.box(0,h-.107,.026,w,.196,.231,cream,M.plaster)
      m.box(0,h+.033,0,w,.082,.314,white,M.marble)
      if(!upper)return
      const n=Math.floor(w/2.016)
      for(let j=0;j<n;j++){
        const u=(j+.5-n*.5)*w/n
        arch(m,u,.641)
        if((i+j)%3===1)planter(m,u,.664,.216,1.105,i+j)
      }
    })
    if(!upper)for(const front of b.facades?.get(i)||[]){
      if(front.kind!=='cafe')drawFronts(m,[front],city,top,top-.084,true)
    }
  }
  m.polygon(ring,top,0xe5caac,M.plaster)
}

function coffeeHouse(m,h){
  for(let i=-3;i<=3;i++){
    const x=i*2.013
    const u=(i+3)%4*.247
    panel(m,x,.052,.044,1.884,2.953,0xeee7d9,M.grocers,[u,.004,u+.246,.245])
    m.box(x,.104,.076,1.989,.182,.183,teal,M.plaster)
    for(const s of [-1,1]){
      m.box(x+.973*s,1.504,.086,.093,3.012,.135,green,M.metal)
      if(!i)m.box(s*.067,1.217,.142,.036,.485,.057,brass,M.metal)
    }
    m.box(x,1.505,.094,.069,2.96,.07,green,M.metal)
    for(const v of [.583,2.414,2.971])m.box(x,v,.082,1.976,.075,.09,teal,M.metal)
  }
  m.box(0,h+.432,.027,14.642,.782,.195,wall,M.plaster)
  m.box(0,h+.857,.031,14.781,.104,.26,cream,M.plaster)
  for(let j=0;j<5;j++)planter(m,1.117+j*1.241,h+.913,.016,1.081,j)
  const top=h+4.372
  for(const x of [-1.4,1.521,4.442])m.box(x,top-.592,-5.341,.094,1.176,.094,teal,M.metal)
  m.box(1.521,top,-5.229,9.96,1.092,.147,green,M.metal)
  for(const s of [-1,1])m.box(1.521,top+s*.543,-5.151,9.996,.069,.154,white,M.metal)
  letters(m,'Hostal Delfín Verde',[1.521,top,-5.128],[1,0],9.784,.944,white,null,M.backlit)
  m.box(0,3.446,.06,14.477,.892,.259,teal,M.metal)
  letters(m,'CAFÉS    ·    TOSTADAS    ·    HELADOS    ·    HORCHATAS',[0,3.296,.218],[1,0],12.83,.483,white)
}

function fans(world,point,y){
  const blades=new Mesh()
  blades.post(0,-.077,0,.166,.136,green,M.metal,12,.092)
  for(let i=0;i<5;i++)blades.at(pose(0,0,0,TAU*i/5,.181),()=>{
    blades.box(.213,.006,0,.261,.033,.062,brass,M.metal)
    blades.box(.49,0,0,.498,.038,.137,white,M.iroko)
    blades.ellipsoid(.729,0,0,.072,.018,.069,white,M.iroko,8,4)
  })
  const motors=[-1,1].map(s=>{
    const [x,z]=point(s*3.786,3.29)
    return t=>pose(x,y+2.824,z,t*(3.174+.091*s)+s)
  })
  world.movingPart(blades,...point(0,3.29),77,...motors)
}

function awning(m,city,point,y,yaw){
  const depth=6.56,w=14.52
  city.addCeiling(...point(0,depth/2),w,depth,yaw,y+2.954)
  for(const s of [-1,1]){
    m.post(s*3.786,2.838,3.29,.605,.038,brass,M.metal,8)
    m.post(s*3.786,2.672,3.29,.107,.081,0xffe6b1,M.lamp,10,.113)
  }
  for(const u of [-7.023,-2.323,2.323,7.023]){
    m.box(u,1.589,6.29,.113,3.178,.113,white,M.metal)
    city.solid(...point(u,6.29),.14,.14,yaw,3.178)
    m.tube([u,2.431,6.29],[u,3.087,5.576],.038,.038,white,M.metal,7)
    m.at(pose(u,3.452,3.272,0,.097),()=>m.box(0,0,0,.106,.161,6.548,white,M.metal))
  }
  for(let i=0;i<3;i++){
    const u=(i-1)*4.7
    m.box(u,3.321,6.38,4.704,.506,.19,green,M.metal)
    letters(m,['Heladería','Delfín Verde','Cafetería'][i],[u,3.326,6.499],[1,0],4.33,.481,white,null,M.backlit)
  }
  for(let j=0;j<36;j++){
    const l=w*(j/36-.5),r=l+w/36
    const stripe=j%6===0 || j%6===5
    m.quad([l,3.84,0],[r,3.84,0],[r,3.204,depth],[l,3.204,depth],stripe?0xe3ebd8:white,M.cloth)
    linen(m,[l,3.226,depth],[r,3.226,depth],.248,stripe?light:white)
  }
}

function terrace(m,city,point,y,yaw){
  const w=14.37,edge=6.76
  m.box(0,-.663,edge/2,w,1.31,edge,clay,M.plaster)
  m.floor(0,0,edge/2,w,edge,0xf2d6ad,M.tile,[0,0,w/3,edge/3])
  city.addStep(...point(0,edge/2),w,edge,yaw,y)
  // La última huella enlaza con la rasante del paseo antes de las palmeras.
  const tread=.426,steps=7,rise=(y-walkLevel(city,...point(0,edge+tread*steps)))/(steps+1)
  for(let i=0;i<steps;i++){
    const v=edge+(i+.5)*tread,h=-(i+1)*rise
    m.box(0,h-.571,v,4.131,1.098,tread,clay,M.plaster)
    m.box(0,h-.012,v,4.151,.024,tread+.021,0xffefcf,M.marble)
    city.addStep(...point(0,v),4.15,tread+.001,yaw,y+h)
  }
  for(const s of [-1,1]){
    m.box(7.094*s,.314,edge/2,.182,.718,edge,white,M.plaster)
    m.box(4.619*s,.31,edge-.092,5.031,.714,.186,white,M.plaster)
    city.solid(...point(7.094*s,edge/2),.193,edge,yaw,1.16)
    city.solid(...point(4.619*s,edge-.092),5.031,.2,yaw,1.16)
    for(let j=0;j<4;j++)planter(m,(2.869+j*1.159)*s,.675,edge-.107,1.061,4-j)
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const u=(3.164+j*2.366)*s,v=2.112+k*2.761
      const pos=point(u,v)
      m.at(pose(u,0,v),()=>table(m,green,0,1))
      city.solid(...pos,.968,2.046,yaw,1.095)
      if(k && !j){
        const residents=[-1,1].map(dir=>{
          const [x,z]=point(u,v+dir*cafeTable.chair)
          const seat={side:0,feet:[0,0],cafe:true,delay:(s+1)*2.271+(dir+1)*1.631}
          return {x,z,y,yaw:yaw+(dir<0?Math.PI:0),style:4+2*s+dir,seat}
        })
        ;(city.tables??=[]).push({x:pos[0],z:pos[1],residents})
      }
    }
  }
}

export function* delfin(world){
  const {city}=world
  const blocks=city.blocks.cell(933,1263).filter(b=>b.name==='Hostal Delfín Verde')
  const lower=blocks.find(b=>!b.minHeight),upper=blocks.find(b=>b.minHeight)
  if(!lower || !upper)return
  const [a,b]=outline(lower).slice(2,4),origin=along(a,b,.5)
  const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  if(Math.abs(yaw-.593)>.01 || Math.abs(distance(a,b)-14.71)>.1)return
  const point=(u,v)=>offset(origin,u,v,yaw)
  const y=walkLevel(city,...point(-6.43,.49))+.046,base=city.land.base(lower.cx,lower.cz)
  const mid=base+lower.height,m=new LandmarkMesh()
  shell(m,city,lower,mid,false)
  shell(m,city,upper,base+upper.height,true)
  lower.modelled=upper.modelled=true
  yield
  m.at(pose(origin[0],y,origin[1],yaw),()=>{
    coffeeHouse(m,mid-y)
    terrace(m,city,point,y,yaw)
    awning(m,city,point,y,yaw)
  })
  fans(world,point,y)
  world.attachLandmark(...origin,m,41,777,.41)
  districtView(city,'San Miguel','El Delfín Verde desde el paseo',point(-7.997,18.632),point(-.679,1.48),-.183,{
    carAccess:point(-11.11,-9.873),aliases:'cafeteria hostal heladeria terraza playa',
    angles:[{key:'Terraza',description:'Café frente al mar',access:point(0,2.244),face:point(-.76,28),pitch:.018}]
  })
}
