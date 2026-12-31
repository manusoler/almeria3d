import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { maceta, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xfffaeb,arena=0xefd1a1,albero=0xda994e,piedra=0xc6b29a
const negro=0x292a2a,pizarra=0x504b4a,madera=0x66412f,verde=0x284739
const azul=0x456082,neon=0xfff6af,rojo=0xef534a

function bloque(o){
  const {m,w,i,nivel,top,plantas,cota,detalle}=o
  const vuelta=i===3
  muro(o,arena,cal,piedra)
  const n=plantas-1,h=(top-nivel-.272)/n
  for(let j=0;j<n;j++){
    const pie=nivel+j*h
    if(!vuelta)vuelo(m,-.058,pie,w-.246,.767,cal,detalle)
    for(const k of [-1,0,1]){
      const x=k*.314*w
      if(vuelta)balconera(m,x,pie+.931,1.458,h-1.812,cal,detalle,(k+j)%4!==2)
      else{
        const ancho=k?2.283:2.735,alto=h-.616
        paño(m,x,pie+alto/2,.041,ancho+.175,alto+.159,cal)
        paño(m,x,pie+alto/2,.062,ancho,alto,0x40525b,M.window)
        const d=[.312,.741,.044,.547,.127][(j+2*k+5)%5]*alto
        paño(m,x,pie+alto-d/2,.092,ancho,d,cal,M.shutter,[0,0,1.024,d])
        if(detalle)for(const s of [-1,0,1])paño(m,x+s*ancho*.251,pie+alto/2,.094,.048,alto,cal)
      }
    }
  }
  if(vuelta){
    placaCalle(m,w/2-.906,nivel-.583,'BORDIU')
    for(let i=0;i<3;i++){
      const x=i*2.841-3.308
      porton(m,x,cota(x)+.723,1.363,nivel-cota(x)-1.526,detalle,pizarra,true)
    }
  }else{
    const x=4.255
    porton(m,x,cota(x)+.052,1.397,nivel-cota(x)-.54,detalle,pizarra,true)
    if(detalle)m.box(x-.911,cota(x)+1.467,.057,.168,.463,.071,pizarra,M.metal)
  }
}

// En los bajos de la finca contigua la taberna sólo ocupa el lado
// oriental. Un portal estrecho separa el toldo de la oficina enrejada.
function finca(o){
  const {m,i,w,nivel,cota,detalle}=o
  const vuelta=i===9
  muro(o,0xf6d8a6,cal)
  balcones(o,vuelta?4:6,2,{ancho:1.398,marco:cal,salida:.398,persiana:cal})
  m.box(0,nivel-.184,.094,w,.161,.273,cal,M.marble)
  if(vuelta){
    placaCalle(m,-w/2+.786,nivel-.585,'BORDIU')
    for(const x of [-4.02,-.331,4.307]){
      const c=cota(x)
      porton(m,x,c+.281,1.792,nivel-c-.906,detalle,madera,x<1)
    }
    return
  }
  const u=4.431
  paño(m,u,(nivel+o.y)/2,.027,w/2-u+5.881,nivel-o.y-.324,cal)
  const h=nivel-cota(0)-.593
  porton(m,-.487,cota(-.487)+.025,1.521,h,detalle,azul,true)
  const x=2.178
  paño(m,x,cota(x)+.5*h,.113,2.117,h,pizarra,M.shutter,[0,0,1.249,h])
  porton(m,6.821,cota(6.821)+.519,4.389,h-.461,detalle,pizarra,true)
  m.box(6.821,nivel-.517,.15,4.712,.557,.231,negro,M.metal)
  if(detalle){
    paño(m,6.821,cota(6.821)+1.616,.172,4.421,.097,piedra,M.marble)
    numero(m,.694,cota(.694)+2.35,'1')
  }
}

// Trazo continuo, con la caída de la f bajo la ventana y el acento
// separado de la i. Una segunda banda roja hace de luz de fondo.
function firma(m,x,y,detalle){
  if(!detalle)return letrero(m,'CAFETIN',x,y,.173,2.027,.417,rojo)
  const trazos=[
    [[.773,.743],[.836,.955],[.684,1.016],[.457,.954],[.185,.731],[.033,.412],[.062,.193],[.249,.063],[.562,.128],[.855,.403]],
    [[1.168,.467],[1.021,.537],[.878,.46],[.76,.268],[.82,.111],[.973,.142],[1.204,.521],[1.118,.17],[1.224,.128],[1.564,.434]],
    [[1.426,.352],[1.773,.694],[1.924,.958],[1.826,1.052],[1.678,.91],[1.538,.412],[1.391,-.251],[1.298,-.374],[1.263,-.214],[1.499,.155],[1.816,.287]],
    [[1.765,.248],[2.011,.324],[2.121,.458],[2.065,.541],[1.907,.49],[1.781,.293],[1.837,.128],[1.996,.128],[2.44,.459]],
    [[2.536,.925],[2.27,.254],[2.308,.115],[2.461,.181],[2.762,.472],[2.643,.209],[2.699,.127],[2.954,.332]],
    [[2.063,.635],[2.683,.733]],[[2.834,.67],[3.032,.897]],
    [[2.991,.531],[2.858,.098],[3.134,.452],[3.313,.528],[3.368,.461],[3.238,.189],[3.299,.097],[3.561,.262]]
  ]
  for(const fondo of [true,false]){
    const p=([u,v])=>[x+(u-1.779)*.661,y+(v-.392)*.584,fondo?.164:.177]
    for(const t of trazos)for(let i=1;i<t.length;i++){
      const a=p(t[i-1]),b=p(t[i]),dx=b[0]-a[0],dy=b[1]-a[1]
      const k=(fondo?.047:.021)/Math.hypot(dx,dy)
      const q=([x,y,z],s,v)=>[x+k*(s*dy+v*dx),y+k*(v*dy-s*dx),z]
      m.quad(q(a,1,-.617),q(b,1,.617),q(b,-1,.617),q(a,-1,-.617),fondo?rojo:neon,fondo?M.backlit:M.lamp)
    }
  }
}

function cafetin(m,t,w,h,detalle){
  paño(m,0,h*.5-.087,.025,w,h+.178,cal)
  const y=Math.min(h-.906,2.28)
  vitrina(m,-2.116,1.103,3.535,y-1.103,detalle,piedra,M.grocers,0,.312)
  vitrina(m,1.05,1.098,1.629,y-1.098,detalle,piedra,M.grocers,0,.74)
  vitrina(m,3.024,.027,1.429,y+.036,detalle,negro,M.grocers,0,.55,true)
  for(const [x,w] of [[-2.116,3.611],[1.05,1.711]]){
    m.box(x,1.092,.261,w,.123,.552,pizarra,M.marble)
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*w*.339,.571,.135,.043,1.014,.205,piedra,M.metal)
    for(let j=0;j<2;j++)m.post(x+.244*j,1.151,.314,.161,.068,0xa68860,M.iroko,7,.074)
  }
  if(detalle)for(const u of [-3.88,2.906]){
    paño(m,u,y+.451,.087,.371,.312,piedra,M.shutter,[0,0,.427,.537])
  }
  firma(m,.997,y+.456,detalle)
  return true
}

function postigo(m,t,w,h,detalle){
  paño(m,0,h*.5-.081,.024,w,h+.169,albero)
  paño(m,0,.271,.036,w,1.006,madera,M.iroko)
  const alto=Math.min(2.851,h-.678)
  for(const i of [-1,0,1]){
    const x=i*2.713
    m.at(pose(0,0,.021),()=>{
      vitrina(m,x,i?.845:.04,i?1.417:1.928,alto-(i?.845:.04),detalle,madera,M.grocers,0,.51+i*.21,!i)
    })
    if(i){
      paño(m,x,(alto+.84)*.5,.204,1.583,alto-.757,negro,M.rail,[0,0,1.67,1.857])
      m.box(x,.792,.182,1.723,.118,.417,piedra,M.marble)
      if(detalle)maceta(m,x+i*.487,.86,.297,.147,0xeb6452)
    }
  }
  const y=alto+.598
  toldo(m,0,y,w-.518,1.154,verde,'TABERNA EL POSTIGO')
  farolDePub(m,t,detalle)
  if(detalle){
    m.box(1.51,1.637,.084,.631,.742,.106,madera,M.iroko)
    paño(m,1.51,1.637,.148,.561,.683,negro)
    letrero(m,'BRASA',1.51,1.829,.158,.498,.14,cal)
    for(const k of [-1,0,1])paño(m,1.514,1.558+.119*k,.156,.323-.061*k,.018,cal)
  }
  return true
}

export function* frentesGuzman(city){
  const fachada=fachadasEduardo(city)
  const bloqueAlto=fachada(-45.61,170.305,4,11.379,bloque)
  const casa=fachada(-27.42,173.04,8,20.582,finca)
  if(!bloqueAlto || !casa || bloqueAlto.facades?.has(4) || casa.facades?.has(8))return
  fachada(-45.61,170.305,3,10.365,bloque)
  fachada(-27.42,173.04,9,14.108,finca)
  const calle='Calle Guzmán'
  const c=alta(city,bloqueAlto,4,.09,8.52,'pub','Cafetín','',cafetin,calle)
  c.nombres=['El Cafetín','Pub Cafetín','Cafetín Guzmán 3','Cafetín Guzmán 5']
  city.fixture(c.face,city.land.base(...c.wall)+2.663,.561)
  yield
  const t=alta(city,casa,8,.164,8.49,'food','Taberna El Postigo','1',postigo,calle)
  t.nombres=['El Postigo','Postigo','Taberna Postigo']
  luzDePub(city,t,2.087,2.676,.407)
  return {c,t}
}
