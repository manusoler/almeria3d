import { exposicion, vitrina } from './escaparate-moda.js'
import { vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { gabinete } from './gabinete.js'
import { districtRooms } from './rooms.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaed,canteria=0xe3c7a2,moldura=0xb99c7a,gris=0x938578
const nogal=0x864028,sombra=0x55291f,forja=0x242126,laton=0xd5ae70
const tinta=0x254872,azul=0x6491c5,rosa=0xf08589,blanco=0xfffefa

function hoja(m,x,h,s){
  m.at(pose(x,0,.389,-s*.603),()=>{
    const u=s*.26
    m.box(u,h/2,0,.52,h,.088,nogal,M.iroko)
    for(const [a,b] of [[.163,.773],[.906,1.119],[1.227,h-.148]]){
      const v=(a+b)/2
      paño(m,u,v,.051,.417,b-a,sombra)
      paño(m,u,v,.069,.365,b-a-.045,nogal,M.iroko,[0,0,.298,(b-a)*.734])
      for(const k of [-1,1])m.box(u,v+k*(b-a)/2,.072,.448,.033,.065,0xac6540,M.iroko)
    }
    // Los casetones de la puerta son curvos arriba y abajo.
    for(const k of [-1,1]){
      m.box(u+k*.145,h*.5+.543,.082,.021,h-1.651,.034,0xb46334,M.iroko)
      const arco=t=>[u+.146*Math.cos(t),k===1?h-.281+.114*Math.sin(t):1.371-.114*Math.sin(t),.086]
      for(let i=0;i<8;i++)m.tube(arco(i*Math.PI/8),arco((i+1)*Math.PI/8),.014,.014,0xb46334,M.iroko,4,false)
      m.box(u+k*.142,.455,.079,.019,.443,.026,0xb46334,M.iroko)
    }
    for(const y of [.302,1.101,h-.241])m.box(0,y,.048,.045,.147,.05,laton,M.metal)
    m.box(s*.431,1.016,.134,.061,.084,.103,laton,M.chrome)
  })
}

// Dos hojas abiertas hacia dentro. Tras el felpudo se ve la cancela
// acristalada del zaguán. La visita termina en la acera, junto a la placa.
function portal(m,t,w,h,detalle){
  const alto=h-.286,d=w-.461
  paño(m,0,h/2-.186,.034,w,h+.471,gris,M.marble,[0,0,w/2,h/2])
  paño(m,0,alto*.5,.051,d+.087,alto+.014,sombra,M.iroko)
  paño(m,0,alto*.5,.068,d-.036,alto-.139,0xb09773,M.marble,[0,0,.718,1.204])
  paño(m,0,alto*.454,.081,.876,alto*.819,0x554937,M.glass)
  m.box(0,.067,.19,w-.358,.138,.414,cal,M.marble)
  m.box(0,alto+.145,.21,w,.301,.413,canteria,M.marble)
  letters(m,'27',[0,alto+.149,.434],[1,0],.514,.321,forja)
  for(const s of [-1,1]){
    m.box(s*(w-.221)*.5,alto/2-.158,.196,.221,alto+.316,.433,gris,M.marble)
    if(detalle)hoja(m,-s*d/2,alto-.061,s)
    else paño(m,s*d*.341,alto*.5,.216,d*.313,alto-.069,nogal,M.iroko)
  }
  if(detalle){
    m.box(0,alto-.118,.121,d-.233,.053,.172,0xffdca9,M.lamp)
    m.box(0,alto*.863,.092,.962,.035,.038,laton,M.chrome)
    for(const s of [-1,1])m.box(.425*s,alto*.458,.108,.038,alto*.826,.042,laton,M.chrome)
    m.box(.247,1.199,.121,.043,.663,.062,0xe5ddd2,M.chrome)
    m.floor(0,.138,.273,.997,.232,0x443b36,M.rubber)
    const x=-w/2+.102
    m.box(x,1.423,.433,.148,.41,.054,laton,M.metal)
    for(let i=0;i<5;i++)for(const u of [-.033,.033])
      paño(m,x+u,1.288+.053*i,.466,.032,.029,blanco,M.chrome)
    for(const u of [.029,.11])m.post(-w/2-u,-.103,.277,h+.164,u*.18+.019,u>.1?gris:sombra,M.metal,6)
  }
  return true
}

// La consulta ocupa una oficina de la tercera planta. Su única señal
// en la calle es esta placa en el directorio a la derecha del portal.
function directorio(m,t,w,h,detalle){
  paño(m,0,h/2-.171,.041,w,h+.413,gris,M.marble)
  m.box(0,h/2-.087,.207,w,h+.273,.412,gris,M.marble)
  const alto=Math.min(2.759,h-.143),d=w-.047,y=alto-.634
  m.box(0,alto-1.026,.452,d,2.067,.106,0x61473e,M.metal)
  const texto=(l,x,v,a,b,c)=>letters(m,l,[x,v,.561],[1,0],a,b,c)
  m.box(0,y,.524,d-.056,.478,.052,blanco,M.porcelain)
  texto(t.title,0,y+.091,d-.103,.189,tinta)
  texto('3ª · OFICINA 5',0,y-.108,d-.186,.133,tinta)
  if(!detalle)return true
  paño(m,0,y-.016,.557,d-.177,.012,azul)
  for(const x of [-1,1])for(const s of [-1,1])
    m.box(x*(d/2-.062),y+s*.202,.556,.026,.026,.023,0xd4d3cd,M.chrome)
  for(const [u,v,c] of [[.137,alto-.208,rosa],[.137,y-.528,azul],[.137,y-.988,tinta]]){
    m.box(u,v,.521,d-.34,.384,.054,0xf1eddf,M.porcelain)
    for(let i=0;i<3;i++)paño(m,u,v+.089-.078*i,.556,d-.463-i*.088,i===0?.054:.024,c,M.metal)
  }
  for(const [l,v] of [['3ª-6',alto-.203],['2ª-4',y-.449],['2ª-3',y-.588],['1ª-2',y-.908],['1ª-1',y-1.047]])
    texto(l,-d*.364,v,.207,.097,cal)
  return true
}

export function mango(m,t,w,h,detalle){
  const d=2.698,alto=h-.748,a=(w-d)/2
  paño(m,0,h/2-.167,.017,w,h+.427,cal,M.marble,[0,0,w/2,h/2])
  for(const s of [-1,1]){
    const x=s*(w+d)/4
    exposicion(m,x,a-.381,alto,s+6,detalle)
    vitrina(m,x,.026,a-.381,alto,detalle)
    m.box(s*(d+.144)/2,alto/2,.207,.288,alto+.106,.402,cal,M.marble)
    m.box(s*(w-.2)/2,alto/2,.19,.199,alto+.106,.382,cal,M.marble)
  }
  paño(m,0,alto*.5,.048,d,alto,0x4a4b43,M.glass)
  m.box(0,h-.318,.203,w,.816,.428,cal,M.marble)
  letters(m,'MANGO',[0,h-.331,.442],[1,0],2.866,.798,forja)
  if(detalle){
    m.box(0,alto/2,.124,.038,alto,.066,gris,M.chrome)
    m.box(0,alto-.08,.175,d,.063,.323,blanco,M.lamp)
    for(const s of [-1,1]){
      m.box(s*.164,1.158,.187,.041,.86,.06,0xefe9dc,M.chrome)
      m.box(s*(w+d)*.25,.069,.243,a-.395,.144,.247,cal,M.marble)
    }
  }
  return true
}

export function balcones27(m,x,y,w,h,detalle){
  const paso=w/5
  paño(m,x,y+h/2,.016,w,h+.026,cal)
  m.box(x,y+.05,.137,w,.184,.396,canteria,M.marble)
  for(let i=-2;i<=2;i++){
    const u=x+i*paso,a=h-.632
    ventana(m,u,y+.147+a/2,.047,1.37,a,sombra,0x394550,detalle,2,true)
    vuelo(m,u,y+.179,2.218,.573,canteria,detalle)
    m.box(u,y+h-.438,.134,1.825,.143,.342,canteria,M.marble)
    if(!detalle)continue
    for(const s of [-1,1]){
      const v=u+s*.764
      m.box(v,y+h*.482,.105,.157,h-.668,.196,canteria,M.marble)
      paño(m,v,y+h*.461,.209,.029,h-.822,moldura)
      for(const a of [.283,h-.592])m.box(v,y+a,.121,.229,.147,.283,canteria,M.marble)
      m.box(v,y-.027,.231,.194,.291,.416,moldura,M.marble)
      m.tube([v,y-.129,.14],[v,y+.023,.484],.086,.118,canteria,M.marble,7)
    }
    for(const a of [.254,.968])paño(m,u,y+a,.586,2.155,.109,forja,M.rejilla,[0,0,29,2])
    m.box(u,y+h-.536,.106,1.686,.047,.332,moldura,M.marble)
    m.ellipsoid(u,y+h-.33,.156,.121,.117,.091,moldura,M.marble,6,3)
  }
}

// La antigua fachada de los balcones conserva una planta de huecos
// cuadrados hasta la terraza. Las dos plantas siguientes dan a la
// terraza desde el cuerpo retranqueado que ya figura en la cartografía.
function sobreCornisa({m,w,nivel,top,detalle}){
  const h=top-nivel
  paño(m,0,nivel+.5*h,0,w,h,cal,M.plaster,[0,0,w/3,h/3])
  m.box(0,nivel+.132,.161,w,.184,.416,canteria,M.marble)
  m.box(0,nivel+.331,.217,w,.113,.572,canteria,M.marble)
  if(detalle)for(let i=-12;i<=12;i++)m.box(i*w/26,nivel+.124,.297,.129,.256,.289,moldura,M.marble)
  for(let i=-2;i<=2;i++){
    const x=i*w/5
    ventana(m,x,nivel+h*.557,.055,1.416,h*.6,canteria,0x445462,detalle)
    paño(m,x,nivel+h*.377,.167,1.264,h*.198,0x788e96,M.glass)
  }
  m.box(0,top-.074,.116,w,.159,.265,canteria,M.marble)
}

function consultas({m,w,nivel,top,plantas,detalle}){
  const h=(top-nivel-.163)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,cal,M.plaster,[0,0,w/3,(top-nivel)/3])
  for(let j=1;j<plantas;j++)for(let i=-2;i<=2;i++){
    const x=i*w/5,y=nivel+h*(j+.53)
    ventana(m,x,y,.048,1.691,1.817,canteria,0x506675,detalle)
    if(j===1)paño(m,x,y-.482,.16,1.513,.673,0xb7d2dd,M.glass)
  }
  m.box(0,top-.106,.113,w,.23,.361,canteria,M.marble)
}

export function paseo27(city){
  const finca=fincasCentro(city),b=finca(70.63,83.77),alto=finca(69.06,73.35)
  const moda=b?.facades?.get(2)?.find(t=>t.modelo===mango)
  if(!moda)return
  const calle=moda.street,inicio=contorno(b)[2],{yaw}=frente(contorno(b),2)
  const p=(u,v)=>offset(inicio,u,v,yaw)
  const puerta=alta(city,b,2,14.206,16.158,'door','','27',portal,calle)
  const centro=alta(city,b,2,16.158,moda.l,'clinic','Neuroeducamos','27',directorio,calle)
  if(!puerta || !centro)return
  puerta.nombres=[calle+' 27']
  moda.anterior={nombre:moda.title,p:[54.55,75.26]}
  if(alto?.datum?.[0]===b.cx && contorno(alto).length===4){
    const [,a,c]=contorno(alto)
    const planta=pisosSobre(city,b,[p(14.191,0),p(28.818,0),c,a],1,3.103)
    planta.frentesCentro=[sobreCornisa]
    ;(alto.frentesCentro??=[])[1]=consultas
  }
  centro.nombres=['Neuro Educamos','Psicología infantil','Centro de psicología infantil']
  centro.aliases='Psicología salud y educación neuropsicología infantil logopedia atención temprana encima de Mango tercera planta 3ª oficina 5'
  // El Paseo es peatonal. Desde el final de Navarro Rodrigo se dobla
  // la esquina de Cajamar por el lado interior de la fila de ficus.
  const llegada=(t,u,v,d,pitch)=>{
    const tramo={access:p(u,v),description:t.title||calle+', 27'}
    connectStreet(city,tramo,[55.12,49.33],p(-4,2.516),p(9.282,2.142))
    t.arrival={access:tramo.access,face:p(d,.362),pitch,carAccess:[65.526,47.858],
      streetWalk:tramo.streetWalk,continueOnFoot:true}
  }
  llegada(puerta,14.268,2.955,15.56,-.131)
  llegada(centro,14.564,2.38,15.778,-.163)
  llegada(moda,21.037,4.478,22.58,-.114)
  centro.detalleDireccion='3.ª planta, oficina 5'
  const ficha=centro.title+' · '+centro.detalleDireccion
  const vista={...centro.arrival,key:'Neuroeducamos',description:ficha,hour:16.48,roomId:districtRooms.neuro}
  if(vistaBarrio(city,'Centro',vista))gabinete(city,yaw,vista)
  for(const [u,v] of [[15.783,.729],[22.964,.674]]){
    const punto=p(u,v)
    city.fixture(punto,city.land.base(...punto)+2.689,.368)
  }
}
