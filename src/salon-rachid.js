import { corona } from './fachada-rachid.js'
import { sillaGabinete } from './espera-neuro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { cocinaRachid, pedidoRachid } from './pedido-rachid.js'
import { districtRooms, registerRoom } from './rooms.js'

const oro=0xffc84c,negro=0x201e24,blanco=0xfff8ea,metal=0xa9b0b3,rojo=0xdd3921
const naranja=0xf2a335,turquesa=0x8dbdce,chocolate=0x4c3227
const signos=[-1,1]

function carta(m,n){
  m.box(0,0,0,n*.578,.814,.057,negro)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*.57
    m.at(pose(u,0,.043),()=>{
      // Rollo, patatas y vaso en cada viñeta del menú.
      paño(m,.147,.081,.017,.127,.262,i%2?rojo:turquesa)
      paño(m,.147,.219,.017,.153,.022,blanco)
      paño(m,.13,.275,.017,.011,.106,rojo)
      m.at(pose(-.093,.037,.021,0,0,.371),()=>{
        m.box(0,0,0,.176,.389,.036,0xe29d4b)
        m.box(0,-.093,.015,.189,.218,.026,blanco)
        m.box(0,-.119,.032,.192,.042,.019,rojo)
        for(let j=0;j<4;j++)paño(m,0,.035+j*.034,.022,.15,.013,chocolate)
      })
      for(let j=0;j<4;j++)paño(m,.059+j*.036,-.006,.068,.025,.165+j%2*.051,oro)
      paño(m,.113,-.108,.071,.165,.151,rojo)
      letters(m,String(i+1),[-.154,-.292,.078],[1,0],.103,.162,oro,null,M.backlit)
      for(let j=0;j<2;j++)paño(m,.061,-.269-j*.051,.076,.238-j*.076,.021,blanco)
    })
  }
}

function asadores(m,r){
  const z=-r.d+.547
  // Campana metálica de pared, dos asadores y sus bandejas de recogida.
  m.box(0,.439,z-.13,2.677,.87,1.062,metal,M.metal)
  m.box(0,.903,z-.064,2.708,.072,1.149,0xd3d5d4,M.chrome)
  m.box(0,2.766,z+.12,2.983,.463,1.327,metal,M.metal)
  m.box(0,2.522,z+.12,3.051,.045,1.37,negro)
  for(const s of signos){
    const x=s*.719
    m.box(x,1.533,z-.328,.974,1.219,.138,metal,M.metal)
    for(let i=-1;i<=1;i++){
      m.box(x+i*.206,1.527,z-.245,.178,.833,.054,0x762014)
      for(let j=-2;j<=2;j++)m.box(x+i*.206,1.53+j*.171,z-.21,.139,.109,.018,0xf55c23,M.light)
    }
    for(const a of signos)m.box(x+a*.437,1.539,z-.112,.121,1.216,.581,metal,M.metal)
    m.box(x,2.127,z-.077,.989,.15,.666,metal,M.chrome)
    m.box(x,1.014,z-.077,.981,.095,.688,metal,M.metal)
    m.post(x,1.063,z,.024,.319,negro,M.metal,18)
    for(let k=0;k<4;k++)
      m.tube([x+s*.431,1.296+k*.169,z+.174],[x+s*.431,1.296+k*.169,z+.205],.033,.033,k===3?rojo:negro,M.metal,7)
    for(let i=0;i<8;i++)m.box(s*(.087+i*.181),2.544,z+.797,.057,.092,.024,0x687179,M.metal)
  }
  m.at(pose(-r.w+.08,2.215,-r.d+1.898,-Math.PI/2),()=>carta(m,5))
  r.person(-1.811,-1.671,Math.PI-.387,1)
  cocinaRachid(m,r)
}

function nevera(m,x,z){
  m.box(x,1.049,z,.937,2.107,.712,negro,M.metal)
  paño(m,x,1.934,z+.367,.843,.242,rojo)
  letters(m,'FRÍO',[x,1.921,z+.376],[1,0],.549,.192,blanco,null,M.backlit)
  for(let i=0;i<5;i++){
    const y=.172+i*.325
    m.box(x,y,z+.396,.866,.029,.183,blanco,M.metal)
    for(let k=-2;k<=2;k++){
      const u=x+k*.162
      m.post(u,y+.02,z+.397,.241,.067,[rojo,0x54a752,oro,0x3575c1][(i+2*k+4)%4],M.metal,7)
      m.post(u,y+.256,z+.397,.016,.063,metal,M.chrome,7)
      paño(m,u,y+.152,z+.469,.098,.053,blanco)
    }
  }
}

function barra(m,r,vega){
  const piedra=vega?0xe2d6c3:0xad8371
  const w=r.w*2
  r.block(0,-.29,w,1.313,1.077)
  m.box(0,.485,-.287,w,.984,1.151,vega?negro:piedra,vega?M.metal:M.marble)
  m.box(0,1.015,-.288,w,.124,1.31,piedra,M.marble)
  m.box(0,.143,.304,w,.103,.038,metal,M.metal)
  m.box(0,.899,.3,w,.034,.045,oro,M.metal)
  for(const s of signos){
    const u=s*.86
    paño(m,u,.717,.318,1.284,.284,negro)
    letters(m,s<0?'POLLO':'TERNERA',[u,.727,.326],[1,0],.984,.213,oro,null,M.backlit)
    paño(m,u,.451,.318,1.284,.217,s<0?blanco:rojo)
    letters(m,s<0?'YOGUR':'PICANTE',[u,.451,.326],[1,0],1.162,.184,s<0?negro:blanco)
    // Se leen también desde el lado del cliente y en primera persona.
    m.at(pose(u,1.188,.141,0,-.443),()=>{
      m.box(0,0,0,.578,.234,.042,negro)
      letters(m,s<0?'POLLO':'TERNERA',[0,.046,.026],[1,0],.499,.103,oro,null,M.backlit)
      letters(m,s<0?'YOGUR':'PICANTE',[0,-.051,.026],[1,0],.443,.089,blanco)
    })
  }
  // Tomate, lechuga y lombarda bajo la vitrina, caja al otro lado.
  for(let i=0;i<3;i++){
    const x=1.575+i*.383
    m.box(x,1.132,-.208,.369,.101,.462,metal,M.metal)
    const col=[rojo,0x84b142,0x953261][i]
    for(let j=0;j<7;j++)m.ellipsoid(x+Math.sin(j)*.093,1.209,-.207+Math.cos(j*2.9)*.113,.069,.038,.071,col,M.plaster,6,3)
  }
  for(const x of [1.341,2.611])m.box(x,1.263,.113,.038,.398,.041,metal,M.metal)
  m.box(1.979,1.482,-.16,1.321,.041,.641,metal,M.metal)
  m.box(-1.827,1.166,-.168,.614,.169,.397,negro)
  m.box(-1.819,1.421,-.18,.063,.425,.073,metal,M.metal)
  m.box(-1.817,1.583,-.183,.547,.327,.055,negro)
  paño(m,-1.815,1.582,-.151,.474,.261,0x295241)
  letters(m,'RACHID',[-1.819,1.584,-.143],[1,0],.422,.135,oro,null,M.backlit)
  for(let i=-1;i<=1;i++)m.post(-2.427+i*.114,1.078,-.203,.241,.037,blanco,M.plaster,9,.051)
}

function mesa(m,r,x,z){
  m.post(x,.008,z,.029,.268,negro,M.metal,12)
  m.post(x,.037,z,.713,.045,negro,M.metal,8)
  m.box(x,.757,z,.891,.065,.771,0xcc9553,M.iroko)
  r.block(x,z,.891,.771,.791)
  for(const s of signos)sillaGabinete(m,r,x,z+s*.687,s<0?0:Math.PI,negro)
  m.box(x,.875,z,.183,.171,.112,metal,M.metal)
  m.box(x,.958,z,.134,.072,.037,blanco)
}

function comedor(m,r,techo,suelo,luz){
  const {w,d,h,vega}=r,azulejo=vega?0x272327:turquesa
  m.floor(0,0,0,w*2,d*2,vega?0xada599:0xdbcab7,M.tile,[0,0,w*.45,d*.45])
  techo.box(0,h+.075,0,w*2+.24,.15,d*2+.24,blanco,M.plaster)
  for(const s of signos){
    techo.box((w+.063)*s,h/2,0,.126,h+.02,d*2+.042,vega?negro:s<0?naranja:blanco,M.plaster)
    techo.box(0,h/2,(d+.059)*s,w*2+.244,h+.02,.118,s<0?azulejo:blanco,M.plaster)
    for(const z of [-2.317,-.393,1.534,3.296]){
      const x=s*w*.561
      if(vega)techo.box(x,h-.039,z,.777,.066,.147,blanco,M.lamp)
      else techo.post(x,h-.037,z,.048,.118,blanco,M.lamp,10)
    }
    m.box(s*(w-.041),.13,0,.081,.253,d*2,negro,M.metal)
  }
  for(let i=0;i<5;i++)paño(m,0,i*.541+.436,-d+.011,w*2,.021,vega?0x555160:blanco)
  for(let i=-5;i<=5;i++)paño(m,i*w/5.5,h*.5,-d+.014,.013,h,vega?0x555160:blanco)
  m.at(pose(0,0,d-.046,Math.PI),()=>{
    for(const s of signos){
      const x=s*w*.623
      m.box(x,1.445,0,w*.626,2.792,.062,negro)
      paño(m,x,1.433,.034,w*.602,2.677,0x84abb6,M.window)
      paño(m,x,1.439,.042,w*.624,.396,negro)
      letters(m,'EL GRAN KEBAB RACHID',[x,1.436,.048],[1,0],w*.537,.175,oro)
    }
    m.box(0,1.192,0,1.517,2.424,.063,negro)
    paño(m,0,1.188,.036,1.392,2.303,0x83a4b3,M.window)
    m.box(-.407,1.178,.106,.043,.753,.097,metal,M.metal)
    paño(m,0,2.633,.04,.883,.254,0x1e7458)
    letters(m,'SALIDA',[0,2.635,.044],[1,0],.824,.214,blanco)
  })
  if(vega)corona(m,2.067,2.056,-d+.054)
  nevera(m,w-.594,-d+.596)
  asadores(m,r)
  barra(m,r,vega)
  mesa(m,r,w-.742,d-.82-(vega?1.304:.919))
  if(vega)mesa(m,r,-w+.742,2.641)
  else m.at(pose(-w+.056,2.21,2.441,-Math.PI/2),()=>carta(m,4))
  for(const q of r.obstacles)if(q.h<2)
    luz.at(pose(q.u,.006,q.v,q.angle),()=>luz.shade(0,0,0,3.54*q.w+.16,3.54*q.d+.16,.5))
}

export function salonRachid(city,v,yaw,vega,distancia){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const w=vega?4.052:3.102,d=vega?4.812:4.063
  const origen=offset(access,0,-d-distancia,yaw)
  const id=vega?districtRooms.rachidVega:districtRooms.rachid
  const titulo=vega?'El Gran Kebab Rachid 2':'El Gran Kebab Rachid'
  const calle=vega?'Árbol de la Seda':'Paterna del Río'
  const clave=vega?'KebabVega':'KebabRachid'
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.126,{
    name:titulo,title:titulo,label:titulo+' · '+calle,
    aliases:'Rachid kebab dürüm salsa yogur pedido pollo ternera '+calle+(vega?' La Goleta Vega de Acá':' El Zapillo'),
    w,d,h:3.144,vega,carAccess,streetWalk,continueOnFoot,
    doors:[[0,d+distancia,2.432]],exitDistance:0,exit:[0,d-.247],
    entry:[-.176,d-.823,.046,.094],exitAt:(x,z)=>Math.abs(x)<1.102 && z>d-1.225?0:null,
    exitLabels:['Salir a '+calle],draw:comedor,glazed:true,reach:.548,
    arrivals:{[clave]:[-.591,1.241,.204,.137]},
    hint:'Pide en la barra. A la izquierda, pollo. A la derecha, ternera. Después elige la salsa.',
    ...pedidoRachid
  })
}
