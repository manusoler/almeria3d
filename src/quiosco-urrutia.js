import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

// El Silva tiene 6,40 m² de planta y su repisa gira hacia los bares.
// A diferencia del quiosco de Marqués de Heredia, la curva no tiene banco.
const a=Math.atan2(.123,1),centro=[-77.23,42.581]
const r=.961,fondo=(6.4-Math.PI*r*r/2)/(2*r),e=(fondo-r)/2,atras=e-fondo
const cal=0xfff6df,gris=0xcabfb0,hierro=0x44332f,negro=0x202126,crema=0xe6d7bd
const barro=0xb65f49,azul=0x407078,oliva=0x948455
export const enSilva=(u,v)=>offset(centro,u,v,a)

function faja(m,radio,y,top,c,mat,tapa){
  const perfil=[[-radio,atras],[radio,atras]]
  for(let i=0;i<=12;i++){
    const t=Math.PI*i/12
    perfil.push([radio*Math.cos(t),e+radio*Math.sin(t)])
  }
  for(let j=0;j<perfil.length;j++){
    const [x,z]=perfil[j],[u,v]=perfil.at(j-1)
    m.quad([x,y,z],[u,y,v],[u,top,v],[x,top,z],c,mat)
  }
  if(tapa)m.polygon(perfil,top,tapa,mat)
  return perfil
}

function baldosa(m,x,y,z,w,i){
  const tonos=[barro,azul,oliva,crema,gris]
  paño(m,x,y,z,w-.009,.233,i%4?cal:crema,M.porcelain)
  const p=(u,v)=>[x+u*w,y+.228*v,z+.004]
  const c=tonos[(i*7+1)%5]
  if(i%3===0){
    m.quad(p(-.47,0),p(0,-.47),p(.47,0),p(0,.47),c,M.paint)
    paño(m,x,y,z+.008,.079,.077,crema,M.paint)
  }else if(i%3===1){
    for(const s of [-1,1])for(const t of [-1,1])
      paño(m,x+s*w*.247,y+t*.061,z+.004,w*.327,.079,c,M.porcelain)
  }else{
    m.tri(p(-.48,-.48),p(.48,-.48),p(-.48,.48),c,M.paint)
    m.tri(p(-.12,.45),p(.45,-.12),p(.45,.45),tonos[(i+2)%5],M.paint)
  }
}

function hoja(m,x,w){
  paño(m,x,1.628,.009,w,1.157,gris,M.metal)
  paño(m,x,1.629,.021,w-.036,1.107,cal,M.metal)
  for(const s of [-1,1])paño(m,x+s*(w/2-.056),1.629,.027,.014,.991,gris,M.paint)
  m.box(x+w*.357,1.354,.043,.039,.127,.044,hierro,M.metal)
}

function mostrador(m){
  for(let i=0;i<6;i++)m.at(pose(0,0,e,Math.PI*((i+.5)/6-.5)),()=>{
    const z=r,w=2*r*Math.tan(Math.PI/12)
    m.at(pose(0,0,z),()=>{
      for(let j=0;j<4;j++)for(let k=0;k<2;k++)
        baldosa(m,(k-.5)*w/2,.132+j*.242,.012,w/2,i*11+j*5+k)
    })
  })
  for(let i=0;i<5;i++){
    const t=Math.PI*((i+.5)/5-.5)
    m.at(pose(0,0,e,t),()=>m.at(pose(0,0,r-.071),()=>hoja(m,0,.572)))
  }
  const mitad=(atras+e)/2
  m.at(pose(r,0,mitad,-Math.PI/2),()=>{
    for(let i=0;i<10;i++)for(let j=0;j<4;j++)
      baldosa(m,(i-4.5)*fondo/10,.132+j*.242,.019,fondo/10,i*17+j*4)
    for(let j=0;j<4;j++)hoja(m,(j-1.5)*.544,.532)
    m.box(0,1.019,.103,fondo+.041,.08,.251,negro,M.marble)
    m.box(0,2.351,.072,fondo+.045,.314,.162,cal,M.plaster)
    letters(m,'KIOSCO SILVA',[0,2.351,.161],[1,0],2.198,.219,negro)
    m.box(0,2.564,.434,fondo+.161,.139,1.082,cal,M.plaster)
    m.box(0,2.633,.473,fondo+.182,.044,1.053,negro,M.metal)
    for(const s of [-1,1])m.box(.774*s,2.489,.508,.448,.019,.113,0xffdb9c,M.lamp)
  })
}

export function* quioscoSilva(world){
  yield* forecourtSteps(world,[...centro,a],function*({m,p,city,y,soffit,patch}){
    const perfil=faja(m,r,-.251,1.022,crema,M.marble)
    faja(m,r+.112,.989,1.055,negro,M.marble,negro)
    faja(m,r-.083,1.047,2.434,gris,M.metal)
    faja(m,r+.068,2.211,2.574,cal,M.plaster,cal)
    faja(m,r+.021,2.559,2.858,cal,M.plaster)
    faja(m,r+.078,2.844,2.904,negro,M.metal,gris)
    city.solidShape(perfil.map(q=>p(...q)),2.904)
    soffit(r+.487,(e+atras)/2,.981,fondo+.145,2.492)
    patch(.215,.028,2.967,4.073,0xc17e5a,M.paving,.021,1.3)
    yield
    mostrador(m)
    m.at(pose(0,0,atras,Math.PI),()=>{
      m.box(0,1.049,.011,1.117,2.233,.092,hierro,M.metal)
      m.box(0,1.047,.063,1.032,2.193,.061,gris,M.metal)
      for(let j=0;j<8;j++)m.box(0,1.572+.057*j,.109,.836,.021,.029,negro,M.metal)
      m.box(.383,1.085,.137,.127,.049,.043,hierro,M.metal)
    })
    city.fixture(p(r+.516,-.386),y+2.435,.218)
  },4,168)
}
