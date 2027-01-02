import { mesaTrece, tapete } from './billar-fisica.js'
import { billarEn } from './billar.js'
import { salaDeportiva } from './deporte-sala.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { lamparas, montarBillar, tablero } from './mesa-billar.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=8.6,d=6.2,h=3.376,puerta=5.9,umbral=1.146
const negro=0x17181d,pared=0x30343c,zocalo=0x1f2229,moqueta=0x2b3039,blanco=0xf4efe2
const azul=0x2f7fc4,banda=0x1f5f9a,sombra=0x173f66,celeste=0x8fd0ff,acero=0x80858e,laton=0xd6ac60
const columnas=[-6.6,-3.5,-.4,2.7],filas=[-3.3,.9]
// Se juega en la mesa más cercana a la puerta, desde el lado de la barra.
export const mesaMasterpool={...mesaTrece,sala:'Masterpool 3.0',u:2.7,v:.9,acceso:[3.879,1.067,1.08]}
const texto=(m,s,x,y,z,ancho,alto,color=blanco)=>letters(m,s,[x,y,z],[1,0],ancho,alto,color,null,M.backlit)

function mesas(m,r){
  const {x:a,z:b,borde,alto,radio}=tapete
  for(const [i,u] of columnas.entries())for(const [j,v] of filas.entries()){
    if(u===mesaMasterpool.u && v===mesaMasterpool.v)continue
    m.at(pose(u,0,v),()=>{
      tablero(m,azul,banda)
      lamparas(m)
      // Una partida a medias distinta en cada mesa.
      const k=i*2+j
      for(const [n,x,z] of [[0,.11-.05*k,.52-.09*k],[1,-.21+.06*k,-.31],[2,.19,.08*k-.4],[8,.03*k-.1,-.62+.07*k]]){
        const color=[blanco,0xffce12,0x1766ef,0,0,0,0,0,0x181724][n]
        m.ellipsoid(x,alto+radio,z,radio,radio,radio,color,M.paint,8,5)
      }
    })
    r.block(u,v,(a+borde)*2,(b+borde)*2,alto+.038)
  }
}

function barra(m,r){
  const x=7.42,z=-2.6,largo=5.4
  r.block(x,z,.78,largo,1.161)
  r.block(w-.2,z,.4,largo+.5,2.6)
  m.box(x,.534,z,.66,1.068,largo,0x2a2f38,M.iroko)
  m.box(x,1.101,z,.78,.12,largo+.1,0x3a4048,M.marble)
  m.box(x-.335,1.016,z,.044,.047,largo-.2,azul,M.lamp)
  m.box(w-.16,1.3,z,.3,2.6,largo+.4,negro,M.iroko)
  for(let i=0;i<3;i++){
    const y=1.12+.46*i
    m.box(w-.36,y,z,.38,.06,largo+.2,acero,M.metal)
    m.box(w-.54,y,z,.023,.031,largo+.2,i===1?celeste:azul,M.backlit)
    for(let j=0;j<20;j++){
      const v=z-largo/2+.25+j*.257,tono=[0x398471,0x8a5a2b,0xcd623b,0x448aa4][(i+j)%4]
      m.post(w-.42,y+.033,v,.224,.059,tono,M.glass,7)
      m.post(w-.42,y+.259,v,.094,.049,tono,M.glass,7,.022)
    }
  }
  m.at(pose(w-.03,0,z,Math.PI/2),()=>{
    paño(m,0,2.72,.04,3.4,.74,negro,M.metal)
    texto(m,'MASTERPOOL 3.0',0,2.72,.06,3.1,.36)
  })
  for(const v of [-4.6,-3.5,-2.4,-1.3,-.2]){
    const u=x-.86
    r.block(u,v,.44,.44,.812)
    m.post(u,0,v,.761,.21,negro,M.metal,4,.16)
    m.post(u,.737,v,.075,.22,0x27425f,M.seat,8)
  }
  r.person(w-.82,-3.1,-Math.PI/2,9)
  r.person(x-.86,-1.3,Math.PI/2,3)
}

function pantalla(m){
  const x=-2,y=1.98
  m.box(x,y,-d+.07,4.5,2.55,.12,negro,M.metal)
  paño(m,x,y,-d+.135,4.3,2.36,0x2f8a4c,M.lamp)
  for(let i=0;i<8;i++)paño(m,x-1.88+i*.537,y,-d+.137,.268,2.36,0x379a56,M.lamp)
  paño(m,x,y,-d+.139,.03,2.36,blanco,M.lamp)
  for(const s of [-1,1])paño(m,x+s*1.85,y,-d+.139,.6,1.2,0x3fa35f,M.lamp)
  paño(m,x,y+1.04,-d+.141,1.3,.2,negro,M.metal)
  texto(m,'1 - 0',x,y+1.04,-d+.145,.8,.14)
  // Cuadro del torneo de bola 9 a la derecha de la pantalla.
  const c=3.2
  paño(m,c,1.86,-d+.09,2.5,1.7,0x1d3a54,M.metal)
  texto(m,'TORNEO BOLA 9',c,2.46,-d+.1,2.1,.22,0xffce12)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    paño(m,c-.86+j*1.08,2.05-i*.28,-d+.1,.62,.16,blanco,M.paint)
    if(j)paño(m,c-.32,2.05-i*.28,-d+.1,.28,.02,celeste,M.paint)
  }
  paño(m,c+.86,1.63,-d+.1,.5,.18,0xffce12,M.paint)
}

function taqueras(m,r){
  for(const v of [-3.3,.9]){
    r.block(-w+.16,v,.326,2.114,2.227)
    m.at(pose(-w,0,v,-Math.PI/2),()=>{
      paño(m,0,1.139,.089,2.149,2.191,negro,M.metal)
      texto(m,'TACOS',0,2.011,.123,1.3,.26)
      for(const y of [.128,1.165])m.box(0,y,.181,2.134,.062,.293,acero,M.metal)
      for(let i=0;i<9;i++){
        const x=.215*(i-4)
        m.post(x,.14,.232,.595,.023,i%2?azul:negro,M.paint,7,.017)
        m.post(x,.735,.232,.961,.017,laton,M.iroko,7,.009)
      }
    })
  }
}

function veladores(m,r){
  for(const [i,u] of [-6.4,-3.4,-.4].entries()){
    const v=4.55
    r.block(u,v,.62,.62,1.08)
    m.post(u,0,v,1.04,.05,acero,M.metal,8)
    m.post(u,1.04,v,.045,.33,negro,M.iroko,14)
    m.post(u,0,v,.03,.24,negro,M.metal,10)
    for(const s of [-1,1]){
      r.block(u+s*.72,v,.4,.4,.78)
      m.post(u+s*.72,0,v,.71,.19,negro,M.metal,4,.15)
      m.post(u+s*.72,.71,v,.07,.2,0x27425f,M.seat,8)
    }
    m.post(u+.12,1.085,v-.08,.14,.035,[0xcc6c38,0xe0b64a,0xcc6c38][i],M.glass,8,.03)
  }
  r.person(-5.68,4.55,-Math.PI/2,5)
  r.person(-4.12,4.55,Math.PI/2,7)
  r.person(-5.3,-1.3,.5,2)
  r.person(-.4,-5.15,0,6)
}

function sala(m,r,techo){
  m.floor(0,0,0,w*2,d*2,moqueta,M.tile,[0,0,w*1.5,d*1.5])
  techo.box(0,h+.075,0,2*w,.154,2*d,0x22252c,M.plaster)
  for(const s of [-1,1]){
    techo.box(0,h/2,s*(d+.074),2*w,h,.151,pared,M.plaster)
    m.box(s*(w+.074),h/2,0,.151,h,d*2,pared,M.plaster)
    m.box(s*(w-.036),.5,0,.072,1,d*2,zocalo,M.iroko)
    m.box(0,.5,s*(d-.042),w*2,1,.084,zocalo,M.iroko)
    m.box(s*(w-.079),1.03,0,.077,.034,2*d,azul,M.lamp)
    m.box(0,1.03,s*(d-.074),2*w,.034,.077,azul,M.lamp)
    m.box(s*(w-.079),h-.047,0,.077,.034,2*d,celeste,M.lamp)
    const x=puerta+s*.534
    m.box(x,1.172,d-.097,1.081,2.344,.201,negro,M.metal)
    m.box(x,1.159,d-.199,.978,2.093,.037,0x434658,M.window)
    m.box(puerta+s*.111,1.144,d-.247,.059,.401,.074,acero,M.chrome)
  }
  r.block(puerta,d-.132,2.171,.264,2.344)
  letters(m,'SALIDA',[puerta,2.549,d-.153],[-1,0],1.266,.237,blanco,null,M.backlit)
  // Cartel del semisótano y bola 8 en la pared de la entrada.
  m.at(pose(0,0,d,Math.PI),()=>{
    paño(m,-2.3,1.7,.09,2.6,1.5,negro,M.metal)
    texto(m,'SEMISÓTANO',-2.3,2.12,.1,2.1,.2,celeste)
    texto(m,'8 MESAS DE POOL',-2.3,1.62,.1,2.2,.2)
    m.tube([2.6,1.8,.09],[2.6,1.8,.1],.62,.62,negro,M.paint,22)
    m.tube([2.6,1.8,.1],[2.6,1.8,.106],.3,.3,blanco,M.paint,18)
    letters(m,'8',[2.6,1.8,.11],[1,0],.24,.4,negro,null,M.backlit)
  })
  barra(m,r)
  pantalla(m)
  taqueras(m,r)
  veladores(m,r)
  mesas(m,r)
  montarBillar(m,r,mesaMasterpool,azul,banda,sombra)
}

export function salaMasterpool(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,-puerta,-d-umbral,yaw),id=districtRooms.masterpool
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.064,{
    name:'Masterpool 3.0',title:'Masterpool 3.0',label:'Masterpool 3.0 · Pérez Galdós, 29',w,d,h,draw:sala,
    aliases:'Regiones Devastadas billar pool Master Pool bola 9 semisótano Pérez Galdós 29',carAccess,streetWalk,continueOnFoot,
    doors:[[puerta,d+umbral,2.032]],exitDistance:0,exitLabels:['Salir a Pérez Galdós'],
    entry:[puerta,5.2,-.86,.074],exit:[puerta,d-.219],exitAt:(x,z)=>Math.abs(x-puerta)<.989 && z>d-1.174?0:null,
    hint:'La mesa libre es la primera a la izquierda de la puerta. Acércate por el lado de la barra.',
    arrivals:{MesasMasterpool:[5.3,3.7,-.98,.12],BarraMasterpool:[5.5,-2.6,1.45,.06],
      BillarMasterpool:[...mesaMasterpool.acceso.slice(0,2),-1.448,.278]},
    startAt:'BillarMasterpool',...salaDeportiva(billarEn([mesaMasterpool]))
  })
}
