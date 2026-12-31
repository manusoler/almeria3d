import { prism } from './facade.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const tinta=0x202c36,marfil=0xfff9df,acero=0x434844,plata=0xb6b8af,granate=0xa22e29
const lados=[-1,1]
const colores=[granate,0x297585,0xe68c34,0x204578,0xd54755,0x438065]
const cabeceras=['LA VOZ','MAR','SUR','EL DÍA','GOL','CAMPO']

// Apilados a la altura de los ojos, los ejemplares dejan asomar el
// titular y la foto por encima de la barandilla de cada anaquel.
function cubierta(m,x,y,z,k,detalle){
  const i=k%6
  m.box(x,y,z,.306,.369,.05,marfil)
  paño(m,x,y+.126,z+.026,.284,.085,colores[i])
  paño(m,x+.055,y-.014,z+.026,.167,.153,colores[(i+2)%6])
  if(!detalle)return
  letters(m,cabeceras[i],[x,y+.126,z+.028],[1,0],.246,.077,marfil)
  for(let j=0;j<4;j++)paño(m,x-.095,y+.053-j*.041,z+.026,.087,.017,tinta)
  paño(m,x,y-.123,z+.026,.269,.034,tinta)
}

function mostrador(m,detalle,aguila){
  paño(m,0,1.53,.014,3.257,1.726,tinta)
  for(const s of lados){
    const u=s*1.126
    for(let i=0;i<3;i++){
      const y=.899+i*.424
      m.box(u,y,.142,1.093,.049,.294,plata,M.metal)
      for(let j=-1;j<2;j++)cubierta(m,u+j*.337,y+.206,.162,12+s*5+i*2+j+(aguila?2:0),detalle)
      if(detalle)m.box(u,y+.08,.215,1.073,.022,.021,plata,M.chrome)
    }
  }
  m.box(0,.758,.247,3.503,.092,.567,marfil,M.metal)
  m.box(0,.709,.523,3.502,.056,.031,plata,M.chrome)
  for(const s of lados){
    m.box(s*.288,.874,.272,.469,.145,.427,0xe1dbc7)
    if(detalle)for(let k=0;k<4;k++)paño(m,s*.288,.834+k*.032,.487,.449,.009,0x887d71)
  }
  if(!aguila){
    m.box(0,1.063,.284,.371,.228,.052,0xffce34)
    paño(m,0,1.074,.314,.369,.084,granate)
    letters(m,'CROMOS',[0,1.075,.317],[1,0],.321,.066,marfil)
    if(detalle)for(const s of lados)paño(m,0,1.063+s*.087,.311,.366,.012,marfil)
  }
  // Las bolsas transparentes cuelgan delante del mostrador.
  if(detalle)for(let i=-2;i<=2;i++){
    const x=i*.399
    m.box(x,.418,.109,.339,.411,.167,colores[3+i])
    paño(m,x,.512,.198,.291,.097,marfil)
    letters(m,['PIPAS','GOMAS','KIKOS','PIPAS','MAÍZ'][i+2],[x,.511,.202],[1,0],.261,.088,tinta)
    for(let k=0;k<4;k++)m.tube([x+(k%2-.5)*.117,.287+Math.floor(k/2)*.101,.193],
      [x+(k%2-.5)*.117,.287+Math.floor(k/2)*.101,.214],.043,.037,0xf5c758,M.plaster,5)
  }
  for(const s of lados)m.box(s*1.693,1.255,.067,.068,2.52,.164,acero,M.metal)
  m.box(0,2.332,.189,3.439,.064,.216,marfil,M.lamp)
  m.box(0,2.391,.19,3.475,.081,.345,acero,M.metal)
}

function capota(m,aguila,detalle){
  const metal=aguila?plata:acero,color=aguila?granate:acero
  const perfil=[[-2.08,1.429],[2.08,1.429],[2.131,1.351],[2.131,-1.236],[-2.131,-1.236],[-2.131,1.351]]
  prism(m,perfil,2.493,2.646,metal,M.metal,acero,true)
  if(aguila){
    m.box(0,2.85,0,3.653,.409,1.814,marfil,M.metal)
    m.box(0,3.079,0,3.785,.074,1.944,plata,M.metal)
  }else{
    // Remate oscuro a cuatro aguas del quiosco Plaza.
    const faldon=[[-1.972,1.317],[1.972,1.317],[1.972,-1.176],[-1.972,-1.176]]
    for(let i=0;i<4;i++){
      const [x,z]=faldon[i],[u,v]=faldon[(i+1)%4]
      m.quad([x,2.646,z],[u,2.646,v],[u*.729,3.09,v*.538],[x*.729,3.09,z*.538],acero,M.metal)
    }
    m.box(0,3.09,.043,2.937,.077,1.374,acero,M.metal)
  }
  m.quad([-2.125,2.401,2.06],[2.125,2.401,2.06],[2.125,2.636,1.236],[-2.125,2.636,1.236],color)
  m.box(0,2.26,2.035,4.259,.299,.064,color)
  const nombre=aguila?'QUIOSCO DEL ÁGUILA':'QUIOSCO PLAZA'
  letters(m,nombre,[0,2.265,2.071],[1,0],3.343,.273,marfil,null,M.backlit)
  letters(m,nombre,[0,2.574,-1.24],[-1,0],2.352,.158,marfil)
  if(!detalle)return
  for(const s of lados){
    m.tube([s*1.939,2.503,1.092],[s*1.939,2.321,2.027],.037,.037,plata,M.chrome,5)
    m.box(s*1.937,2.238,2.073,.162,.024,.013,marfil)
  }
}

function puesto(m,b,city,detalle,aguila){
  const f=frente(contorno(b),0)
  volumen(m,b,city,aguila?marfil:acero,({i,w,wall})=>{
    wall()
    if(i===0)return mostrador(m,detalle,aguila)
    if(i%2)return
    const dial=i===2
    m.box(0,.135,.021,w,.129,.054,acero,M.metal)
    paño(m,0,1.364,.024,w-.139,2.128,plata,M.metal)
    if(dial){
      paño(m,0,1.689,.038,1.267,1.174,tinta,M.glass)
      m.box(.406,1.112,.084,.359,.049,.085,marfil,M.metal)
    }else{
      paño(m,0,1.452,.044,w-.238,1.775,aguila?granate:0x244d57)
      letters(m,aguila?'DEL ÁGUILA':'PLAZA',[0,1.742,.052],[1,0],w-.385,.356,marfil)
      letters(m,'PRENSA',[0,1.345,.052],[1,0],w-.358,.209,marfil)
      letters(m,'Y REVISTAS',[0,1.091,.052],[1,0],w-.358,.188,marfil)
    }
  },2.516,acero)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,f.yaw),()=>capota(m,aguila,detalle))
  return true
}

export function plaza(m,b,city,detalle){
  return puesto(m,b,city,detalle,false)
}

export function aguila(m,b,city,detalle){
  return puesto(m,b,city,detalle,true)
}


// El expositor de postales de Toñi da al ficus. El de Fernández tiene
// cabeceras a ambos lados para ver la prensa desde Rueda López.
function suplementos(m,detalle,toni){
  const color=toni?0x216551:0x154c75
  paño(m,0,1.494,.022,3.376,1.684,tinta)
  m.box(0,.719,.141,3.364,.615,.318,color,M.metal)
  m.box(0,1.071,.188,3.493,.089,.417,marfil,M.marble)
  for(const s of lados){
    const u=s*1.231
    for(let i=0;i<3;i++){
      const v=.869+i*.423
      m.box(u,v,.313,.878,.041,.294,acero,M.metal)
      for(const j of lados)cubierta(m,u+j*.189,v+.212,.354,5+j+2*i+4*s+(toni?1:0),detalle)
    }
    m.box(s*1.668,1.418,.298,.061,2.184,.319,plata,M.metal)
    for(let k=0;k<4;k++)m.box(s*.358,1.154+k*.058,.135,.564,.052,.319,marfil,M.plaster)
  }
  if(!detalle)return
  for(let i=-1;i<=1;i++){
    const u=i*.439
    if(toni){
      m.post(u,1.111,.39,.245,.114,0xf6e6b2,M.glass,9)
      m.post(u,1.356,.39,.044,.116,granate,M.metal,9)
      for(let j=0;j<7;j++){
        m.ellipsoid(u+.043*Math.sin(j*2.7),1.136+j*.027,.484,.05,.024,.021,colores[(i+2+j)%6],M.plaster,5,3)
      }
    }else{
      const k=i===0?'LIGA':i<0?'LUZ':'GOL'
      paño(m,u,.59,.312,.401,.567,marfil)
      letters(m,k,[u,.777,.319],[1,0],.348,.12,colores[2+i*2])
      paño(m,u,.499,.323,.333,.33,colores[3+i])
    }
  }
  letters(m,toni?'FASCÍCULOS':'DEPORTES',[0,1.994,.083],[1,0],1.427,.189,marfil)
  m.box(0,2.247,.289,1.397,.056,.091,marfil,M.lamp)
}

function revistas(m,b,city,detalle,toni){
  const nombre=toni?'QUIOSCO DE TOÑI':'FERNÁNDEZ'
  const color=toni?0x216551:0x154c75
  const f=frente(contorno(b),0)
  volumen(m,b,city,plata,({i,w,wall})=>{
    wall()
    if(i===0)return suplementos(m,detalle,toni)
    if(i%2)return
    paño(m,0,1.253,.017,w-.147,2.196,marfil)
    paño(m,0,.62,.034,w-.19,.892,color)
    if(i===4){
      letters(m,nombre,[0,1.581,.029],[1,0],w-.451,.34,color)
      letters(m,'PRENSA',[0,.718,.045],[1,0],w-.581,.299,marfil)
    }else for(let j=0;j<3;j++){
      const d=.862+j*.438
      m.box(0,d,.12,w,.041,.241,plata,M.metal)
      for(let k=-1;k<=1;k++)cubierta(m,k*.41,d+.223,.136,3*j+i+k,detalle)
    }
  },2.536,acero)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,f.yaw),()=>{
    m.box(0,2.491,.18,4.117,.096,2.916,marfil,M.metal)
    m.box(0,2.704,.182,4.117,.381,2.914,color,M.metal)
    m.box(0,2.932,.167,4.227,.079,2.983,marfil,M.metal)
    for(const s of lados)letters(m,'PRENSA',[s*2.061,2.689,.174],[0,-s],1.713,.278,marfil)
    letters(m,nombre,[0,2.713,1.644],[1,0],3.264,.285,marfil,null,M.backlit)
    if(!toni)return
    for(let i=-5;i<=5;i++){
      const x=i*.361,c=i%2?marfil:color
      m.quad([x-.181,2.245,2.29],[x+.181,2.245,2.29],[x+.181,2.498,1.546],[x-.181,2.498,1.546],c,M.cloth)
      m.box(x,2.183,2.281,.362,.151,.039,c,M.cloth)
    }
  })
  return true
}

export function toni(m,b,city,detalle){
  return revistas(m,b,city,detalle,true)
}

export function fernandez(m,b,city,detalle){
  return revistas(m,b,city,detalle,false)
}
