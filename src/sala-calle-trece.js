import { mesaTrece } from './billar-fisica.js'
import { billar } from './billar.js'
import { salaDeportiva } from './deporte-sala.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { montarBillar } from './mesa-billar.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { vinilosTrece } from './ventanas-calle-trece.js'

const w=4.617,d=5.412,h=3.376,puerta=3.325
const negro=0x191925,azulejo=0x526372,blanco=0xf6ecd9,azul=0x558dfa,rojo=0xff4058
const acero=0x777586,laton=0xd6ac60
const texto=(m,s,x,y,z,w,h,color=blanco)=>letters(m,s,[x,y,z],[1,0],w,h,color,null,M.backlit)

function barra(m,r){
  const z=-3.461
  r.block(.883,z,6.426,.77,1.161)
  r.block(1.047,-d+.211,6.056,.432,2.597)
  m.box(.883,.534,z,6.323,1.068,.644,0x44333b,M.iroko)
  m.box(.883,1.101,z,6.426,.12,.77,0x3e5964,M.marble)
  m.box(.883,1.016,z+.333,6.221,.047,.044,azul,M.lamp)
  for(let i=0;i<15;i++)m.box(-2.154+i*.435,.459,z+.336,.047,.887,.031,acero,M.metal)
  m.box(1.047,1.249,-d+.154,6.044,2.493,.304,negro,M.iroko)
  for(let i=0;i<3;i++){
    const y=1.073+.448*i
    m.box(1.06,y,-d+.245,6.021,.067,.381,acero,M.metal)
    m.box(1.06,y,-d+.434,6.016,.031,.023,i===1?azul:rojo,M.backlit)
    for(let j=0;j<25;j++){
      if(j>=7 && j<18 && i)continue
      const x=-1.786+j*.236,tono=[0x398471,0x78466f,0xcd623b,0x448aa4][(i+j)%4]
      m.post(x,y+.033,-d+.351,.224,.059,tono,M.glass,7)
      m.post(x,y+.077,-d+.351,.103,.061,blanco,M.paint,7)
      m.post(x,y+.259,-d+.351,.094,.049,tono,M.glass,7,.022)
    }
  }
  paño(m,1.062,1.933,-d+.474,2.494,.914,negro,M.metal)
  texto(m,'CALLE 13',1.062,1.918,-d+.496,2.353,.658,rojo)
  for(const x of [-1.583,-.333,1.051,2.462,3.737]){
    const v=z+.906
    r.block(x,v,.467,.467,.812)
    m.post(x,0,v,.761,.226,negro,M.metal,4,.169)
    m.post(x,.737,v,.075,.238,0xdcdcde,M.paint,6)
    m.post(x,.814,v,.008,.155,negro,M.paint,9)
    m.post(x,1.161,z+.062,.009,.107,blanco,M.paint,10)
    m.post(x,1.171,z+.062,.147,.056,0xcc6c38,M.glass,10,.071)
    m.post(x,1.314,z+.062,.012,.07,0xffdba9,M.paint,10)
  }
  r.person(.017,-4.372,2.738,9)
  r.person(2.879,-.88,.614,3)
  r.person(3.564,-1.088,-1.786,8)
}

function taquera(m,r){
  r.block(-w+.16,-1.889,.326,2.114,2.227)
  m.at(pose(-w,0,-1.889,-Math.PI/2),()=>{
    paño(m,0,1.139,.089,2.149,2.191,negro,M.metal)
    texto(m,'BILLAR',0,2.011,.123,1.718,.316,blanco)
    for(const y of [.128,1.165])m.box(0,y,.181,2.134,.062,.293,acero,M.metal)
    for(let i=0;i<9;i++){
      const x=.215*(i-4)
      if(!i)continue
      const c=i%2?rojo:azul
      m.post(x,.14,.232,.595,.023,c,M.paint,7,.017)
      m.post(x,.735,.232,.961,.017,laton,M.iroko,7,.009)
      m.post(x,1.693,.232,.024,.009,azul,M.paint,7)
    }
  })
}

function sala(m,r,techo){
  m.floor(0,0,0,w*2,d*2,0x392c36,M.tile,[0,0,w*1.52,d*1.52])
  techo.box(0,h+.075,0,2*w,.154,2*d,0x2d2337,M.plaster)
  for(const s of [-1,1]){
    techo.box(0,h/2,s*(d+.074),2*w,h,.151,azulejo,M.tile)
    m.box(s*(w+.074),h/2,0,.151,h,d*2,azulejo,M.tile)
    m.box(s*(w-.036),.063,0,.072,.126,d*2,negro,M.metal)
    m.box(0,.063,s*(d-.042),w*2,.126,.084,negro,M.metal)
    for(const y of [2.774,h-.047]){
      m.box(s*(w-.079),y,0,.077,.034,2*d,rojo,M.lamp)
      m.box(0,y,s*(d-.074),2*w,.034,.077,rojo,M.lamp)
    }
    m.box(s*2.813,h-.057,0,.033,.031,2*d-2.614,azul,M.lamp)
    m.box(0,h-.057,s*(d-1.304),5.641,.031,.033,azul,M.lamp)
    const x=puerta+s*.534
    m.box(x,1.172,d-.097,1.081,2.344,.201,negro,M.metal)
    m.box(x,1.159,d-.199,.978,2.093,.037,0x434658,M.window)
    m.box(x,.794,d-.221,1.048,.111,.023,rojo,M.backlit)
    m.box(puerta+s*.111,1.144,d-.247,.059,.401,.074,acero,M.chrome)
  }
  r.block(puerta,d-.132,2.171,.264,2.344)
  letters(m,'SALIDA',[puerta,2.549,d-.153],[-1,0],1.266,.237,blanco,null,M.backlit)
  m.at(pose(0,0,d,Math.PI),()=>{
    vinilosTrece(m,2.262,1.712,3.221,1.461,6.759,true)
    vinilosTrece(m,-.687,1.712,1.597,1.461,10.368,true)
  })
  m.at(pose(-w,0,d,-Math.PI/2),()=>{
    vinilosTrece(m,2.182,1.712,3.319,1.506,2.972,true)
    vinilosTrece(m,5.071,1.712,1.711,1.506,0,true)
  })
  m.at(pose(w,0,1.745,Math.PI/2),()=>{
    for(const [i,n] of [1,2,8,13].entries()){
      const x=i*1.081-1.62
      paño(m,x,1.798,.046,.928,1.51,negro,M.metal)
      m.tube([x,1.797,.056],[x,1.797,.069],.367,.367,[laton,azul,0x333139,rojo][i],M.paint,21)
      texto(m,String(n),x,1.793,.081,.529,.441)
    }
  })
  barra(m,r)
  taquera(m,r)
  montarBillar(m,r)
}

export function salaCalleTrece(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,-puerta,-d-1.146,yaw),id=districtRooms.trece
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.064,{
    name:'Calle 13',title:'Calle 13',label:'Calle 13 · San Pedro, 6',w,d,h,draw:sala,
    aliases:'Centro pubs Calle Trece mesa de billar San Pedro',carAccess,streetWalk,continueOnFoot,
    doors:[[puerta,d+1.146,2.032]],exitDistance:0,exitLabels:['Salir a San Pedro'],
    entry:[puerta,4.464,-1.177,.074],exit:[puerta,d-.219],exitAt:(x,z)=>Math.abs(x-puerta)<.989 && z>d-1.174?0:null,
    hint:'Busca las dos lámparas sobre la mesa de paño rojo y acércate por el lado de la barra.',
    arrivals:{MesaBillar:[.136,1.381,-1.799,.345],Billar:[...mesaTrece.acceso.slice(0,2),-1.448,.278]},
    startAt:'Billar',...salaDeportiva(billar)
  })
}
