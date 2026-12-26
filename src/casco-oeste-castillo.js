import { M, UP } from './mesh.js'
import { TAU, mix, nearest, offset, pose, smooth } from './math.js'
import { masonry } from './architecture.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { pasoVela } from './fortress-plan.js'

const caliza=0xffeed4, roca=0xf5dfbd, sombra=0x9a714c, reja=0x392d23
const torre=city=>city.survey?[-816.883,-164.382,.233]:[-784,-134,.131]
const ancho=14.16,fondo=11.46,alto=17.88

// La almena está rematada por un tronco de pirámide. Los merlones se
// agrupan de dos en dos, con el último de cada serie volviendo la esquina.
function corona(m,w,n){
  const paso=(w-.642)/(n-.5)
  for(let i=0;i<n;i++)for(const d of [0,.5]){
    const x=(i+d)*paso-(w-.642)/2
    m.box(x,.438,0,.679,.926,.673,roca,M.ashlar,false)
    const p=(u,v)=>[x+u,.898,v],q=(u,v)=>[x+u*.396,1.321,v*.396]
    for(const s of [-1,1]){
      const a=s*.37
      m.quad(p(-.37,a),p(.37,a),q(.37,a),q(-.37,a),caliza,M.plaster,[0,0,1,1],[0,.47,.882*s])
      m.quad(p(a,-.37),p(a,.37),q(a,.37),q(a,-.37),caliza,M.plaster,[0,0,1,1],[.882*s,.47,0])
    }
    m.floor(x,1.322,0,.293,.293,caliza,M.plaster)
  }
}

export function torreHomenaje(city,m){
  const [x,z,a]=torre(city),y=city.land.base(x,z),p=(u,v)=>offset([x,z],u,v,a)
  // El zaguán precede al cuerpo alto. La nave lateral no llega a la
  // muralla norte y deja la antigua vuelta hasta la torre de la Noria.
  city.solid(x,z,ancho,fondo,a,alto+1.23)
  city.solid(...p(-9.849,4.981),5.562,8.231,a,9.146)
  city.solid(...p(-1.733,7.383),10.731,3.717,a,9.305)
  m.at(pose(x,y,z,a),()=>{
    masonry(m,0,-12.07,0,ancho,alto+12.07,fondo,caliza,M.ashlar,3.117)
    for(const s of [-1,1]){
      m.at(pose(0,alto,s*(fondo-.661)*.5),()=>corona(m,ancho,6))
      m.at(pose(s*(ancho-.661)*.5,alto,0,Math.PI/2),()=>corona(m,fondo-1.812,4))
    }
    masonry(m,-9.849,-7.113,4.981,5.562,16.046,8.231,roca,M.ashlar,3.139)
    masonry(m,-1.733,-4.153,7.383,10.741,13.191,3.718,caliza,M.ashlar,3.153)
    m.box(-9.849,8.319,5.019,5.764,.189,8.39,0xd6ac7d,M.plaster)
    m.box(-9.849,8.83,5.019,5.71,.283,8.397,caliza,M.ashlar)
    m.box(-1.733,8.77,9.422,10.79,.596,.449,caliza,M.ashlar)
  })
}

function ventana(m,w,h){
  m.box(0,0,.038,w,h,.119,0x231e19,M.rubber)
  for(const s of [-1,1]){
    m.box(s*(w+.136)*.5,0,.118,.185,h+.41,.286,caliza,M.ashlar)
    m.box(0,s*(h+.135)*.5,.123,w+.389,.192,.314,caliza,M.ashlar)
  }
  for(let i=-2;i<3;i++)m.box(i*w*.194,0,.123,.028,h,.047,reja,M.metal)
  m.box(0,0,.133,w,.041,.039,reja,M.metal)
}

// Portada de arco conopial sobre jambas de baquetones. La sombra bajo
// cada una de las arquivoltas se dibuja aparte y sigue el mismo trazado.
function portada(m){
  const puntos=[[1.95,3.742],[1.936,4.315],[1.813,4.849],[1.462,5.271],[1.026,5.523],[.55,5.746],[.226,5.981],[0,6.426]]
  m.box(0,1.687,.046,2.369,3.954,.182,0x41281b,M.iroko)
  for(let j=0;j<12;j++){
    const u=(j-5.5)*.177
    m.box(u,1.676,.159,.162,3.903,.07,j%2?0x53341f:0x49301d,M.iroko)
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      m.box(s*.599,.419+i*.676,.222,1.027,.087,.078,reja,M.metal)
      m.post(s*1.498,3.728,.178,.211,.125,roca,M.plaster,8)
      for(let j=0;j<4;j++)m.ellipsoid(s*(.261+j*.234),.425+i*.676,.264,.039,.037,.038,0xa8804d,M.metal,6,3)
    }
    for(const x of [1.341,1.591,1.942]){
      m.post(x*s,-.629,.222,4.39,.097,caliza,M.ashlar,8)
      for(const h of [.449,.788,1.794,3.451,3.669])m.post(x*s,h,.222,.134,.138,piedra(h),M.marble,8)
    }
    m.box(s*1.443,1.846,.125,.635,3.845,.22,roca,M.ashlar)
    m.box(s*1.931,1.956,.094,.341,4.014,.18,sombra,M.ashlar)
    for(const [ancho,z,c] of [[1,.124,sombra],[.95,.208,caliza],[.81,.17,roca]]){
      const p=([u,y])=>[s*u*ancho,3.688+(y-3.688)*ancho,z]
      for(let i=1;i<puntos.length;i++)m.tube(p(puntos[i-1]),p(puntos[i]),.091,.081,c,M.plaster,7)
    }
    m.post(s*2.013,3.211,.117,2.74,.094,caliza,M.plaster,6)
    m.post(s*2.013,5.951,.117,.591,.194,caliza,M.plaster,6,.037)
    m.box(s*1.009,3.738,.174,.973,.278,.309,roca,M.ashlar)
    for(let i=0;i<4;i++){
      m.post(s*(1.243+i*.219),.083,.277,.426,.148,roca,M.ashlar,8,.112)
    }
  }
  m.box(0,3.807,.218,2.611,.256,.426,caliza,M.ashlar)
  m.box(0,3.982,.204,3.234,.091,.491,roca,M.marble)
  m.post(0,6.163,.169,.722,.17,roca,M.plaster,8,.082)
  m.ellipsoid(0,6.898,.171,.128,.139,.129,caliza,M.marble)
  // Escudo labrado, con el águila, el cuartelado, el yugo y las flechas.
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=s*(.721+i*.104)
    m.tube([s*.263,5.179,.241],[u,4.59-.061*i,.201],.189,.071,0xc79962,M.ashlar,7)
  }
  m.box(0,4.804,.275,.896,.965,.13,roca,M.plaster)
  m.tri([-.452,4.374,.342],[.454,4.374,.342],[0,4.124,.342],roca,M.plaster,[0,0,1])
  for(const s of [-1,1]){
    m.box(0,4.861,.361,.057,.902,.066,caliza,M.marble)
    m.box(0,4.856,.369,.828,.057,.061,caliza,M.marble)
    const y=4.856+s*.231
    m.box(.214*s,y-.052,.371,.224,.164,.062,caliza,M.marble)
    for(let i=-1;i<=1;i++)m.box(.214*s+i*.091,y+.08,.379,.052,.171,.077,caliza,M.marble)
    m.tube([-.265*s,y-.094,.366],[-.16*s,y+.112,.361],.046,.078,caliza,M.plaster,6)
  }
  m.box(0,5.394,.238,.91,.138,.281,caliza,M.plaster)
  for(let i=-2;i<=2;i++)m.post(i*.17,5.432,.251,.193,.054,caliza,M.marble,6,.079)
}

function piedra(h){return h>1?0xf9dfb1:0xceab7d}

function zaguán({m,p,y,h,city}){
  // La ventana alta mira al exterior y la otra hacia el palacio.
  m.at(pose(1.751,11.741,-fondo*.5,Math.PI),()=>ventana(m,1.215,1.864))
  m.at(pose(ancho*.5,12.363,-.681,-Math.PI/2),()=>ventana(m,1.128,1.764))
  m.at(pose(-9.846,4.717,9.096),()=>ventana(m,.895,1.372))
  m.at(pose(-1.617,h(-1.617,9.71)-.114,9.257),()=>portada(m))
  m.at(pose(-9.743,h(-9.743,9.29),9.112),()=>{
    m.box(0,1.019,.042,1.659,2.638,.144,0x231e18,M.iroko)
    m.tri([-.83,2.335,.114],[.83,2.335,.114],[0,2.771,.114],0x231e18,M.iroko,[0,0,1])
    for(const s of [-1,1]){
      m.box(s*.946,1.144,.103,.238,2.491,.266,roca,M.ashlar)
      m.tube([s*.956,2.352,.126],[0,2.891,.126],.131,.114,caliza,M.plaster,6)
    }
  })
  // Repisa del matacán sobre las ménsulas de la portada.
  for(let i=0;i<18;i++){
    const u=-6.827+i*.597
    for(let j=0;j<4;j++)m.box(u,7.777+j*.213,9.293+j*.092,.31,.215,.187+j*.176,j%2?roca:caliza,M.ashlar)
  }
  m.box(-1.737,8.675,9.739,10.789,.237,.497,roca,M.ashlar)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const u=ancho*.5*s
      m.box(u+s*.012,i*3.57+3.696,3.519,.023,.174,.098,sombra,M.stone)
      m.box(u+s*.012,i*3.57+3.696,-3.519,.023,.174,.098,sombra,M.stone)
    }
    const u=-1.613+3.648*s
    m.at(pose(u,h(u,9.611),9.791),()=>{
      m.box(0,.176,0,.427,.336,.284,reja,M.metal)
      m.box(0,.364,0,.372,.057,.212,0xffd796,M.lamp)
    })
    city.fixture(p(u,10.228),y+h(u,9.71)+2.697,.72)
  }
}

function pila(m){
  for(let i=0;i<8;i++){
    const pos=(i,r,h)=>[r*Math.sin(TAU*i/8),h,r*Math.cos(TAU*i/8)]
    const a=pos(i,.968,-.359),b=pos(i+1,.968,-.359)
    const c=pos(i+1,.968,.704),d=pos(i,.968,.704)
    m.quad(a,b,c,d,piedra(.99+i%2),M.ashlar,[0,0,.279,.366])
    m.quad(pos(i,1.011,.741),pos(i+1,1.011,.741),pos(i+1,.553,.741),pos(i,.553,.741),caliza,M.marble,[0,0,1,1],UP)
  }
  m.post(0,.465,0,.172,.676,0x594335,M.plaster,8)
}

function plaza(s){
  const {m,p,city,a,tree,prop}=s,real=city.survey
  const contorno=real?[[-.39,25.9],[-21.74,28.27],[-33.11,21.03],[-49.02,16.222],[-29.31,5.77],[-11.46,.125],[4.473,3.28],[7.464,13.07]]
    :[[-15.72,22.991],[-19.511,5.34],[-12.117,1.525],[11.27,3.211],[12.371,21.43],[-4.691,24.534]]
  // El relieve de la cartografía desciende hacia la muralla. Mantener el
  // centro del patio horizontal y fundir su borde con el camino perimetral.
  const h=(u,v)=>{
    const base=s.h(u,v)
    if(!real)return base
    let d=5
    for(let i=0;i<contorno.length;i++)d=Math.min(d,nearest(u,v,contorno[i],contorno[(i+1)%contorno.length]).d)
    return mix(base,Math.max(1.34,base),smooth(0,5,d)*smooth(-47,-23,u))
  }
  const patio={...s,h,on:(u,v,t)=>[u,h(u,v)+t,v]}
  paving(patio,contorno,0xf5ddb7,M.tile,.046,4.641,[],1.076)
  surface(patio,contorno,.046)
  ribbon(patio,contorno,.164,0xcdb492,M.marble,.071,true)
  const [u,v]=real?[-16.117,12.198]:[-11.729,12.46]
  if(city.site(...p(u,v),1.983,1.983,a,0)){
    m.at(pose(u,h(u,v),v),()=>pila(m))
    prop(u,v,.952,.84)
  }
  for(const [x,z,t] of (real?[[-16.51,2.567,3.317],[-21.157,5.12,3.591],[-30.94,12.413,4.298],[-41.31,16.73,3.643],[-23.796,24.74,4.172],[-6.409,10.21,3.117]]
    :[[-14.229,7.711,3.437],[5.562,7.682,3.409],[-6.409,10.21,3.09]])){
    const palma=tree(x,z,'palm',t)
    if(palma)palma.y=s.y+h(x,z)
  }
}

export function patioDeArmas(world){
  const {city}=world,origen=torre(city)
  const {p}=forecourt(world,origen,s=>{zaguán(s);plaza(s)},65,427)
  const vista={key:'Homenaje',description:'Alcazaba · Torre del Homenaje',
    access:city.survey?p(-11.821,23.818):p(-13.938,23.117),face:p(-2.01,5.113),pitch:city.survey?-.293:-.283,hour:11.441}
  if(city.survey)connectStreet(city,vista,...pasoVela,[-748,-136],
    [-773,-140],[-809,-135.724],[-816.611,-135.569],[-824.21,-138.467])
  vistaBarrio(city,'Casco histórico',vista)
}
