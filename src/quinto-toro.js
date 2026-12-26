import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { barril } from './terrazas-centro.js'

const nogal=0x61311f,roble=0x9b5934,bronce=0xb48b51,laton=0xd2a05c
const plata=0xb2b3ad,verde=0x215937,blanco=0xfffaeb,hierro=0x3c3932
const faroles=[-4.128,1.419]
const fondoTonel=.429

// La banderola se lee en ambas direcciones de Juan Leal.
function rotulo(m,detalle){
  const radio=1.043,n=detalle?24:12
  const p=(i,z)=>[radio*Math.cos(i*Math.PI/n),radio*Math.sin(i*Math.PI/n),z]
  for(let i=0;i<n;i++){
    m.quad(p(i,-.06),p(i+1,-.06),p(i+1,.06),p(i,.06),plata,M.metal)
    if(detalle)m.tube(p(i,.056),p(i+1,.056),.033,.033,plata,M.metal,5,false)
  }
  m.box(0,0,0,radio*2,.056,.152,plata,M.metal)
  const texto='EL QUINTO TORO'
  for(const giro of [0,Math.PI])m.at(pose(0,0,0,giro),()=>{
    for(let i=0;i<n;i++)m.tri(p(i,.061),p(i+1,.061),[0,0,.061],verde,M.metal)
    for(let i=0;i<texto.length;i++){
      if(texto[i]===' ')continue
      const a=((texto.length-1)*.5-i)*.199
      m.at(pose(-.833*Math.sin(a),.833*Math.cos(a),.078,0,0,a),()=>{
        letters(m,texto[i],[0,0,0],[1,0],.146,.274,blanco,null,M.backlit)
      })
    }
    if(!detalle)return
    // Testuz dorada entre las dos puntas del arco.
    for(const s of [-1,1]){
      const linea=[[0,.485],[.133,.466],[.235,.487],[.285,.586],[.273,.453],[.137,.389],
        [.18,.341],[.102,.202],[.093,.113],[0,.087]]
      const punto=([x,y])=>[x*s,y,.089]
      for(let j=1;j<linea.length;j++)m.tube(punto(linea[j-1]),punto(linea[j]),.014,.014,laton,M.metal,5,false)
    }
  })
}

function montante(m,x,d,detalle){
  // Tres calles de vidrio ahumado y las esquinas superiores cortadas.
  const r=d*.5,a=r-.328
  paño(m,x,3.951,.079,d,2.166,0x413c35,M.window)
  m.quad([x-r,5.034,.079],[x+r,5.034,.079],[x+a,5.437,.079],[x-a,5.437,.079],0x454039,M.window)
  m.box(x,5.437,.114,a*2,.096,.151,nogal,M.iroko)
  for(const s of [-1,1]){
    m.tube([x+s*r,5.031,.118],[x+s*a,5.436,.118],.073,.073,nogal,M.iroko,4)
    m.box(x+s*r,3.952,.117,.099,2.197,.153,nogal,M.iroko)
    if(detalle)m.box(x+s*r/3,4.145,.112,.063,2.503,.127,roble,M.iroko)
  }
  m.box(x,2.831,.137,d+.1,.146,.204,nogal,M.iroko)
  if(detalle)for(const y of [3.74,4.583])m.box(x,y,.111,d,.08,.137,roble,M.iroko)
}

function puerta(m,x,d,hoja,detalle){
  const r=d/2
  paño(m,x,1.293,.063,d,3.047,0x9d6943,M.grocers,[.23,.005,.75,.245])
  m.box(x,.058,.127,d,.164,.343,0xe6dbca,M.marble)
  for(const s of [-1,1]){
    m.box(x+s*r,1.302,.162,.13,2.982,.247,nogal,M.iroko)
    m.box(x+s*(r+.099),1.299,.174,.098,2.984,.283,0x776859,M.iroko)
  }
  const w=d*(hoja?.429:.84),u=x+(r-w*.5-.035)*(hoja?1:-1)
  paño(m,u,1.412,.123,w,2.643,nogal,M.iroko)
  paño(m,u,1.812,.151,w-.105,1.697,hoja?0x50342b:0x643b1c,M.window)
  if(!detalle)return
  for(let j=0;j<4;j++)paño(m,u,1.307+j*.347,.166,w,.04,roble,M.iroko)
  for(let j=0;j<(hoja?2:4);j++){
    const ancho=w/(hoja?2:4),v=u-w/2+ancho*(j+.5)
    paño(m,v,.502,.145,ancho-.084,.659,roble,M.iroko)
    paño(m,v,.502,.163,ancho-.124,.612,nogal,M.iroko)
    if(j)paño(m,v-ancho*.5,1.818,.172,.051,1.725,roble,M.iroko)
  }
  const tirador=u+(hoja?-1:1)*(w/2-.078)
  m.box(tirador,1.151,.202,.045,.243,.076,bronce,M.metal)
  if(hoja){
    m.box(x-.475,2.496,.104,.029,.55,.033,bronce,M.metal)
    m.ellipsoid(x-.475,2.214,.117,.118,.145,.084,0xffcb72,M.lamp,7,4)
  }
}

function taberna(m,t,w,h,detalle){
  for(const [x,d] of [[-2.813,1.839],[-.012,1.844],[2.942,2.013]])montante(m,x,d,detalle)
  puerta(m,-2.813,1.824,true,detalle)
  puerta(m,-.012,1.836,false,detalle)
  paño(m,2.942,1.156,.069,2.037,3.22,0x584433,M.shutter,[0,0,1.8,2.971])
  paño(m,2.942,1.223,.081,1.506,2.886,0x3b3028,M.shutter,[0,0,1.8,2.971])
  m.at(pose(-1.417,3.306,1.333,Math.PI/2),()=>rotulo(m,detalle))
  for(const [y,z] of [[3.31,.432],[3.922,.629]])m.box(-1.417,y,z*.5,.056,.052,z,hierro,M.metal)
  for(const x of faroles){
    m.box(x,3.126,.148,.157,.657,.289,hierro,M.metal)
    farolDePared(m,x,2.957,hierro,0xffe185)
  }
  if(detalle){
    paño(m,-1.406,3.056,.058,.311,.386,0x182b40)
    letters(m,'BAR',[-1.406,3.07,.064],[1,0],.24,.148,blanco)
    paño(m,1.426,2.214,.086,.319,.395,0xeae3d8)
    letters(m,'6',[1.426,2.231,.093],[1,0],.215,.26,nogal)
    for(const x of faroles)paño(m,x,1.779,.097,.117,.251,bronce,M.metal)
  }
  for(const [x,y] of t.toneles)m.at(pose(x,y,fondoTonel),()=>{
    barril(m,0,0,roble,laton)
    if(detalle){
      m.box(-.092,1.153,-.078,.192,.122,.116,plata,M.chrome)
      m.box(-.092,1.233,-.078,.151,.078,.04,blanco,M.plain)
      m.post(.115,1.087,-.044,.041,.087,plata,M.chrome,9)
    }
  })
  return true
}

export function quintoToro(city,t){
  const yaw=Math.atan2(t.dz,t.dx),p=(u,v)=>offset(t.wall,u,v,yaw),base=city.land.base(...t.wall)
  t.modelo=taberna
  t.number='6'
  t.toneles=[-4.101,1.431].map(x=>{
    const punto=p(x,fondoTonel)
    city.prop('wall',...punto,0,.362,1.084)
    return [x,city.land.base(...punto)-base]
  })
  for(const x of faroles)city.fixture(p(x,.89),base+2.937,.533)
}
