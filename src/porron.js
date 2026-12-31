import { altoCentro, distanciaTiro, puestoDardos } from './dardos-tiro.js'
import { dardos } from './dardos.js'
import { montarDiana } from './diana.js'
import { salaDeportiva } from './deporte-sala.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=3.192,d=4.147,h=3.236
const negro=0x251d25,acero=0x827a76,oro=0xeaa75b,rojo=0xb22d31,grana=0x75212c
const caoba=0x6a362d,cal=0xf5dfb6,turquesa=0x44cbb8
const texto=(m,s,x,y,z,w,h,color=cal)=>letters(m,s,[x,y,z],[1,0],w,h,color,null,M.backlit)

function maquina(m,r){
  const {u,v}=puestoDardos
  r.block(u,v-.119,1.202,.556,2.658)
  m.at(pose(u,0,v),()=>{
    m.box(0,1.303,-.192,1.147,2.604,.284,negro,M.metal)
    for(const s of [-1,1]){
      m.box(s*.537,1.335,-.057,.115,2.652,.266,rojo,M.paint)
      m.box(s*.535,1.705,.081,.034,1.167,.018,turquesa,M.lamp)
      m.box(s*.495,.463,.038,.045,.821,.04,oro,M.metal)
    }
    m.box(0,.485,-.014,.982,.965,.119,caoba,M.iroko)
    m.box(0,1.041,.039,1.176,.175,.239,negro,M.metal)
    m.box(0,1.129,.032,1.179,.035,.224,acero,M.metal)
    for(const x of [-.32,-.21,.21,.32])
      m.post(x,1.144,.078,.018,.036,x<0?rojo:turquesa,M.lamp,9)
    m.box(0,2.457,-.037,1.057,.256,.238,grana,M.metal)
    texto(m,'DARDOS',0,2.467,.088,.901,.196)
    m.box(0,2.323,.022,.931,.036,.159,cal,M.lamp)
    m.tube([0,altoCentro,-.062],[0,altoCentro,-.044],.447,.447,grana,M.leather,48)
    m.tube([0,altoCentro,-.043],[0,altoCentro,-.042],.402,.402,negro,M.rubber,48)
    for(let i=0;i<3;i++){
      const y=.476
      m.at(pose((i-1)*.172,y,.055,0,0,(1-i)*.37),()=>{
        m.box(0,-.013,0,.017,.452,.009,cal,M.paint)
        m.quad([0,.253,0],[-.059,.179,0],[0,.055,0],[.059,.179,0],oro,M.paint)
      })
    }
    m.box(0,.006,1.484,1.137,.017,2.533,0x243336,M.rubber)
    m.box(0,.018,distanciaTiro-.013,.919,.024,.026,turquesa,M.lamp)
    for(const s of [-1,1])for(let i=0;i<6;i++)
      m.box(s*.543,.016,.438+.351*i,.045,.006,.173,oro,M.paint)
  })
  montarDiana(m,r)
}

function botellero(m,r){
  r.block(2.999,-.653,.384,5.759,2.593)
  r.block(1.512,-.691,.728,5.549,1.164)
  m.box(1.519,.536,-.691,.627,1.072,5.391,caoba,M.iroko)
  m.box(1.512,1.094,-.691,.727,.128,5.538,0x382627,M.marble)
  m.box(1.168,1.02,-.691,.054,.043,5.463,oro,M.lamp)
  for(let i=-5;i<=5;i++)m.box(1.193,.472,-.691+i*.493,.066,.94,.045,negro,M.iroko)
  m.box(3.094,1.234,-.658,.246,2.466,5.704,negro,M.iroko)
  for(let k=0;k<3;k++){
    const y=1.114+k*.473
    m.box(3.041,y,-.687,.351,.069,5.554,caoba,M.iroko)
    m.box(2.862,y,-.687,.019,.027,5.507,oro,M.lamp)
    for(let i=-10;i<=10;i++){
      const z=-.68+i*.251
      if(Math.abs(i)<4 && k)continue
      const color=[0x287565,0x882c33,0xcb8d3c,0x597c86][(i+12+k)%4]
      m.post(2.983,y+.035,z,.226,.069,color,M.glass,8)
      m.post(2.983,y+.087,z,.092,.071,cal,M.paint,8)
      m.post(2.983,y+.262,z,.085,.057,color,M.glass,8,.026)
    }
  }
  m.at(pose(2.854,0,-.691,Math.PI/2),()=>{
    paño(m,0,1.965,.007,1.726,.691,grana,M.plaster)
    texto(m,'REAL 67',0,1.964,.014,1.513,.339)
  })
  for(const z of [-2.397,-.614,1.193]){
    r.block(.711,z,.431,.431,.822)
    m.post(.711,.012,z,.078,.211,acero,M.chrome,10)
    m.post(.711,.036,z,.715,.043,acero,M.metal)
    m.post(.711,.716,z,.114,.216,grana,M.leather,12)
    m.post(1.429,1.158,z,.014,.115,cal,M.paint,10)
    m.post(1.429,1.173,z,.157,.056,0x42796a,M.glass,10,.072)
  }
  r.person(2.306,-1.521,-1.65,7)
}

function banco(m,r){
  const x=-2.793
  r.block(x,1.01,.706,4.876,1.229)
  m.box(x,.237,1.01,.655,.452,4.864,caoba,M.iroko)
  for(let i=0;i<6;i++){
    const z=1.01+(i-2.5)*.81
    m.box(x,.469,z,.687,.135,.792,grana,M.leather)
    m.box(x-.258,.825,z,.167,.738,.792,grana,M.leather)
  }
  for(const z of [.021,2.28]){
    r.block(-1.967,z,.651,.723,.797)
    m.post(-1.967,.009,z,.761,.049,negro,M.metal,7)
    m.box(-1.967,.738,z,.632,.07,.718,caoba,M.iroko)
    for(const s of [-1,1])m.post(-1.997,.779,z+s*.181,.116,.061,0x639f9a,M.glass,9)
  }
  r.person(-1.224,2.864,.947,3)
  r.person(-.595,2.308,-2.131,9)
}

function sala(m,r,techo){
  m.floor(0,0,0,2*w,2*d,0x553836,M.tile,[0,0,w*1.6,d*1.6])
  techo.box(0,h+.074,0,w*2,.154,d*2,0xdbceb6,M.plaster)
  techo.box(0,h/2,d+.081,w*2,h,.164,rojo,M.brick)
  techo.box(0,1.196,d-.062,1.921,2.397,.127,negro,M.metal)
  texto(m,'EL PORRÓN',0,2.783,-d+.031,2.655,.392)
  m.box(0,h/2,-d-.073,2*w,h,.15,rojo,M.plaster)
  for(const s of [-1,1]){
    m.box(s*.449,1.134,d-.134,.859,2.27,.048,caoba,M.iroko)
    m.box(s*(w+.062),h/2,0,.135,h,d*2,rojo,M.plaster)
    m.box(s*(w-.027),.531,0,.077,1.072,d*2,caoba,M.iroko)
    for(const y of [1.071,2.867])m.box(s*(w-.059),y,0,.106,.08,2*d,negro,M.metal)
    for(const z of [-2.227,.351,2.759]){
      const x=s*1.423
      m.post(x,h-.537,z,.539,.019,negro,M.metal)
      m.post(x,h-.607,z,.221,.245,0xae291b,M.metal,14,.066)
      m.post(x,h-.617,z,.021,.206,cal,M.lamp,14)
    }
  }
  for(let i=-3;i<=3;i++)techo.box(0,h-.021,1.108*i,2*w,.042,.053,negro,M.metal)
  for(let i=-2;i<=2;i++)techo.box(1.109*i,h-.019,0,.053,.041,2*d,negro,M.metal)
  letters(m,'SALIDA',[0,2.57,d-.046],[-1,0],1.142,.237,cal,null,M.backlit)
  m.at(pose(-w+.049,0,0,-Math.PI/2),()=>{
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.275
      paño(m,x,1.97,.018,.936,1.114,negro,M.metal)
      paño(m,x,1.97,.025,.828,1.016,i%2?grana:0x295152,M.paint)
      const n=[20,5,12,9,14,11][i]
      texto(m,String(n),x,2.085,.032,.58,.536)
      texto(m,i%2?'DOBLE':'TRIPLE',x,1.677,.032,.687,.127,oro)
    }
  })
  banco(m,r)
  botellero(m,r)
  maquina(m,r)
}

export function salaPorron(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,0,-d-.788,yaw),id=districtRooms.porron
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.064,{
    name:'El Porrón',title:'El Porrón',label:'El Porrón · Real, 67',w,d,h,draw:sala,
    aliases:'Centro pubs Porrón Cuatro Calles diana dardos',carAccess,streetWalk,continueOnFoot,
    doors:[[0,d+.788,2.031]],exitDistance:0,exitLabels:['Salir a la calle Real'],
    entry:[.163,3.396,-.077,.038],exit:[0,d-.233],exitAt:(x,z)=>Math.abs(x)<.964 && z>d-.906?0:null,
    hint:'Pasa junto a los taburetes de la barra y pisa la raya verde frente a la diana.',
    arrivals:{Dardos:[...puestoDardos.acceso.slice(0,2),0,-.029]},startAt:'Dardos',
    ...salaDeportiva(dardos)
  })
}
