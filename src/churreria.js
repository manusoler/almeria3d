import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { cafeTable } from './mobiliario.js'
import { freeTable } from './terraza.js'
import { churro, plate } from './desayuno.js'
import { surface } from './suelo.js'

const cal=0xfff9e9,ivory=0xfff0ce,navy=0x164264,azul=0x1c7192
const gold=0xffb239,stone=0xcfc2ad,steel=0xc4cdcc,ink=0x283335
const floor=.073

// Rueda de masa en la bandeja del mostrador.
function spiral(m,x,z){
  m.post(x,1.187,z,.041,.327,steel,M.chrome,18)
  const pt=i=>{
    const a=TAU*i/22,r=.039+.00191*i
    return [x+r*Math.cos(a),1.252+.004*Math.cos(4*a),z+r*Math.sin(a)]
  }
  for(let i=0;i<129;i++)m.tube(pt(i),pt(i+1),.019,.02,i%3?0xe48b2d:0xf2a646,M.plaster,6,false)
}

function coffee(m){
  m.box(1.937,1.487,-.139,1.18,.603,.537,steel,M.metal)
  m.box(1.937,1.467,.129,1.123,.337,.048,ink,M.metal)
  m.box(1.937,1.259,.207,1.136,.037,.409,steel,M.chrome)
  for(const s of [-1,1]){
    const x=1.937+s*.289
    m.post(x,1.489,.254,.169,.086,steel,M.chrome,10)
    m.box(x+.149*s,1.561,.254,.262,.064,.06,ink,M.rubber)
    m.post(x,1.277,.241,.124,.076,cal,M.porcelain,11,.098)
    m.post(x,1.79,-.077,.046,.169,ivory,M.marble,10)
    m.post(x,1.836,-.077,.137,.099,cal,M.porcelain,11,.073)
    for(let i=-1;i<=1;i++)m.box(x+.1*i,1.711,.134,.047,.044,.032,i?navy:gold,M.lamp)
  }
}

function counter(m){
  m.box(0,.376,0,6.072,1.548,.61,stone,M.marble)
  m.box(0,.618,.313,5.86,.756,.097,navy,M.porcelain)
  for(let i=-12;i<=12;i++)m.box(i*.236,.619,.361,.151,.748,.021,azul,M.porcelain)
  m.box(0,1.128,.134,6.146,.116,.847,cal,M.marble)
  m.box(0,1.142,.554,6.21,.069,.056,steel,M.chrome)
  m.box(-1.532,1.195,.089,2.139,.075,.806,ink,M.metal)
  for(let i=-1;i<=1;i++)spiral(m,-1.525+.686*i,.11)
  for(const s of [-1,1])m.post(-1.526+s*1.042,1.211,.44,.574,.025,steel,M.metal,6)
  m.box(-1.526,1.782,.074,2.185,.047,.881,steel,M.chrome)
  m.box(-1.526,1.745,.106,2.091,.028,.528,0xffdb94,M.lamp)
  coffee(m)
  for(let i=-1;i<=1;i++){
    m.post(.572+i*.233,1.187,.17,.117,.072,cal,M.porcelain,9,.096)
    m.post(.572+i*.233,1.303,.17,.008,.088,0x623622,M.plaster,9)
  }
}

function frame(m,w,front,label){
  for(const s of [-1,1]){
    m.box(s*(w/2-.078),1.219,0,.146,3.185,.179,cal,M.metal)
    m.box(s*(w/2-.076),.093,0,.204,.414,.235,navy,M.porcelain)
  }
  m.box(0,2.669,0,w,.679,.191,navy,M.metal)
  m.box(0,2.383,.091,w,.056,.079,gold,M.metal)
  m.box(0,2.938,.091,w,.057,.079,steel,M.chrome)
  letters(m,label,[0,2.669,.117],[1,0],w-.427,.417,ivory)
  if(front)return
  m.box(0,.431,0,w-.234,1.319,.201,cal,M.marble)
  m.box(0,1.119,0,w+.037,.09,.478,steel,M.chrome)
  for(let i=-1;i<=1;i++){
    const u=i*w/3.168
    m.box(u,1.755,0,w/3.198,1.215,.137,0x6593a3,M.glass)
    m.box(u+w/6.335,1.755,0,.091,1.223,.169,cal,M.metal)
  }
}

function kitchen({m,p,y,a,city}){
  // La planta en cruz mantiene las cuatro esquinas retranqueadas del plano.
  m.box(0,-.201,0,6.31,.569,9.531,stone,M.marble)
  m.box(0,-.219,0,10.052,.588,5.767,stone,M.marble)
  for(const s of [-1,1]){
    m.at(pose(s*5.037,0,0,s===1?-Math.PI/2:Math.PI/2),()=>frame(m,5.857,false,'CAFÉ Y CHURROS'))
    m.at(pose(0,0,s*4.716,s===1?0:Math.PI),()=>{
      frame(m,6.249,s===1,'QUIOSCO LUIS MARÍN')
      if(s>0)counter(m)
    })
    for(const t of [-1,1]){
      m.box(4.052*s,1.392,2.854*t,1.923,3.146,.137,cal,M.metal)
      m.box(4.036*s,1.765,2.93*t,1.686,1.167,.032,0x496b7c,M.glass)
      m.box(3.094*s,1.407,3.771*t,.144,3.098,1.897,cal,M.metal)
      m.box(3.178*s,1.721,3.796*t,.031,1.146,1.583,0x547888,M.glass)
      m.box(3.131*s,1.422,2.812*t,.202,3.153,.203,cal,M.metal)
    }
  }
  m.box(0,1.633,2.561,6.21,2.964,.221,0xe5e1ce,M.tile)
  m.box(0,1.582,2.698,2.32,1.372,.064,navy,M.metal)
  for(const [i,t] of ['CHURROS','CHOCOLATE','CAFÉ'].entries())
    letters(m,t,[0,1.983-.381*i,2.738],[1,0],2.055,.277,i?ivory:gold)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const h=1.116+i*.422
    m.box(2.122*s,h,2.798,1.617,.058,.361,steel,M.metal)
    for(let j=0;j<6;j++){
      const u=2.122*s+(j-2.5)*.242
      m.post(u,h+.026,2.791,.217,.073,j%2?azul:0xb5662e,M.porcelain,6)
      m.post(u,h+.21,2.791,.106,.066,cal,M.metal,6,.037)
    }
  }
  m.box(0,2.711,3.77,4.811,.098,.417,0xffe6b1,M.lamp)
  for(const [w,d] of [[6.853,10.029],[10.649,6.405]]){
    const base=w<9?3.164:3.185
    m.box(0,base-.087,0,w,.183,d,cal,M.metal)
    for(let i=0;i<4;i++)m.at(pose(0,base,0,i*Math.PI/2),()=>{
      const u=(i%2?d:w)*.5,v=(i%2?w:d)*.5
      m.tri([-u,0,v],[u,0,v],[0,.753,0],0xb8c3c4,M.metal)
      m.tube([-u,0,v],[0,.753,0],.053,.052,cal,M.metal,6)
    })
  }
  m.post(0,3.751,0,.451,.212,steel,M.metal,10)
  m.post(0,4.156,0,.123,.338,ink,M.metal,10,.301)
  const [x,z]=p(3.88,.78)
  city.vendors.push({x,y:y+.081,z,yaw:a+1.528,style:6,phase:0,gait:0,speed:0})
}

function breakfast(m,pair){
  table(m,azul,0,1)
  for(const s of [-1,1]){
    m.at(pose(-s*plate.x,cafeTable.surface,s*plate.z,s>0?0:Math.PI),()=>{
      m.post(0,0,0,.021,.131,azul,M.porcelain,16,.146)
      m.post(0,.021,0,.008,.136,cal,M.marble,16)
      for(const i of [-1,1])m.at(pose(0,.049,i*.049,i*.413),()=>churro(m))
      if(pair)m.at(pose(0,plate.height,0,.23),()=>churro(m))
    })
  }
}

function terrace(site){
  const {m,p,y,city,at,a,h,prop,rect,patch}=site
  patch(6.357,0,17.093,11.816,0xf3e3cb,M.tile,floor)
  surface(site,[[-2.19,-5.91],[14.9,-5.91],[14.9,5.91],[-2.19,5.91]],floor)
  const seats=[]
  for(const [u,v,pair] of [[7.698,-3.096],[7.698,3.096,2],[11.452,-3.096,5],[11.452,3.096]]){
    const base=h(u,v)+floor+.031
    m.at(pose(u,base,v),()=>{
      m.box(0,-.099,0,1.549,.198,2.274,0xdbbca2,M.tile)
      breakfast(m,pair)
    })
    city.addStep(...p(u,v),1.55,2.274,a,y+base)
    rect(u,v,.934,2.045,pair?1.57:1.04)
    const s=u+.837
    at(s,v,0,()=>parasol(m,0,floor,0,1.773,3.081,pair?ivory:azul))
    prop(s,v,.059,3.142)
    if(pair)cafePair(city,p(u,v),y+base,a,pair,1.656*pair)
    else seats.push(freeTable(city,p(u,v),y+base,a,{order:'churros'}))
  }
  return seats[0]
}

export function churreria(world,plan){
  const {city}=world,[x,z]=plan.kiosk
  const b=city.buildingAt(x,z)
  if(city.survey){
    if(!b || b.modelled || b.passages || b.points.length!==12 || Math.hypot(b.cx-x,b.cz-z)>.36)return
    b.modelled=true
    b.height=4.27
    b.rise=0
    for(const rows of b.facades?.values()||[])for(const shop of rows)
      if(shop.kind==='cafe')shop.aliases=(shop.aliases||'')+' kiosco quiosco Luis Marín churros churrería terraza Santiago'
  }
  let chair
  const {p}=forecourt(world,plan.kiosk,site=>{
    if(!city.survey){
      site.rect(0,0,9.513,6.221,3.976)
      site.rect(0,0,5.752,10.071,3.976)
    }
    site.m.at(pose(0,0,0,-TAU/4),()=>kitchen(site))
    chair=terrace(site)
  },21,368)
  const access=chair.cafe.stand
  plan.angles.push(
    {key:'Quiosco',description:'Quiosco Luis Marín · Santiago',access:p(12.407,.466),face:p(2.08,2.947),pitch:-.011},
    {key:'Churros',description:'Café con churros en la terraza',access,seat:chair,face:offset(access,7.36,4.61,chair.yaw),pitch:.148,
      activityInfo:{group:'cafe',icon:'cafe',title:'Tomar café con churros',venue:'Quiosco Luis Marín · Nueva Andalucía',
        hint:'Siéntate en la terraza de la calle Santiago y desayuna junto al parque.',
        aliases:'desayunar terraza quiosco cafetería churrería Santiago San Isidro'}})
}
