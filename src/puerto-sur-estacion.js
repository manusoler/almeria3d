import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { offset, pose, smooth } from './math.js'
import { M, tint } from './mesh.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { escalera } from './puerto-sur-escalera.js'
import { plataforma } from './puerto-sur-plataforma.js'

const azul=0x155787,cielo=0x4f8198,vidrio=0x26485a,blanco=0xf5f2e9,piedra=0xe8dfce
const cobre=0xaf5433,oro=0xdbb569,gris=0xa8b5bd,ladrillo=0xd99459
const lateral=-51.136

// La terminal se inscribe entre los dos viales de servicio. El muelle
// del plano aproximado tiene otra cota y su salida pasa más al este.
export function ejeMaritima(city){
  const q=[-336.53,536.02],yaw=.568
  return [...(city.survey?q:offset(q,-15.923,9.486,yaw)),yaw]
}

function pavimento(site,base){
  const norte=site.city.survey?-21:-34.5
  plataforma(site,base,-54,norte,72,21-norte,blanco,M.paving,4.4,(u,v)=>
    Math.max(smooth(39.69,54,-u),smooth(7,18,u),smooth(14.861,21,v),smooth(14.861,-norte,-v)))
}

function acceso({m,city,p,tree,rect},base){
  for(const x of [-14.268,-7.792,17.832]){
    const z=-23.841,q=p(x,z),y=walkLevel(city,...q)-base
    if(city.collision(...q,1.083) || city.net.surface(...q,1.127))continue
    const palm=tree(x,z,'palm',4.342)
    if(!palm)continue
    palm.y=y+base+.626
    rect(x,z,1.899,1.78,.818)
    m.box(x,y+.282,z,1.899,.981,1.78,piedra,M.ashlar)
    m.box(x,y+.813,z,1.985,.126,1.862,blanco,M.marble)
    m.floor(x,y+.888,z,1.781,1.687,0x684d34,M.dirt)
  }
  // La acera norte ya incluye aparcabicis en la cartografía incluida.
  for(const x of [-4.265,.811]){
    const z=-23.966
    for(let i=0;i<=4;i++){
      const u=x+i*.7-1.4,y=walkLevel(city,...p(u,z))-base
      m.post(u,y-.124,z,1.297,.043,azul,M.metal,6)
      if(i){
        const low=walkLevel(city,...p(u-.7,z))-base
        for(const h of [.626,1.095])m.tube([u-.7,low+h,z],[u,y+h,z],.044,.044,azul,M.metal,6)
      }
    }
    rect(x,z,2.822,.095,1.169)
  }
  for(const [x,z] of [[-21.42,-3.291],[-19.295,-3.291],[-8.697,-3.291],[-6.572,-3.291]]){
    const seat=tree(x,z,'bench',.974,Math.PI)
    if(!seat)continue
    seat.y=base
    rect(x,z,1.89,.553,.94)
  }
}

function cubierta(m,x,z,w,d,y){
  const c=[x,y+3.327,z]
  const u=w*.5,v=d*.5
  const r=[[x-u,y,z-v],[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v]]
  for(let i=0;i<4;i++){
    m.tri(r[i],r[(i+1)%4],c,i%2?oro:0xe6be72,M.metal)
    m.tube(r[i],c,.118,.074,blanco,M.metal,6,false)
  }
}

// Dos testeros de ladrillo, galerías longitudinales y claraboyas.
// Se han conservado tanto los paños claros de mármol como los volúmenes
// de la cubierta anteriores al proyecto de rehabilitación.
function cubiertaAlta({m,city}){
  const east=city.survey?51.1:37.371
  const w=east-lateral,cx=(east+lateral)*.5
  const y=12.527
  m.box(cx,8.507,-3.721,w,6.118,29.283,piedra,M.marble)
  m.box(cx,11.798,-4.022,w+.406,.566,30.114,blanco,M.plaster)
  const torres=[[-39.203,23.881],...(city.survey?[[39.141,23.918]]:[])]
  for(const [x,span] of torres){
    m.box(x,9.06,-8.781,span,7.127,19.429,ladrillo,M.brick)
    cubierta(m,x,-8.781,span+.214,19.756,y)
    for(const j of [-1,1]){
      const u=x+j*span*.42
      m.box(u,9.003,-18.561,.739,7.86,.391,tint(ladrillo,.88),M.brick)
      m.box(u,12.827,-18.568,.846,.193,.527,piedra,M.plaster)
    }
    for(let i=-1;i<=1;i++){
      const u=x+i*5.442
      m.tube([u,9.251,-18.449],[u,9.251,-18.673],.705,.684,oro,M.metal,16)
      m.tube([u,9.251,-18.68],[u,9.251,-18.739],.571,.583,vidrio,M.glass,16)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*7.002,y=12.095,z=-8.631
    m.box(x,y+.094,z,5.473,.229,5.473,blanco,M.plaster)
    const c=[x,y+2.132,z]
    for(const s of [-1,1]){
      m.tri([x-2.67,y+.217,z+2.67*s],[x+2.67,y+.217,z+2.67*s],c,cielo,M.glass)
      m.tri([x+2.67*s,y+.217,z-2.67],[x+2.67*s,y+.217,z+2.67],c,0x5388a6,M.glass)
      for(const q of [-1,1])m.tube([x+2.67*s,y+.213,z+2.67*q],c,.081,.065,blanco,M.metal,5,false)
    }
  }
  m.box(cx,10.786,14.18,w+.411,.623,10.27,blanco,M.plaster)
  for(let i=0;i<4;i++){
    const z=5.56+i*3.535
    const x=-23.365
    m.quad([x,12.667,z+3.166],[x+46.808,12.667,z+3.166],[x+46.808,13.512,z],[x,13.512,z],
      0x243b51,M.photovoltaic,[0,0,36,2])
    for(let j=0;j<=6;j++)m.box(x+.242+7.713*j,12.243,z+.285,.123,2.433,.169,gris,M.metal)
  }
  // Vista desde los barcos.
  for(let i=0;i<12;i++){
    const x=lateral+w*(i+.5)/12
    m.box(x,10.43,19.227,w/12-.16,.559,.254,azul,M.metal)
    if(x> -27 && x< -5)continue
    m.box(x,8.267,16.889,w/12,3.682,4.117,cielo,M.glass)
    m.box(x,6.178,16.899,w/12+.065,.532,4.493,blanco,M.plaster)
    m.box(x,8.226,18.994,.124,3.8,.249,gris,M.metal)
    m.box(x,8.832,19.039,w/12,.086,.102,gris,M.metal)
  }
}

function acero(m,x,z,v,w,h){
  const barra=(u,y,a,b)=>m.tube([u,y,z],[a,b,z],.086,.086,blanco,M.metal,6,false)
  barra(x,v,x+w,v)
  barra(x,v+h,x+w,v+h)
  const n=Math.ceil(w/2.274)
  for(let i=0;i<n;i++)barra(x+i*w/n,v+h*(i%2),x+(i+1)*w/n,v+h*((i+1)%2))
}

function portada({m,city,rect,p},base){
  m.box(0,8.943,-18.487,53.991,6.943,.856,blanco,M.marble)
  for(let i=-8;i<=8;i++){
    const x=i*2.983
    m.box(x,9.171,-18.948,.022,6.024,.027,0xc0bcb2,M.plaster)
    if(Math.abs(i)>6){
      m.box(x,8.293,-19.029,2.975,4.164,.517,cielo,M.glass)
      m.box(x-1.487,8.293,-19.325,.123,4.144,.136,gris,M.metal)
    }
    if(i%4===0){
      m.box(x,12.476,-19.069,.18,.152,1.623,gris,M.metal)
      m.box(x,12.61,-19.78,.642,.312,.27,azul,M.metal)
      m.box(x,12.552,-19.607,.581,.208,.086,0xffebb2,M.lamp)
    }
  }
  for(let i=0;i<5;i++)m.box(0,6.09+i*1.235,-18.927,38.882,.021,.027,0xc7c5bc,M.plaster)
  m.box(0,5.554,-18.703,54.32,.154,.845,piedra,M.plaster)
  m.box(5.146,3.682,-20.347,33.187,.255,5.085,blanco,M.metal)
  acero(m,-11.386,-22.803,3.816,33.11,1.23)
  for(const x of [-10.772,-2.36,6.188,15.123]){
    m.post(x,-1.132,-20.555,4.814,.183,azul,M.metal,10)
    rect(x,-20.555,.389,.39,3.997)
    m.box(x,3.484,-20.534,1.317,.119,.593,0xffecd3,M.lamp)
    city.fixture(p(x,-20.531),base+3.381,.419)
  }
  m.box(4.124,5.709,-22.672,20.433,1.667,.239,blanco,M.marble)
  letters(m,'ESTACIÓN MARÍTIMA',[4.124,5.732,-22.834],[-1,0],19.576,1.574,cobre)
  for(const x of [-15.36,11.415]){
    const y=x<0?4.752:3.039
    m.box(x,y,-18.657,8.867,.987,.271,azul,M.metal)
    letters(m,x<0?'BILLETES':'ENTRADA',[x,y+.02,-18.84],[-1,0],7.392,.803,blanco,null,M.backlit)
  }
}

function cuerpos(site){
  const {m,rect,city}=site
  // Las galerías de las dos alas dejan libre el acceso al vestíbulo
  // y el paso oblicuo ya señalado entre la avenida y los ferris.
  const cuerpo=(x,z,w,d,h,paint,mat)=>{
    m.box(x,(h-2.675)*.5,z,w,h+2.675,d,paint,mat,false)
    rect(x,z,w,d,h)
  }
  cuerpo(-39.731,-9.27,22.823,18.121,5.746,ladrillo,M.brick)
  cuerpo(-14.736,-15.872,26.898,4.907,5.663,piedra,M.marble)
  cuerpo(3.783,-15.872,9.61,4.907,5.663,piedra,M.marble)
  for(const [x,w] of [[-14.736,26.898],[3.783,9.61]]){
    const n=Math.ceil(w/2.612)
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      m.box(u,2.456,-18.371,w/n-.086,3.787,.168,vidrio,M.glass)
      m.box(u,3.508,-18.495,w/n,.102,.056,gris,M.metal)
    }
  }
  cuerpo(-15.666,7.671,22.258,3.388,5.664,cielo,M.glass)
  cuerpo(-45.442,4.864,11.35,10.523,5.655,ladrillo,M.brick)
  if(city.survey)cuerpo(47.714,-.203,6.517,35.821,6.309,ladrillo,M.brick)
  for(const x of [-30.648,-13.182,5.268,16.727,...(city.survey?[42.929]:[30.473])]){
    for(const z of [-8.014,8.712]){
      if(x< -28 && z<0)continue
      m.post(x,-2.609,z,8.188,.31,blanco,M.plaster,12)
      m.post(x,-2.635,z,3.881,.354,azul,M.metal,12)
      m.post(x,5.327,z,.368,.572,azul,M.metal,12)
      rect(x,z,.567,.567,5.88)
    }
  }
}

function taquillas({m,rect,p,city},base){
  const lista=['BILLETES','INFORMACIÓN','SALIDAS','LLEGADAS','EQUIPAJE']
  for(let i=0;i<lista.length;i++){
    const x=-23.815+i*4.68
    m.box(x,2.026,-13.401,3.916,2.133,.163,vidrio,M.glass)
    m.box(x,.531,-13.056,4.012,1.091,.796,azul,M.metal)
    m.box(x,1.095,-12.918,4.078,.135,.927,piedra,M.marble)
    rect(x,-12.936,4.078,.902,1.244)
    m.box(x,3.461,-13.244,4.021,.76,.377,azul,M.metal)
    letters(m,lista[i],[x,3.461,-13.011],[1,0],3.71,.576,blanco,null,M.backlit)
    for(const s of [-1,0,1])m.box(x+s*1.839,2.063,-13.268,.091,1.979,.092,gris,M.metal)
  }
  m.box(-15.462,3.48,5.913,14.736,2.696,.202,azul,M.metal)
  for(let i=0;i<4;i++){
    const y=4.34-i*.583
    letters(m,['ALMERÍA','MELILLA','NADOR','ORÁN'][i],[-12.331,y,5.776],[-1,0],5.677,.482,blanco,null,M.backlit)
    letters(m,['DESTINOS','ESPAÑA','MARRUECOS','ARGELIA'][i],[-18.095,y,5.776],[-1,0],5.677,.482,blanco,null,M.backlit)
  }
  for(const x of [-34.649,-20.167,-4.997,12.676]){
    for(const z of [-9.968,1.277]){
      if(x< -30 && z<0)continue
      m.box(x,5.355,z,3.289,.154,.647,0xffecd5,M.lamp)
      city.fixture(p(x,z),base+5.233,.692)
    }
  }
}

export function* estacion(world){
  const {city}=world,eje=ejeMaritima(city)
  const base=city.survey?3.162:3.116
  const modulo=(draw,range)=>{
    const drawAt=site=>site.m.at(pose(0,base-site.y,0),()=>draw(site,base))
    return forecourt(world,eje,drawAt,62,range)
  }
  const {p}=modulo(pavimento,378)
  yield
  modulo(cubiertaAlta,1080)
  modulo(cuerpos,832)
  yield
  modulo(portada,548)
  modulo(acceso,281)
  modulo(taquillas,251)
  yield
  modulo(escalera,486)
  vistaBarrio(city,'Puerto de Almería',{key:'Maritima',description:'Estación Marítima · Vestíbulo de pasajeros',
    access:p(8.998,-28.617),face:p(4.127,-17.397),pitch:-.262,hour:11.73})
  // En el plano local el eje del muelle pasa más cerca que la avenida
  // pero queda a otra cota. Entrar desde la acera oeste de la terminal.
  vistaBarrio(city,'Puerto de Almería',{key:'Galeria',description:'Estación Marítima · Galería sobre los muelles',
    access:p(-19.843,15.112),face:city.survey?p(-6.017,82.087):p(-47.392,65.603),pitch:.084,
    streetGate:city.survey?undefined:p(-42,-13)})
  yield
}
