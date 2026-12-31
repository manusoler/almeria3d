import { accionClub, bailar, mezclaClub, moverMezcla, movimientoClub, usarClub } from './baile.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=5.927,d=8.145,h=4.311
const laton=0xd89a54,negro=0x171821,acero=0x464756,cemento=0x877b72,caoba=0x794635
const oro=0xffb452,rosa=0xfe377b,cian=0x33c6e9,blanco=0xffecd3

function rotulo(m,nombre,x,y,z,w,h,color=oro){
  letters(m,nombre,[x,y,z],[1,0],w,h,color,null,M.backlit)
}

// Cajas de dos vías, enmarcadas por el pórtico de tubo de acero.
function bafle(m,r,s){
  const u=s*3.202,v=-5.122
  r.block(u,v,1.323,1.073,3.012)
  for(const [y,b,radio] of [[.698,1.398,.559],[2.217,1.636,.474]]){
    m.box(u,y,v,1.295,b-.028,1.012,negro,M.metal)
    for(const [k,a,c] of [[.528,1,acero],[.554,.86,0x231f29],[.592,.34,0x0b0c11]]){
      const t=y-(y>1?.193:0)
      m.tube([u,t,v+k-.053],[u,t,v+k],a*radio,a*radio,c,M.rubber,24)
    }
  }
  paño(m,u,2.781,v+.532,.959,.226,acero,M.rejilla)
  paño(m,u,2.961,v+.531,.81,.029,s>0?cian:rosa,M.lamp)
}

function platos(m,r){
  const z=-4.982
  m.box(0,.521,z,4.118,1.042,1.016,negro,M.metal)
  m.box(0,1.048,z,4.233,.111,1.112,caoba,M.iroko)
  r.block(0,z,4.237,1.121,1.226)
  for(let i=-13;i<=13;i++)m.box(i*.147,.479,z+.562,.075,.959,.114,caoba,M.iroko)
  m.box(0,.511,z+.624,2.062,.503,.047,negro,M.metal)
  rotulo(m,'CABINA',0,.51,z+.656,1.548,.481)
  // Los platos se comparten y giran a 33 y un tercio rpm. Sólo se
  // construyen al abrir la sala y se liberan con el resto del interior.
  const disco=new Mesh(512)
  disco.post(0,0,0,.033,.353,0x171419,M.metal,28)
  disco.post(0,.035,0,.007,.13,oro,M.plaster,18)
  disco.box(0,.043,.19,.021,.006,.159,blanco)
  const medidor=new Mesh(64)
  medidor.box(0,0,0,.081,.167,.074,oro,M.lamp)
  for(const s of [-1,1]){
    const x=s*1.133
    m.box(x,1.144,z,1.063,.093,.956,acero,M.metal)
    m.post(x,1.189,z,.033,.377,0x887879,M.metal,24)
    m.post(x+s*.392,1.189,z+.316,.082,.051,negro,M.metal)
    m.tube([x+s*.392,1.291,z+.316],[x+s*.173,1.296,z-.095],.016,.016,blanco,M.chrome,7)
    for(let i=-1;i<=1;i++)m.box(x+.111*i,1.198,z-.418,.076,.023,.052,[oro,cian,rosa][i+1],M.lamp)
  }
  m.box(0,1.161,z-.493,1.398,.117,.052,0xf5a240,M.lamp)
  for(const s of [-1,1]){
    const x=s*1.871
    m.box(x,1.141,z,.338,.075,.478,acero,M.metal)
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)
      m.box(x+(i-1)*.093,1.191,z+(j-1.5)*.11,.074,.028,.083,[rosa,cian,oro,negro][(i+j)%4],M.lamp)
  }
  m.box(0,1.164,z,.934,.131,.938,negro,M.metal)
  for(let i=-2;i<=2;i++){
    const x=i*.154
    m.box(x,1.229,z-.179,.022,.021,.317,acero,M.metal)
    m.box(x,1.25,z-.173+.102*Math.cos(i*4),.112,.043,.055,blanco,M.metal)
    for(let j=0;j<3;j++)
      m.post(x,1.229,z+.083+.101*j,.071,.037,j===2?oro:acero,M.metal,8)
  }
  const lampara=new Mesh(64)
  lampara.box(0,0,0,.224,.036,.054,cian,M.lamp)
  const aguja=(u,y,v,a=0)=>pose(...local(r,u,y,v),r.yaw+a)
  r.mobiles=[{mesh:disco,copies(time){
    const angulo=time*TAU*(5/9)
    return [-1,1].map(s=>aguja(s*1.133,1.223,z,angulo))
  }},{mesh:lampara,motion:(time,state)=>aguja(((state?.mezcla||0)-1)*.279,1.245,z-.4)},
    {mesh:medidor,copies(time,state){
    const posiciones=[]
    for(let i=-8;i<=8;i++){
      const lado=i%2?1:-1
      const pulso=.5+.5*Math.cos(time*2*TAU+i*.682)
      const intensidad=state?.mezcla===1?.44:1
      const a=aguja(i*.296,1.976,-d+.297)
      a[5]=.83+intensidad*pulso*(2.63+lado*Math.cos(i*.5))
      posiciones.push(a)
    }
    return posiciones
  }}]
}

function local(r,u,y,v){
  const [x,z]=r.point(u,v)
  return [x,r.y+y,z]
}

// Las pequeñas placas comparten una sola malla móvil. Dejar juntas
// oscuras entre ellas para que la esfera también se lea por software.
function bola(m,r){
  const esfera=new Mesh(2048),radio=.458,y=h-.813
  m.post(0,y,-.619,.822,.028,acero,M.metal,8)
  esfera.ellipsoid(0,0,0,radio,radio,radio,acero,M.metal,24,14)
  const punto=(a,b)=>[.471*Math.cos(a)*Math.cos(b),.471*Math.sin(b),.471*Math.sin(a)*Math.cos(b)]
  for(let j=-5;j<5;j++){
    const cantidad=Math.round(24*Math.cos((j+.5)*Math.PI/12))
    const inicio=j*Math.PI/12,fin=(j+.888)*Math.PI/12
    for(let i=0;i<cantidad;i++){
      const a=i*TAU/cantidad,b=(i+.886)*TAU/cantidad
      const k=(i*17+j*31+317)%19
      esfera.quad(punto(a,inicio),punto(a,fin),punto(b,fin),punto(b,inicio),
        k<2?blanco:k===2?cian:k===3?rosa:k%3?0xb7bac4:0x928eab,k<4?M.lamp:M.chrome)
    }
  }
  r.mobiles.push({mesh:esfera,motion:time=>pose(...local(r,0,y,-.619),r.yaw+time*.65)})
}

function escenario(m,r,techo){
  techo.box(0,h/2,-d-.083,2*w,h,.167,cemento,M.plaster)
  r.block(0,-d+.158,9.552,.316,h)
  m.box(0,2.187,-d+.07,9.33,4.255,.148,negro,M.metal)
  for(let k=-15;k<=15;k++){
    const x=k*.292
    m.box(x,2.011,-d+.158,.109,4.018,.112,caoba,M.iroko)
  }
  m.box(0,2.988,-d+.223,6.472,1.38,.108,0x281915,M.metal)
  rotulo(m,'PALO SANTO',0,3.163,-d+.306,5.334,1.088)
  rotulo(m,'C L U B',0,2.604,-d+.316,1.874,.408,blanco)
  for(const s of [-1,1]){
    bafle(m,r,s)
    for(let j=0;j<5;j++){
      const x=s*(4.739-j*.21),y=4.049-.168*j
      const c=j%2?cian:rosa
      m.box(x,y/2,-d+.268,.073,y,.096,c,M.lamp)
      m.box(.5*x,y,-d+.268,Math.abs(x),.073,.096,c,M.lamp)
    }
  }
  platos(m,r)
}

function laterales(m,r,techo){
  for(const s of [-1,1]){
    techo.box(s*(w+.088),h/2,0,.177,h,d*2,cemento,M.ashlar)
    for(const z of [-5.996,-2.253,1.456,5.283]){
      r.block(s*(w-.221),z,.444,.353,h)
      m.box(s*(w-.168),h/2,z,.337,h,.256,acero,M.metal)
      m.box(s*(w-.371),h/2,z,.069,h,.351,negro,M.metal)
      m.box(s*(w-.42),2.048,z,.048,2.411,.073,s>0?cian:rosa,M.lamp)
    }
    // Dejar libre el último tramo de cada pared. El paso a los
    // platos queda entre la caja de graves y el pilar del fondo.
    r.block(s*5.74,-4.126,.367,2.672,1.964)
    m.box(s*5.723,1.554,-4.126,.223,.812,2.669,negro,M.metal)
    letters(m,'CABINA',[s*5.597,1.552,-4.13],[0,s],1.548,.445,blanco,null,M.backlit)
    for(const altura of [-.173,.173]){
      m.tube([s*5.596,1.556+altura,-5.074],[s*5.596,1.556,-5.269],.034,.034,oro,M.lamp,5)
      m.tube([s*5.596,1.556+altura,-2.998],[s*5.596,1.556,-3.193],.034,.034,oro,M.lamp,5)
    }
    for(const z of [.014,3.556]){
      const x=s*5.104
      r.block(x,z,1.207,2.673,1.106)
      m.box(x,.237,z,1.19,.47,2.658,caoba,M.iroko)
      m.box(x,.448,z,.936,.156,2.619,0x75283c,M.leather)
      m.box(x+s*.41,.764,z,.269,.724,2.561,0x672436,M.leather)
      m.box(x-s*.584,.137,z,.041,.067,2.593,oro,M.lamp)
    }
    for(let k=0;k<8;k++){
      const y=2.117+k*.188
      m.box(s*5.739,y,.165,.075,.072,11.326,k===0||k===7?caoba:acero,M.metal)
    }
    const a=5.438*s
    m.tube([a,3.752,-d],[a,3.752,d],.267,.267,acero,M.chrome,14)
    for(let i=-6;i<=6;i++)
      m.tube([a,3.752,i*1.161-.051],[a,3.752,i*1.161+.051],.293,.293,negro,M.metal,14)
  }
}

function sala(m,r,techo){
  m.floor(0,0,0,w*2,d*2,0x68636e,M.tile,[0,0,w*.5,d*.5])
  techo.box(0,h+.088,0,w*2+.266,.177,d*2+.127,negro,M.plaster)
  techo.box(0,h/2,d+.086,w*2,h,.176,0x635246,M.brick)
  r.block(0,d-.176,2.143,.352,2.762)
  techo.box(0,1.38,d-.081,2.14,2.743,.161,negro,M.metal)
  for(const s of [-1,1]){
    m.box(s*.477,1.151,d-.195,.927,2.302,.104,caoba,M.iroko)
    m.box(s*.138,1.16,d-.29,.069,.753,.119,laton,M.metal)
    m.box(s*2.761,.012,.256,.068,.018,7.212,s<0?rosa:cian,M.lamp)
    m.box(0,.013,.26+s*3.563,5.462,.019,.063,s<0?cian:rosa,M.lamp)
  }
  m.box(0,2.543,d-.194,1.327,.389,.132,0x285c4b,M.metal)
  letters(m,'SALIDA',[0,2.538,d-.277],[-1,0],1.087,.357,blanco,null,M.backlit)
  for(let j=-3;j<=3;j++){
    const z=2.173*j
    techo.box(0,h-.149,z,w*2,.281,.227,acero,M.metal)
    for(const s of [-1,1]){
      const x=s*(2.569-j*.316)
      m.post(x,h-.537,z,.426,.207,negro,M.metal,10)
      m.post(x,h-.545,z,.024,.169,(j+s)%3?cian:rosa,M.lamp,10)
    }
  }
  laterales(m,r,techo)
  escenario(m,r,techo)
  bola(m,r)
  for(const [u,v,a,estilo] of [[-2.172,1.52,.604,2],[-1.794,-1.318,-.521,5],[2.034,.215,-.39,4],[1.842,2.36,.497,7]]){
    r.person(u,v,a,estilo)
    r.guests.at(-1).actuar=bailar
  }
  r.person(-4.22,5.731,1.398,8)
  r.person(-3.294,5.888,-1.891,9)
}

export function salaPaloSanto(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,0,-d-1.159,yaw)
  const id=districtRooms.paloSanto
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.086,{
    name:'Palo Santo Club',title:'Palo Santo Club',label:'Palo Santo Club · Eduardo Pérez, 20',
    aliases:'Centro Cuatro Calles discoteca música electrónica pista de baile DJ',w,d,h,
    carAccess,streetWalk,continueOnFoot,doors:[[0,d+1.159,2.46]],exitDistance:0,
    entry:[0,7.236,0,.038],exit:[0,d-.302],exitAt:(x,z)=>Math.abs(x)<1.07 && z>d-1.082?0:null,
    exitLabels:['Salir a Eduardo Pérez'],draw:sala,score:mezclaClub,pulsesPerSecond:4,
    hint:'Pisa la zona entre las líneas de luz para bailar. La cabina se alcanza por los lados.',
    arrivals:{PistaPaloSanto:[0,1.115,0,.071],CabinaPaloSanto:[0,-6.146,Math.PI,.397]},startAt:'PistaPaloSanto',
    start:()=>({bailando:false,mezcla:0}),action:accionClub,operate:usarClub,advanceMotion:movimientoClub,
    actuar(items,people,sim,camera){
      if(!camera.roomState?.bailando)return moverMezcla(items,people,sim,camera)
      bailar(items,people,sim.walker,sim.time,camera)
      return true
    }
  })
}
