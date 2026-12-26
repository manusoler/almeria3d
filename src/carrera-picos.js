import { viviendasPicos } from './alzados-picos.js'
import { bajosPicos } from './bajos-picos.js'
import { alturaZocalo, pisosSobre, replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { dosD, lilas, maes, nati, portalPicos } from './locales-picos.js'
import { offset } from './math.js'
import { M, UP } from './mesh.js'
import { trasladarPasitos } from './pasitos.js'
import { paving, ribbon, surface } from './suelo.js'

const artes='Calle José Artés de Arcos',picos='Carrera de los Picos'

// En Artés y junto al edificio Stella el hueco entre dos coches es más
// ancho que la acera. Dejar las llegadas a pie dentro del bordillo.
function llegada(city,t,u,v){
  if(!t)return
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  const q=city.net.nearest(...access,{drive:true,radius:14,filter:e=>e.road.name===t.street})
  t.arrival={access,face:t.face,carAccess:q && [q.x,q.z],pitch:-.101}
}

function bajos(city,b){
  for(const i of [6,7,0,1,2,3])(b.frentesCentro??=[])[i]=bajosPicos
  llegada(city,alta(city,b,0,11.132,14.387,'door','','4',portalPicos,artes),2.167,2.218)
  const salon=alta(city,b,1,.125,5.731,'studio','Peluquería Maes','2',maes,artes)
  if(salon)salon.nombres=['Maes']
  const merceria=alta(city,b,2,.043,3.346,'store','Mercería Lilas','12',lilas,picos)
  if(merceria)merceria.nombres=['Lilas']
  alta(city,b,2,3.411,5.376,'door','','12',portalPicos,picos)
  alta(city,b,2,5.439,12.41,'store','Dos-D Fotógrafos','12',dosD,picos)
  llegada(city,alta(city,b,3,44.047,46.845,'door','','10',portalPicos,picos),1.812,2.116)
  llegada(city,alta(city,b,3,46.991,54.32,'studio','Donnabella','10',maes,picos),1.814,2.177)
  llegada(city,alta(city,b,3,73.413,80.326,'fashion','Nati Torres','6',nati,picos),1.018,1.418)
  llegada(city,alta(city,b,3,80.417,84.984,'door','','6',portalPicos,picos),-1.279,1.311)
}

// Columna de dos brazos a distinta altura. La cabeza alta ilumina la calzada
// y la baja queda sobre el itinerario peatonal.
function farola({m,at,city,p,rect},u,v){
  if(city.collision(...p(u,v),.431) || city.net.surface(...p(u,v),.316,true))return
  const hierro=0x343639
  at(u,v,0,()=>{
    m.box(0,.274,0,.273,.312,.264,hierro,M.metal)
    m.box(0,2.273,0,.134,4.157,.152,hierro,M.metal)
    m.tube([0,3.669,0],[0,5.615,-.684],.106,.102,hierro,M.metal,4)
    for(const [z,y] of [[-1.144,5.556],[.515,4.286]]){
      m.box(0,y,z,.221,.133,1.087,hierro,M.metal)
      m.box(0,y-.071,z,.175,.038,.929,0xffedcd,M.lamp)
      const q=p(u,v+z)
      city.fixture(q,city.land.base(...p(u,v))+y-.102,.195)
    }
  })
  rect(u,v,.269,.273,5.62)
}

// El bordillo de Carrera de los Picos converge con la casa al principio de la
// calle. En el otro extremo se mete detrás de la fila de coches del Stella.
function acera(site,huella,inicio,angulo){
  const tramo=(u,v)=>offset(inicio,u,v,angulo)
  const borde=[[-49.82,-6.12],[-42.21,-3.68],[-6.181,-3.53],[-4.82,-3.938],[-3.73,-5.24],
    [-3.321,-6.873],[-2.25,-33.16],[-1.85,-56.319],[-2.334,-57.79],[-3.614,-58.63],
    [-7.87,-58.56],[-9.103,-56.107],[-20.8,-56.023],[-22.12,-58.132],
    [-28.85,-58.208],[-40.13,-58.511],[-47.114,-59.74],[-48.673,-59.68],
    [-50.294,-58.831],[-52.161,-53.909],[-51.51,-52.761],
    tramo(6,3.074),tramo(12.85,1.995),tramo(32,2.38),tramo(60,3.214),
    tramo(66.34,3.052),tramo(68.45,1.782),tramo(85.734,1.782)]
  const contorno=[...borde,tramo(85.52,-.168),...huella.slice().reverse()]
  paving(site,contorno,0xd19c86,M.tile,.134,3.124,[],1.422)
  surface(site,contorno,.134)
  ribbon(site,borde,.193,0xe3cebc,M.marble,.016,false,.135)
  // Recuperar las dos bandas podotáctiles del plano al subir la acera.
  const {m,on}=site
  for(const [u,v,a] of [[-29.82,-57.678,.019],[-50.791,-55.97,-1.207]]){
    const q=(x,z)=>on(...offset([u,v],x,z,a),.153)
    m.quad(q(-1.591,.412),q(1.591,.412),q(1.591,-.412),q(-1.591,-.412),0xd78e6a,M.tactile,[0,0,42,12],UP)
  }
  for(const [u,v] of [[-24.075,-5.585],[-4.514,-26.868],[-4.862,-47.261],[-34.826,-54.889],
    tramo(17.516,1.291),tramo(52.781,2.147)])m.post(...on(u,v,.111),.046,.274,0x6c6561,M.cover,16)
  farola(site,-6.228,-57.916)
  farola(site,-26.885,-57.644)
}

export function* carreraPicos(world,e,finca){
  const {city}=world,b=finca(385.81,334.7)
  const fila=b?.facades?.get(2)
  if(!b?.plinth || b.facades?.size!==1 || fila?.length!==1 ||
    fila[0].title!=='Pasitos' || contorno(b).length!==8)return
  const altos=[finca(396.73,354.64),finca(403.08,363.19),finca(389.78,324.04),
    finca(350.38,308.94),finca(350.13,293.94)]
  if(altos.some((v,i)=>v?.datum?.[0]!==b.cx || v.datum[1]!==b.cz ||
    contorno(v).length!==[15,6,32,25,6][i]))return
  if(!trasladarPasitos(city,finca,fila[0]))return
  b.facades.delete(2)
  yield
  // El perímetro simplificado coincidía con el asfalto de Ingeniero López
  // Rodríguez y de Artés. Conservar los tres vértices junto al colegio.
  const giro=Math.atan2(e.dz,e.dx),p=([u,v])=>offset(e.a,u,v,giro)
  const P=contorno(b),angulo=frente(P,3).yaw-giro
  const inicio=offset([0,0],P[3][0]-e.a[0],P[3][1]-e.a[1],-giro)
  const huella=[[-50.27,-8.86],[-6.825,-8.127],[-6.19,-53.21],[-30.02,-53.52],[-35.55,-49.73],inicio]
  const q=huella.map(p)
  replantear(city,b,[q[2],q[3],q[4],P[3],P[4],P[5],q[0],q[1]])
  alturaZocalo(city,b,3.974)
  bajos(city,b)
  const esquina=altos[1],Q=contorno(esquina)
  replantear(city,esquina,[Q[0],p([-8.517,-6.021]),p([-5.862,-5.988]),...Q.slice(3)])
  const chaflan=pisosSobre(city,b,[[-30.49,-53.438],[-33.66,-53.4],[-35.68,-49.76],[-30.61,-49.72]].map(p),5,15.351)
  // El último cuerpo claro termina en un paño oblicuo de cuatro pisos,
  // antes de la torre de ladrillo del 6.
  const via=([u,v])=>offset(P[3],u,v,giro+angulo)
  const lateral=pisosSobre(city,b,[[58.034,.953],[61.712,.89],[59.958,-2.548],[56.98,-2.513]].map(via),4,12.213)
  viviendasPicos(...altos,chaflan,lateral)
  yield
  forecourt(world,[...e.a,giro],site=>acera(site,huella,inicio,angulo),114,241)
}
