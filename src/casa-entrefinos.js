import { vuelo } from './escaparates-centro.js'
import { muro, numero, porton, toldo } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { distance, mix, nearest, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xffecd4,ocre=0xcbaa89,rojo=0xb33629,teja=0x9b2c26,cereza=0x831523
const hierro=0x292124,madera=0x693117,dorado=0xdc9e4e
const lados=[-1,1]

function moldura(m,x,y,w,detalle){
  const n=detalle?8:4
  const p=(j,d,z)=>{
    const u=j*2/n-1
    return [x+u*(w/2+d*.23),y+.104*(1-u*u)+d,z]
  }
  for(const [d,z] of [[0,.151],[.055,.191],[.108,.216]]){
    if(d && !detalle)continue
    for(let i=0;i<n;i++)m.quad(p(i,d,z),p(i+1,d,z),p(i+1,d+.062,z),p(i,d+.062,z),cal,M.marble)
  }
  m.box(x,y+.135,.138,.311,.411,.202,cal,M.marble)
}

function esquinas({m,nivel,w,top,y,detalle,i}){
  for(const s of lados){
    if(i===2 && s<0 || i===4 && s>0)continue
    for(let j=0;j<14;j++){
      const h=(top-y-.254)/14,x=s*(w/2-.239)
      m.box(x,y+(j+.5)*h,.018,detalle && j%2?.726:.581,h-.014,.176,cal,M.marble)
    }
  }
  m.box(0,nivel+.013,.114,w+.08,.159,.265,cal,M.marble)
}

function balcon(m,x,y,h,detalle){
  const a=1.392
  paño(m,x,y+h*.5,.076,a+.322,h+.206,cal)
  paño(m,x,y+h*.5,.084,a,h,ocre)
  paño(m,x,y+h*.5,.092,a-.085,h-.073,0xeee1c8)
  if(detalle){
    for(let i=1;i<12;i++)paño(m,x,y+h*i/12,.096,a-.106,.018,0xded1b9)
    m.box(x,y+h+.044,.103,a+.368,.143,.212,cal,M.marble)
  }
  vuelo(m,x,y,2.117,.536,cal,detalle)
  moldura(m,x,y+h+.044,a+.426,detalle)
}

function portada(m,x,y,h,detalle,puerta){
  const z=y+h
  porton(m,x,y,1.465,h,detalle,puerta?madera:hierro,!puerta)
  if(puerta && detalle)reja(m,x,y+.492,.242,1.361,.992,hierro)
  moldura(m,x,z+.062,1.831,detalle)
}

// Las placas laterales caben entre el sillar y el saliente de las
// molduras. Colocarlas por encima del farol, con el nombre entero.
function placaEsquina(m,x,nivel,texto){
  const marco=pose(x,nivel-.347,.013)
  marco[0]=.884
  marco[5]=.772
  m.at(marco,()=>placaCalle(m,0,0,texto))
}

function casaRoja(o){
  const {m,i,w,y,nivel,cota,detalle,top}=o
  muro(o,rojo,cal)
  esquinas(o)
  const union=i===3,principal=i===2
  const cols=union?[.261,.083,-.094]:[-.312,0,.312]
  m.box(0,(cota(0)+y+.342)*.5,.02,w,cota(0)-y+.342,.052,ocre,M.marble)
  if(union)m.box(0,(y+nivel)*.5,.006,w,nivel-y,.002,teja,M.plaster)
  for(const j of cols){
    const x=w*j,k=cota(x),h=nivel-k-.937
    balcon(m,x,nivel+.127,top-nivel-1.071,detalle)
    if(!principal || j)portada(m,x,k,h,detalle,!j)
    if(j){
      const a=x*.5
      m.post(a,k,.093,top-k-.217,.054,teja,M.metal,6)
    }
  }
  if(union){
    placaCalle(m,-w/2+1.236,nivel-.973,'LA UNIÓN')
    if(detalle)for(const x of [-6.329,6.37]){
      paño(m,x,cota(x)+1.037,.04,.913,1.332,ocre)
      paño(m,x,cota(x)+1.037,.069,.869,1.269,cal,M.shutter)
    }
    return
  }
  if(principal){
    if(detalle)placaEsquina(m,w/2-1.024,nivel,'P. ALFONSO TORRES')
    return
  }
  placaEsquina(m,-w/2+1.024,nivel,'GABRIEL CALLEJÓN')
  const k=cota(0)
  letrero(m,'ENTREFINOS',0,nivel-.329,.164,1.697,.195,cal,M.decal)
  if(detalle)for(const x of [-1.557,1.557]){
    m.box(x,k+2.931,.162,.148,.306,.16,hierro,M.metal)
    m.post(x,k+2.804,.231,.221,.067,cal,M.lamp,6,.098)
    m.post(x,k+3.025,.231,.092,.114,hierro,M.metal,6,.024)
  }
}

function taberna(m,t,w,h,detalle){
  const y=h-.784
  portada(m,0,.011,y,detalle,true)
  farolDePub(m,t,detalle)
  numero(m,.998,2.267,'8',cereza)
  if(detalle)for(const x of [-1.532,1.532]){
    m.box(x,1.529,.103,.662,.953,.134,ocre,M.iroko)
    paño(m,x,1.529,.178,.599,.893,hierro)
    letrero(m,x<0?'TABERNA':'TAPAS',x,1.749,.192,.537,.123,cal,M.decal)
    for(let k=0;k<4;k++)paño(m,x,1.591-k*.118,.195,.489-.036*k,.023,k?cal:dorado)
  }
  const x=-2.462
  m.box(x,h+.141,.792,.038,.061,1.566,hierro,M.metal)
  m.at(pose(x,h-.41,1.117,Math.PI*.5),()=>{
    m.box(0,0,0,.92,1.136,.069,cereza,M.paint)
    for(const s of lados){
      letters(m,'EF',[0,.153,s*.047],[s,0],.647,.349,cal,null,M.backlit)
      letters(m,'ENTREFINOS',[0,-.248,s*.047],[s,0],.862,.117,cal,null,M.backlit)
    }
  })
  toldo(m,0,h-.099,4.259,.869,cal,'ENTREFINOS',cereza)
  return true
}

// La Unión pasa por el exterior. En el extracto el eje roza una sola
// esquina y la prueba de proximidad abre por error 18 m de soportal.
// Retirar ese vértice 15 cm por la línea del propio muro. El ajuste
// deja libre el eje y no modifica la cartografía ni otras parcelas.
export function entrefinos(city){
  const b=city.blocks.cell(-41.565,81.95).find(b=>Math.hypot(b.cx+41.565,b.cz-81.95)<.014)
  const fila=b?.facades?.get(2),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='Entrefinos' || t.modelo || b.passages?.length!==1)return
  const p=contorno(b),via=b.passages[0]
  if(p.length!==6 || distance(p[3],[-31.67,78.64])>.015 ||
     distance(p[2],[-34.97,89.13])>.015 || distance(p[4],[-49.27,74.77])>.015)return
  const dist=p=>nearest(...p,via.a,via.b).d
  if(dist(p[3])<.341 || dist(p[3])>.383 || dist(p[4])<.916)return
  const esquina=p[3].map((v,i)=>mix(v,p[2][i],.014))
  b.points=b.points.map(q=>q===p[3]?esquina:q)
  b.outer=p.slice()
  b.outer[3]=esquina
  b.passages=null
  b.clearance=0
  b.levels=2
  for(const i of [2,3,4])(b.frentesCentro??=[])[i]=casaRoja
  Object.assign(t,{modelo:taberna,number:'8',nombres:['Taberna Entrefinos','Entrefinos']})
  luzDePub(city,t,2.489,2.834,.429)
  for(const i of [3,4]){
    const {x,z,yaw}=frente(b.outer,i)
    city.fixture(offset([x,z],i===3?1.243:1.524,.347,yaw),city.land.base(x,z)+2.961,.312)
  }
  return t
}
