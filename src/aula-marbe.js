import { plantaGabinete, sillaGabinete } from './espera-neuro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=3.12,d=5.427,h=2.965,tabique=.562
const crema=0xfffaeb,rojo=0xdb282a,marino=0x143d86,tinta=0x27323a,gris=0xa7abad,azul=0x165cae
const lados=[-1,1]

// Vinilo de la recepción. La cabina, Westminster y el paseo junto al
// Támesis tienen su propio dibujo en lugar de proyectar la foto del local.
function mural(m){
  const fondo=(x,y,n,a,b,c)=>paño(m,x,y,n*.001,a,b,c)
  fondo(0,1.473,3,2.966,2.94,0xaccfe8)
  fondo(0,.676,5,2.953,.567,0x6593a3)
  fondo(0,.252,5,2.953,.503,0xc79969)
  const piedra=0xa37e59
  for(let i=0;i<11;i++){
    const x=-1.372+i*.176,k=.948+Math.sin(i*1.17)*.062
    fondo(x,k,7,.177,.366,piedra)
    fondo(x,k+.197,7,.036,.13,piedra)
    for(const s of lados)fondo(x+.048*s,k+.047,9,.046,.169,0x674934)
  }
  for(const [y,a,b,c] of [[1.107,.194,.533,piedra],[1.281,.228,.17,0x845d43],[1.454,.193,.181,piedra],
    [1.579,.227,.084,0x5d5e59],[1.658,.143,.105,piedra],[1.807,.024,.153,tinta]])
    fondo(.21,y,11,a,b,c)
  m.tri([.106,1.697,.012],[.306,1.697,.012],[.21,1.832,.012],tinta)
  m.tube([.21,1.455,.011],[.21,1.455,.013],.077,.077,crema,M.plaster,12)
  fondo(.21,1.481,15,.013,.072,tinta)
  fondo(.228,1.452,15,.051,.014,tinta)
  for(const s of lados){
    const x=s>0?.524:-1.415
    fondo(x,1.178,16,.049,.951,0x73583f)
    for(let i=0;i<5;i++){
      const a=i*1.431,u=x+Math.sin(a)*.143,v=1.415+.195*Math.cos(a)
      m.tube([u,v,.018],[u,v,.021],.162,.157,[0x577447,0x728e50,0x849e57][i%3],M.grass,8)
    }
  }
  for(let i=0;i<12;i++){
    const x=-1.416+i*.182
    fondo(x,.592,23,.077,.273,0xe4c49b)
    fondo(x,.695,24,.102,.049,crema)
  }
  fondo(-.419,.747,24,2.129,.071,crema)
  fondo(-.419,.428,24,2.129,.077,0x91644c)
  // Cuatro líneas a la izquierda de la cabina.
  const palabras=[['THINK',-1.024,2.752,.84],['IN ENGLISH',-.442,2.435,1.886],
    ['SPEAK',-.831,2.097,.988],['IN ENGLISH',-.698,1.792,1.513]]
  fondo(-.461,2.611,26,2.037,.672,marino)
  for(const [i,[t,x,y,b]] of palabras.entries())
    letters(m,t,[x,y,.032],[1,0],b,.308,i<2?crema:i===2?rojo:marino)
  // Marco curvo y retícula de vidrio de la cabina telefónica.
  const x=.947
  fondo(x,1.127,37,.863,2.249,0x9a1f29)
  fondo(x,1.236,38,.716,1.648,rojo)
  for(let j=0;j<7;j++)for(let i=-1;i<2;i++)
    fondo(x+i*.209,.587+j*.226,39,.171,.189,[0x3c4651,0x8db7ce,0x293d53][(i+j+4)%3])
  for(const s of lados)fondo(x+.411*s,1.179,41,.068,2.307,rojo)
  for(let i=-6;i<=6;i++){
    const v=.226*(1-(i/7)**2)
    fondo(x+i*.068,2.32+v/2,43,.07,.309+v,rojo)
  }
  fondo(x,2.257,45,.733,.185,crema)
  letters(m,'TELEPHONE',[x,2.255,.047],[1,0],.702,.139,tinta)
  letters(m,'M',[x,2.507,.046],[1,0],.124,.12,0xffd989)
  fondo(x,.081,45,.911,.149,tinta)
}

function admision(m,r){
  m.at(pose(.748,0,tabique+.101),()=>mural(m))
  const x=.813,z=2.437
  r.block(x,z,2.318,.907,.797)
  m.box(x,.381,z,2.248,.747,.816,crema,M.plaster)
  m.box(x,.783,z,2.318,.053,.903,0xf6f4eb,M.marble)
  m.box(x,.08,z+.417,2.238,.135,.021,0xbeb9b0,M.metal)
  m.box(x,.734,z+.42,2.243,.023,.025,gris,M.metal)
  // Pantalla orientada a la silla de recepción, teclado y teléfono.
  m.box(1.553,.823,z-.02,.35,.024,.195,tinta)
  m.box(1.553,1.018,z-.015,.071,.394,.071,gris,M.metal)
  m.box(1.553,1.177,z,.638,.426,.052,tinta,M.metal)
  paño(m,1.553,1.177,z+.031,.584,.371,0x393e40,M.metal)
  m.box(1.311,.832,z-.279,.479,.03,.146,tinta)
  m.box(1.064,.836,z+.224,.253,.055,.134,0x394147)
  m.box(1.064,.879,z+.221,.235,.047,.07,tinta)
  m.post(.115,.81,z+.267,.133,.066,marino,M.metal,10)
  for(let i=0;i<5;i++){
    const u=.065+i*.025
    m.tube([u,.895,z+.267],[u+(i-2)*.018,1.033+i%3*.022,z+.271],.009,.008,[rojo,tinta,0xdaa32c][i%3],M.plaster,5)
  }
  // Sillón azul y dos asientos de visita. Queda libre la izquierda.
  r.block(.418,1.468,.643,.601,1.31)
  m.post(.418,.03,1.468,.438,.073,tinta,M.metal,9)
  m.box(.418,.46,1.468,.602,.107,.581,azul)
  m.box(.418,.891,1.222,.572,.768,.119,marino)
  m.ellipsoid(.418,1.256,1.221,.282,.112,.061,marino,M.plaster,14,6)
  for(const s of lados)sillaGabinete(m,r,1.246+s*.432,3.456,Math.PI,tinta)
  plantaGabinete(m,2.626,0,4.145,1.38)
  r.block(2.626,4.145,.496,.496,1.255)
  // Los diplomas están en el lateral derecho en dos columnas.
  m.at(pose(w-.064,0,1.8,Math.PI/2),()=>{
    for(const s of lados)for(const y of [1.462,2.117]){
      const u=.387*s
      m.box(u,y,0,.625,.495,.061,0x513826)
      paño(m,u,y,.034,.562,.436,crema)
      letters(m,'ENGLISH',[u,y+.1,.036],[1,0],.351,.057,tinta)
      for(let j=0;j<4;j++)paño(m,u,y+.038-j*.031,.036,.313-j%2*.067,.008,gris)
      paño(m,u+.135,y-.133,.036,.064,.053,rojo)
    }
  })
}

function pupitre(m,r,x,z,i){
  const gris=0x65727a
  r.block(x,z,1.688,.607,.767)
  m.box(x,.737,z,1.682,.061,.604,0xf2c48e,M.iroko)
  m.box(x,.661,z-.188,1.536,.113,.048,gris,M.metal)
  for(const s of lados){
    for(const a of lados)m.box(x+s*.747,.349,z+.23*a,.038,.697,.038,gris,M.metal)
    sillaGabinete(m,r,x+s*.409,z+.555,Math.PI,s===1?azul:marino)
    const u=x+.417*s
    m.at(pose(u,.778,z,.104*s),()=>{
      m.box(0,0,0,.248,.021,.294,i?0x268e88:rojo)
      m.box(.009,.013,0,.224,.011,.259,crema)
      for(let j=0;j<4;j++)m.floor(.012,.02,-.067+j*.03,.163,.006,0x7f9bbb)
      m.box(-.188,-.002,0,.014,.014,.191,0xffcb29)
    })
  }
}

// La clase tras la recepción es una interpretación. El reloj y la frase
// de la pizarra muestran la misma hora, con pasillo central hasta ella.
function clase(m,r){
  for(const s of lados)for(let k=0;k<2;k++)
    pupitre(m,r,s*1.632,-1.812-k*1.433,k)
  const fondo=-d+.07
  m.box(-.21,1.526,fondo,3.825,1.489,.083,gris,M.metal)
  paño(m,-.21,1.526,fondo+.048,3.737,1.408,crema)
  const linea=(texto,x,y,b,a,c=marino)=>letters(m,texto,[x,y,fondo+.061],[1,0],b,a,c)
  linea('WHAT TIME IS IT',-.506,1.897,2.699,.235)
  // El atlas no incluye signos de interrogación. Trazar la curva
  // a continuación del texto sin reservar otra textura para la pizarra.
  const signo=[[.347,1.932],[.355,1.952],[.387,1.962],[.421,1.95],[.423,1.919],[.391,1.898],[.384,1.871]]
  for(let i=1;i<signo.length;i++)
    m.tube([...signo[i-1],fondo+.062],[...signo[i],fondo+.062],.013,.013,marino,M.plaster,6)
  paño(m,.384,1.838,fondo+.063,.027,.026,marino)
  linea('IT IS HALF PAST TEN',-.281,1.51,3.145,.207,azul)
  paño(m,-.28,1.365,fondo+.066,2.191,.019,rojo)
  linea('10.30',-.23,1.135,.851,.193,rojo)
  m.box(-.21,.808,fondo+.064,3.73,.049,.112,gris,M.metal)
  for(const s of lados)m.box(-.13+.116*s,.847,fondo+.092,.171,.031,.034,s<0?rojo:azul)
  const x=2.327,y=2.043
  for(const [z,b,c] of [[.092,.339,rojo],[.114,.291,crema]])
    m.tube([x,y,fondo],[x,y,fondo+z],b,b,c,M.plaster,32)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    paño(m,x+.255*Math.sin(a),y+.255*Math.cos(a),fondo+.12,.024,.024,tinta)
  }
  paño(m,x,y-.102,fondo+.127,.024,.217,tinta)
  m.tube([x,y,fondo+.128],[x-.116,y+.116,fondo+.128],.018,.016,tinta,M.plaster,7)
  for(let i=-6;i<=6;i++){
    const u=.402*i
    m.tri([u-.199,2.811,fondo],[u,2.486,fondo],[u+.199,2.811,fondo],
      [marino,rojo,0xe6a43d,0x27987a][(i+6)%4])
  }
  // Alto ventanal y panel de vocabulario a ambos lados de los pupitres.
  m.at(pose(w-.045,0,-2.682,Math.PI/2),()=>{
    for(const s of lados){
      m.box(1.055*s,1.802,0,2.105,1.714,.053,gris,M.metal)
      paño(m,1.055*s,1.802,.033,2.011,1.611,0x96c5da,M.plaster)
      paño(m,1.055*s,1.412,.035,2.011,.827,0x87b7c8)
      paño(m,1.055*s,1.849,.036,2.011,.051,0xcee0e2)
      for(let j=0;j<6;j++)paño(m,1.055*s,2.567-j*.087,.041,2.047,.072,crema)
      m.box(1.055*s,1.804,.047,.048,1.625,.078,crema)
    }
  })
  m.at(pose(-w+.069,0,-2.695,-Math.PI/2),()=>{
    m.box(0,1.766,0,3.874,1.483,.072,0xb98955,M.iroko)
    for(const [i,t] of ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY'].entries()){
      const x=(i-2)*.74
      paño(m,x,1.773,.05,.694,.997,crema)
      paño(m,x,1.916,.061,.582,.416,[rojo,azul,0xe5a414,0x814897,0x34a88a][i])
      letters(m,t,[x,1.501,.061],[1,0],.592,.109,marino)
    }
  })
}

function interior(m,r,techo,suelo,luz){
  m.floor(0,0,0,w*2,d*2,0xe7d5bc,M.tile,[0,0,2*w/3.3,2*d/3.3])
  techo.box(0,h+.075,0,w*2+.24,.15,d*2+.24,0xd7d8d1,M.plaster)
  for(const s of lados){
    techo.box((w+.059)*s,h/2,0,.118,h+.02,d*2,crema,M.plaster)
    techo.box(0,h/2,(d+.059)*s,w*2+.23,h+.02,.118,crema,M.plaster)
    m.box((w-.017)*s,.065,0,.034,.13,d*2,gris)
  }
  for(let i=-4;i<=4;i++)techo.box(i*.62,h,0,.019,.017,d*2,gris)
  for(let j=-8;j<=8;j++)techo.box(0,h,j*.618,w*2,.017,.019,gris)
  for(const s of lados)for(const z of [-3.398,-.927,1.545,4.017])
    techo.box(s*1.551,h-.02,z,.588,.043,.585,0xfff9dd,M.lamp)
  for(const [a,b] of [[-w,-2.413],[-.856,w]]){
    const x=(a+b)/2
    m.box(x,h/2,tabique,b-a,h,.189,crema,M.plaster)
    r.block(x,tabique,b-a,.192)
  }
  const paso=-1.6345
  m.box(paso,2.658,tabique,1.559,.615,.192,crema,M.plaster)
  for(const s of lados){
    m.box(paso+.772*s,1.18,tabique,.085,2.364,.216,gris,M.metal)
    m.box(paso,2.532,tabique+.11*s,.971,.225,.047,marino)
    letters(m,s>0?'AULA 1':'SALIDA',[paso,2.533,tabique+.14*s],[s,0],.798,.16,crema)
  }
  m.box(paso,2.318,tabique,1.603,.087,.221,gris)
  m.box(0,1.183,d-.022,1.534,2.368,.055,tinta,M.metal)
  pañoSalida(m)
  admision(m,r)
  clase(m,r)
  for(const q of r.obstacles)if(q.h<2)
    luz.at(pose(q.u,.006,q.v,q.angle),()=>luz.shade(0,0,0,3.54*q.w+.16,3.54*q.d+.16,.47))
}

function pañoSalida(m){
  m.at(pose(0,0,d-.062,Math.PI),()=>{
    paño(m,0,1.171,.021,1.399,2.249,0x95caca)
    paño(m,0,.157,.028,1.399,.216,rojo)
    m.box(.447,1.17,.085,.037,.664,.076,tinta,M.metal)
    paño(m,0,2.556,.025,.805,.221,0x137761)
    letters(m,'SALIDA',[0,2.556,.03],[1,0],.601,.148,crema)
  })
}

export function aulaMarbe(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,0,-d-2.689,yaw)
  registerRoom(city,districtRooms.marbe,[...origen,1,yaw],city.land.base(...access)+.113,{
    name:'Marbe Villablanca',title:'Academia de Inglés Marbe',label:'Marbe · Costa de la Luz, 92',
    aliases:'Villablanca La Loma idiomas recepción academia de inglés Marbe Costa de la Luz 92 aula clase',w,d,h,
    carAccess,streetWalk,continueOnFoot,doors:[[0,d+2.689,2.413]],exitDistance:0,
    entry:[-.156,4.685,.187,.055],exit:[0,d-.276],exitAt:(x,z)=>Math.abs(x)<.992 && z>d-1.189?0:null,
    exitLabels:['Salir a Costa de la Luz'],draw:interior,glazed:true,
    hint:'Pasa por la izquierda del mostrador para llegar al aula. La salida da a Costa de la Luz.',
    arrivals:{AulaMarbe:[0,-.237,-.028,.051]}
  })
}
