import { M, UP } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { libre, paño, parcela } from './levante-arquitectura.js'
import { patioMuseo } from './levante-ecomuseo-patio.js'
import { vistaBarrio } from './vistas-barrio.js'

// Coordenadas en el sistema de las cuatro salas de Jaúl Bajo. La otra
// implantación gira la misma planta hacia el sendero del parque local.
const real=[2929.73,1373.445,.04128],local=[2934,1367,-.085]
const cal=0xfffdf5,piedra=0xe7dcca,olivo=0x6a4328,viga=0x472e21
const planta=[[12.695,12.212],[12.694,4.935],[4.577,4.93],[4.581,1.617],[14.909,1.611],
  [14.921,-4.895],[2.78,-4.894],[2.784,-6.736],[14.444,-6.737],[14.451,-12.402],
  [-8.299,-12.393],[-8.291,-8.82],[-3.387,-8.823],[-3.391,-6.731],[-15.111,-6.737],
  [-15.109,.339],[-5.271,.333],[-5.271,3.235],[-11.987,3.232],[-11.986,12.21]]
const altura=6.818,techo=2.888

// Los petos dejan la grava y los lucernarios por debajo de la línea
// de cornisa. A distancia se conserva el escalonamiento de los cuerpos.
function caja(m,l,r,b,f,h,detail,abierta=false){
  const x=(l+r)/2,z=(b+f)/2,w=r-l,d=f-b
  const base=abierta?techo:-1.227,alto=detail?h-.682:h
  m.box(x,(alto+base)/2,z,w,alto-base,d,cal,M.plaster)
  if(!abierta)m.box(x,-.256,z,w+.023,1.141,d+.023,piedra,M.marble)
  if(!detail)return
  m.floor(x,alto+.012,z,w,d,0xc0ad8e,M.dirt,[0,0,w/4,d/4])
  for(const s of [-1,1]){
    m.box(x,h-.343,z+s*(d-.207)*.5,w,.693,.207,cal,M.plaster)
    m.box(x+s*(w-.207)*.5,h-.343,z,.207,.693,d-.414,cal,M.plaster)
  }
}

function claraboya(m,x,z,h,w){
  m.box(x,h-.425,z,w,.548,2.273,cal,M.plaster)
  m.box(x,h-.341,z,w+.012,.298,2.317,0x597781,M.glass)
  m.box(x,h-.134,z,w+.147,.105,2.408,piedra,M.ashlar)
  for(const s of [-1,1])for(let i=-2;i<=2;i++)
    m.box(x+i*w*.236,h-.338,z+1.163*s,.052,.372,.059,cal,M.metal)
}

function filtro(m,x,z,w,a,detail,puerta=false){
  m.at(pose(x,.012,z,a),()=>{
    const h=puerta?2.978:3.766
    paño(m,0,h*.5,.027,w,h,puerta?viga:0x445a5d,puerta?M.iroko:M.glass)
    if(!detail)return
    const n=Math.ceil(w/(puerta?.148:.243))
    for(let i=0;i<n;i++)m.box((i+.5-n*.5)*w/n,h*.5,.107,
      puerta?.131:.066,h,.121,i%4?olivo:0x533527,M.iroko)
    if(!puerta){
      for(const y of [.103,1.182,2.354,3.125])m.box(0,y,.047,w,.124,.088,viga,M.iroko)
      m.box(0,h-.302,.074,w,.611,.157,viga,M.iroko)
    }else{
      m.box(0,h+.033,.053,w+.197,.095,.217,viga,M.metal)
      for(const s of [-1,1])m.box(s*.139,1.243,.187,.041,.684,.074,0xc3b08d,M.chrome)
    }
  })
}

// El rótulo del juego se integra con los tonos de madera de las celosías.
// Las líneas del emblema representan los surcos y el reparto del agua.
function rotulo(m){
  m.at(pose(14.947,2.369,-1.62,-Math.PI*.5),()=>{
    letters(m,'ECOMUSEO',[0,-.139,.021],[1,0],4.416,.833,viga)
    letters(m,'DE LA VEGA',[0,-.623,.021],[1,0],3.748,.451,olivo)
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const t=i*.167
      m.tube([.097*s,.353+t,0],[.943*s,.65+t,0],.039,.039,0x96643b,M.metal,6)
    }
    m.box(0,.616,0,.066,.769,.063,0x317477,M.metal)
    m.ellipsoid(0,1.121,.019,.202,.202,.063,0xc37840,M.metal,12,8)
  })
}

function salas(m,detail){
  caja(m,-15.11,-3.39,-6.736,.336,altura,detail)
  caja(m,2.782,14.914,-4.896,1.614,5.972,detail)
  caja(m,-8.295,14.448,-12.396,-8.821,4.358,detail)
  caja(m,-3.39,14.444,-8.836,-6.735,4.358,detail)
  caja(m,-11.986,-.793,3.236,12.211,4.781,detail)
  caja(m,-3.39,2.782,-6.735,3.235,3.796,detail)
  caja(m,-5.27,-3.39,.337,3.237,3.796,detail)
  caja(m,2.782,4.581,1.614,4.936,3.796,detail)
  caja(m,-.794,2.785,3.235,4.936,3.796,detail)
  filtro(m,2.927,-12.396,7.526,Math.PI,detail,true)
  filtro(m,2.782,-5.816,1.837,-Math.PI*.5,detail)
  filtro(m,-3.39,-7.782,2.084,Math.PI*.5,detail)
  filtro(m,4.581,3.276,3.32,-Math.PI*.5,detail)
  filtro(m,-5.27,1.788,2.863,Math.PI*.5,detail)
  if(!detail)return
  rotulo(m)
  claraboya(m,-9.443,-3.467,altura,6.879)
  claraboya(m,8.981,-1.577,5.972,6.444)
  for(const [x,z,y] of [[14.925,-1.517,4.51],[-15.118,-3.244,4.684],[12.698,8.643,3.786]]){
    m.box(x,y,z,.097,.246,.217,0xe2dfd8,M.metal)
    m.box(x,y-.125,z,.092,.032,.147,0xffdc9b,M.lamp)
  }
}

function porche(m,detail){
  caja(m,-.793,12.695,4.932,12.211,4.781,detail,true)
  const pared=(l,r,b,f,base=-.775,top=techo)=>{
    m.box((l+r)*.5,(base+top)*.5,(b+f)*.5,r-l,top-base,f-b,cal,M.plaster)
    if(base<0)m.box((l+r)*.5,-.106,(b+f)*.5,r-l+.014,.864,f-b+.014,piedra,M.marble)
  }
  // El frente hacia la balsa está calado y la ventana del fondo enmarca
  // el árbol del patio, con el alféizar suficientemente bajo para verlo.
  pared(12.269,12.695,4.932,6.719)
  pared(12.269,12.695,10.228,12.211)
  pared(12.269,12.695,6.719,10.228,2.684)
  pared(11.296,12.269,11.774,12.211)
  pared(-.793,4.884,4.932,5.253)
  pared(10.488,12.269,4.932,5.253)
  pared(4.884,10.488,4.932,5.253,-.824,.522)
  pared(4.884,10.488,4.932,5.253,2.168)
  m.floor(5.943,.043,8.513,13.485,7.368,0x787777,M.tile,[0,0,3.517,1.923])
  m.box(.828,1.33,5.286,2.187,2.654,.092,0x3c5459,M.glass)
  if(!detail)return
  for(const u of [-.22,.828,1.876])m.box(u,1.339,5.353,.062,2.681,.081,olivo,M.metal)
  for(const s of [-1,1])m.box(.828+.103*s,1.142,5.418,.043,.688,.073,0xc5b996,M.chrome)
  for(let i=0;i<56;i++)m.box(-.668+i*.238,techo-.049,8.591,.071,.135,7.073,i%4?olivo:viga,M.iroko)
  for(let i=0;i<8;i++){
    const u=-.427+1.622*i
    m.box(-.724,1.329,5.581+i*.729,.138,2.63,.67,viga,M.iroko)
    for(let j=0;j<3;j++){
      const z=5.378+j*2.318
      m.quad([u,4.147,z+1.753],[u+1.591,4.147,z+1.753],[u+1.591,4.543,z],[u,4.543,z],
        0x36536b,M.photovoltaic,undefined,UP)
    }
  }
}

function museo(m,b,city,detail){
  const [x,z,a]=city.survey?real:local
  m.at(pose(x,city.land.base(x,z),z,a),()=>{
    salas(m,detail)
    porche(m,detail)
  })
  return true
}

function paso(site,b){
  const {p,rect,soffit,city,a,y}=site
  // El volumen original sigue cerrando las salas. Sólo se vacía el
  // pórtico, con apoyos y antepecho en las posiciones de su propia malla.
  b.passages=[{a:p(3.616,9.546),b:p(13.517,9.546),width:4.59},
    {a:p(1.432,7.371),b:p(1.432,12.936),width:2.361}]
  b.clearance=techo
  rect(-.908,8.525,.243,7.321,techo)
  rect(5.952,5.092,13.484,.319,techo)
  rect(12.485,5.825,.425,1.792,techo)
  rect(12.485,11.22,.425,1.985,techo)
  rect(11.799,11.992,1.021,.441,techo)
  soffit(5.954,8.572,13.485,7.286,techo-.11)
  city.addStep(...p(5.943,8.513),13.485,7.368,a,y+.043)
}

export function* ecomuseo(world){
  const {city}=world,origen=city.survey?real:local
  const [x,z,a]=origen
  let b
  if(city.survey){
    b=parcela(city,x,z,'')
    if(!b || b.points.length!==planta.length)return
  }else{
    if(!libre(city,x,z,36,29,a))return
    const points=planta.map(([u,v])=>offset(origen,u,v,a))
    city.addBuilding({points,type:'civic',height:altura},bounds(points))
    b=city.buildings.at(-1)
  }
  b.height=altura
  b.modelo=museo
  const site=forecourt(world,origen,s=>paso(s,b),17,280)
  yield
  yield* patioMuseo(world,origen)
  const {p}=site
  vistaBarrio(city,'Vega de Acá',{key:'Ecomuseo',description:'Ecomuseo de la Vega',
    access:p(21.241,4.483),face:p(8.941,3.713),pitch:-.124,hour:9.947})
}
