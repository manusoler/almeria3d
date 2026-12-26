import { ancho, entrada, fondo, paso } from './cafe-cyrano.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { table } from './merenderos.js'
import { freeTable } from './terraza.js'

const nogal=0x87512c,tela=0x8c563c,oro=0xd2a454,marfil=0xffecd4,luz=0xffe6a1,carbon=0x302a2b
const cubiertas=[0x55403a,0x24526a,0x973734,0xecc88e,0x547269,0x8c5a45,0x2d303d,0xc58237,0xefe5c3]
const mesas=[[1.183,-2.16,Math.PI,0x39778c],[5.104,-2.16,0,0x96673f]]
const techo=3.276,largo=7.743,altoCristal=3.397

function balda(m,x,y,w,detalle,id){
  m.box(x,y,.147,w,.061,.302,nogal,M.iroko)
  const n=detalle?Math.floor(w*13):Math.max(3,Math.floor(w*3)),paso=(w-.143)/n
  for(let i=0;i<n;i++){
    const u=x+paso*(i+.5-n/2),k=(i*17+i*i+id*(i+4))%cubiertas.length,h=.194+.012*k
    paño(m,u,y+.031+h/2,.247,paso-.006,h,cubiertas[k])
    if(detalle && k%2)paño(m,u,y+h*.848,.253,paso*.634,.019,marfil)
  }
}

function estanteria(m,x,w,detalle,i){
  m.box(x,1.281,.047,w,2.563,.087,carbon,M.iroko)
  for(const s of [-1,1])m.box(x+s*w/2,1.281,.147,.061,2.563,.307,nogal,M.iroko)
  for(let j=0;j<7;j++)balda(m,x,.131+j*.345,w,detalle,j+2*i)
}

// Cartel de cine inventado en blanco y negro sobre el sofá.
function cartel(m){
  m.box(0,2.136,.054,2.985,1.296,.108,carbon,M.iroko)
  paño(m,0,2.136,.113,2.85,1.198,0xcac0ad)
  m.tube([.753,2.398,.119],[.753,2.398,.129],.221,.221,marfil,M.plaster,18)
  for(let i=0;i<9;i++){
    const x=-1.422+.316*i
    m.tri([x,1.539,.131],[x+.306,1.539,.131],[x+.176,1.954+.292*Math.sin(i*1.77),.131],0x837d73)
  }
  for(const s of [-1,1]){
    m.tri([s*1.426,1.543,.137],[0,1.543,.137],[s*1.426,2.179,.137],0x514b44)
    for(let i=0;i<6;i++)paño(m,s*(.441+.17*i),1.643,.141,.129,.058,0xb7b5a7)
  }
  letters(m,'ALMERÍA',[0,2.413,.134],[1,0],1.227,.201,carbon)
}

function rincon(m,detalle){
  cartel(m)
  balda(m,0,1.126,3.015,detalle,2)
  m.box(0,.281,.477,2.987,.438,.798,tela,M.cloth)
  m.box(0,.728,.136,2.986,.654,.278,tela,M.cloth)
  for(const s of [-1,1]){
    m.box(s*1.423,.61,.471,.208,.391,.842,tela,M.cloth)
    m.box(s*.66,.482,.552,1.284,.132,.649,0xa67051,M.cloth)
  }
  if(detalle)for(let i=-6;i<=6;i++)for(let j=0;j<3;j++)
    m.ellipsoid(.19*i+.055*(j%2),.673+j*.121,.277,.024,.024,.007,0x573427,M.cloth,5,3)
  m.post(0,0,1.374,.596,.059,carbon,M.metal,6)
  m.post(0,.596,1.374,.072,.448,nogal,M.iroko,12)
}

// Cinco carteles originales. Las siluetas y las tipografías se leen
// desde fuera, entre la cafetera y el hueco de las dos librerías.
function lamina(m,x,y,w,k){
  const h=w*1.44,z=.174
  const p=(u,v)=>[x+u*w,y+v*h,z]
  const fondo=[0x21345a,0x934032,0xf5c679,0x382c42,0x25708b][k]
  const tinta=k===2?carbon:marfil
  m.box(x,y,.067,w,h,.134,carbon,M.iroko)
  paño(m,x,y,.144,w-.055,h-.055,fondo)
  m.tube([x+w*.162,y+h*.195,.152],[x+w*.162,y+h*.195,.163],w*.178,w*.178,k===1?oro:tinta,M.plaster,12)
  if(k===0 || k===3){
    const c=k===3?0x171724:0xc57982
    for(let i=0;i<6;i++)paño(m,x+w*(i*.138-.343),y+.016,.178,.131*w,w*(.16+.064*((7*i+k)%5)),c)
  }else if(k===4){
    m.tri(p(-.27,-.036),p(-.021,-.036),p(-.021,.32),marfil)
    m.tri(p(.036,.205),p(.031,-.036),p(.277,-.036),oro)
    paño(m,x,y-.086*h,z,.619*w,.067*h,marfil)
  }else{
    m.tri(p(-.407,-.118),p(.186,-.118),p(-.077,.238),0xc8763a)
    m.tri(p(-.252,-.117),p(.407,-.117),p(.104,.098),0x782d2b)
  }
  letters(m,['LUNA','OESTE','SOL','NOIR','MAR'][k],[x,y-.269*h,.179],[1,0],w*.824,h*.209,tinta)
}

function barra(m,detalle){
  estanteria(m,-.576,1.132,detalle,1)
  estanteria(m,5.389,1.53,detalle,2)
  for(let j=0;j<5;j++)lamina(m,.498+.903*j,2.239,.822,j)
  m.box(2.162,.527,1.163,4.412,1.062,.653,0x584236,M.iroko)
  m.box(2.162,1.052,1.163,4.647,.122,.786,nogal,M.iroko)
  if(!detalle)return
  for(let j=0;j<26;j++)m.box(.035+j*.171,.563,1.498,.031,.913,.029,0x956647,M.iroko)
  m.box(.919,1.414,1.087,1.099,.58,.505,0x999e9f,M.chrome)
  for(let i=-1;i<2;i++){
    const x=.919+i*.351
    m.box(x,1.387,1.343,.292,.317,.055,carbon,M.metal)
    m.post(x,1.137,1.432,.117,.059,marfil,M.marble,8,.096)
    m.post(x,1.705,1.087,.153,.083,marfil,M.marble,8,.102)
  }
  const u=3.595
  m.box(u,1.756,.894,.828,1.308,.061,carbon,M.metal)
  for(const s of [-1,1])m.box(u+s*.398,1.756,1.205,.047,1.308,.716,carbon,M.metal)
  for(let j=0;j<=3;j++){
    const y=1.145+j*.413
    m.box(u,y,1.205,.817,.058,.716,carbon,M.metal)
    if(!j)continue
    m.box(u,y-.037,1.259,.674,.022,.028,luz,M.lamp)
    m.post(u,y-.375,1.213,.035,.311,marfil,M.marble,11)
    for(let i=0;i<4;i++)m.post(u,y-.328+.054*i,1.213,.055,.234,i%2?0xc5854b:0x6a381e,M.plaster,12)
    m.post(u,y-.112,1.213,.039,.249,j===2?0x994038:marfil,M.plaster,12)
  }
  for(let i=0;i<4;i++){
    const x=1.843+.258*i
    m.post(x,1.129,1.071,.188,.089,i%2?marfil:oro,M.plaster,8,.117)
    m.post(x,1.304,1.071,.032,.119,carbon,M.metal,8)
  }
}

function salon(m,detalle,pared){
  const anchoSala=ancho-pared
  m.box((ancho+pared)/2,1.676,-largo,anchoSala,3.442,.156,0xeddabb,M.plaster)
  m.box(ancho,1.675,-largo/2,.157,3.447,largo,0xf5dfbc,M.plaster)
  const planta=h=>[[0,h,0],[ancho,h,0],[ancho,h,-largo],[pared,h,-largo]]
  m.quad(...planta(techo).reverse(),0xd7c8b7,M.plaster)
  m.quad(...planta(0),0xc79a6f,M.iroko,[0,0,3.456,2.351])
  m.at(pose(0,0,.084-largo),()=>barra(m,detalle))
  m.at(pose(ancho-.086,0,-5.084,Math.PI/2),()=>rincon(m,detalle))
  for(const [x,z,a,c] of mesas){
    m.at(pose(x,0,z,a),()=>table(m,c,0,1,0x5c4235,nogal))
    m.post(x,2.443,z,.843,.019,carbon,M.metal,6)
    m.post(x,2.397,z,.218,.204,oro,M.metal,9,.078)
    m.post(x,2.344,z,.062,.157,luz,M.lamp,9)
  }
  if(detalle){
    for(let i=0;i<7;i++)m.post(-.963+i*1.118,techo-.031,-6.087,.034,.116,luz,M.lamp,7)
    m.at(pose(ancho-.093,0,-1.774,Math.PI/2),()=>{
      for(let j=-1;j<=1;j++){
        lamina(m,j*.868,2.059,.764,j+3)
        balda(m,j*.868,1.065,.872,detalle,j+1)
      }
    })
    for(let i=0;i<26;i++){
      const z=-.437-i*.272
      m.post(ancho-.202,2.978+.048*Math.cos(i),z,.072,.036,luz,M.lamp,5)
      m.box(ancho-.179,3.094,z,.039,.028,.273,carbon,M.metal)
    }
  }
}

export function salaCyrano(city,b,esquina,giro,lado){
  const p=(u,v)=>offset(esquina,u,v,giro)
  const y=city.land.base(...p(entrada,0))+.071
  const borde=offset([0,0],-fondo,0,lado-giro)
  const paredes=[[0,entrada-paso/2],[entrada+paso/2,ancho]]
  // El desnivel de García Alix llega al medio metro en la trasera.
  // El salón tiene suelo continuo y un solo umbral a ras de Minero.
  const centro=p((ancho+borde[0])/2,-largo/2),w=ancho-borde[0]
  city.land.platform(...centro,w/2,largo/2,giro,1.018,y-.082)
  city.land.solado(...centro,w,largo,giro)
  city.addStep(...centro,w,largo+.04,giro,y,(u,v)=>{
    const x=u+(ancho+borde[0])/2,z=v-largo/2
    if(x>=borde[0]*z/borde[1])return 0
  })
  city.addCeiling(...p(ancho/2,-largo/2),ancho,largo,giro,y+techo,true)
  b.clearance=techo
  b.passages=[{a:p(2.656,-3.58),b:p(2.656,-4.19),width:3.553},
    {a:p(entrada,-2.76),b:p(entrada,.852),width:paso/2}]
  b.interiorPasaje=(m,detalle)=>m.at(pose(esquina[0],y,esquina[1],giro),()=>salon(m,detalle,borde[0]))
  for(const [l,r] of paredes)city.solid(...p((l+r)/2,0),r-l,.194,giro,altoCristal)
  city.solid(...offset(esquina,-fondo/2,0,lado),fondo,.217,lado,altoCristal)
  city.solid(...p(ancho,-largo/2),.196,largo,giro,techo)
  city.solid(...p(2.14,-largo+1.198),4.614,.791,giro,1.135)
  city.solid(...p(ancho-.529,-5.084),.914,3.025,giro,1.076)
  city.solid(...p(ancho-1.465,-5.084),.737,.791,giro,.696)
  let silla
  for(const [x,z,ang] of mesas){
    const q=p(x,z)
    city.solid(...q,.911,2.066,giro+ang,1.017)
    const seat=freeTable(city,q,y,giro+ang,{side:-1})
    if(ang===0)silla=seat
    city.fixture(q,y+2.314,.199)
  }
  city.fixture(p(2.358,-5.807),y+2.988,.218)
  return {y,silla}
}
