import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const oak=0x9d5429,wood=0x64361f,iron=0x323336,brass=0xe6a143
const canvas=0xe8cda3,slate=0x244643,cream=0xffefcf,water=0x76d9d4
const travel=1.264,inertia=.708,stations=2.335,axis=-3.284,winch=-.627

// La compuerta lleva velocidad constante. La muela, solidaria con su
// rodezno, se aproxima a la velocidad que permite el caudal. Integramos
// el giro en cada tramo lineal, incluso si se invierte el volante a medias.
function integrate(s,dt,rate){
  const k=-Math.expm1(-dt/inertia)
  const dv=(s.flow-s.speed)*k+rate*(dt-inertia*k)
  s.runTime+=(s.flow+rate*dt*.5)*dt-inertia*dv
  s.speed+=dv
  s.flow+=rate*dt
}
export const millDrive={
  mill:{rpm:39.48},
  start(time=0){return {open:true,flow:1,speed:1,runTime:time}},
  advanceMotion(s,dt){
    const target=s.open?1:0,remaining=Math.abs(target-s.flow)*travel
    if(remaining>0)integrate(s,Math.min(dt,remaining),(s.open?1:-1)/travel)
    if(dt>=remaining){
      s.flow=target
      integrate(s,dt-remaining,0)
      if(Math.abs(target-s.speed)<.00001){
        s.runTime+=(s.speed-target)*inertia
        s.speed=target
      }
    }
  },
  action(s,x,z){
    if(z>winch-.45 && Math.hypot(x,z-winch)<1.933)return s.open?'Cerrar compuerta':'Abrir compuerta'
  },
  operate(s){
    s.open=!s.open
    return s.open?'Entra agua · Arrancan las muelas':'Se corta el agua · Las muelas van frenando'
  }
}

function mobile(r,x,y,z,draw,move){
  const mesh=new Mesh(512)
  draw(mesh)
  const [u,v]=r.point(x,z)
  r.mobiles.push({mesh,motion(time,state=millDrive.start(time)){
    return move(state,u,r.y+y,v,r.yaw,time)
  }})
}

function shaft(m,s){
  m.post(0,.176,0,1.482,.114,wood,M.iroko,10)
  m.post(0,.31,0,.419,.247,oak,M.iroko,14)
  for(const y of [.341,.649,.951])m.post(0,y,0,.061,y>.9?.131:.257,iron,M.metal,14)
  for(let i=0;i<16;i++)m.at(pose(0,.536,0,i*TAU/16),()=>{
    // Los álabes forman cucharas curvas alrededor del eje vertical.
    m.box(.447,0,0,.494,.136,.096,oak,M.iroko)
    const p=(j,y)=>[.585+.13*j,y,.208*(j/4)**2-.032]
    for(let j=0;j<4;j++){
      m.quad(p(j,-.137),p(j+1,-.137),p(j+1,.136),p(j,.136),j%2?0xc48242:0xc07437,M.iroko)
      m.quad(p(j,-.137),p(j+1,-.137),[.715+j*.13,-.138,-.156],[.585+j*.13,-.138,-.156],wood,M.iroko)
    }
    m.box(.957,.137,.049,.368,.042,.076,oak,M.iroko)
  })
  // La muela volandera lleva un aro de hierro y ranuras radiales.
  m.post(0,1.647,0,.316,.976,s<0?0xefe3cb:0xab8b6a,M.rock,36)
  m.post(0,1.784,0,.083,.987,iron,M.metal,36)
  m.post(0,1.962,0,.009,.176,wood,M.iroko,16)
  for(let i=0;i<12;i++)m.at(pose(0,0,0,i*TAU/12),()=>{
    m.box(.533,1.964,.066,.687,.012,.033,0x726456,M.rock)
    m.box(.981,1.822,0,.039,.096,.066,i===0?brass:0x887968,M.metal)
  })
}

function hopper(m){
  // Tolva de cuatro caras y el grano que se desliza por la canaleta.
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    const p=(a,t)=>[a*(.128+t*.591),2.461+t*.962,.128+t*.591]
    for(let j=0;j<6;j++){
      const lo=j/6,hi=(j+1)/6
      m.quad(p(-1,lo),p(1,lo),p(1,hi),p(-1,hi),tint(0xbd7139,.91+(j%3)*.07),M.iroko)
    }
    m.box(0,3.429,.725,1.504,.086,.093,wood,M.iroko)
    m.tube(p(1,0),p(1,1),.05,.061,wood,M.iroko,5)
    for(const t of [.22,.72])m.box(0,2.461+t*.962,.159+t*.591,.278+t*1.182,.061,.067,iron,M.metal)
  })
  m.floor(0,3.28,0,1.32,1.32,0xc88b37,M.sand)
  m.ellipsoid(.092,3.272,0,.539,.261,.584,0xf5c267,M.sand,14,5)
  for(let j=0;j<2;j++)m.box(0,2.447+j*.421,0,.37+.68*j,.096,.367+.684*j,wood,M.iroko)
  for(const t of [-1,1]){
    m.box(t*1.19,2.264,-.214,.172,2.057,.196,wood,M.iroko)
    m.box(t*1.19,2.634,-.214,.19,.132,.216,iron,M.metal)
    m.tube([t*1.19,2.47,-.214],[t*.694,3.136,-.214],.071,.074,oak,M.iroko,5)
  }
  m.box(0,3.15,-.214,2.693,.163,.227,oak,M.iroko)
}

function feed(m){
  m.box(0,0,.19,.242,.059,.569,oak,M.iroko)
  for(const s of [-1,1])m.box(s*.114,.058,.191,.043,.125,.579,wood,M.iroko)
  m.box(0,.042,.188,.18,.033,.544,0xf5c260,M.sand)
}

function stones(m,r,s){
  const x=s*stations
  r.block(x,axis,3.318,3.436,3.456)
  m.at(pose(x,0,axis),()=>{
    m.box(0,.057,0,3.318,.116,3.436,0x6a705e,M.stone)
    m.floor(0,.122,0,3.186,3.301,0x4a9c97,M.water)
    for(const t of [-1,1]){
      m.box(t*1.531,.556,0,.271,1.131,3.436,0xaa8660,M.ashlar)
      m.box(t*1.521,1.168,0,.366,.112,3.438,0xcfac85,M.ashlar)
      m.box(0,.101,t*1.678,3.282,.202,.098,0xa78765,M.ashlar)
    }
    // El corte deja ver rueda y eje por debajo de la piedra fija.
    m.box(0,1.184,0,2.978,.247,2.221,wood,M.iroko)
    for(const t of [-1,1])m.box(t*1.226,1.164,0,.127,.271,2.308,iron,M.metal)
    m.post(0,1.302,0,.333,1.039,s<0?0xf3e7d7:0xaf8d6a,M.rock,36)
    m.post(0,1.455,0,.06,1.045,0x3c3930,M.metal,36)
    m.at(pose(0,0,-.398),()=>hopper(m))
    m.box(-s*1.382,.846,-.283,.187,.307,2.898,0x71442b,M.iroko)
    m.box(-s*1.287,.822,.932,.401,.288,.34,iron,M.metal)
    for(const z of [-1.22,-.38,.514])m.box(-s*1.382,.846,z,.216,.349,.067,iron,M.metal)
    // Canal de salida y cajón que recoge la harina.
    m.at(pose(s*.811,1.598,.692,-s*.411,.326),()=>{
      m.box(0,0,.433,.228,.045,1.057,oak,M.iroko)
      for(const t of [-1,1])m.box(t*.107,.079,.433,.048,.172,1.057,wood,M.iroko)
      m.box(0,.044,.433,.17,.042,1.031,cream,M.sand)
    })
    m.box(s*1.19,.731,1.579,.561,.877,.387,oak,M.iroko)
    m.ellipsoid(s*1.19,1.153,1.581,.247,.091,.171,cream,M.sand,12,4)
    for(const y of [.404,1.07])m.box(s*1.19,y,1.579,.572,.062,.409,wood,M.iroko)
  })
  const rate=s<0?millDrive.mill.rpm/60:-.731
  mobile(r,x,0,axis,t=>shaft(t,s),(state,u,y,v,a)=>pose(u,y,v,a+rate*TAU*state.runTime))
  mobile(r,x,2.294,axis-.398,feed,(state,u,y,v,a)=>
    pose(u,y,v,a+.087*Math.sin(state.runTime*rate*TAU*4),.183))
  mobile(r,x,1.957,axis+.066,t=>{
    for(let j=0;j<7;j++)t.post(.023*Math.sin(j*4),0,.032*Math.cos(j*2.7),.289,.008,0xe4b35a,M.sand,4)
  },(state,u,y,v,a,time)=>{
    if(!state.speed)return null
    const model=pose(u,y,v,a+time*15)
    for(const i of [0,2,8,10])model[i]*=Math.sqrt(state.speed)
    return model
  })
  mobile(r,x+s*1.174,1.175,axis+1.528,t=>{
    t.post(0,0,0,.155,.029,cream,M.sand,6,.046)
  },(state,u,y,v,a)=>state.speed?pose(u,y,v,a):null)
  mobile(r,x-s*1.109,.827,axis+.937,t=>{
    t.tube([0,0,0],[s*.694,-.287,-.036],.079,.104,water,M.jet,7)
    for(let j=0;j<5;j++){
      const end=[s*(1.029+.093*j),-.676,.213+j*.074]
      t.tube([s*.714,-.296,-.032],end,.046,.039,water,M.jet,5)
      t.ellipsoid(...end,.157,.093,.094,0xc4eddf,M.jet,7,3)
    }
  },(state,u,y,v,a)=>{
    if(!state.flow)return null
    const model=pose(u,y,v,a)
    model[8]*=Math.sqrt(state.flow)
    model[10]*=Math.sqrt(state.flow)
    return model
  })
}

function sluice(m,r){
  r.block(0,winch-.475,1.148,1.264,1.925)
  for(const s of [-1,1]){
    m.box(s*.453,.96,winch-.78,.171,1.92,.201,wood,M.iroko)
    for(const y of [.178,1.683])m.box(s*.453,y,winch-.78,.184,.146,.227,iron,M.metal)
  }
  m.box(0,1.929,winch-.779,1.26,.152,.27,oak,M.iroko)
  m.box(0,.394,winch-.34,1.185,.788,.794,0xd1ae81,M.ashlar)
  m.box(0,.549,winch+.073,1.094,.313,.08,slate,M.plaster)
  letters(m,'COMPUERTA',[0,.551,winch+.127],[1,0],.973,.21,cream)
  m.box(0,1.231,winch-.281,.23,.956,.374,iron,M.metal)
  m.tube([0,1.279,winch-.61],[0,1.279,winch+.176],.069,.069,iron,M.metal)
  mobile(r,0,1.279,winch+.139,t=>{
    const p=a=>[.373*Math.cos(a),.373*Math.sin(a),0]
    for(let i=0;i<24;i++){
      const a=i*TAU/24
      t.tube(p(a),p(a+TAU/24),.036,.036,0xc54121,M.metal,7)
      if(i%4===0)t.tube([0,0,0],p(a),.034,.024,brass,M.metal,7)
    }
    t.tube([0,0,-.065],[0,0,.084],.103,.091,brass,M.metal,12)
    t.tube([0,.373,0],[0,.373,.122],.041,.039,iron,M.metal)
    t.ellipsoid(0,.373,.133,.067,.067,.071,brass,M.metal)
  },(s,x,y,z,a)=>pose(x,y,z,a,0,(1-s.flow)*TAU*1.72))
  mobile(r,0,0,winch-.78,t=>{
    for(let i=0;i<5;i++)t.box(0,.109+.218*i,0,.827,.208,.127,oak,M.iroko)
    for(const x of [-.31,.31])t.box(x,.544,.071,.082,1.08,.079,iron,M.metal)
    t.box(0,1.456,0,.093,.916,.103,brass,M.metal)
  },(s,x,y,z,a)=>pose(x,y+.775*s.flow,z,a))
}

function sack(m,open){
  m.loft([[0,.247,.204],[.061,.312,.264],[.371,.332,.266],[.632,.284,.218],
    [.741,open?.264:.061,open?.206:.072,.04],[.844,open?.289:.138,open?.247:.117,.051]],canvas,M.cloth)
  for(let i=0;i<2;i++){
    const y=.278+i*.094
    m.loft([[y,.334,.27],[y+.048,.333,.27]],0x9b5631,M.cloth)
  }
  if(open)m.ellipsoid(.049,.803,0,.269,.128,.213,0xf8c969,M.sand)
  else m.post(.04,.712,0,.071,.124,wood,M.iroko)
}

export function machinery(m,r){
  r.mobiles=[]
  sluice(m,r)
  for(const s of [-1,1]){
    stones(m,r,s)
    for(const u of [s*stations,s*6.92]){
      const z=axis+1.05
      m.post(u,4.264,z,1.222,.017,iron,M.metal,6)
      m.post(u,4.198,z,.167,.119,iron,M.metal,8)
      m.post(u,4.011,z,.189,.442,slate,M.metal,14,.123)
      m.post(u,4.003,z,.036,.448,brass,M.metal,14)
      m.ellipsoid(u,3.994,z,.134,.137,.134,0xffe6a8,M.light)
    }
    const x=s*6.92,z=-2.925
    r.block(x,z,3.51,2.314,1.338)
    m.box(x,.143,z,3.522,.286,2.315,wood,M.iroko)
    for(let j=-3;j<=3;j++)m.box(x+.499*j,.31,z,.483,.121,2.27,oak,M.iroko)
    for(let j=0;j<3;j++)for(let i=-2;i<=2-j%2;i++){
      m.at(pose(x+(i+.453*(j%2))*.67,.376,z+(j-1)*.674,i*3+j),()=>sack(m,j===2))
    }
    const u=s*10.83
    for(const v of [-1.77,3.748]){
      r.block(u,v,3.292,1.84,1.88)
      m.box(u,.537,v,3.277,1.086,1.785,oak,M.iroko)
      m.ellipsoid(u,1.058,v,1.447,.53,.754,v>0?0xfcf1db:0xdfa843,M.sand)
      for(const t of [-1,1]){
        m.box(u+t*1.57,.685,v,.156,1.37,1.841,wood,M.iroko)
        for(let j=-1;j<=1;j++)m.box(u+1.411*j,.61,v+.89*t,.109,1.22,.11,wood,M.iroko)
        m.box(u,.62,v+t*.9,1.489,.527,.12,slate,M.iroko)
        m.at(pose(u,.62,v+t*.982,t<0?Math.PI:0),()=>letters(m,v>0?'HARINA':'TRIGO',[0,0,0],[1,0],1.26,.363,cream))
      }
    }
  }
}
