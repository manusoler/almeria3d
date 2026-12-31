import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { letrero } from './pubs-eduardo.js'

const cal=0xfffaeb,marfil=0xeedcba,arena=0xceb390,rosa=0xd48972,madera=0x815439
const hierro=0x343338,gris=0x535159,zinc=0xc9c7bc,noche=0x211c28,verde=0x58ecc4,rojo=0xf05464
const ambar=0xffbe61,azul=0x1e3657
const pares=[-1,1]
export const puertaBrutus=1.208

// Cinco huecos de arriba abajo. El portal sigue en el centro y cada
// negocio toma los dos vanos a un lado de la puerta, sin tocar el balcón.
function casa(o){
  const {m,w,nivel,top,detalle,cota}=o
  muro(o,marfil,cal)
  const d=w/5.117,h=(top-nivel-.456)/2
  for(let j=0;j<2;j++){
    const pie=nivel+.035+h*j
    vuelo(m,0,pie,w-.576,.582,cal,detalle)
    for(let i=-2;i<=2;i++){
      const x=i*d
      balconera(m,x,pie+.113,1.411,h-.937,cal,detalle,i+j!==1)
      if(!detalle)continue
      m.box(x,pie+h-.673,.182,1.723,.129,.45,marfil,M.marble)
      m.box(x,pie+h-.518,.131,1.561,.184,.307,cal,M.marble)
      if(i===2)continue
      const u=x+d/2
      m.box(u,pie+h*.488,.105,.411,h,.237,rosa)
      m.box(u,pie+.337,.174,.541,.675,.369,arena,M.marble)
      m.box(u,pie+h-.244,.163,.587,.305,.366,cal,M.marble)
    }
  }
  for(const s of pares){
    m.box(s*(w/2-.117),nivel-.463,.104,.213,.873,.31,cal,M.marble)
    m.box(s*.979,nivel-.892,.043,.194,1.487,.195,cal,M.marble)
  }
  const y=cota(0)
  porton(m,0,y+.031,1.539,nivel-y-.616,detalle,madera)
  numero(m,.998,y+2.331,'10')
  if(detalle)for(let i=-5;i<=5;i++)
    m.box(i*w/11,top-.398,.229,.253,.293,.534,cal,M.marble)
}

function foco(m,x,h,t){
  m.box(x,h,.18,.346,.113,.288,hierro,M.metal)
  m.box(x,h-.069,.212,.231,.039,.127,t,M.lamp)
}

function ventana(m,x,h,color,detalle){
  paño(m,x,(h-.126)/2,.048,1.853,h+.157,arena,M.marble)
  paño(m,x,h*.499,.067,1.724,h-.035,color,M.metal)
  if(detalle)m.box(x,h-.073,.113,1.934,.147,.213,cal,M.marble)
}

function burro(m,t,w,h,detalle){
  const y=Math.min(3.721,h-.315)
  for(const s of pares){
    const x=s*1.21
    ventana(m,x,y,hierro,detalle)
    if(s<0){
      paño(m,x,1.311,.092,1.499,2.067,0x35312e,M.window)
      paño(m,x,y-.691,.098,1.511,.828,0x426034,M.grass)
      if(detalle){
        for(let i=0;i<7;i++)for(let j=0;j<3;j++)
          m.ellipsoid(x+(i-3)*.204,y-.981+.285*j,.106,.169,.169,.098,
            [0x345736,0x4c732d,0x7d9d41][(i+j+i*j)%3],M.grass,5,3)
        paño(m,x,1.322,.13,.073,2.104,hierro,M.metal)
        m.box(x,.237,.124,1.512,.437,.149,hierro,M.iroko)
      }
    }else{
      m.at(pose(0,0,.053),()=>vitrina(m,x,.037,1.42,y-1.153,detalle,hierro,M.grocers,0,.383,true))
      letrero(m,'EL BURRO',x,y-.475,.127,1.441,.267,ambar)
      letrero(m,'TRISTE',x,y-.851,.127,1.357,.338,ambar)
    }
    if(detalle)foco(m,x,y-.184,cal)
  }
  m.box(0,y-.197,.134,.047,.775,.176,gris,M.metal)
  m.box(0,y-.262,.228,.043,.676,.04,cal,M.lamp)
  return true
}

function micro(m,x,h){
  m.tube([x-.238,h-.325,.136],[x+.142,h+.094,.136],.067,.111,verde,M.lamp,7)
  m.tube([x+.118,h+.078,.138],[x+.164,h+.131,.138],.117,.117,noche,M.metal,7)
  m.ellipsoid(x+.244,h+.216,.132,.158,.157,.045,verde,M.lamp,10,5)
  m.tube([x+.137,h+.326,.186],[x+.362,h+.109,.186],.018,.018,noche,M.metal,5)
}

function brutus(m,t,w,h,detalle){
  const y=Math.min(3.719,h-.291)
  for(const s of pares){
    const x=s*puertaBrutus
    ventana(m,x,y,noche,detalle)
    if(s<0){
      paño(m,x,1.261,.084,1.415,2.217,0x323441,M.window)
      if(detalle){
        for(let k=-5;k<=5;k++){
          const b=[.462,.266,.527,.12,.406,.601,.475][(k+6)%7]
          m.box(x+k*.113,.823+b/2,.132,.043,b,.052,k%3?rojo:verde,M.backlit)
        }
        m.box(x,.257,.107,1.474,.416,.116,noche,M.metal)
      }
      micro(m,x,y-.657)
    }else{
      const a=y-1.117
      paño(m,x,a/2,.089,1.421,a,0x4b2f3c,M.window)
      for(const u of pares){
        m.box(x+u*.739,a/2,.12,.049,a,.069,rojo,M.backlit)
        m.box(x+u*.087,1.152,.167,.062,.524,.116,zinc,M.chrome)
      }
      paño(m,x,a/2,.11,.053,a,noche,M.metal)
      letrero(m,'BRUTUS',x,y-.529,.121,1.587,.386,cal)
      letrero(m,'KARAOKE',x,y-.886,.121,1.189,.18,verde)
    }
    if(detalle)foco(m,x,y-.186,verde)
  }
  return true
}

function seguros(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,cal,cal,0x696768)
  const h=nivel-.804
  m.box(0,h+.297,.11,w,.633,.248,zinc,M.metal)
  for(const s of pares){
    const x=5.644*s,y=cota(x)
    letrero(m,'helvetia',x-.275,h+.301,.247,3.728,.538,azul,M.decal)
    m.tube([x+1.682,h+.086,.267],[x+2.007,h+.539,.267],.079,.099,0xb52c3b,M.paint,4)
    for(const k of [-1,0,1]){
      const u=x+2.357*k
      paño(m,u,(y+h)/2,.037,2.219,h-y,0x3e474e,M.window)
      if(detalle)paño(m,u,(y+h)/2,.089,2.23,h-y,hierro,M.rail,[0,0,2.212,h-y])
    }
  }
  const y=cota(0)
  porton(m,0,y+.053,1.901,h-y-.185,detalle,hierro,true)
  numero(m,1.361,y+1.988,'12')
}

function bloque({m,w,y,top,detalle}){
  const tono=0xd9b7a5,h=(top-y)/5
  paño(m,0,(y+top)/2,.012,w,top-y,tono)
  for(let j=0;j<5;j++){
    const pie=y+j*h
    const a=pie+.84,b=h-1.106
    paño(m,0,a+b/2,.045,w-.291,b,hierro,M.metal)
    for(let k=-4;k<=4;k++){
      const x=k*w/9
      paño(m,x,a+b/2,.074,w/9-.157,b-.118,0x415159,M.window)
      const largo=(b-.127)*[.038,.324,.621,.923][(k+4+j*3)%4]
      if(detalle)paño(m,x,a+b-largo/2,.092,w/9-.114,largo,cal,M.shutter,[0,0,1.217,largo])
    }
    m.box(0,pie+.538,.149,w,.691,.332,tono,M.marble)
    m.box(0,pie+.862,.212,w,.091,.423,marfil,M.marble)
  }
}

export function* frentesBrutus(city){
  const f=fachadasEduardo(city)
  const diez=f(-5.25,177.195,7,12.519,casa)
  if(!diez || diez.facades?.has(7))return
  // El balcón corrido del primer piso arranca por encima de las
  // jambas de las dos salas. Mantener la altura total de la finca.
  ;(diez.dintelesCentro??=[])[7]=city.land.base(diez.cx,diez.cz)+4.236
  const calle='Calle Conde Ofalia'
  const k=alta(city,diez,7,.16,5.107,'pub','Brutus','10',brutus,calle)
  const t=alta(city,diez,7,7.408,12.353,'food','El Burro Triste','10',burro,calle)
  k.nombres=['Brutus Club','The Temple Bar Brutus Club','Karaoke Brutus','Brutus Club Karaoke','The Garrison Club']
  t.nombres=['Restaurante El Burro Triste','Burro Triste']
  for(const b of [k,t]){
    b.umbral=offset(b.wall,puertaBrutus,.173,Math.atan2(b.dz,b.dx))
    city.fixture(b.umbral,city.land.base(...b.wall)+3.114,.389)
  }
  yield
  f(-7.035,194.815,7,18.667,seguros)
  f(-2.68,195.49,2,18.409,bloque)
  return {k,t}
}
