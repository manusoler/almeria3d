import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { frente, paño, reja } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub } from './pubs-eduardo.js'

const rosa=0xf5c1a8,piedra=0xba9e80,cal=0xffefd6,papel=0xf5eddf,hierro=0x342f2c
const base=0x817d73,negro=0x242127
const centro=-1.613

function placa(m,detalle){
  const altura=2.282
  m.box(centro,altura,.079,1.176,.794,.1,papel,M.marble)
  m.box(centro,altura+.414,.128,1.204,.029,.153,hierro,M.metal)
  const texto=(t,y,w,h)=>letters(m,t,[centro,altura+y,.144],[1,0],w,h,negro)
  texto('JOSÉ PADILLA',.014,1.037,.156)
  if(!detalle)return
  texto('AQUÍ NACIÓ',.186,.773,.087)
  texto('23 DE MAYO DE 1889',-.166,.937,.092)
  texto('ALMERÍA',-.294,.424,.064)
  for(const s of [-1,1]){
    const x=centro+s*.46
    m.tube([x,altura+.214,.132],[x,altura+.214,.15],.073,.073,hierro,M.metal,10)
    paño(m,x,altura+.211,.154,.059,.069,papel,M.marble)
    for(const k of [-1,1])m.box(x+.088*s,altura+.344*k,.138,.024,.024,.033,base,M.chrome)
  }
  for(const v of [.293,.326])paño(m,centro,altura+v,.137,.744,.009,piedra,M.paint)
}

function zaira(m,t,w,h,detalle){
  const y=Math.min(h-.42,2.721)
  paño(m,0,h*.5-.087,.023,w,h+.201,rosa)
  paño(m,0,.108,.032,w,.746,base,M.ashlar)
  for(const [x,a] of [[-.448,.943],[1.223,1.956]]){
    paño(m,x,y*.5,.047,a+.122,y+.163,piedra,M.marble)
    paño(m,x,y*.5,.084,a,y,0x443938,M.iroko)
    if(detalle)reja(m,x,y*.5,.142,a-.061,y-.108,hierro)
    else paño(m,x,y*.5,.113,a,y-.042,hierro,M.rail,[0,0,a,y])
    m.box(x,y+.046,.103,a+.137,.167,.217,cal,M.marble)
    if(detalle)for(const d of [.27,.723])paño(m,x,y*d,.172,a,.041,base,M.metal)
  }
  placa(m,detalle)
  numero(m,.109,1.989,'2')
  m.post(-2.218,-.044,.121,h+.171,.049,base,M.metal,7)
  return true
}

function frentePadilla(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,rosa,cal)
  const h=(top-nivel-.259)/2
  for(let i=0;i<2;i++){
    const y=nivel+i*h+.445
    balconera(m,0,y,1.274,h-.935,cal,detalle,false)
    if(!i)vuelo(m,0,y+.031,1.637,.296,base,detalle)
  }
  for(const s of [-1,1])m.box((w/2-.157)*s,(nivel+top)/2,.068,.299,top-nivel,.141,cal,M.marble)
  if(detalle)placaCalle(m,1.378,nivel-.355,'GABRIEL CALLEJÓN')
}

function lateral(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,rosa,cal)
  const x=w*.383
  porton(m,x,cota(x),1.534,nivel-cota(x)-.412,detalle,hierro,true)
  numero(m,x-1.177,cota(x)+2.115,'5')
  for(const x of [-4.503,-1.546,1.428])
    porton(m,x,cota(x)+.773,1.416,nivel-cota(x)-1.228,detalle,hierro,true)
  balcones(o,4,2,{persiana:0xc2aa93,ancho:1.291,salida:.334,marco:cal})
  farolDePub(m,{farol:[-.801,cota(-.801)+3.191]},detalle)
}

function enfrente(o){
  const {m,w,nivel,cota,detalle}=o
  const seis=o.i===0,n=seis?4:5
  muro(o,seis?0xf9ebe6:0xd9bf99,cal)
  balcones(o,n,seis?2:5,{ancho:1.379,persiana:seis?0xd4bfac:0x826b56,salida:.306,marco:cal})
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),y=cota(x)
    if(seis){
      const puerta=j===0
      porton(m,x,y+(puerta?0:.773),puerta?1.64:1.371,nivel-y-(puerta?.449:1.191),detalle,hierro,!puerta)
      if(puerta)numero(m,x+1.153,y+2.146,'6')
    }else{
      const h=nivel-y-.333
      m.box(x,y+h/2,.055,w/n-.142,h,.131,base,M.metal)
      paño(m,x,y+h/2,.137,w/n-.29,h-.063,j%2?hierro:0x706861,M.shutter)
    }
  }
}

export function* casaNatal(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-61.55,79.41,11,4.658,frentePadilla)
  const fila=b?.facades?.get(11),t=fila?.[0]
  if(!b || fila?.length!==1 || t.title!=='Molino' || t.modelo)return
  fachada(-61.55,79.41,12,11.992,lateral)
  const {x,z,yaw}=frente(b.outer,12)
  city.fixture(offset([x,z],-.801,.987,yaw),city.land.base(x,z)+3.191,.352)
  // El punto de Molino del extracto caía sobre la verja del 2.
  // Guardar su posición para llevar las partidas antiguas al 10.
  const antiguo={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,11,.05,4.605)
  Object.assign(t,{title:'Casa natal de José Padilla',kind:'door',number:'2',modelo:zaira,
    nombres:['Calle Zaira 6','Maestro Padilla','Placa de José Padilla','Gabriel Callejón 2']})
  t.face=offset(t.wall,centro,.143,Math.atan2(t.dz,t.dx))
  yield
  fachada(-49.905,66.46,0,10.9,enfrente)
  fachada(-61.335,57.19,10,13.346,enfrente)
  return {placa:t,antiguo}
}
