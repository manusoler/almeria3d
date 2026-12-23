import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { distance, offset, pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { freeTable } from './terraza.js'

const lime=0xfff7e4,green=0x196658,gold=0xf7cb7f,wood=0x874624,clay=0xc65731
const eave=3.246,rise=1.414

function counter(m,w,label){
  m.box(0,.485,-.223,w,1.187,.468,green,M.plaster)
  m.box(0,.127,.022,w,.261,.078,0xe8cda3,M.marble)
  m.box(0,1.113,-.075,w+.091,.094,.657,lime,M.marble)
  const n=Math.floor(w/.34)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    m.box(u,.619,.023,w/n-.031,.723,.049,0x327e6a,M.iroko)
    m.quad([u-.107,.621,.051],[u,.452,.051],[u+.107,.621,.051],[u,.79,.051],lime,M.porcelain)
  }
  for(const s of [-1,1]){
    m.box(s*(w/2-.186),1.618,-.201,.387,3.396,.427,lime,M.plaster)
    m.box(s*(w/2-.456),1.94,-.122,.094,1.62,.147,wood,M.iroko)
  }
  m.box(0,2.88,-.039,w,.583,.199,green,M.plaster)
  for(const h of [2.611,3.121])m.box(0,h,.067,w,.024,.021,gold,M.metal)
  letters(m,label,[0,2.871,.074],[1,0],w-.7,.459,lime,null,M.backlit)
  m.box(0,2.559,-.58,1.247,.067,.201,0xffe6b4,M.lamp)
  m.box(1.116,1.416,-.291,.917,.498,.462,0x628689,M.window)
  for(const y of [1.223,1.658])m.box(1.116,y,-.287,.952,.064,.478,0xc0caca,M.chrome)
  for(const s of [-1,1]){
    const x=1.116+s*.227
    m.box(x,1.521,-.052,.287,.047,.046,0x203638,M.metal)
    m.post(x,1.418,-.046,.097,.038,0xd7d8d1,M.chrome,8)
    m.post(x,1.255,-.044,.109,.067,lime,M.marble,8,.079)
  }
  for(let i=0;i<4;i++){
    m.post(-1.51+i*.21,1.161,-.242,.156,.061,lime,M.marble,8,.083)
    m.post(-1.51+i*.21,1.31,-.242,.011,.078,0x643a21,M.plain,8)
  }
}

// El botellero y la carta se apoyan en las dos paredes del fondo. Cada
// mostrador deja ver la pared opuesta entre los postes de las esquinas.
function backBar(m,w,d){
  m.at(pose(0,0,-d/2+.142),()=>{
    m.box(0,1.77,.013,w-.36,1.652,.041,0x275451,M.porcelain)
    for(let j=0;j<3;j++){
      const h=1.102+j*.476
      m.box(-.197,h,.202,w-.637,.083,.383,wood,M.iroko)
      for(let i=-6;i<=5;i++){
        const x=i*.338,z=.216
        const c=[0x3c7259,0xc84a2a,0xe6a848,0x388895][(j+i+8)%4]
        m.post(x,h+.033,z,.215,.075,c,M.metal,6,.067)
        m.post(x,h+.221,z,.105,.041,c,M.metal,6,.028)
        m.post(x,h+.091,z,.087,.078,lime,M.plaster,6)
      }
    }
  })
  m.at(pose(-w/2+.142,0,0,-Math.PI/2),()=>{
    const ink=0x203d39
    m.box(0,1.863,.041,d-.64,1.662,.074,0x76a39a,M.porcelain)
    m.box(0,1.88,.094,2.624,1.327,.057,wood,M.iroko)
    m.box(0,1.88,.126,2.517,1.219,.018,ink,M.plain)
    for(const [text,h] of [['DESAYUNOS',2.241],['CAFÉ · TOSTADAS',1.907],['ZUMOS · TAPAS',1.583]]){
      letters(m,text,[0,h,.148],[1,0],2.273,.312,h>2?gold:lime)
    }
    for(const s of [-1,1]){
      m.box(s*2.081,1.844,.302,1.111,1.24,.553,green,M.metal)
      m.box(s*2.081,1.806,.594,.981,1.043,.061,0x94b4bf,M.window)
      for(let j=0;j<3;j++)m.box(s*2.081,1.495+j*.311,.637,.995,.029,.035,lime,M.metal)
      m.box(s*1.638,1.754,.682,.052,.548,.073,0xc0caca,M.chrome)
    }
  })
}

function hut({m,city,p,y,a},w,d,floor){
  m.at(pose(0,floor,0),()=>{
    m.box(0,-.071,0,w,.23,d,0x936b51,M.paving)
    m.box(0,1.48,-d/2+.065,w,3.28,.136,lime,M.plaster)
    m.box(-w/2+.065,1.48,0,.136,3.28,d,lime,M.plaster)
    m.box(-w/2-.051,1.139,-.651,.132,2.314,1.286,wood,M.iroko)
    m.box(.31,1.86,-d/2-.044,3.66,1.402,.08,green,M.shutter)
    m.at(pose(0,0,d/2),()=>counter(m,w,'QUIOSCO'))
    m.at(pose(w/2,0,0,-Math.PI/2),()=>counter(m,d,'CAFÉ · TAPAS'))
    backBar(m,w,d)
    m.box(0,eave-.107,0,w+1.26,.209,d+1.26,lime,M.plaster)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      const u=(i%2?d:w)*.5+.679,v=(i%2?w:d)*.5+.679
      const top=[0,eave+rise,0]
      m.tri([-u,eave,v],[u,eave,v],top,0x983f2c,M.brick)
      for(let j=-13;j<=13;j++)
        m.tube([u*j/13,eave,v],top,.113,.023,j%3?clay:0xdc7541,M.plaster,5,false)
      m.box(0,eave-.09,v-.052,2*u,.154,.095,green,M.iroko)
    })
    m.post(0,eave+rise-.103,0,.266,.116,gold,M.metal,10,.041)
  })
  const [x,z]=p(w*.5-1.016,.181)
  city.vendors.push({x,y:y+floor+.044,z,yaw:a+.58*Math.PI,style:4,phase:0,gait:0,speed:0})
}

function terrace({city,m,p,rect,at,prop,y,h,a},floor){
  // Las sillas se abren hacia las jardineras. Queda una calle central
  // entre las dos hileras para llegar al mostrador desde las fuentes.
  let seat
  for(const [u,v,pair] of [[-5.31,-2.96,2],[-1.53,-2.96],[2.25,-2.96,6],[1.24,2.953],[5.01,2.953,4]]){
    const base=h(u,v)+floor+.024
    m.at(pose(u,base,v),()=>{
      m.box(0,-.097,0,1.476,.194,2.21,0xc0946e,M.paving)
      table(m,green,0,1)
    })
    city.addStep(...p(u,v),1.476,2.21,a,y+base)
    rect(u,v,.934,2.045,pair?1.57:1.04)
    const s=u+.754
    // La primera sombrilla es más pequeña para dejar a la vista el rótulo.
    at(s,v,0,()=>parasol(m,0,floor,0,u<-5?1.314:1.846,3.14,pair?0xffefca:green))
    prop(s,v,.059,2.986)
    if(pair)cafePair(city,p(u,v),y+base,a,pair,1.613*pair)
    else{
      const chair=freeTable(city,p(u,v),y+base,a)
      if(v<0)seat=chair
    }
  }
  return seat
}

export function kiosk(world,p,yaw,floor){
  // Se conservan el local del buscador, la silueta lejana y la colisión
  // del pequeño edificio girado respecto del resto de la plaza.
  const b=world.city.buildingAt(...p(-113.96,22.81))
  if(!b || b.modelled || b.passages || b.points.length!==4)return
  const [l,r,q]=b.points,w=distance(l,r),d=distance(r,q)
  if(Math.abs(w-5.76)>.18 || Math.abs(d-6.94)>.18)return
  const a=Math.atan2(r[1]-l[1],r[0]-l[0])
  b.modelled=true
  b.height=eave+floor+rise
  b.rise=0
  for(const rows of b.facades?.values()||[])for(const shop of rows)
    if(shop.kind==='food')shop.aliases=(shop.aliases||'')+' quiosco kiosco terraza Ciudad Jardín'
  forecourt(world,[b.cx,b.cz,a],site=>hut(site,w,d,floor),10,461)
  let seat
  forecourt(world,[...p(-103,25.39),yaw],site=>{seat=terrace(site,floor)},13,274)
  const access=seat.cafe.stand,face=offset(access,7.36,4.61,seat.yaw)
  return [
    {key:'Quiosco',description:'Terraza del quiosco',access:p(-106.84,27.23),face:p(-114.44,23.77),pitch:.026},
    {key:'Cafe',description:'Tomar un café',seat,access,face,pitch:.148,
      activityInfo:{group:'cafe',icon:'cafe',venue:'Plaza de España · Ciudad Jardín',
        hint:'Toma asiento bajo una sombrilla junto a las fuentes.',aliases:'desayunar terraza quiosco cafetería'}}
  ]
}
