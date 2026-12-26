import { M } from './mesh.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { pose, TAU } from './math.js'
import { banderasFachada, columna } from './portadas.js'
import { entradaCelia } from './entrada-celia.js'

const cal=0xffebc6,crema=0xeed6af,sillar=0xb08e67,ocre=0xc6a980,hierro=0x33302c
const lados=[-1,1]

// El casetón de la escalera de la azotea es otro volumen del extracto.
// Se eleva con el resto del instituto y conserva su altura sobre la cubierta.
export function accesoCelia(world,{b,f}){
  const {city}=world
  if(city.survey){
    const t=city.blocks.cell(253.97,235.29).find(t=>t.minHeight && Math.hypot(t.cx-253.97,t.cz-235.29)<.26)
    if(t){
      t.height=b.height+(t.height-t.minHeight)
      t.minHeight=b.height
      t.datum=[b.cx,b.cz]
      t.levels=1
      b.plinth=true
    }
  }
  forecourt(world,[f.x,f.z,f.yaw],entradaCelia,13,137)
}

function zocalo(m,w,low,detalle){
  const altura=2.715
  paño(m,0,(altura+low)/2,.035,w,altura-low,sillar,M.ashlar,[0,0,w/3,(altura-low)/3])
  m.box(0,altura,.066,w,.164,.246,ocre,M.marble)
  if(detalle){
    for(let i=1;i<=5;i++){
      const y=altura-i*.633
      paño(m,0,y,.067,w,.038,0x796048)
      for(let j=1;j<w/1.61;j++)
        paño(m,-w/2+1.61*j-.791*(i%2),y+.311,.067,.023,.614,0x886d4e)
    }
    m.box(0,altura-.192,.049,w,.08,.195,0x77583e,M.marble)
  }
}

function ventanaAlta(m,x,y,w,h,n,detalle,reja=false){
  const d=w/n,perfil=Math.min(.258,d*.24)
  paño(m,x,y,.067,w+.126,h+.179,ocre)
  paño(m,x,y,.085,w,h,hierro)
  for(let i=0;i<n;i++){
    const u=x+d*(i-(n-1)/2)
    paño(m,u,y,.112,d-.109,h-.153,i%2?0x4a4b49:0x404343,M.window)
    if(i)m.box(u-d/2,y,.136,perfil,h+.13,.288,crema,M.marble)
    if(detalle){
      paño(m,u,y,.15,.046,h,hierro)
      for(const v of [-.176,.224])paño(m,u,y+v*h,.169,d-.142,.059,hierro)
      if(reja)paño(m,u,y,.191,d-.151,h,0x282522,M.rail,[0,0,d,1])
    }
  }
  m.box(x,y-h/2,.132,w+.24,.129,.288,cal,M.marble)
}

function cornisa(m,w,h,detalle){
  m.box(0,h-1.09,.077,w+.19,.364,.552,crema,M.marble)
  m.box(0,h-.866,.133,w+.374,.151,.796,cal,M.marble)
  m.box(0,h-.119,.06,w+.106,.193,.426,cal,M.marble)
  if(detalle){
    m.box(0,h-1.456,.061,w+.078,.104,.291,ocre,M.marble)
    const n=Math.floor(w/.383)
    for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),h-1.336,.146,.146,.234,.272,cal,M.marble)
  }
}

// Módulos de tres luces entre pilastras que abarcan las dos plantas
// superiores. El desnivel de la Rambla se absorbe en el basamento.
function crujia(m,x,w,h,detalle,semisotano=true){
  const n=w>3.76?3:2,ancho=w*.676
  if(semisotano)ventanaAlta(m,x,1.455,Math.min(w*.326,1.29),1.904,1,detalle,true)
  ventanaAlta(m,x,4.573,ancho,2.412,n,detalle,true)
  ventanaAlta(m,x,9.638,ancho,3.722,n,detalle)
  ventanaAlta(m,x,14.856,ancho,1.943,n,detalle)
  for(const y of [6.221,7.447,12.181,13.314])m.box(x,y,.055,w,.104,.21,cal,M.marble)
  const u=x-w/2
  m.box(u,11.43,.107,.817,10.415,.27,cal,M.plaster)
  m.box(u,h-.363,.091,.709,1.11,.41,crema,M.marble)
  if(detalle){
    m.box(x,10.746,.173,ancho,.2,.206,crema,M.marble)
    for(const k of [6.427,16.494,h+.189])m.box(u,k,.164,1.01,.161,.313,cal,M.marble)
    for(const s of lados)m.box(x+s*ancho*.5,4.589,.116,.174,2.567,.279,crema,M.marble)
  }
}

function pilastra(m,x,w,h,detalle){
  m.box(x,(h+2.199)/2,.078,w,h-3.148,.374,crema,M.marble)
  if(detalle)for(let y=3.12;y<h-1.41;y+=.489)paño(m,x,y,.281,w,.032,0xb49269)
  m.box(x,9.673,.174,w*.481,13.789,.291,cal,M.plaster)
  for(const y of [3.123,16.531,h-.856])m.box(x,y,.122,w+.169,.218,.574,cal,M.marble)
  m.box(x,h-.087,.108,w*.694,1.281,.424,crema,M.marble)
  m.box(x,h+.5,.117,w*.752,.135,.525,cal,M.marble)
}

// El pretil de la Rambla alterna balaustres con remates curvos sobre
// cada pilastra. La cornisa de abajo continúa hacia Javier Sanz.
function pretil(m,x,w,h,detalle){
  const u=x-w/2
  m.box(u,h+.144,.127,1.094,.627,.345,crema,M.marble)
  m.ellipsoid(u,h+.441,.107,.547,.313,.153,cal,M.marble,detalle?10:6,4)
  if(!detalle)return
  const hueco=w-1.024,n=Math.round(hueco/.321)
  paño(m,x,h-.486,.062,hueco,.587,ocre,M.plaster)
  for(let i=0;i<n;i++){
    const a=x+hueco*((i+.5)/n-.5)
    m.box(a,h-.483,.109,.133,.641,.173,crema,M.marble)
    m.box(a,h-.298,.117,.209,.191,.19,cal,M.marble)
  }
  for(const s of lados)m.box(u+s*.486,h+.186,.113,.124,.846,.315,cal,M.marble)
}

// Frente al Indalo las rejas del semisótano llegan casi a la acera.
// Las jambas tienen más fondo que el lienzo de piedra de Javier Sanz.
function sillares(m,w,low,detalle){
  const sillar=0xdbc29f,alto=2.671
  paño(m,0,(alto+low)/2,.035,w,alto-low,0x806950,M.ashlar)
  m.box(0,alto,.064,w,.174,.431,crema,M.marble)
  m.box(0,alto-.157,.147,w,.114,.222,ocre,M.marble)
  m.box(0,low/2,.095,w,-low+.063,.347,sillar,M.ashlar)
  const d=(w-2.807)/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*d
    paño(m,x,.987,.051,d+.017,2.073,0x302a27,M.window)
    if(detalle){
      for(let j=-5;j<=5;j++)m.box(x+j*.128,1.01,.167,.029,2.043,.03,hierro,M.metal)
      for(const y of [.301,.94,1.632])m.box(x,y,.155,1.432,.042,.044,hierro,M.metal)
    }
    m.box(x,2.252,.107,d-.034,.461,.288,sillar,M.marble)
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*d
    m.box(x,.994,.096,d-1.42,2.064,.372,sillar,M.marble)
    if(i===0 || i===6)for(let j=0;j<4;j++)
      m.box(Math.sign(x)*(w*.5-.52),.257+j*.506,.084,1.024,.471,.365,sillar,M.marble)
  }
  for(const s of lados)m.box(s*(w/2-.708),2.252,.113,1.385,.465,.324,sillar,M.marble)
}

export function celiaLateral(m,{i,w,low},h,detalle){
  const sur=i===3 && w>18 && w<19
  if(sur)sillares(m,w,low,detalle)
  else zocalo(m,w,low,detalle)
  cornisa(m,w,h,detalle)
  if(w<4.2)return
  const n=Math.max(1,Math.floor(w/5.133)),d=(w-1.91)/n
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*d
    crujia(m,x,d,h,detalle,!sur)
    if(i===4)pretil(m,x,d,h,detalle)
  }
  for(const s of lados)pilastra(m,s*(w/2-.65),1.299,h,detalle)
}

function escudo(m,detalle){
  // El escudo ovalado se recorta entre los dos remates laterales. El
  // cuerpo de la corona tiene forma de torre, con merlones en el borde.
  m.box(0,18.057,.128,2.119,2.172,.457,crema,M.marble)
  m.ellipsoid(0,18.318,.334,.974,1.203,.239,ocre,M.marble,18,8)
  m.ellipsoid(0,18.318,.419,.913,1.107,.249,cal,M.marble,18,8)
  m.post(0,19.384,.267,.641,.432,crema,M.marble,12,.54)
  m.post(0,19.842,.267,.078,.561,ocre,M.marble,12)
  for(let i=0;i<8;i++)m.at(pose(0,19.974,.267,i*TAU/8),()=>{
    m.box(0,.086,.442,.222,.286,.203,cal,M.marble)
  })
  for(const s of lados){
    m.box(s*.979,18.434,.261,.343,1.845,.439,cal,M.marble)
    m.post(s*.979,19.355,.269,.203,.256,crema,M.marble,4,.037)
    m.box(s*4.014,18.027,.179,.833,2.102,.421,crema,M.marble)
    m.post(s*4.014,19.075,.193,.275,.489,crema,M.marble,4,.065)
    if(!detalle)continue
    for(let j=-1;j<=1;j++)paño(m,s*4.014+j*.132,18.367,.397,.05,1.061,ocre)
    const u=s*5.421
    paño(m,u,18.001,.232,1.818,1.049,ocre)
    for(let k=0;k<8;k++){
      const p=a=>[u+Math.sin(a)*.447,18.037+Math.cos(a)*.447,.327]
      m.tube([u,18.037,.329],p(k*TAU/8),.05,.037,cal,M.marble,4,false)
      m.tube(p(k*TAU/8),p((k+1)*TAU/8),.05,.05,cal,M.marble,4,false)
    }
    m.box(s*2.514,18.058,.167,2.064,.777,.19,cal,M.marble)
    paño(m,s*2.514,18.058,.279,1.915,.585,crema)
  }
  if(!detalle)return
  for(let i=0;i<28;i++){
    const a=TAU*i/28
    m.ellipsoid(Math.sin(a)*.978,18.318+Math.cos(a)*1.175,.394,.096,.117,.091,crema,M.marble,6,3)
  }
  for(const s of lados){
    m.box(s*.276,18.536,.657,.511,.543,.051,crema,M.marble)
    for(let j=-1;j<=1;j++)m.box(s*.276+.116*j,18.536,.694,.059,.412,.04,ocre,M.marble)
    m.tri([s*.517,18.218,.678],[0,18.218,.678],[0,17.559,.653],ocre,M.marble,[0,0,1])
  }
  m.ellipsoid(0,18.206,.683,.162,.204,.063,cal,M.marble,8,4)
}

export function celia(m,w,detalle){
  zocalo(m,w,-.72,detalle)
  cornisa(m,w,18.55,detalle)
  const ala=(w-16.2)*.5
  if(ala>4){
    const d=ala/4
    for(const s of lados){
      for(let i=0;i<4;i++)crujia(m,s*(7.58+(i+.5)*d),d,18.55,detalle)
      pilastra(m,s*(w*.5-.79),1.55,18.55,detalle)
    }
  }
  for(const s of lados){
    pilastra(m,s*6.834,1.842,18.55,detalle)
    for(const y of [1.435,4.598])ventanaAlta(m,s*4.983,y,1.166,y<2?1.877:2.537,1,detalle,true)
    m.box(s*4.963,11.594,.147,1.842,10.324,.286,crema,M.marble)
    if(detalle)for(let i=0;i<19;i++)paño(m,s*4.963,7.01+i*.494,.301,1.842,.031,0xbd986e)
  }
  // Puerta retranqueada entre jambas y dos columnas dóricas.
  paño(m,0,3.238,.104,6.493,6.504,0x866747)
  paño(m,0,3.42,.13,4.542,5.941,0x2a2928,M.glass)
  for(const s of lados){
    const x=s*2.569
    columna(m,x,.085,.371,6.341,.409,sillar,detalle)
    m.post(x,2.611,.371,3.179,.395,crema,M.marble,detalle?14:7,.345)
    m.box(x,6.127,.356,1.214,.357,1.171,ocre,M.marble)
    if(detalle){
      for(let j=-4;j<=4;j++){
        const a=j*.305
        m.tube([x+Math.sin(a)*.396,2.65,.371+Math.cos(a)*.396],
          [x+Math.sin(a)*.347,5.812,.371+Math.cos(a)*.347],.026,.022,ocre,M.marble,4,false)
      }
      paño(m,s*1.061,3.346,.191,2.081,5.693,hierro,M.rail,[0,0,2.3,1])
      for(const u of [0,2.117])m.box(u*s,3.316,.177,.088,5.848,.133,hierro,M.metal)
      m.box(s*.125,1.768,.29,.052,.548,.064,0xc7994e,M.metal)
    }
  }
  for(const v of [1.191,4.897,5.893])m.box(0,v,.171,4.26,.106,.131,hierro,M.metal)
  m.box(0,6.622,.348,7.779,.729,.953,cal,M.marble)
  letters(m,'I.E.S. CELIA VIÑAS',[.024,6.576,.84],[1,0],5.73,.588,0x7d5326)
  letters(m,'I.E.S. CELIA VIÑAS',[0,6.604,.849],[1,0],5.73,.588,0xd19633)
  ventanaAlta(m,0,10.073,7.435,4.421,5,detalle)
  ventanaAlta(m,0,14.887,7.45,2.225,5,detalle)
  for(const y of [7.307,12.943,16.426])m.box(0,y,.145,7.896,.201,.589,cal,M.marble)
  for(const s of lados)for(const u of [.745,2.235]){
    columna(m,s*u,7.589,.312,4.931,.19,cal,detalle)
    columna(m,s*u,13.534,.294,2.592,.187,cal,false)
  }
  banderasFachada(m,0,7.677,.59,4.183)
  escudo(m,detalle)
  if(detalle){
    paño(m,5.078,2.49,.309,2.024,.622,0xedece3)
    paño(m,4.393,2.49,.338,.654,.625,0x148658)
    letters(m,'CELIA VIÑAS',[5.399,2.483,.349],[1,0],1.29,.214,0x1d3831)
    for(let i=-4;i<=4;i++)m.box(i*.848,7.251,.394,.174,.519,.233,ocre,M.marble)
  }
}
