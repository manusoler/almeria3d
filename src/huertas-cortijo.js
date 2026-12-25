import { M, tint } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { arco, cuarterones, libre, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { buganvilla, chumbera, naranjo } from './levante-jardin.js'
import { plaza, senda, solado } from './plazas.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { balsaCortijo } from './huertas-balsas.js'

const nombre='Cortijo de la Cruz de Martos'
const origen=[4144.54,723.46,-.167]
const cal=0xfff2d9,arena=0xd4ac7f,base=0xab8865,madera=0x9a5c35
const terracota=0xb4694c,hierro=0x2a4440,verde=0x416f5a

function puerta(m,y,detalle){
  const h=2.383
  for(const s of [-1,1])m.box(.964*s,y+h*.5,.087,.227,h+.052,.182,arena,M.ashlar)
  cuarterones(m,0,y,.048,1.718,h,verde,detalle)
  const q=(angulo,r)=>[Math.cos(angulo)*r,y+h+Math.sin(angulo)*r,.062]
  for(let i=0;i<14;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14
    m.tri(q(a,.878),q(b,.878),q(0,0),0x466064,M.window,[0,0,1])
    if(detalle && i%2===0)m.tube(q(a,.143),q(a,.87),.024,.018,hierro,M.metal,4)
  }
  arco(m,0,y+h,.181,.856,.222,arena,14)
  m.box(0,y+h,.135,2.218,.108,.217,base,M.ashlar)
  m.box(0,y+h+.974,.159,.229,.327,.134,cal,M.ashlar)
}

function hueco(m,x,y,detalle,arriba,balcon=false){
  const w=balcon?1.494:1.027,h=balcon?2.301:1.741
  const z=arriba?.046:.052,c=y+h*.5
  paño(m,x,c,.023,w+.273,h+.246,arena,M.plaster)
  paño(m,x,c,z,w,h,0x446165,M.window)
  m.box(x,y-.054,.131,w+.331,.098,.312,cal,M.marble)
  if(!detalle)return
  m.box(x,y+h+.143,.091,w+.432,.111,.235,cal,M.plaster)
  m.box(x,c,.093,.055,h,.061,0xebe4ce,M.iroko)
  m.box(x,c+.357,.093,w,.064,.061,0xebe4ce,M.iroko)
  if(!arriba)return reja(m,x,c,.164,w+.064,h+.05,hierro)
  for(const s of [-1,1]){
    const u=x+s*(w*.5+.322)
    m.box(u,c,.091,.491,h+.021,.094,verde,M.iroko)
    paño(m,u,c,.147,.374,h-.13,tint(verde,.84),M.shutter)
  }
  if(!balcon)return
  m.box(x,y-.118,.438,2.284,.152,.964,arena,M.ashlar)
  reja(m,x,y+.447,.892,2.196,.986,hierro)
  for(const s of [-1,1]){
    m.at(pose(x+s*1.072,y+.447,.465,1.571),()=>reja(m,0,0,0,.864,.986,hierro))
    maceta(m,x+s*.833,y-.029,.474,.187)
  }
}

function casa(m,b,city,detalle){
  // La crujía lateral y el cuerpo de dos plantas comparten la azotea.
  // Los frentes largos dan al camino y a la parra del patio.
  const top=b.height
  volumen(m,b,city,cal,({i,x,z,w,yaw,low,base:y,wall})=>{
    wall()
    paño(m,0,(y+low+.617)*.5,.021,w,y+.617-low,base,M.ashlar)
    m.box(0,top-.291,0,w,.57,.194,cal,M.plaster)
    m.box(0,top-.517,.038,w+.191,.149,.182,arena,M.plaster)
    m.box(0,top-.041,0,w+.123,.117,.274,terracota,M.brick)
    if(w<2.88)return
    if(i===3 || i===5){
      puerta(m,y-.047,detalle)
      hueco(m,0,top-(i===5?3.428:2.861),detalle,true,i===5)
      for(const s of [-1,1]){
        const u=s*w*.316
        const [px,pz]=offset([x,z],u,0,yaw)
        const nivel=y+city.land.base(px,pz)-city.land.base(x,z)
        hueco(m,u,nivel+.941,detalle,false)
        hueco(m,u,top-2.861,detalle,true)
      }
    }else{
      for(const u of w>5.28?[-w*.23,w*.23]:[0]){
        hueco(m,u,y+.948,detalle,false)
        hueco(m,u,top-2.861,detalle,true)
      }
    }
    if(detalle)for(const s of [-1,1]){
      paño(m,s*(w*.5-.096),(y+top+.048)*.5,.027,.185,top-y-1.189,0xedd3ad,M.plaster)
    }
  },top-.572,0xc17b60)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,origen[2]),()=>{
    m.box(-4.171,top+.276,-.581,.681,1.863,.62,cal,M.plaster)
    m.box(-4.171,top+1.195,-.581,.858,.144,.827,terracota,M.brick)
    m.post(-4.17,top+1.27,-.577,.357,.172,0xa75e3b,M.plaster,8)
  })
  return true
}

function parra(site){
  const {m,h,rect,soffit,rng}=site
  const x=1.526,y=h(x,4.418)+2.846,z=6.817,w=8.416
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.186),nivel=h(u,z)-.125
    m.box(u,(nivel+y)*.5,z,.341,y-nivel,.364,cal,M.plaster)
    m.box(u,nivel+.254,z,.481,.513,.509,base,M.ashlar)
    m.box(u,y-.153,z,.493,.219,.497,arena,M.ashlar)
    rect(u,z,.469,.487,y-nivel)
    buganvilla(m,u,nivel+.134,z+.216,s,rng)
    maceta(m,u-s*.731,nivel+.107,z+.169,.271)
  }
  m.box(x,y-.074,z,w+.346,.197,.224,madera,M.iroko)
  for(let i=0;i<15;i++)m.box(x+(i-7)*.586,y+.047,5.752,.127,.148,2.975,madera,M.iroko)
  for(let k=0;k<8;k++)m.box(x,y+.147,4.525+k*.351,w+.222,.064,.065,verde,M.iroko)
  soffit(x,5.73,w,2.936,y-.187)
}

function patio(site){
  const {city,m,p,h,a,rng,rect}=site
  // Dos metros libres entre el testero y el muro de la balsa.
  senda(site,[[-7.91,-6.482],[-7.87,4.716],[-7.83,6.32],[-7.624,10.981]],
    1.724,0xcba97e,M.dirt,-.074,null)
  solado(site,[[-11.822,6.914],[-8.349,6.782],[-8.211,10.947],
    [-11.395,10.922]],0xc9a576,M.dirt,-.091)
  solado(site,[[-7.36,5.173],[-4.892,4.426],[-3.359,4.294],[6.597,4.294],
    [6.417,7.931],[3.418,10.916],[-7.31,11.132]],0xe6c9a5,M.tile,-.036)
  if(libre(city,...p(1.526,5.839),8.388,2.675,a))parra(site)
  for(const [u,v,s] of [[-18.27,10.813,1.27],[-14.772,15.78,1.07],[-5.672,17.549,1.31],
    [-1.23,14.661,1.21],[.827,20.352,1.28],[-18.761,20.744,1.31]]){
    naranjo(site,u,v,s)
  }
  for(const [u,v] of [[-13.512,8.34],[-4.337,13.286]]){
    if(!libre(city,...p(u,v),1.904,1.942,a))continue
    chumbera(m,u,h(u,v)-.115,v,.91,rng)
    rect(u,v,.456,.463,.91)
  }
}

function casaLocal(world,p){
  const {city}=world
  if(!libre(city,...p(-6.919,.437),31.188,15.24,origen[2]))return
  const points=[[-6.763,-2.114],[-6.745,3.619],[-3.449,3.617],[-3.352,4.303],
    [6.394,4.303],[6.389,-3.791],[-3.393,-3.756],[-3.375,-2.06]].map(q=>p(...q))
  city.addBuilding({points,type:'house',name:nombre,height:7.1},bounds(points))
  balsaCortijo(world,p)
  return city.buildings.at(-1)
}

export function cortijoMartos(world){
  const {city}=world,p=(u,v)=>offset(origen,u,v,origen[2])
  const b=city.survey?parcela(city,...origen.slice(0,2),nombre):casaLocal(world,p)
  if(!b || b.points.length!==8)return
  b.modelo=casa
  plaza(world,{real:origen,local:origen},patio,33,255)
  const vista={key:'CruzMartos',description:nombre+' · Patio y balsa',aliases:'acequia vega cultivos parra',
    access:p(-9.83,9.552),face:p(-3.68,5.118),pitch:-.107,hour:16.837}
  const desde=city.survey?[]:[p(11.04,-8.7),p(-7.912,-8.7)]
  connectStreet(city,vista,...desde,p(-7.91,-6.482),p(-7.83,6.32),p(-7.717,8.675))
  vistaBarrio(city,'La Cañada',vista)
}
