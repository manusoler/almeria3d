import { bancoFlores } from './banco-flores.js'
import { casaRoche } from './casa-roche.js'
import { forecourt, forecourtSteps } from './forecourt.js'
import { hotelesFlores } from './hoteles-flores.js'
import { contorno, frente } from './levante-arquitectura.js'
import { inside, pose } from './math.js'
import { parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, surface } from './suelo.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const cota=.126,cal=0xfdf0d7,teja=0xcf8e68,hierro=0x494e51
// Origen en el frente del Nuevo Torreluz. La calzada de Siloy y el
// acceso al garaje separan los dos paños de la plaza.
const oeste=[[-9.577,0],[9.577,0],[23.752,.694],[23.177,4.168],[21.448,6.097],[17.415,9.79],
  [15.657,10.687],[12.592,11.862],[6.343,14.119],[-3.861,17.716],[-5.517,17.795],
  [-7.038,17.03],[-11.925,3.291],[-11.151,1.719]]
const este=[[.208,25.875],[22.221,24.458],[25.193,23.368],[32.562,-2.558],[28.997,-3.489],
  [27.204,4.575],[26.373,8.296],[24.548,15.913],[18.346,18.998],[13.001,19.247],
  [7.278,18.266],[.812,20.631],[-1.714,21.664]]

function baldosas(site){
  const {m,h}=site
  for(const borde of [oeste,este]){
    paving(site,borde,teja,M.tile,cota,3.266,[],1.397)
    surface(site,borde,cota)
    ribbon(site,borde,.141,cal,M.marble,cota+.012,true)
  }
  // Cuarterones con puntos blancos y encintado ancho. Se interrumpen
  // al pie de las fachadas y en la curva hacia la iglesia.
  const eje=(a,b)=>ribbon(site,[a,b],.216,cal,M.marble,cota+.016)
  for(const [x,v] of [[-8.561,12.379],[-4.28,17.68],[0,16.299],[4.28,14.842],
    [8.56,13.251],[12.84,11.637],[17.12,9.79],[21.4,6.12]])eje([x,.36],[x,v])
  for(const [z,l,r] of [[3.71,-11.609,23.13],[7.42,-10.203,19.842],[11.13,-9.032,14.136],
    [14.84,-7.677,4.141]])eje([l,z],[r,z])
  for(let i=-11;i<22;i++)for(let j=1;j<19;j++){
    const u=i*1.07,v=j*.9275
    if(i%4 && j%4 && inside(u,v,oeste))m.floor(u,h(u,v)+cota+.013,v,.174,.174,cal,M.marble)
  }
}

function maceton({m,at,prop},x,z){
  at(x,z,0,()=>{
    m.post(0,cota-.082,0,.919,.265,cal,M.plaster,10,.421)
    m.post(0,.944,0,.074,.426,cal,M.marble,10)
    m.post(0,.981,0,.658,.048,0x80624b,M.bark,6)
    m.ellipsoid(0,1.813,0,.418,.426,.427,0x397141,M.grass,9,6)
    for(let i=0;i<15;i++)m.ellipsoid(.343*Math.sin(i*2.39),1.574+i*.037,.343*Math.cos(i*2.39),
      .169,.143,.161,i%2?0x397044:0x487340,M.grass,6,3)
  })
  prop(x,z,.399,2.234)
}

function terraza(site){
  const {city,m,y,p,h,a,rect,prop}=site
  for(const u of [3.659,7.112,10.565])for(const v of [4.526,7.957]){
    const b=h(u,v)+cota
    m.at(pose(u,b,v),()=>{
      table(m,hierro,0,1,hierro)
      parasol(m,.724,0,0,1.617,3.165,0xeeddbd)
    })
    rect(u,v,.951,2.045,.977)
    prop(u+.724,v,.066,3.131)
    const silla=freeTable(city,p(u,v),y+b,a)
    // La mesa central del lado de Siloy deja sitio para entrar de frente.
    if(u===7.112 && v===7.957)site.silla=silla
  }
  for(const v of [3.677,5.898,8.225])maceton(site,1.474,v)
  for(const x of [-6.186,.16])maceton(site,x,1.087)
}

function jardin(site){
  const {city,m,h,p,y,tree,a,rect}=site
  // El árbol y el banco de Azara ya vienen en el plano. Conservar
  // el asiento y dar continuidad a la hilera de sombra de la plaza.
  for(const obj of city.obstacles.rect(-115,-80,-110,-76)){
    if(obj.type==='tree' && Math.hypot(obj.x+110.6,obj.z+77.08)<.118 ||
       obj.type==='bench' && Math.hypot(obj.x+114.3,obj.z+78.9)<.118)
      obj.y=city.land.base(obj.x,obj.z)+cota
  }
  for(const [x,z,alto] of [[3.764,12.862,10.749],[12.42,10.247,10.343],[17.149,6.951,9.923]]){
    const arbol=tree(x,z,'tree',alto)
    if(!arbol)continue
    const base=h(x,z)+cota
    Object.assign(arbol,{copa:'extendida',y:y+base})
    m.box(x,base-.016,z,1.749,.11,1.636,0x98745c,M.dirt)
    for(const s of [-1,1]){
      m.box(x+s*.88,base+.048,z,.143,.151,1.786,cal,M.marble)
      m.box(x,base+.048,z+s*.819,1.781,.151,.152,cal,M.marble)
    }
  }
  for(const [x,z] of [[.52,12.373],[8.013,11.341]]){
    const banco=city.prop('bench',...p(x,z),a-.347,.464,.932)
    banco.y=y+h(x,z)+cota
    banco.finish={family:'azulejo',paint:0x496884}
    rect(x,z,1.911,.553,.905,-.347)
  }
}

export function* plazaFlores(world,finca){
  const {city}=world,hotel=finca(-137,-89.29)
  if(!hotel || !hotel.facades?.get(1)?.some(t=>t.title==='Nuevo Torreluz Hotel'))return
  const bar=yield* hotelesFlores(city,finca)
  const italiano=casaRoche(city,finca)
  const {x,z,yaw}=frente(contorno(hotel),1)
  const {p}=forecourt(world,[x,z,yaw],baldosas,37,249)
  yield
  const {silla}=forecourt(world,[x,z,yaw],terraza,18,168)
  yield
  forecourt(world,[x,z,yaw],jardin,25,224)
  yield
  yield* forecourtSteps(world,[x,z,yaw],s=>bancoFlores(s,cota),12,95)
  const carAccess=[-101.621,-83.887]
  if(italiano)italiano.nombres=['Stanley de Marco','Stanley y de Marco','Stanley Plaza Flores']
  if(bar){
    bar.nombres=['Taberna Torreluz']
    bar.arrival={access:p(2.123,2.174),face:bar.face,carAccess,pitch:-.177}
  }
  vistaBarrio(city,'Centro',{key:'PlazaFlores',description:'Plaza de las Flores',aliases:['Plaza Flores'],
    nombres:['Plaza Flores','Plaza de las Flores'],access:p(-1.126,9.872),face:p(18.384,6.927),
    hour:13.163,pitch:-.281,carAccess})
  // Desde Azara se ve la entrada sin el árbol delante. Los balcones
  // se aprecian desde el otro extremo de la terraza, junto a Siloy.
  const marquesina={key:'MarquesinaTorreluz',description:'Marquesina del Nuevo Torreluz',
    access:p(-7.3,8.3),face:p(1.8,.24),hour:11.2,pitch:-.116,carAccess:[-114.667,-74.783],continueOnFoot:true}
  const balcones={key:'BalconesRoche',description:'Miradores de la Casa de Facundo Roche',
    access:[-102.31,-94.62],face:[-95.165,-106.245],hour:13.33,pitch:-.398,carAccess:[-99.62,-94.57],continueOnFoot:true}
  const cafe={key:'CafeFlores',description:'Café en la plaza de las Flores',carAccess,seat:silla,
    access:silla.cafe.stand,face:p(-2.741,0),hour:10.47,pitch:-.135,continueOnFoot:true,
    activityInfo:{group:'cafe',icon:'cafe',title:'Un café en la plaza de las Flores',
      venue:'Taberna Nuevo Torreluz · Centro',hint:'Siéntate bajo la sombrilla frente a la marquesina del hotel.',
      aliases:'Torreluz Siloy terraza Plaza Flores Tiendas'}}
  for(const vista of [marquesina,balcones,cafe]){
    connectStreet(city,vista,vista.carAccess)
    vistaBarrio(city,'Centro',vista)
  }
  yield
}
