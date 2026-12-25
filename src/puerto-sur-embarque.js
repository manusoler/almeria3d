import { LandmarkMesh } from './landmark-mesh.js'
import { M, UP } from './mesh.js'
import { along, distance, offset, pose } from './math.js'
import { ejeMaritima } from './puerto-sur-estacion.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'

const azul=0x1d5881,acero=0x7d8d96,claro=0xe6e6e2,hueso=0xf6f1db,arena=0xecdcb9
const vidrio=0x496b77,baranda=0x2d4558
const ancho=5.934

// Las pasarelas exteriores de embarque se ven desde abajo, desde
// la galería de pasajeros y desde el mar. Los ejes son los de las
// sendas existentes. Las zapatas sólo se ponen en los arcenes libres.
const trazas=[
  [[-49.39,17.465],[-63.03,52.67],[-77.2,57.43],[-202.48,83.78]],
  [[-1.21,17.34],[-3.19,86.52],[-47.63,227.88]],
  [[39.12,18.7],[37.05,67.41],[52.71,88.81],[155.51,120.84],[163.57,123.35],[174.22,135.11],[125.36,291.55]]
]
const locales=[
  [[-49.39,17.465],[-58,54.835],[-103.465,69.365]],
  [[-1.21,17.34],[-2.871,62.872],[-27.782,128.302]]
]
function soporte(city,m,p,t,y){
  for(const s of [-1,1]){
    const q=p(2.46*s,t)
    if(city.land.water(...q) || city.net.surface(...q,1.202) || city.collision(...q,1.031))continue
    if(distance(q,[-325.72,795.6])<11 || distance(q,[-825.14,700.54])<11)continue
    const h=city.land.height(...q)-y-.554
    m.post(s*2.46,h,t,-h-.419,.249,acero,M.metal,7,.213)
    m.post(s*2.46,h,t,1.768,.319,azul,M.metal,7)
    m.tube([s*2.46,-2.047,t],[s*.921,-.623,t],.095,.128,acero,M.metal,5)
    city.prop('wall',...q,0,.331,-h)
  }
  m.box(0,-.483,t,6.105,.384,.591,azul,M.metal)
}

function corredor(world,from,to,y,end){
  const {city}=world,d=distance(from,to),medio=along(from,to,.5),a=Math.atan2(from[0]-to[0],to[1]-from[1])
  const p=(u,v)=>offset(medio,u,v,a)
  const m=new LandmarkMesh()
  m.at(pose(medio[0],y,medio[1],a),()=>{
    m.box(0,-.167,0,ancho,.362,d+.273,claro,M.metal)
    m.box(0,3.546,0,ancho+.319,.267,d+.193,hueso,M.metal)
    const n=Math.ceil(d/4.733),step=d/n
    for(const s of [-1,1]){
      const x=s*ancho*.5
      m.box(x,.409,0,.195,.972,d+.183,claro,M.metal)
      m.box(x,.991,0,.206,.177,d+.209,azul,M.metal)
      m.box(x,2.978,0,.195,.189,d+.185,claro,M.metal)
      for(let j=0;j<n;j++){
        const z=step*(j-n*.5)
        m.box(x,1.786,z,.216,3.477,.121,claro,M.metal)
        m.box(x,1.885,z+step*.5,.135,2.218,.083,acero,M.metal)
        if(j%5===1)m.box(x,2.029,z+step*.5,.089,1.899,step-.138,vidrio,M.glass)
        if(j%4===0){
          m.tube([x,1.097,z],[x,2.916,z+step],.063,.063,acero,M.metal,4,false)
          m.box(x,3.386,z+step/2,.27,.112,2.471,0xffebb5,M.lamp)
        }
      }
    }
    const count=Math.ceil(d/19.44)
    for(let i=0;i<count;i++)soporte(city,m,p,d*((i+.5)/count-.5),y)
    if(end){
      m.box(0,1.789,d/2+.065,ancho,3.442,.225,claro,M.metal)
      m.box(0,1.408,d/2+.193,3.225,2.871,.154,azul,M.shutter)
      m.box(0,1.44,d/2+.287,.127,2.882,.05,claro,M.metal)
      m.box(0,-.374,d/2,ancho+.495,.318,1.112,acero,M.metal)
      for(let j=-5;j<=5;j++)m.box(j*.526,-.376,d/2+.563,.531,.293,.051,j%2?0x343338:0xf5c635,M.metal)
    }else{
      m.post(0,-.339,d/2,3.872,ancho*.516,acero,M.metal,12)
      m.post(0,3.423,d/2,.349,ancho*.567,hueso,M.metal,12)
    }
  })
  city.addCeiling(...medio,ancho,d,a,y-.727)
  world.attachLandmark(...medio,m,d*.5+7,1110,.106)
}

export function* galerias(world){
  const {city}=world,eje=ejeMaritima(city),p=([x,z])=>offset(eje,x,z,eje[2])
  const y=city.survey?9.148:9.102
  for(const camino of city.survey?trazas:locales){
    for(let i=1;i<camino.length;i++){
      const a=p(camino[i-1]),b=p(camino[i])
      corredor(world,a,b,y,i===camino.length-1)
    }
    yield
  }
}

// Toldos de espera de vehículos, con lonas tensadas y luz en los
// extremos. La circulación del vial que bordea los módulos queda libre.
function cobertizo({m,h,on,rect,soffit,p,city},x,z,w,d,num){
  const techo=5.714
  const pt=(s,t)=>[x+w*s,techo+.99*Math.cos(s*Math.PI)-.68*Math.cos(t*Math.PI),z+d*t]
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const u=i/8-.5,v=j/4-.5
    m.quad(pt(u,v+.25),pt(u+.125,v+.25),pt(u+.125,v),pt(u,v),j%2?arena:hueso,M.cloth)
  }
  for(const s of [-1,1]){
    const u=x+w*.5*s
    for(const t of [-1,1]){
      const v=z+t*d*.5
      m.tube([u,h(u,v)-.173,v],[u,techo+.193,v],.199,.114,acero,M.metal,6)
      rect(u,v,.431,.431,6.437)
      city.fixture(p(u,v),techo-.367+city.land.base(...p(0,0)),.378)
    }
    for(let j=0;j<4;j++)m.tube(pt(s*.5,j/4-.5),pt(s*.5,(j+1)/4-.5),.087,.078,claro,M.metal,6)
    for(let i=0;i<8;i++)m.tube(pt(i/8-.5,s*.5),pt((i+1)/8-.5,s*.5),.094,.088,claro,M.metal,6)
    m.box(x,techo-.413,z+d*.5*s,3.917,1.319,.123,azul,M.metal)
    m.box(x,techo+.323,z+d*.5*s,3.972,.122,.221,0xffe6b2,M.lamp)
    letters(m,String(num),[x,techo-.432,z+(d*.5+.09)*s],[s,0],2.922,1.242,claro,null,M.backlit)
    for(let j=0;j<3;j++){
      const l=x+s*(w*.5-.53)
      const a=z+d*(j/3-.5),b=a+d/3
      m.quad(on(l-.067,b,-.064),on(l+.067,b,-.064),on(l+.067,a,-.064),on(l-.067,a,-.064),hueso,M.stripe,undefined,UP)
    }
  }
  soffit(x,z,w,d,techo-1.136)
}

export function espera(world){
  const {city}=world,eje=ejeMaritima(city)
  const centro=offset(eje,105.623,47.314,eje[2])
  forecourt(world,[...centro,eje[2]],site=>{
    for(let j=0;j<5;j++){
      const x=18.896*(j-2),z=(j-2)*.381
      if(city.site(...site.p(x,z),13.619,30.892,eje[2],0))cobertizo(site,x,z,12.67,29.987,j+1)
    }
  },59,714)
}
