import { salaDeportiva } from './deporte-sala.js'
import { futbolin } from './futbolin.js'
import { mesaRock } from './futbolin-fisica.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { montarMesa } from './mesa-futbolin.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=2.22,d=4.934,h=3.325
const caoba=0x663827,negro=0x241e24,blanco=0xf9eed6,sol=0xffbc53,coral=0xd7362b

function instrumentos(m){
  for(const s of [-1,1]){
    const madera=s>0?coral:negro
    m.at(pose(0,2.038,-d+.105+s*.043,0,0,s*.967),()=>{
      const redondo=(x,y,r,c)=>m.tube([x,y,.001],[x,y,.021],r,r,c,M.paint,18)
      m.box(0,.307,0,.139,.987,.026,madera,M.iroko)
      m.box(.029,.785,.013,.196,.231,.031,madera,M.iroko)
      redondo(0,-.655,.307,madera)
      redondo(.016,-.442,.263,madera)
      redondo(-.094,-.334,.184,madera)
      m.box(.026,-.451,.031,.173,.238,.012,blanco,M.paint)
      m.box(.014,-.599,.036,.189,.054,.018,negro,M.metal)
      for(let j=-1;j<=1;j++){
        m.box(j*.043,.051,.041,.013,1.363,.009,0xd7b782,M.metal)
        m.box(-.126,j*.056+.777,.021,.129,.031,.024,negro,M.metal)
      }
    })
  }
}

function fondo(m,r){
  // Friso de madera y una colección de carteles dibujados para el juego.
  m.box(0,h/2,-d-.084,2*w,h,.166,0xe5ca9d,M.plaster)
  m.box(0,.612,-d+.021,2*w,1.224,.073,caoba,M.iroko)
  m.box(0,1.259,-d+.064,2*w,.083,.162,negro,M.iroko)
  instrumentos(m)
  m.box(0,2.963,-d+.053,2.558,.472,.126,negro,M.metal)
  letters(m,'PSYCHEDELIC',[0,2.965,-d+.123],[1,0],2.322,.348,blanco,null,M.backlit)
  for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=s*(1.215+i*.372),y=1.529+j*.467
    const color=[0x773138,0xd1a755,0xb03c36,0x296f76,0x212629][(i+j*2+s+2)%5]
    m.at(pose(x,y,-d+.027,0,0,.093*Math.sin(i*s+7*j)),()=>{
      paño(m,0,0,.007,.337,.427,color,M.paint)
      paño(m,0,.144,.012,.287,.054,blanco,M.paint)
      m.tube([0,-.046,.014],[0,-.046,.02],.113,.113,negro,M.paint,10)
      m.tube([0,-.046,.021],[0,-.046,.027],.036,.036,blanco,M.paint,7)
    })
  }
  for(const s of [-1,1]){
    m.box(s*(w+.062),h/2,0,.127,h,d*2,0xcfa77a,M.brick)
    m.box(s*(w-.027),.57,0,.075,1.137,d*2,caoba,M.iroko)
    m.box(s*(w-.061),1.166,0,.141,.064,d*2,negro,M.iroko)
    m.box(s*(w-.076),2.831,0,.119,.052,d*2,s<0?0xc62122:sol,M.lamp)
  }
  // Banco bajo al lado de los pósteres.
  r.block(0,-4.43,4.031,.733,1.1)
  m.box(0,.243,-4.451,4.043,.416,.692,caoba,M.iroko)
  for(const x of [-1.493,-.496,.496,1.493]){
    m.box(x,.467,-4.442,.969,.123,.719,0x7d1e2d,M.leather)
    m.box(x,.764,-4.698,.969,.567,.183,0x7d1e2d,M.leather)
  }
}

function barra(m,r){
  r.block(1.412,1.807,.817,3.911,1.197)
  m.box(1.414,.535,1.807,.715,1.07,3.897,caoba,M.iroko)
  m.box(1.398,1.091,1.807,.839,.09,3.993,negro,M.marble)
  m.box(.999,.988,1.807,.088,.034,3.882,sol,M.lamp)
  for(let i=0;i<3;i++){
    const y=1.368+i*.411
    m.box(2.044,y,1.776,.267,.042,3.761,negro,M.iroko)
    for(let j=0;j<17;j++){
      const z=.106+.211*j
      const color=[0x416f4a,0x7b3934,0xb36a24,0x2d6871][(j+3*i)%4]
      m.post(2.021,y+.022,z,.17,.052,color,M.glass,7)
      m.post(2.021,y+.063,z,.077,.055,blanco,M.paint,7)
      m.post(2.021,y+.19,z,.069+.021*(j%3),.023,color,M.glass,7)
    }
  }
  for(const z of [.621,1.823,3.032]){
    const x=.437
    r.block(x,z,.414,.414,.816)
    m.post(x,0,z,.075,.233,negro,M.metal,10)
    m.post(x,.063,z,.671,.045,negro,M.chrome,8)
    m.post(x,.704,z,.094,.206,coral,M.leather,12)
  }
  r.person(-1.712,2.643,1.118,6)
  r.person(-1.477,1.635,-2.974,3)
}

function pub(m,r,techo){
  m.floor(0,0,0,w*2,d*2,0x856046,M.tile,[0,0,w*.5,d*.5])
  techo.box(0,h+.062,0,2*w+.2,.128,2*d+.2,negro,M.plaster)
  techo.box(0,h/2,d+.086,w*2,h,.176,caoba,M.brick)
  techo.box(0,1.25,d-.074,1.871,2.57,.14,negro,M.metal)
  for(const s of [-1,1])techo.box(s*.431,1.213,d-.157,.818,2.407,.062,coral,M.iroko)
  letters(m,'SALIDA',[0,2.72,d-.084],[-1,0],1.076,.267,blanco,null,M.backlit)
  for(const z of [-3.483,-.451,2.818]){
    techo.box(0,h-.107,z,w*2,.24,.187,negro,M.metal)
    for(const s of [-1,1]){
      const x=s*1.229
      m.post(x,h-.63,z,.537,.015,negro,M.metal,6)
      m.post(x,h-.708,z,.23,.222,coral,M.metal,12,.052)
      m.post(x,h-.722,z,.039,.187,sol,M.lamp,12)
    }
  }
  fondo(m,r)
  barra(m,r)
  montarMesa(m,r)
}

export function salaRock(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,0,-d-.887,yaw),id=districtRooms.psychedelic
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.056,{
    name:'Psychedelic Rock Bar',title:'Psychedelic Rock Bar',label:'Psychedelic · Séneca, 7',
    aliases:'Centro pubs Cuatro Calles futbolín rock Séneca',w,d,h,draw:pub,
    carAccess,streetWalk,continueOnFoot,doors:[[0,d+.887,1.673]],exitDistance:0,
    entry:[-.241,4.116,-.021,.038],exit:[0,d-.279],exitAt:(x,z)=>Math.abs(x)<.853 && z>d-.946?0:null,
    exitLabels:['Salir a Séneca'],hint:'Busca el futbolín rojo junto a las guitarras y acércate por la izquierda.',
    arrivals:{Futbolin:[...mesaRock.acceso.slice(0,2),Math.PI/2,.424]},startAt:'Futbolin',
    ...salaDeportiva(futbolin)
  })
}
