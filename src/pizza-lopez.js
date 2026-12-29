import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { cajasPizza, pedidoPizza } from './pizza-mitades.js'
import { districtRooms, registerRoom } from './rooms.js'

const ancho=4.288,fondo=4.862,alto=3.423
const blanco=0xfffaf0,rojo=0xbf141c,negro=0x291e1a,acero=0xc5c6c2
const teja=0xe0814f,verde=0x207444,oro=0xffbf6a

function lampara(m,x,z){
  m.post(x,2.597,z,alto-2.597,.013,acero,M.metal,6)
  m.post(x,2.391,z,.271,.154,blanco,M.porcelain,14,.054)
  m.post(x,2.388,z,.017,.137,0xffe6ae,M.lamp,14)
  m.ellipsoid(x,2.39,z,.044,.058,.044,0xfff2d3,M.lamp,8,4)
}

function mesa(m,r,s,z,c){
  const u=s*3.147
  m.box(u,.727,z,1.173,.068,.756,blanco,M.porcelain)
  m.post(u,.064,z,.646,.057,negro,M.metal,8)
  m.post(u,0,z,.064,.276,negro,M.metal,12,.181)
  r.block(u,z,1.173,.756,.779)
  for(const k of [-1,1]){
    const x=u+.296*k
    m.floor(x,.763,z,.461,.552,0xffeddb)
    m.floor(x,.764,z-.181,.428,.071,rojo)
    letters(m,'PIZZA LÓPEZ',null,null,.369,.052,blanco,(u,v)=>[x+u*s,.766,z-.181-v*s])
    m.post(x,.764,z+.04,.003,.123,rojo,M.plaster,12)
    m.post(x,.767,z+.04,.003,.094,0xffcb70,M.plaster,12)
    for(let i=0;i<5;i++)m.post(x+.061*Math.cos(i*1.257),.77,z+.04+.061*Math.sin(i*1.257),.003,.023,rojo,M.plaster,6)
  }
  m.box(u,.832,z,.089,.147,.179,negro)
  m.box(u,.913,z,.026,.057,.151,blanco)
  const x=s*2.235
  m.box(x,.45,z,.493,.074,.461,c,M.porcelain)
  m.at(pose(x-s*.243,.665,z,0,0,s*.172),()=>m.box(0,0,0,.053,.446,.461,c,M.porcelain))
  for(const i of [-1,1])for(const j of [-1,1])
    m.tube([x+i*.217,0,z+j*.205],[x+i*.139,.436,z+j*.12],.021,.024,0xc89457,M.iroko,6)
  r.block(x,z,.551,.472,.891)
  lampara(m,u,z)
}

// Trazo inclinado sobre el ladrillo. Una banda roja detrás de cada
// tubo deja el nombre legible incluso en la vista desde la entrada.
function luminoso(m){
  const letras={
    P:[[[0,-.16],[.09,.91]],[[-.04,.81],[.14,1],[.48,1.04],[.61,.91],[.58,.65],[.42,.51],[.08,.44]]],
    i:[[[.12,.62],[.06,.08],[.17,.01],[.32,.08]],[[.14,.86],[.17,.95]]],
    z:[[[0,.5],[.08,.61],[.51,.59],[.03,.04],[.34,0],[.57,.14]]],
    a:[[[.45,.52],[.33,.63],[.14,.54],[.02,.29],[.04,.09],[.15,.01],[.36,.16],[.5,.62],[.45,.06],[.55,.02],[.68,.17]]],
    L:[[[.04,.55],[.31,.91],[.46,1.04],[.56,.94],[.49,.72],[.05,-.02],[.35,.04],[.68,.01],[.8,.14]]],
    ó:[[[.51,.52],[.3,.64],[.09,.46],[.03,.21],[.14,.03],[.36,.06],[.53,.31],[.43,.57],[.69,.44]],[[.27,.83],[.49,1.05]]],
    p:[[[.1,.61],[.02,-.31]],[[.1,.36],[.32,.63],[.5,.57],[.54,.37],[.36,.08],[.09,.02],[.64,.11]]],
    e:[[[0,.22],[.36,.34],[.49,.53],[.33,.63],[.09,.45],[.04,.18],[.16,.02],[.41,.03],[.65,.17]]]
  }
  for(const fondo of [true,false]){
    let inicio=-3.342
    const r=fondo?.047:.021
    const p=(u,v)=>[(inicio+u+.243*v)*.623,1.995+v*.663+inicio*.029,fondo?.041:.054]
    for(const c of 'Pizza López'){
      for(const trazo of letras[c]||[])for(let i=1;i<trazo.length;i++){
        const [u,v]=trazo[i-1],[x,y]=trazo[i],h=r/Math.hypot(x-u,y-v),a=h*(x-u),b=h*(y-v)
        m.quad(p(u-a-b,v+a-b),p(u-a+b,v-a-b),p(x+a+b,y-a+b),p(x+a-b,y+a+b),
          fondo?0xd31515:0xff9f3c,fondo?M.plaster:M.lamp)
      }
      inicio+=({P:.69,i:.344,a:.716,L:.819,' ':.31})[c]||.622
    }
  }
}

function comedor(m,r){
  for(const s of [-1,1]){
    m.box(s*(ancho-.324),.225,2.29,.634,.45,4.745,rojo,M.cloth)
    m.box(s*(ancho-.088),.759,2.29,.162,.802,4.745,rojo,M.cloth)
    r.block(s*(ancho-.324),2.29,.634,4.745,1.154)
    m.at(pose(s*(ancho-.013),0,2.29,s*Math.PI/2),()=>{
      paño(m,0,2.262,.013,4.953,2.306,teja,M.brick,[0,0,2.333,1.099])
      m.box(0,1.183,.119,4.823,.044,.092,oro,M.lamp)
      luminoso(m)
      letters(m,'ALMERÍA',[0,1.649,.02],[1,0],1.412,.228,blanco)
    })
    for(let i=0;i<3;i++)mesa(m,r,s,.795+i*1.537,i%2?rojo:blanco)
  }
  for(const s of [-1,1]){
    r.person(s*3.969,s===1?.795:3.869,-s*Math.PI/2,s===1?2:6)
    r.guests.at(-1).seat={feet:[0,0],side:0,delay:s*1.472}
  }
}

function horno(m,x,z){
  m.at(pose(x,0,z),()=>{
    m.box(0,1.126,0,1.694,2.252,1.32,acero,M.metal)
    for(let i=0;i<2;i++){
      const y=1.317+i*.589
      m.box(0,y,.662,1.514,.452,.056,negro,M.metal)
      m.box(-.16,y,.694,1.035,.199,.043,0xba4622,M.window)
      m.box(-.16,y-.074,.714,.972,.031,.011,oro,M.lamp)
      m.box(-.16,y+.151,.751,1.051,.045,.089,acero,M.metal)
      for(const s of [-1,1])m.tube([.56,y+s*.097,.692],[.56,y+s*.097,.742],.054,.05,rojo,M.metal,10)
    }
    m.box(0,2.811,0,.628,1.191,.917,acero,M.metal)
    m.box(0,2.391,0,1.938,.347,1.514,acero,M.metal)
  })
}

function cocina(m,r){
  paño(m,0,1.706,-fondo+.021,ancho*2,3.407,0xe2ddd5,M.tile,[0,0,4.114,1.711])
  m.box(0,2.429,-fondo+.074,ancho*2,.221,.112,rojo,M.porcelain)
  for(let i=0;i<2;i++){
    const y=1.727+i*.49
    m.box(2.07,y,-4.611,3.868,.04,.47,acero,M.metal)
    for(let j=0;j<8;j++){
      const x=.539+j*.408
      m.post(x,y+.022,-4.567,.287,.129,j%3?rojo:verde,M.porcelain,9)
      m.post(x,y+.108,-4.567,.126,.133,blanco,M.plaster,9)
      m.post(x,y+.311,-4.567,.038,.136,acero,M.metal,9)
    }
  }
  horno(m,-2.682,-4.153)
  m.box(2.346,.487,-4.195,3.36,.975,1.287,acero,M.metal)
  m.box(2.346,1.012,-4.119,3.42,.118,1.376,blanco,M.marble)
  for(let i=0;i<3;i++)for(let j=0;j<5+i*2;j++){
    const x=1.428+.869*i,y=1.114+j*.071
    m.box(x,y,-4.144,.527,.067,.527,blanco)
    m.box(x,y,-3.879,.489,.037,.006,rojo)
  }
  r.person(-1.773,-2.538,-2.669,4)
  r.person(2.301,-1.986,-2.923,7)
}

function mostrador(m,r){
  m.box(0,.499,-.713,2*ancho,.99,1.183,rojo,M.porcelain)
  m.box(0,1.027,-.703,2*ancho,.089,1.297,blanco,M.marble)
  m.box(0,.133,-.118,2*ancho,.191,.028,acero,M.metal)
  r.block(0,-2.458,ancho*2,4.811,1.079)
  for(const s of [-1,1]){
    const x=s*1.151,c=s===1?rojo:verde
    m.box(x,1.318,-.411,.995,.459,.096,c,M.porcelain)
    letters(m,s===1?'PEPPERONI':'HUERTA',[x,1.317,-.351],[1,0],.886,.216,blanco)
    m.box(x,1.089,-.409,.778,.039,.334,negro,M.metal)
    m.box(x,1.742,-1.354,.081,1.332,.079,acero,M.metal)
    for(let i=0;i<4;i++)m.box(s*(2.348+i*.488),1.473,-.793,.381,.802,.518,blanco)
    m.box(s*3.089,1.479,-.413,1.979,.854,.078,negro,M.metal)
    letters(m,s===1?'RECOGIDA':'PEDIDOS',[s*3.089,1.646,-.35],[1,0],1.689,.264,blanco)
    paño(m,s*3.089,1.49,-.37,1.742,.028,c)
    letters(m,s===1?'CAJA PARA LLEVAR':'ELIGE DOS MITADES',[s*3.089,1.323,-.35],[1,0],1.671,.151,blanco)
    lampara(m,s*2.96,-1.069)
  }
  // El paso de cocina deja sitio para la caja abierta sobre los rodillos.
  m.box(0,.987,-1.791,.722,.14,1.343,acero,M.metal)
  for(let i=0;i<20;i++){
    const z=-2.248+i*.063
    m.tube([-.329,1.047,z],[.329,1.047,z],.024,.024,acero,M.chrome,8)
  }
  for(const s of [-1,1])m.box(s*.357,1.393,-1.724,.062,.698,1.274,rojo,M.metal)
  m.box(0,1.734,-1.704,.812,.091,1.337,rojo,M.metal)
  m.box(0,1.681,-1.264,.625,.031,.064,oro,M.lamp)
  m.box(0,2.181,-1.301,2.506,.482,.149,negro,M.metal)
  letters(m,'MITAD Y MITAD',[0,2.173,-1.219],[1,0],2.228,.372,blanco)
  cajasPizza(r)
}

function sala(m,r,techo){
  m.floor(0,0,0,ancho*2,fondo*2,0xf5dfbd,M.tile,[0,0,5,6])
  techo.box(0,alto+.082,0,ancho*2+.216,.164,fondo*2+.218,blanco,M.plaster)
  for(const s of [-1,1]){
    techo.box(0,alto/2,s*(fondo+.054),ancho*2,.108+alto,.108,blanco,M.plaster)
    techo.box(s*(ancho+.054),alto/2,0,.108,alto+.108,fondo*2,blanco,M.plaster)
  }
  m.at(pose(0,0,fondo,Math.PI),()=>{
    for(const s of [-1,1]){
      const x=s*2.488
      paño(m,x,1.448,.016,2.963,2.114,0x93bdce,M.window)
      for(const u of [-.607,.607])m.box(x+u,1.445,.029,.064,2.112,.083,acero,M.metal)
      m.box(x,.912,.054,2.963,.145,.075,rojo,M.metal)
      m.box(.46*s,1.294,.047,.916,2.588,.088,rojo,M.metal)
      paño(m,.46*s,1.289,.095,.793,2.454,0xafcdd4,M.window)
      m.box(.123*s,1.137,.109,.063,.527,.116,acero,M.metal)
    }
    paño(m,0,2.891,.013,1.119,.351,verde)
    letters(m,'SALIDA',[0,2.884,.021],[1,0],.971,.273,blanco)
  })
  r.block(0,fondo-.063,ancho*2,.126)
  comedor(m,r)
  cocina(m,r)
  mostrador(m,r)
}

export function pizzaLopez(city,puerta,vista){
  const {yaw,pared,local}=puerta
  const origen=offset(pared,0,-fondo,yaw)
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=vista
  if(local)local.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  vista.roomId=districtRooms.pizza
  registerRoom(city,vista.roomId,[...origen,1,yaw],city.land.base(...pared)+.11,{
    name:'Pizza López',label:'Pizza López',title:'Pizza López · Argentinita, 82',
    aliases:'Vega de Acá pizzería media huerta pepperoni para llevar',
    carAccess,streetWalk,continueOnFoot,
    doors:[[0,fondo+distance(pared,access),2.41]],w:ancho,d:fondo,h:alto,
    entry:[0,fondo-.952,.028,.102],exit:[0,fondo-.238],exitDistance:1.168,
    exitAt:(x,z)=>Math.abs(x)<.987 && z>fondo-1.446?0:null,
    exitLabels:['Salir a Argentinita'],draw:sala,
    arrivals:{PizzaMitades:[-.859,.979,.212,.118]},
    hint:'Acércate al mostrador y elige una mitad a cada lado o repite el sabor.',
    ...pedidoPizza
  })
}
