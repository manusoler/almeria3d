import { M } from './mesh.js'
import { pose, offset } from './math.js'
import { letters } from './lettering.js'
import { arcadeTop } from './architecture.js'
import { edificio } from './fincas.js'
import { casaMontoya } from './casa-montoya.js'
import { volumen, paño, arco, contorno, frente, maceta, libre } from './levante-arquitectura.js'
import { fronton, columna, oculo, tejado } from './portadas.js'
import { ventana, cristalera, banderola } from './ventanas.js'
import { forecourt } from './forecourt.js'
import { surface, ribbon, walkway, paving } from './suelo.js'

const crema=0xffeed9,piedra=0xc4926b,castaño=0x5c3427,oscuro=0x432820,azul=0x527283
const pared=0xeed4b5,friso=0xf8e2c4,forja=0x3e403d

function mirador(m,x,y,z,w,h,detalle){
  m.box(x,y+h/2,z,w,h,.552,castaño,M.iroko)
  for(let i=0;i<3;i++){
    const u=x+w*(i-1)*.321
    ventana(m,u,y+h*.641,z+.297,w*.296,h*.686,oscuro,azul,detalle,2,true)
    paño(m,u,y+h*.16,z+.307,w*.279,h*.197,0xaa7455,M.iroko)
    if(detalle)m.box(u,y-.102,z+.009,.198,.411,.528,castaño,M.iroko)
  }
  for(const v of [y,y+h*.294,y+h])m.box(x,v,z,w+.174,.137,.812,oscuro,M.iroko)
}

function pakytaAlta(m,w,h,frente,detalle){
  const n=Math.max(2,Math.round(w/3.168))
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*w/n
    if(frente && Math.abs(x)<4.4)continue
    for(const y of [h-4.537,h-1.606]){
      ventana(m,x,y,.048,1.343,1.83,castaño,0x415766,detalle,2,true)
      if(detalle)for(const d of [-1,1])m.box(x+d*.918,y,.08,.431,1.788,.112,0x795044,M.iroko)
    }
  }
  m.box(0,h,.031,w+.841,.241,.834,oscuro,M.iroko)
  if(detalle)for(let k=0;k<n*4;k++)m.box(w*((k+.5)/(n*4)-.5),h-.177,.176,.126,.184,.619,castaño,M.iroko)
  if(!frente)return
  // El hastial rompe la línea de los aleros. Los dos miradores de
  // carpintería oscura se prolongan en las vigas bajo la cubierta.
  m.box(0,h-2.931,.097,8.118,6.029,.307,crema,M.plaster)
  fronton(m,0,h-.013,.284,8.994,1.648,castaño,crema,detalle)
  for(const d of [-1,1]){
    const x=d*2.091
    ventana(m,x,h-4.527,.29,1.643,2.38,castaño,azul,detalle,3,true)
    mirador(m,x,h-2.856,.477,2.424,2.718,detalle)
    if(detalle)for(const v of [-1,1]){
      const u=x+v*1.038
      m.box(u,h-1.741,.348,.176,4.087,.232,castaño,M.iroko)
      m.tube([u,h-3.562,.333],[u,h-2.849,.857],.063,.093,oscuro,M.iroko,6)
    }
  }
  oculo(m,0,h+.576,.311,.268,castaño,azul,detalle)
}

function altos(m,b,city,detalle){
  return volumen(m,b,city,crema,({i,w,wall})=>{
    wall()
    if(w>2.65)pakytaAlta(m,w,b.height,i===5,detalle)
    if(i===5)m.at(pose(0,b.height,-4.536,Math.PI/2),()=>{
      tejado(m,0,0,0,10.368,w+.822,2.177,detalle,0x744132)
    })
  },b.height,0x955734)
}

function pakyta(m,b,city,detalle,puerta){
  const h=city.survey?b.height:3.328
  return volumen(m,b,city,crema,({i,w,wall,low,base})=>{
    wall()
    paño(m,0,(low+1.267)*.5,.018,w,1.267-low,piedra,M.ashlar)
    m.box(0,h-.147,.111,w+.224,.309,.449,castaño,M.iroko)
    const n=w>14?5:3
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(i===puerta && j===(n-1)/2)cristalera(m,x,base-.17,w/n-.761,3.027,castaño,azul,detalle)
      else ventana(m,x,2.043,.062,w/n*.623,1.812,castaño,azul,detalle,3,true)
      for(const d of [-1,1]){
        const u=x+d*(w/n*.5-.121)
        m.box(u,(low+h)*.5,.047,.227,h-low,.196,0xa36b50,M.brick)
      }
    }
    if(i===puerta){
      m.box(0,h-.096,.247,6.438,.523,.336,oscuro,M.iroko)
      letters(m,'MUSEO DE ARTE DOÑA PAKYTA',[0,h-.093,.428],[1,0],5.876,.427,0xffefd2)
    }
    if(!city.survey){
      pakytaAlta(m,w,b.height,i===puerta,detalle)
      if(i===puerta)m.at(pose(0,b.height,-8.311,Math.PI/2),()=>{
        tejado(m,0,0,0,17.598,w+.793,2.186,detalle,0x744132)
      })
    }
  },b.height,0xa46447)
}

function jardinMuseo(world,b,i){
  const {city}=world,{x,z,w,yaw}=frente(contorno(b),i)
  const d=city.survey?9.73:5.84
  forecourt(world,[x,z,yaw],site=>{
    const {m,rect,h,tree,a,p}=site
    const path=[[-1.826,0],[1.826,0],[1.826,d+1.086],[-1.826,d+1.086]]
    surface(site,path,.016)
    site.patch(0,(d+1.086)*.5,3.652,d+1.086,0xd4bea7,M.paving,.016)
    ribbon(site,path,.172,0xa56c51,M.brick,.033,true)
    for(const s of [-1,1]){
      const n=Math.floor((w/2-2)/2.311)
      for(let j=0;j<n;j++){
        const u=s*(3.073+j*2.311),v=h(u,d)
        if(!libre(city,...p(u,d),2.331,.42,a))continue
        rect(u,d,2.315,.338,1.798)
        m.box(u,v+.137,d,2.332,1.15,.347,piedra,M.ashlar)
        m.box(u,v+.706,d,2.325,.094,.418,crema,M.marble)
        const post=u-s*1.134
        m.box(post,v+.782,d,.294,2.211,.401,piedra,M.brick)
        m.box(post,v+1.898,d,.422,.116,.476,crema,M.marble)
        for(let k=0;k<11;k++)m.box(u+(k-5)*.186,v+1.203,d,.047,.972,.091,castaño,M.metal)
        for(const y of [.871,1.598])m.box(u,v+y,d,2.314,.07,.094,castaño,M.metal)
        if(!j)maceta(m,post,v+1.972,d,.217)
      }
      tree(s*(w/2-1.148),d*.58,'palm',10.387)
    }
  },19,195)
  const [u,v]=offset([x,z],0,.936,yaw)
  city.fixture([u,v],city.land.base(u,v)+3.129,.317)
}

export function museoPakyta(world){
  const {city}=world
  if(casaMontoya(world))return
  const b=edificio(city,{barrio:'Oliveros',key:'Pakyta',nombre:'Casa doña Pakyta',
    descripcion:'Museo de Arte Doña Pakyta',aliases:['Casa Vasca','Plaza Circular'],
    real:[48.11,526.08,0,[-7.38,19.52,-.153]],local:[53.79,512.64,2,[5,16.42,-.179]],
    alto:city.survey?null:9.61,dibuja:pakyta,plantas:altos,hora:15.524})
  if(b)jardinMuseo(world,b,city.survey?0:2)
}

function belvedere(m,x,y,z,detalle){
  const w=4.15
  m.box(x,y+.166,z,w+.413,.472,w+.413,friso,M.marble)
  m.box(x,y+3.99,z,w+.583,.374,w+.583,piedra,M.ashlar)
  for(let k=0;k<4;k++){
    m.at(pose(x,y,z,k*Math.PI/2),()=>{
      const f=w/2
      for(const u of [-1.878,0,1.878]){
        m.box(u,1.956,f-.127,.401,3.396,.413,pared,M.ashlar)
        if(detalle)m.box(u,2.599,f-.116,.567,.183,.562,friso,M.marble)
      }
      for(const u of [-.937,.937])arcadeTop(m,u,2.643,f+.068,.737,3.903,.423,.157,pared,friso,detalle?14:7)
      if(detalle)for(let i=-5;i<=5;i++)m.box(i*.405,3.789,f+.18,.156,.246,.552,forja,M.iroko)
    })
  }
  tejado(m,x,y+4.12,z,w+.894,w+.894,.844,detalle,0x806454)
}

function chalet(m,x,y,detalle){
  for(const u of [-2.188,0,2.188]){
    ventana(m,x+u,y+6.448,.091,1.667,2.562,forja,0x385063,detalle,2,true)
    oculo(m,x+u,y+7.721,.133,.852,friso,0x4b5962,detalle,true)
    if(detalle)arco(m,x+u,y+7.721,.261,1.106,.084,piedra)
  }
  m.box(x,y+5.109,.163,7.169,.276,.649,friso,M.marble)
  banderola(m,x,y+3.028,.511,2.04,3.984,0x3f6573,detalle)
  letters(m,'ARTE',[x,y+4.749,.541],[1,0],1.636,.566,crema)
  for(const s of [-1,1])columna(m,x+s*3.335,y+.116,.198,4.914,.224,piedra,detalle)
}

function porche(m,x,y,detalle){
  cristalera(m,x,y-.227,2.558,3.084,forja,0x3c4656,detalle)
  oculo(m,x,y+2.831,.137,1.289,friso,0x53463e,detalle,true)
  for(const d of [-1,1]){
    columna(m,x+d*1.823,y-.05,.253,4.448,.221,piedra,detalle)
    ventana(m,x+d*.923,y+6.242,.073,1.471,2.252,0x49271b,azul,detalle,2,true)
  }
  mirador(m,x,y+4.339,.366,4.279,2.653,detalle)
  m.box(x,y+4.268,.376,4.818,.226,1.318,piedra,M.marble)
}

function museo(m,b,city,detalle,puerta){
  const old=i=>!city.survey?i===puerta:i>=11 && i<=25
  const h=10.172
  return volumen(m,b,city,pared,({i,w,wall,base,low})=>{
    const antiguo=old(i),top=antiguo?h:b.height
    wall(-w/2,w/2,low,top,antiguo?pared:0xf9f8ee)
    m.box(0,top-.073,.058,w,.286,.28,antiguo?piedra:crema,M.marble)
    if(antiguo){
      if(w>3){
        paño(m,0,(low+1.156)*.5,.047,w,1.156-low,0xc0ad9c,M.ashlar)
        m.box(0,h-.406,.127,w,.184,.441,friso,M.marble)
        if(detalle)for(let k=0;k<w-.14;k+=.476)m.box(k+.137-w/2,h-.636,.176,.144,.243,.421,forja,M.iroko)
      }
      if(i===puerta){
        porche(m,city.survey?.41:-4.837,base,detalle)
        belvedere(m,city.survey?.431:-4.839,h,-3.199,detalle)
        if(city.survey){
          m.box(4.261,h-.913,-5.616,17.889,1.879,10.869,pared,M.plaster)
          m.box(4.261,h+.083,-5.616,18.384,.204,11.316,friso,M.marble)
          tejado(m,4.261,h+.171,-5.569,18.444,11.454,1.309,detalle,0x796551)
        }else chalet(m,3.14,base,detalle)
      }else if(i===18)chalet(m,0,base,detalle)
      else if(w>4.5){
        const n=Math.floor(w/2.444)
        for(let j=0;j<n;j++){
          const x=w*((j+.5)/n-.5)
          for(const y of [2.91,6.818])ventana(m,x,y,.114,1.36,2.344,forja,azul,detalle,2,true)
        }
      }
    }else if(w>4.6){
      if(i===28||(!city.survey && w>14)){
        cristalera(m,0,base-.077,w*.621,3.644,forja,azul,detalle)
        letters(m,'MUSEO DE ARTE',[0,5.208,.062],[1,0],w*.879,.897,forja)
        letters(m,'ESPACIO 2',[0,4.383,.062],[1,0],w*.64,.793,0x763a26)
      }else if(w>7){
        const n=Math.floor(w/2.881)
        for(let k=0;k<n;k++)ventana(m,w*((k+.5)/n-.5),4.547,.069,.609,5.362,forja,azul,detalle,1,true)
      }
    }
  },city.survey?b.height:h,0xcfa88c)
}

export function espacioDos(world){
  const {city}=world
  const b=edificio(city,{barrio:'Oliveros',key:'Espacio2',nombre:'Museo de Arte de Almería, Espacio2',
    descripcion:'Espacio 2 y antiguo Preventorio',aliases:['CAMA','Museo de Arte de Almería','Chalet'],
    real:[742.24,439.66,16,[-5.86,15.72,-.227,4.46]],local:[743.01,438.64,1,[-5,15,-.239]],
    alto:city.survey?8.429:10.172,dibuja:museo,hora:13.681})
  if(!b)return
  const {x,z,yaw}=frente(contorno(b),city.survey?16:1)
  forecourt(world,[x,z,yaw],site=>{
    const {m,p,h,rect}=site
    const l=city.survey?-5.642:-8.869,r=city.survey?14.16:8.819,d=city.survey?11.642:4.83
    const plaza=[[l,0],[r,0],[r,d-.718],[r-3.667,d+.782],[l+2.344,d+.782],[l,d-1.837]]
    paving(site,plaza,0xe3c9a6,M.paving,.032,2.619)
    surface(site,plaza,.032)
    ribbon(site,plaza,.187,piedra,M.ashlar,.053,true)
    if(city.survey){
      walkway(site,[[.354,d],[.317,16.414],[-2.873,20.543]],3.592,0xe4cfae,M.paving,.041)
      for(const u of [-1.714,7.36,11.927])ribbon(site,[[u,1.411],[u,d-.668]],.11,piedra,M.marble,.052)
      for(const [u,v] of [[4.809,6.638],[9.836,7.639]]){
        const y=h(u,v)
        for(let i=0;i<18;i++){
          const a=i*Math.PI/9,q=t=>[u+Math.sin(t)*1.153,y+.066,v+Math.cos(t)*1.153]
          m.tube(q(a),q(a+Math.PI/9),.056,.056,forja,M.metal,5,false)
        }
      }
    }
    const u=city.survey?-3.334:6.168,v=city.survey?6.376:3.825
    if(!libre(city,...p(u,v),1.858,1.366,yaw))return
    const base=h(u,v)
    rect(u,v,1.689,1.07,2.241)
    m.box(u,base+.051,v,1.732,.58,1.11,friso,M.ashlar)
    m.box(u,base+1.316,v,1.281,2.065,.271,forja,M.metal)
    banderola(m,u,base+1.094,v+.152,1.105,1.134,0x806950,true)
    letters(m,'ESPACIO 2',[u,base+2.067,v+.163],[1,0],1.227,.282,crema)
  },24,220)
}
