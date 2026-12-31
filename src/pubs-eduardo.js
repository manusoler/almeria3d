import { numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'

const tinta=0x1e1821,grafito=0x353039,crema=0xffecc9,oro=0xffc15a,rojo=0xd12b2d,cereza=0x851d30
const azul=0x2d99ca,rosa=0xff619b,coral=0xff6542

// El farol va en el muro. Su brazo deja libre el paso y un único
// punto de luz sirve también para la cámara del espejo.
export function luzDePub(city,t,x,h,potencia=.487){
  const yaw=Math.atan2(t.dz,t.dx)
  city.fixture(offset(t.wall,x,.987,yaw),city.land.base(...t.wall)+h,potencia)
  t.farol=[x,h]
}

export function farolDePub(m,t,detalle){
  const [x,h]=t.farol
  m.box(x,h+.192,.061,.163,.641,.116,tinta,M.metal)
  m.box(x,h+.522,.553,.063,.071,1.128,tinta,M.metal)
  m.post(x,h+.267,.987,.254,.026,tinta,M.metal,6)
  m.post(x,h+.162,.987,.121,.211,tinta,M.metal,6,.037)
  m.post(x,h-.137,.987,.317,.108,crema,M.lamp,6,.173)
  m.post(x,h-.206,.987,.073,.043,tinta,M.metal,6,.136)
  if(!detalle)return
  m.tube([x,h-.01,.114],[x,h+.509,.791],.023,.022,tinta,M.metal,5)
  for(const s of [-1,1])
    m.tube([x+s*.102,h-.154,1.044],[x+s*.158,h+.18,1.081],.016,.016,tinta,M.metal,5)
}

export function letrero(m,texto,x,y,z,w,h,color=crema,luz=M.backlit){
  letters(m,texto,[x,y,z],[1,0],w,h,color,null,luz)
}

function circulo(m,x,y,z,r,c,n,material=M.metal){
  m.tube([x,y,z-.014],[x,y,z],r,r,c,material,n)
}

function perfil(m,x,y,z,w,h,c){
  const u=w/2,v=h/2
  for(const s of [-1,1]){
    paño(m,x+s*u,y,z,.041,h,c,M.lamp)
    paño(m,x,y+s*v,z,w+.041,.041,c,M.lamp)
  }
}

// La geometría del cuadro detrás de la barra se repite en la estrella
// de la entrada. Los radios alternan claros y oscuros también de día.
export function estrella(m,x,y,z,r,n){
  const punto=(i,k)=>[x+r*k*Math.sin(i*Math.PI/n),y+r*k*Math.cos(i*Math.PI/n),z]
  for(let i=0;i<2*n;i+=2){
    m.tri(punto(i-1,.38),punto(i+1,.38),punto(i,1),oro,M.lamp)
    m.tri(punto(i-1,.38),punto(i,0),punto(i+1,.38),i%4?rojo:crema,M.metal)
  }
}

function banderola(m,x,y,c,luz,detalle){
  const n=detalle?20:10
  m.box(x,y+.348,.52,.064,.067,.962,tinta,M.metal)
  m.tube([x-.067,y,.68],[x+.067,y,.68],.347,.347,c,M.metal,n)
  if(!detalle)return
  for(const s of [-1,1]){
    m.tube([x+.068*s,y,.68],[x+.079*s,y,.68],.293,.293,luz,M.lamp,n)
    m.tube([x+.081*s,y,.68],[x+.088*s,y,.68],.224,.224,c,M.metal,n)
    m.tube([x+.091*s,y,.68],[x+.094*s,y,.68],.074,.074,luz,M.lamp,8)
  }
}

export function vertice(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.482
  paño(m,0,h*.5-.124,.027,w,h+.311,0xf5c679)
  paño(m,0,.427,.034,w,1.13,0xa55c3b,M.marble)
  // Portón rojo entreabierto, con el perfil de la barra al fondo.
  const x=3.294
  paño(m,x,y/2,.056,3.376,y,tinta)
  vitrina(m,x+.071,.032,2.528,y-.181,detalle,cereza,M.grocers,0,.468,true)
  for(const s of [-1,1]){
    const u=x+s*1.181
    m.box(u,y/2,.119,.738,y-.03,.132,rojo,M.iroko)
    if(detalle){
      paño(m,u,y*.546,.19,.587,y*.732,cereza,M.iroko)
      m.box(u-s*.217,1.23,.243,.052,.552,.053,oro,M.metal)
    }
  }
  m.box(x,y-.182,.212,3.362,.561,.158,tinta,M.metal)
  letrero(m,'VÉRTICE',x,y-.191,.301,2.021,.534,coral)
  // Sobre las dos persianas de la izquierda, una silueta de la ciudad.
  for(const a of [-3.813,-.14]){
    paño(m,a,y/2,.044,3.336,y,0x362b2d,M.metal)
    paño(m,a,y/2,.057,3.106,y-.193,0xf6d387,M.shutter,[0,0,2.4,y])
    const alturas=[.717,.871,1.016,.826,1.404,.959,1.115,1.257,1.582,1.306,1.05]
    for(const [i,tam] of alturas.entries()){
      const u=a+(i-5)*.278,k=tam*(a<-2?.686:1)
      paño(m,u,k/2,.069,.28,k,grafito)
      if(detalle && i%3)paño(m,u,k-.223,.081,.083,.123,i%2?crema:oro,M.lamp)
    }
    if(a>-2)m.tri([a+.645,1.559,.073],[a+1.015,1.559,.073],[a+.83,2.141,.073],grafito)
  }
  if(detalle){
    // Dos hojas de chapa remachada en el zócalo de la puerta.
    for(const s of [-1,1])for(let i=0;i<5;i++)
      paño(m,x+s*1.182+(i-2)*.127,.254,.203,.013,.436,coral,M.metal)
  }
  const alto=y+.315
  for(let i=0;i<15;i++){
    const u=x+(i-7)*.269,c=i%2?crema:0xf5bc46
    m.box(u,alto-.049,.381,.269,.116,.759,c,M.cloth)
    paño(m,u,alto-.208,.761,.27,.189,c,M.cloth)
  }
  estrella(m,x,alto-.167,.792,.361,5)
  banderola(m,1.137,y-.17,0x16416c,azul,detalle)
  return true
}

export function parada(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.713
  paño(m,0,h/2-.067,.039,w,h+.151,0x3e2124,M.iroko)
  vitrina(m,-1.944,.034,1.772,y-.084,detalle,tinta,M.grocers,0,.192,true)
  vitrina(m,1.539,.615,2.519,y-.713,detalle,tinta,M.grocers,0,.673)
  m.box(0,y+.34,.136,w-.049,.692,.247,tinta,M.metal)
  letrero(m,'LA PARADA',-.275,y+.334,.279,3.762,.683,oro)
  for(const a of [-2.143,1.593]){
    m.box(a,y-.075,.147,1.456,.053,.273,crema,M.lamp)
    m.box(a,.098,.103,1.739,.071,.238,coral,M.lamp)
  }
  banderola(m,2.853,y-.064,cereza,oro,detalle)
  // El nombre anterior se lee en la funda del vinilo entre los huecos.
  m.box(-.407,1.645,.119,1.053,1.442,.11,0x825131,M.iroko)
  paño(m,-.407,1.644,.182,.962,1.328,0xffcf78,M.plaster)
  circulo(m,-.407,1.841,.21,.418,tinta,detalle?24:12)
  circulo(m,-.407,1.841,.237,.148,rojo,12)
  if(detalle){
    circulo(m,-.407,1.841,.256,.023,crema,6)
    letrero(m,'SONIDO',-.407,1.267,.22,.899,.225,tinta,M.decal)
    letrero(m,'GIRATORIO',-.407,1.102,.22,.899,.183,tinta,M.decal)
  }
  numero(m,-2.951,2.116,'5')
  return true
}

export function serafin(m,t,w,h,detalle){
  const y=h-.741
  paño(m,0,h/2-.072,.042,w,h+.162,crema)
  vitrina(m,.659,.042,1.663,y,detalle,grafito,M.services,1,.337,true)
  vitrina(m,-.894,.267,1.167,y-.227,detalle,grafito,M.services,1,.691)
  m.box(0,y+.312,.126,w,.613,.221,0x264148,M.metal)
  letrero(m,'SERAFÍN',.269,y+.312,.251,1.965,.552)
  for(const s of [-1,1]){
    circulo(m,-1.176+s*.091,y+.197,.262,.093,crema,10)
    circulo(m,-1.176+s*.091,y+.197,.282,.052,grafito,10)
    m.tube([-1.176+s*.071,y+.254,.276],[-1.176-s*.178,y+.544,.276],.029,.01,crema,M.metal,6)
  }
  if(detalle)for(let j=0;j<7;j++)m.box(-1.662,1.335+j*.146,.194,.113,.146,.114,[rojo,crema,azul,crema][j%4],M.metal)
  return true
}

export function mama(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.846
  paño(m,0,h/2-.075,.031,w,h+.199,tinta,M.metal)
  vitrina(m,0,.042,2.14,y-.073,detalle,grafito,M.grocers,0,.755,true)
  perfil(m,0,y/2,.2,2.301,y-.06,rosa)
  for(const s of [-1,1]){
    const x=s*2.489
    paño(m,x,y/2,.058,2.213,y-.127,0x412444,M.metal)
    if(detalle)for(let i=-5;i<=5;i++)
      paño(m,x+i*.181,y/2,.082,.093,y-.219,tinta,M.metal)
    // Una onda de luz a cada lado de la puerta.
    for(let i=-4;i<4;i++){
      const a=i/4,b=a+1/4
      m.tube([x+a,y*.51+.247*Math.sin(a*6),.108],[x+b,y*.51+.247*Math.sin(b*6),.108],
        .026,.026,s>0?azul:rosa,M.lamp,5,false)
    }
  }
  m.box(0,y+.388,.126,w-.067,.759,.191,0x291e34,M.metal)
  letrero(m,'MAMÁ',-1.583,y+.385,.238,2.475,.898,rosa)
  letrero(m,'YA LO SABE',1.148,y+.377,.238,2.814,.524)
  banderola(m,-3.527,y-.051,tinta,rosa,detalle)
  numero(m,3.559,2.063,'7')
  return true
}
