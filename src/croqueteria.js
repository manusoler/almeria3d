import { cata, emplatar } from './croquetas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=3.022,d=4.212,h=3.175
const rosa=0xf5b6a1,caoba=0x663223,rojo=0xbe2921,teja=0x913428,oro=0xe6a24a
const negro=0x211c23,laton=0xb9864a,cal=0xffebce,pizarra=0x383238
const signos=[-1,1]
const texto=(m,s,x,y,z,w,h,color=cal)=>letters(m,s,[x,y,z],[1,0],w,h,color,null,M.backlit)

function mesas(m,r){
  for(const s of signos)for(let k=0;k<2;k++){
    const u=s*2.016,v=.938+1.995*k
    r.block(u,v,.924,.707,1.016)
    m.post(u,.012,v,.942,.072,negro,M.metal)
    m.post(u,.012,v,.044,.257,negro,M.metal,10)
    m.box(u,.95,v,.924,.123,.707,negro,M.iroko)
    m.box(u,1.014,v,.919,.024,.702,caoba,M.marble)
    for(let i=0;i<32;i++){
      const c=[rojo,oro,rosa,0x498978][(i+(i>>4))%4]
      const x=u-s*.461,z=v+((i%16)-7.5)*.043
      m.tube([x,.931+(i>>4)*.048,z],[x-s*.004,.931+(i>>4)*.048,z],.017,.017,c,M.paint,6)
    }
    const a=u+s*.264
    m.box(a,1.117,v,.118,.185,.217,rojo,M.metal)
    m.box(a,1.211,v,.103,.015,.201,cal)
    for(const z of [-.106,.094]){
      m.post(a-s*.148,1.026,v+z,.071,.036,negro,M.paint)
      m.post(a-s*.148,1.097,v+z,.137,.009,laton,M.metal)
    }
    for(const b of signos){
      const z=v+b*.544
      r.block(u,z,.436,.432,.722)
      m.box(u,.69,z,.427,.057,.414,negro,M.iroko)
      for(const i of signos)for(const j of signos)
        m.box(u+.168*i,.347,z+.162*j,.04,.682,.04,caoba,M.iroko)
      m.box(u,.248,z,.377,.041,.046,caoba,M.iroko)
    }
  }
}

function vinilos(m,s){
  m.at(pose(s*(w-.013),0,0,s*Math.PI/2),()=>{
    for(let j=0;j<3;j++){
      const x=(j-1)*1.664+1.056*s
      if(j===1 && s>0){
        for(const [z,a,c] of [[.023,.622,laton],[.048,.593,negro],[.067,.547,0x85939b]])
          m.tube([x,1.91,z],[x,1.91,z+.021],a,a,c,c===laton?M.metal:c===negro?M.iroko:M.chrome,28)
        for(let i=0;i<16;i++){
          const a=i/16*TAU
          m.post(x+.581*Math.cos(a),1.898+.581*Math.sin(a),.081,.032,.016,oro,M.metal,6)
        }
        continue
      }
      const c=signos[j%2]===s
      m.box(x,1.882,.03,1.123,.867,.055,negro,M.iroko)
      paño(m,x,1.882,.061,1.063,.815,laton)
      paño(m,x,1.882,.064,1.014,.772,cal)
      paño(m,x,1.882,.068,.922,.674,c?teja:negro)
      for(const [z,a,b] of [[.07,.221,negro],[.077,.193,0x554341],[.084,.092,c?rojo:oro],[.09,.025,cal]])
        m.tube([x-.135,1.887,z],[x-.135,1.887,z+.005],a,a,b,M.paint,18)
      for(let k=0;k<4;k++)paño(m,x+.246,2.035-k*.079,.073,.267-k*.027,.019,k?cal:oro)
    }
    for(let j=0;j<2;j++){
      const x=(j-.5)*1.664+1.056*s
      m.box(x,1.969,.112,.076,.326,.219,laton,M.metal)
      m.ellipsoid(x,2.112,.225,.117,.127,.117,cal,M.lamp,10,6)
    }
  })
}

function barra(m,r){
  // La fuente llega desde la mitad posterior de la encimera. El hueco
  // central queda libre tanto para la bandeja como para el tenedor.
  r.block(0,-.504,4.421,1.085,1.094)
  for(const s of signos){
    r.block(s*2.611,-2.16,.821,4.33,1.276)
    m.box(s*2.623,.631,-2.16,.84,1.259,4.318,rojo,M.iroko)
    m.box(s*2.623,1.27,-2.16,.85,.063,4.318,negro,M.marble)
  }
  m.box(0,.509,-.52,4.42,1.013,.938,caoba,M.iroko)
  for(let k=-13;k<=13;k++)m.box(k*.161,.538,-.049,.149,.903,.08,teja,M.iroko)
  m.box(0,1.046,-.504,4.421,.092,1.085,0x9b6b50,M.iroko)
  m.box(0,1.063,.042,4.418,.018,.02,oro,M.lamp)
  m.at(pose(-.382,1.095,-.333,-.19),()=>{
    m.box(0,0,0,.199,.004,.237,0xb72d27,M.cloth)
    m.box(-.023,.004,0,.149,.004,.234,0xda3227,M.cloth)
    m.box(.044,.008,.003,.004,.003,.223,cal)
  })
  for(const s of signos){
    const u=s*1.711
    m.box(u,1.243,-.481,.868,.308,.482,negro,M.iroko)
    for(let k=-2;k<=2;k++){
      const x=u+k*.151
      m.post(x,1.39,-.382,.216,.047,cal,M.porcelain,10,.072)
      m.post(x,1.602,-.382,.009,.067,rojo,M.paint,10)
    }
  }
  m.box(0,1.253,-d+.156,4.681,2.536,.351,negro,M.iroko)
  for(let k=0;k<3;k++){
    const y=.897+k*.442
    m.box(0,y,-d+.311,4.715,.045,.434,caoba,M.iroko)
    m.box(0,y-.024,-d+.521,4.595,.017,.024,oro,M.lamp)
    for(let j=-10;j<=10;j++){
      if(k && Math.abs(j)<5)continue
      const x=.212*j,z=-d+.423,c=[teja,0x28684c,0x86401e,0x44698e][(j+13+k)%4]
      m.post(x,y+.025,z,.234,.067,c,M.glass,8)
      m.post(x,y+.113,z,.073,.068,cal,M.paint,8)
      m.post(x,y+.259,z,.079,.064,c,M.glass,8,.021)
      m.post(x,y+.335,z,.06,.021,c,M.metal,8)
    }
  }
  paño(m,0,1.911,-d+.546,1.951,1.047,pizarra)
  texto(m,'LA MALA',0,2.177,-d+.55,1.523,.295,0xff483a)
  for(const [j,t] of ['RABO DE TORO','CABRALES','TRUFA'].entries())
    texto(m,t,0,1.922-.197*j,-d+.552,1.214,.157)
  r.person(-1.338,-1.639,Math.PI+.23,7)
  emplatar(r)
}

function comedor(m,r,techo){
  m.floor(0,0,0,2*w,2*d,0x9d6949,M.iroko)
  techo.box(0,h+.052,0,2*w,.111,2*d,negro,M.metal)
  for(let k=-4;k<=4;k++)techo.box(0,h-.039,k*.934,2*w,.07,.043,pizarra,M.metal)
  for(let k=-3;k<=3;k++)techo.box(k*.866,h-.039,0,.044,.07,2*d,pizarra,M.metal)
  for(const s of signos){
    techo.box(0,h*.5,s*(d+.048),2*w,h,.1,s>0?negro:rojo,M.plaster)
    techo.box(s*(w+.048),h*.5,0,.1,h,2*d,rosa,M.plaster)
    m.box(s*(w-.019),.368,0,.041,.734,2*d,teja,M.iroko)
    m.box(s*(w-.043),.761,0,.086,.057,2*d,negro,M.iroko)
    vinilos(m,s)
    for(const z of [-1.77,1.046,2.919]){
      const x=s*1.454,y=z<0?2.283:2.435
      m.post(x,y,z,h-y,.011,negro,M.metal)
      m.ellipsoid(x,y,z,.177,.196,.177,0xf33b28,M.lamp,12,8)
      for(const k of [-2,-1,0,1,2]){
        const a=.179-.009*k*k
        m.post(x,y+k*.051,z,.01,a,teja,M.iroko,12)
      }
      m.post(x,y-.209,z,.02,.081,oro,M.lamp,12)
    }
    m.box(s*2.506,1.563,-.228,.211,3.124,.341,rojo,M.iroko)
    r.block(s*2.506,-.228,.214,.345)
  }
  m.at(pose(0,0,d-.048,Math.PI),()=>{
    paño(m,0,1.168,.017,1.454,2.348,0x5d8596,M.window)
    for(const s of signos){
      paño(m,s*1.854,1.424,.023,1.913,1.841,0x6a918f,M.window)
      paño(m,s*1.854,1.378,.031,1.915,.357,rojo)
      texto(m,'LA MALA',s*1.854,1.386,.038,1.424,.292)
    }
    m.box(.571,.991,.087,.054,.662,.135,laton,M.metal)
    texto(m,'SALIDA',0,2.586,.029,1.046,.224)
  })
  mesas(m,r)
  barra(m,r)
}

export function croqueteria(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,0,-d-.92,yaw),id=districtRooms.mala
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.081,{
    name:'La Mala Original',title:'La Mala Original',label:'La Mala · Gabriel Callejón, 10',
    w,d,h,draw:comedor,carAccess,streetWalk,continueOnFoot,
    aliases:'Centro croquetería tapas La Mala Original Gabriel Callejón 10',
    doors:[[0,d+.92,2.114]],exitDistance:0,exitLabels:['Salir a Gabriel Callejón'],
    entry:[.112,d-.817,-.027,.049],exit:[0,d-.224],exitAt:(x,z)=>Math.abs(x)<.994 && z>d-1.144?0:null,
    hint:'Acércate al centro de la barra para pedir una pizarra de croquetas.',
    arrivals:{Croquetas:[0,.895,0,.236]},startAt:'Croquetas',
    ...cata
  })
}
