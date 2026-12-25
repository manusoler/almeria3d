import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { fountain } from './rambla.js'
import { swings, slide } from './columpios.js'
import { forecourt } from './forecourt.js'
import { ribbon, settleGarden } from './suelo.js'
import { arboles, flores, isla, pergola, rueda, senda, solado } from './plazas.js'
import { libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { cal, crema, panel } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const turquesa=0x187272,azul=0x12609a,arcilla=0xcd6943,caoba=0x764121,metal=0xa8aaa6

function mesa(site,u,v){
  const {m,rect,at}=site
  at(u,v,0,()=>{
    m.box(0,.691,0,1.525,.134,2.74,azul,M.plaster)
    m.floor(0,.759,0,1.525,2.74,0x265693,M.plaster)
    m.floor(0,.767,0,.013,2.74,cal,M.stripe)
    for(const s of [-1,1]){
      m.box(0,.182,.821*s,1.144,.887,.288,crema,M.plaster)
      m.box(0,.461,.821*s,1.317,.147,.359,azul,M.metal)
      m.floor(.749*s,.767,0,.023,2.74,cal,M.stripe)
      m.floor(0,.767,1.356*s,1.526,.024,cal,M.stripe)
      m.post(.836*s,.68,0,.239,.018,metal,M.metal,6)
      m.at(pose(s*.337,.786,s*.945,s*.493),()=>{
        m.post(0,0,0,.024,.094,s>0?0xc44029:0x262428,M.rubber,14)
        m.box(0,.012,.124,.044,.023,.127,0xd4a974,M.iroko)
      })
    }
    for(let i=0;i<7;i++)paño(m,0,.774+.021*i,0,1.683,.009,metal,M.metal)
    for(let i=-26;i<=26;i++)paño(m,i*.031,.838,.002,.006,.136,metal,M.metal)
    m.box(0,.914,0,1.704,.022,.023,cal,M.metal)
    m.ellipsoid(.258,.789,.832,.022,.022,.022,0xf6a838,M.plaster,8,4)
  })
  rect(u,v,1.592,2.79,.925)
}

function petanca(site,u,v){
  const {m,city,p,h,y,a}=site
  const t=h(u,v)+.071
  m.at(pose(u,t,v),()=>{
    m.box(0,-.214,0,4,.424,15,0xd8b986,M.sand)
    for(const s of [-1,1]){
      m.box(2.069*s,-.056,0,.138,.237,15.269,caoba,M.iroko)
      m.box(0,-.056,7.569*s,4,.237,.138,caoba,M.iroko)
      for(let j=-4;j<=4;j++)m.post(2.069*s,.061,j*1.777,.008,.035,metal,M.metal,6)
    }
    for(let i=0;i<28;i++){
      const q=(j,r)=>[r*Math.cos(j*TAU/28),.012,5.917+r*Math.sin(j*TAU/28)]
      m.quad(q(i,.212),q(i,.26),q(i+1,.26),q(i+1,.212),arcilla,M.stripe,undefined,UP)
    }
    m.ellipsoid(-.143,.029,-4.933,.031,.031,.031,0xf8cf45,M.plaster,6,4)
    for(const [x,z,c] of [[-.613,-4.825,metal],[.493,-5.187,0x414048],[.197,-4.382,metal],[-.186,-5.063,0x474648]]){
      m.ellipsoid(x,.051,z,.056,.056,.056,c,M.chrome,9,5)
    }
  })
  city.addStep(...p(u,v),4.278,15.278,a,y+t,(x,z)=>Math.abs(x)>2||Math.abs(z)>7.5?.061:0)
}

function parque(site){
  const {city,tree}=site
  // El borde oriental sigue la calle Mar de Alborán. El camino entre
  // el terreno de juego y el caucho sale por ambos extremos del solar.
  const suelo=[[-9.32,-20.806],[14.386,-20.806],[.754,5.357],[-5.688,16.086],[-10.722,16.086],[-9.32,12.338]]
  solado(site,suelo,0xe5d1b3,M.paving,-.045)
  ribbon(site,suelo,.193,arcilla,M.paving,-.022,true)
  const goma=[[-2.116,-16.207],[.564,-19.176],[5.982,-19.176],[8.741,-16.398],
    [6.464,-10.217],[3.776,-8.838],[.041,-8.838],[-2.116,-10.429]]
  solado(site,goma,0x4f948a,M.rubber,.008)
  solado(site,rueda(.684,-13.968,2.596,20),0x35768e,M.rubber,.026)
  solado(site,rueda(5.082,-14.359,2.131,20,2.857),0xde825d,M.rubber,.025)
  slide(site,5.468,-15.484,{turn:.166,slats:true,floor:.026})
  swings(site,.713,-13.987)
  for(const seat of city.swings.slice(-2))seat.swingPark='Niños Cantores'
  petanca(site,-6.193,-11.928)
  mesa(site,1.415,-4.524)
  panel(site,-6.133,6.382,.042,'EL PUCHE','NIÑOS CANTORES')
  pergola(site,-6.364,.493,0,1,3.669,3.307,turquesa)
  tree(-6.348,.217,'bench',.84,Math.PI)
  tree(-2.024,-5.765,'bench',.84,Math.PI*.5)
  for(const [x,z] of [[-8.827,-19.834],[10.913,-18.477],[-8.838,11.233],[4.164,-4.947]]){
    tree(x,z,'lamp',12)
  }
  arboles(site,[[-8.777,-2.613,6.181],[-8.432,5.271],[-7.623,13.553],
    [-3.272,-11.294,5.31],[-3.413,-18.716,6.41],[8.73,-19.587],[7.665,-10.787],
    [3.861,-7.366,5.476],[.171,2.016,6.477],[-2.75,7.67]],'redonda',7.31)
}

// La plaza del plano aproximado deja más espacio a ambos lados. Los
// caminos cruzan entre los jardines sin dividir el patio de los juegos.
function jardinLocal(site){
  const {tree}=site
  for(const s of [-1,1]){
    const lado=s*17.051
    senda(site,[[lado,-42.638],[lado,36.121]],3.06,crema,M.tile,-.012)
    for(const t of [-1,1]){
      const v=t<0?-28.423:26.119
      const borde=rueda(lado+7.82*s,v,5.482,18,8.971)
      isla(site,borde,0x71924f,.027)
      flores(site,[lado+4.613*s,v-4.34],[lado+4.613*s,v+4.34],t<0?0xe89c34:0xb94681)
      arboles(site,[[lado+7.225*s,v-4.584],[lado+9.611*s,v],[lado+7.225*s,v+4.584]],'jacaranda',8.364)
      tree(lado+1.733*s,v+1.34,'bench',.881,Math.PI*.5*s)
      tree(lado-1.805*s,v+2.688,'lamp',5.57)
    }
    for(let j=-4;j<=3;j++)tree(lado+s*2.774,j*9.137,'tree',6.271+Math.abs(j)*.7)
  }
  solado(site,rueda(0,24.244,8.817),0xf3dbb3,M.tile,-.026)
  for(const r of [5.386,8.487])ribbon(site,rueda(0,24.244,r),.265,turquesa,M.marble,.011,true)
  for(const s of [-1,1]){
    senda(site,[[s*8.796,24.244],[s*15.51,24.244]],2.731,crema,M.tile,-.021)
    arboles(site,[[s*7.419,32.362],[s*10.191,18.127]],'palm',8.463)
    tree(s*2.453,32.048,'bench',.881,0)
  }
  pergola(site,0,32.081,0,3,3.782,3.421,azul)
}

function pabellon(m,b,city,detail){
  const pista=b.type==='public'
  return volumen(m,b,city,crema,({i,w,base,wall})=>{
    wall()
    paño(m,0,base+.889,.039,w,2.524,turquesa)
    paño(m,0,b.height-.423,.054,w,.607,arcilla)
    const k=Math.max(1,Math.floor(w/4.178)),dx=w/k
    if(w<2.77)return
    for(let j=0;j<k;j++){
      const x=dx*(j+.5)-w*.5
      paño(m,x,b.height*.678,.061,dx*.83,pista?2.571:1.518,0x42545d,M.window)
      if(detail)m.box(x-dx*.5,b.height*.5,.087,.291,b.height+.478,.299,cal,M.plaster)
    }
    if(!detail)return
    m.box(0,b.height-.091,.071,w+.173,.198,.374,cal,M.plaster)
    if(w>16){
      m.box(.249*w,base+1.528,.116,3.371,3.433,.134,0x436969,M.metal)
      m.box(.249*w,base+3.278,.273,3.666,.128,.746,cal,M.metal)
    }
    if(i===2 && pista){
      m.box(-6.848,base+3.439,.238,10.368,1.322,.131,azul,M.metal)
      letters(m,'CEIP EL PUCHE',[-6.848,base+3.438,.327],[1,0],9.851,.868,cal)
    }
  },b.height,0xc97961)
}

export function* cantores(world){
  const {city}=world,real=city.survey
  const origen=real?[3039.25,-751.912,-.112]:[2958,-747,-.061]
  const [x,z,a]=origen,p=(u,v)=>offset(origen,u,v,a)
  if(!libre(city,...p(-6.193,-11.928),4.311,15.321,a) ||
     !libre(city,...p(3.017,-14.113),10.979,10.629,a) ||
     !libre(city,...p(-6.364,.493),4.136,3.711,a))return
  const first=city.streetProps.length
  forecourt(world,origen,parque,29,258)
  yield
  if(real){
    for(const q of [[2941,-762.5],[3029.8,-757.8]]){
      const b=parcela(city,...q,'')
      if(b)b.modelo=pabellon
    }
    for(let i=0;i<13;i++){
      const u=-18.423-7.644*i
      const [x,z]=p(u,18.691)
      if(!city.collision(x,z,.852) && !city.net.surface(x,z,.994,true)){
        city.prop('tree',x,z,a,.23,7.432+i%4).copa='extendida'
      }
    }
  }else if(city.map.source==='local'){
    forecourt(world,origen,jardinLocal,54,300)
    const m=new LandmarkMesh(),[u,v]=p(0,24.244)
    fountain(city,m,u,v,3.38,14)
    if(m.n)world.attachLandmark(u,v,m,5,251)
  }
  settleGarden(city,first)
  vistaBarrio(city,'El Puche',{key:'Cantores',description:'Parque de Niños Cantores',
    access:p(-1.875,-2.154),face:p(1.514,-13.917),pitch:.096,hour:15.118})
}
