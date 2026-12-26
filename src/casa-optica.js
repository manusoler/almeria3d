import { arenisca, balconesOptica, terracota } from './balcones-optica.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'
import { opticaAlmeria } from './optica-almeria.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,crema=0xe7d9c4,gris=0x9a9084,hierro=0x433e38
const lados=[-1,1],calle='Calle Navarro Rodrigo'
const fondo=2.437,paso=.291,alzada=.145,n=6,ancho=1.721,dintel=3.831

function bajo({m,b,i,y,w,top,detalle}){
  const muro=i===3 || i===5
  const suelo=b.umbralNavarro
  paño(m,0,(y+top)/2,0,w,top-y,muro?crema:terracota,muro?M.marble:M.buffBrick,[0,0,w/3.2,(top-y)/3.2])
  if(muro)return
  m.box(0,top-.428,.12,w,.036,.118,hierro,M.rubber)
  if(i===2){
    m.box(0,suelo+.556,.059,w,1.146,.146,crema,M.marble)
    m.box(-w/2+.189,(y+top)/2,.089,.373,top-y,.258,arenisca,M.marble)
    paño(m,-w/2+.189,suelo+1.927,.226,.389,.262,hierro,M.metal)
    letters(m,'28',[-w/2+.189,suelo+1.924,.239],[1,0],.367,.279,crema)
    if(detalle){
      m.box(-w*.007,suelo+1.233,.149,.185,.326,.101,gris,M.metal)
      m.box(-w*.259,suelo+.412,.098,.325,.532,.108,0x897d70,M.shutter)
    }
  }
}

function escalera({m,b,w,top,y,detalle}){
  const base=b.umbralNavarro,ultimo=base+alzada*n,cima=base+dintel
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.marble)
  for(let i=0;i<n;i++){
    const a=base+(i+1)*alzada,v=fondo-i*paso,d=i===n-1?v:paso
    m.box(0,a-.257,v-d/2,w,.477,d+.007,i<2?crema:0xc2b199,M.marble)
    m.box(0,a-.022,v-d/2,w,.044,d+.044,i<2?cal:crema,M.marble)
  }
  m.box(0,(cima+top)/2,fondo*.5,w,top-cima,fondo+.08,crema,M.marble)
  m.box(0,(cima+top)/2,fondo+.037,w+.537,top-cima,.129,terracota,M.buffBrick)
  m.box(0,cima+.235,fondo+.131,w+.562,.77,.247,cal,M.marble)
  m.box(0,cima+.647,fondo+.151,w+.771,.152,.335,crema,M.marble)
  m.ellipsoid(0,cima+.645,fondo+.164,.204,.248,.096,cal,M.marble,10,5)
  for(const s of lados){
    m.box(s*(w+.217)*.5,base+1.976,fondo+.107,.227,4.122,.226,cal,M.marble)
    m.box(s*(w+.157)*.5,cima+.444,fondo+.245,.319,.158,.208,crema,M.marble)
    m.box(s*(w-.044)*.5,(cima+ultimo)/2,.544,.092,cima-ultimo,1.129,crema,M.marble)
  }
  // Montante de hierro en abanico encima de la puerta blanca.
  const a=cima-.471
  paño(m,0,(a+ultimo)/2,.057,w-.148,a-ultimo,cal)
  paño(m,0,cima-.245,.065,w-.087,.473,0x464345)
  paño(m,0,ultimo+1.521,.084,.359,.936,0x454947,M.glass)
  if(!detalle)return
  for(const s of lados){
    m.box(s*.512,(ultimo+a)/2,.107,.079,a-ultimo,.142,crema,M.marble)
    m.box(s*.199,ultimo+1.526,.117,.052,1.028,.074,crema,M.marble)
    m.box(0,ultimo+1.52+s*.497,.117,.435,.047,.074,crema,M.marble)
    paño(m,s*.629,ultimo+1.427,.124,.091,1.61,hierro)
  }
  m.box(0,ultimo+.964,.162,.371,.038,.061,hierro,M.metal)
  const p=j=>[.719*Math.cos(j*Math.PI/14),a+.464*Math.sin(j*Math.PI/14),.108]
  for(let j=0;j<14;j++){
    m.tube(p(j),p(j+1),.023,.024,cal,M.metal,5,false)
    if(j)m.tube([0,a,.108],p(j),.014,.016,cal,M.metal,4,false)
  }
  m.box(0,cima-.034,1.421,.419,.038,.228,0xffe6be,M.lamp)
}

function medianera({m,w,y,top}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe0c2aa,M.plaster)
}

// La entrada en el extremo de levante es independiente de la óptica.
// Conservar el frente continuo de los balcones sobre la caja del portal.
export function navarroVeintiocho(city,p,oeste,esquina){
  const este=contorno(esquina)[1]
  const patio=[p(59.91,21.34),p(73.6,21.52),este,oeste]
  const {x,z,yaw,w}=frente(patio,2)
  const puerta=(u,v)=>offset([x,z],u-w/2+1.937,v,yaw)
  const l=-ancho/2,r=-l
  const points=[...patio.slice(0,3),puerta(l,0),puerta(l,-fondo),puerta(r,-fondo),puerta(r,0),oeste]
  const box=bounds(points),y=city.land.base(...puerta(0,0))+.091
  city.addBuilding({points,type:'retail',levels:1,height:y+5.036-city.land.base(box.cx,box.cz)},box)
  const b=city.buildings.at(-1)
  b.umbralNavarro=y
  b.frentesCentro=[,,bajo,bajo,escalera,bajo,bajo]
  for(let i=0;i<n;i++){
    city.addStep(...puerta(0,-(fondo+i*paso)/2),ancho,fondo-i*paso,yaw,y+alzada*(i+1))
  }
  city.addCeiling(...puerta(0,-fondo*.5),ancho,fondo,yaw,y+dintel)
  city.fixture(puerta(0,-1.23),y+dintel-.152,.374)
  // Los peldaños y la carpintería los dibuja el alzado de la caja.
  alta(city,b,4,.023,ancho-.023,'door','','28',()=>true,calle)
  alta(city,b,6,.394,frente(points,6).w-.279,'optics','Óptica Almería','28',opticaAlmeria,calle)
  const t=pisosSobre(city,b,patio,1,4.741)
  t.frentesCentro=[,medianera,balconesOptica,medianera]
  const alto=pisosSobre(city,t,[[59.9,16],[59.91,21.34],[64.31,21.4],[64.32,18.51],
    [69.76,18.56],[69.73,21.46],[73.6,21.52],[73.63,16.19],[69.78,16.14],[69.84,8.44],
    [64.34,8.36],[64.33,16.06]].map(([u,v])=>p(u,v)),1,2.88)
  alto.frentesCentro=[,,,,,,,,,'balcones']
  vistaBarrio(city,'Centro',{key:'CasaNavarro28',description:'Los cinco balcones de Navarro Rodrigo, 28',
    aliases:['Casa de la óptica','Balcones de Navarro Rodrigo'],access:p(59.957,-2.108),face:p(69.218,4.661),
    pitch:-.329,hour:16.769})
}
