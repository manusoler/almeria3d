import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { contorno, maceta, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xfff9e4,crema=0xe6d4b8,arena=0xd4bca3,azul=0x465581
const metal=0x33303c,laton=0xd4ad67,madera=0x724539
const carmin=0xec4966,morado=0x9664f2,fondo=0x251d31

function casas(o){
  const {m,w,cota,nivel,detalle,b}=o
  const once=b.levels===2
  muro(o,once?cal:0xd9ac88,once?crema:arena)
  const n=once?3:5
  balcones(o,n,1,{ancho:once?1.347:1.415,marco:once?crema:arena,persiana:once?0x87a5a9:0x9a6f59,
    curvo:!once,salida:once?.46:.521})
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w/n,y=cota(x),base=i===1?0:.401
    porton(m,x,y+base,1.479,nivel-y-base-.601,detalle,i===1?madera:metal,i!==1)
    if(detalle && !once && i%2)maceta(m,x,nivel+.141,.258,.139)
  }
  numero(m,-.952,cota(-.952)+2.216,once?'11':'15')
}

function luz(m,x,y,z,t){
  m.box(x,y,z,.044,.354,.093,metal,M.metal)
  m.tube([x,y+.16,z],[x,y+.352,z+.411],.021,.021,metal,M.metal,6)
  m.post(x,y+.156,z+.411,.234,.048,t,M.lamp,7,.098)
  m.post(x,y+.392,z+.411,.073,.128,metal,M.metal,7,.039)
}

function pub(m,t,w,h,detalle){
  paño(m,0,h*.5-.07,.035,w,h+.158,0x29315b)
  const alto=Math.min(3.128,h-.198)
  farolDePub(m,t,detalle)
  for(const s of [-1,0,1]){
    const x=s*3.376
    paño(m,x,alto*.5,.056,2.18,alto+.182,arena,M.marble)
    const b=s?0xffefe2:0xb39c89
    paño(m,x,alto*.5,.069,1.904,alto+.057,b,M.marble)
    paño(m,x,alto*.5,.079,1.766,alto,fondo,M.metal)
    if(!s){
      m.at(pose(0,0,.068),()=>porton(m,x,.052,1.56,alto-.197,detalle,metal,true))
      continue
    }
    const y=alto-.389
    paño(m,x,y-.044,.091,1.742,.723,fondo,M.metal)
    letrero(m,'4',x-.549,y,.106,.461,.498,carmin)
    letrero(m,'CALLES',x+.253,y,.106,1.092,.271)
    paño(m,x,1.076,.102,1.627,2.067,0x56496a,M.window)
    for(const a of [-1,1]){
      const u=x+a*.854
      m.box(u,1.135,.121,.032,2.271,.045,morado,M.backlit)
      m.box(x+a*.058,1.144,.156,.036,.597,.069,laton,M.chrome)
      if(detalle)m.box(u+a*.302,alto*.52,.112,.062,alto+.247,.175,crema,M.marble)
    }
    m.box(x,1.056,.122,1.697,.057,.043,carmin,M.lamp)
    if(detalle){
      m.box(x,alto+.111,.114,.292,.386,.168,crema,M.marble)
      m.post(x,alto+.347,.129,.054,.148,arena,M.marble,7)
      for(let j=0;j<7;j++){
        const u=x-.722+j*.238
        m.post(u,1.11,.139,.086,.029,j%2?morado:laton,M.backlit,6)
        m.post(u,1.196,.139,.047,.015,j%2?morado:laton,M.backlit,6)
      }
    }
  }
  // Celosía clara contigua al segundo acceso, debajo del farol.
  const x=1.681
  paño(m,x,1.397,.088,1.074,2.682,fondo)
  for(let i=0;i<5;i++){
    const y=.079+.524*i
    for(const s of [-1,0,1]){
      const u=x+s*.384
      m.tube([u,y,.108],[u-.142,y+.28,.108],.046,.042,cal,M.paint,5)
      m.tube([u-.142,y+.28,.108],[u,y+.53,.108],.042,.044,cal,M.paint,5)
    }
    m.box(x,y+.073,.101,1.078,.077,.056,cal,M.paint)
  }
  numero(m,-1.426,1.989,'13')
  return true
}

function trece(o){
  muro(o,azul,arena)
  balcones(o,3,1,{ancho:1.393,marco:arena,tallado:true,salida:.497,persiana:crema})
  const {m,nivel}=o
  paño(m,0,nivel+.591,.512,2.073,.417,0x29385e)
  letrero(m,'GESTORIA',0,nivel+.596,.524,1.839,.215,cal,M.decal)
}

function rincon(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,cal,arena,0xb7a58d)
  balcones(o,3,2,{persiana:0xb69274,salida:.368,plantas:true})
  for(const s of [-1,0,1]){
    const x=s*w*.33,y=cota(x)
    porton(m,x,y,s?1.513:1.876,nivel-y-.483,detalle,s?metal:0x435e60,!!s)
  }
  luz(m,-w*.245,nivel-.394,.171,cal)
}

function esquina(o){
  const {m,w,nivel,top,cota,detalle,i}=o
  muro(o,crema,crema)
  const alto=(top-nivel-.325)/2
  for(let j=0;j<2;j++){
    const y=nivel+j*alto
    for(const s of [-1,1]){
      const x=w*.218*s
      balconera(m,x,y+.297,w*.312,alto-.455,crema,detalle,false)
    }
    vuelo(m,0,y,w-.32,.252,crema,detalle)
  }
  for(const s of [-1,1]){
    const x=w*.226*s,y=cota(x)
    porton(m,x,y,w*.323,nivel-y-.216,detalle,metal,s===1)
  }
  if(i===5)placaCalle(m,w/2-.744,nivel-.17,'SAN PEDRO')
  else placaCalle(m,-w/2+.752,nivel-.17,'GUZMAN')
}

// La finca del 11 falta en las huellas de esta versión del plano.
// Cerrar entre los dos muros medianeros, sin tapar la calle ni el patio.
function once(city,esquina,trece){
  const norte=contorno(esquina),sur=contorno(trece)
  if(norte.length!==6 || sur.length!==15 || city.buildingAt(-58.46,175.993,1.598))return
  const points=[norte[0],sur[14],sur[13],sur[12],sur[11],sur[10],
    [-51.728,176.207],[-51.414,171.669],norte[1]]
  city.addBuilding({points,type:'yes',levels:2,height:7.742},bounds(points))
  const b=city.buildings.at(-1)
  b.frentesCentro=[casas]
  return b
}

function alto(city,points,pie){
  city.addBuilding({points,type:'yes',part:true,minHeight:pie,height:pie+3.073,levels:1},bounds(points))
  const b=city.buildings.at(-1)
  b.frentesCentro=[({m,w,y,top})=>{
    paño(m,0,top-1.583,0,w,3.176,cal,M.plaster)
    for(const s of [-1,0,1])balconera(m,s*.297*w,top-2.376,1.554,1.327,arena,false,false)
  }]
}

export function* frentesCuatroCalles(city){
  const fachada=fachadasEduardo(city)
  const c=fachada(-56.25,167.95,5,6.577,esquina)
  const b=fachada(-56.895,184.845,14,10.134,trece)
  if(!c || !b || b.facades?.has(14))return
  fachada(-56.25,167.95,4,10.08,esquina)
  fachada(-72.015,169.115,7,8.288,rincon)
  fachada(-72.015,169.115,5,9.639,rincon)
  fachada(-52.615,195.765,5,17.534,casas)
  yield
  const casa=once(city,c,b)
  if(casa)alto(city,[[-57.978,171.264],[-58.351,179.804],[-54.229,179.854],[-54.076,176.021],
    [-51.782,176.183],[-51.458,171.731]],casa.height)
  Object.assign(b,{height:7.842,levels:2})
  alto(city,[[-58.651,180.818],[-59.101,190.737],[-51.844,190.873],[-51.311,182.967],
    [-52.152,182.795],[-51.982,180.144],[-57.723,180.044],[-57.936,180.872]],b.height)
  yield
  const t=alta(city,b,14,.061,10.072,'pub','Pub 4 Calles','13',pub,'Calle San Pedro')
  if(!t)return
  t.nombres=['4 Calles','Cuatro Calles','Pub Cuatro Calles','4 Calles Pub','One San Pedro']
  luzDePub(city,t,2.067,4.598,.484)
  return t
}
