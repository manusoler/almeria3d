import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { letrero } from './pubs-eduardo.js'

const rosa=0xf5c4ad,cal=0xffeed9,hueso=0xfffaf0,arena=0xceb398,rojo=0xc9222c,burdeos=0x951d27
const negro=0x272327,metal=0x65595a,gris=0x746966,azul=0x173b87
const par=[-1,1]

// El frente curvo de la esquina sobresale a partir de la segunda planta.
// Muestrear todas las bandas sobre la misma circunferencia, incluidos los
// antepechos. Los paños de la base siguen el chaflán a pie de calle.
function curva(m,x,y,w,h,panza,pintura,detalle,abajo=false){
  const n=detalle?12:6
  const r=w*w/(8*panza)+panza*.5
  const punto=(i,v)=>[x+w*(i/n-.5),y+v,Math.sqrt(r*r-w*w*(i/n-.5)**2)+panza-r+.053]
  for(let j=0;j<n;j++){
    const a=punto(j,0),b=punto(j+1,0)
    m.quad(a,b,punto(j+1,h),punto(j,h),pintura,M.plaster)
    if(abajo)m.tri(a,[x,y,.013],b,cal,M.plaster)
    if(!abajo && j>=n/3 && j<n*.667){
      const u=(i,z)=>{const p=punto(i,z);p[2]+=.021;return p}
      m.quad(u(j,h*.382),u(j+1,h*.382),u(j+1,h*.732),u(j,h*.732),0x6a6e71,M.window)
    }
  }
}

function ventanas(m,x,base,w,h,detalle,semilla){
  const y=base+h*.519
  paño(m,x,y,.062,w+.114,1.418,arena)
  paño(m,x,y,.081,w,1.309,0x596268,M.window)
  if(detalle){
    paño(m,x,y,.089,.059,1.301,gris)
    m.box(x,y-.682,.079,w+.139,.075,.29,cal,M.marble)
    const cierre=.091+.203*(semilla%7)
    paño(m,x,y+.657-.5*cierre,.124,w,cierre,0xb7af9e,M.shutter,[0,0,w*.68,cierre])
  }
}

function bloque(o){
  const {m,i,w,y,nivel,top,detalle,cota}=o
  muro(o,rosa,cal)
  const h=(top-nivel-.227)/9,chaflan=i===5
  m.box(0,nivel-.101,.096,w,.214,.289,rosa,M.marble)
  m.box(0,.5*(nivel+y),.012,w,nivel-y,.029,gris,M.marble)
  if(chaflan){
    ventanas(m,0,nivel,2.035,h,detalle,4)
    for(let i=1;i<=8;i++){
      const pie=nivel+i*h
      curva(m,0,pie,w,h,.808,rosa,detalle)
      curva(m,0,pie-.11,w+.016,.17,.887,cal,detalle,true)
    }
    return
  }
  if(i===4){
    m.box(0,nivel+.473,.115,w,.904,.236,arena,M.marble)
    return
  }
  const alto=nivel+h
  const san=i===6
  m.box(0,alto-.102,.261,w,.161,.619,cal,M.marble)
  for(const s of par){
    const x=(san?.143:.137)*w*s
    m.box(x,.5*(top+nivel),.075,.211,top-nivel,.213,cal,M.marble)
  }
  for(let j=0;j<9;j++){
    const base=nivel+j*h
    for(const k of [-2,-1,1,2]){
      const x=Math.sign(k)*w*(.059+.171*Math.abs(k))
      ventanas(m,x,base,k%2?2.301:2.676,h,detalle,j*5+k+4)
    }
    ventanas(m,0,base,3.396,h,detalle,j+2)
    if(j){
      curva(m,0,base,5.994,.914,.738,rosa,detalle,true)
      curva(m,0,base+.916,6.027,.073,.806,cal,detalle,true)
    }
  }
  if(san){
    const k=1.214
    porton(m,k,cota(k),3.256,nivel-cota(k)-.554,detalle,negro,true)
    for(const x of [4.579,8.234])porton(m,x,cota(x),2.924,nivel-cota(x)-.492,detalle,metal)
    placaCalle(m,-w/2+1.052,nivel+.429,'SAN PEDRO')
    return
  }
  placaCalle(m,w/2-1.144,nivel+.397,'PADRE LUQUE')
  for(const x of [-7.812,-3.76,6.261,9.127]){
    const suelo=cota(x)
    porton(m,x,suelo,x<0?3.334:2.322,nivel-suelo-.624,detalle,metal,x>0)
  }
}

function radio(m,t,w,h,detalle){
  vitrina(m,.895,.038,1.537,h-.717,detalle,metal,M.window,1,.421,true)
  paño(m,-.989,1.482,.071,1.883,1.732,metal,M.rail)
  letrero(m,'COPE',-.986,1.544,.103,1.411,.454,hueso,M.decal)
  numero(m,1.975,2.047,'11')
  if(!detalle)return true
  const k=h-.317
  m.box(-2.272,k+.334,.82,.057,.086,1.563,negro,M.metal)
  m.at(pose(-2.272,k,.931,Math.PI*.5),()=>{
    m.box(0,0,0,1.323,.558,.132,azul,M.paint)
    for(const s of par)letters(m,'COPE',[0,0,s*.074],[s,0],1.085,.281,cal,null,M.backlit)
  })
  return true
}

function azulejos(m,x,w,h,detalle){
  paño(m,x,h*.5,.042,w,h+.158,0xffeee6,M.plaster)
  if(!detalle)return
  const fondo=0xd7b5af
  for(let j=.24;j<h;j+=.24)paño(m,x,j,.046,w,.009,fondo)
  const n=Math.ceil(w/.249)
  for(let j=1;j<n;j++)paño(m,x+w*(j/n-.5),h*.5,.047,.009,h,fondo)
}

// Las letras rojas se repiten en la banda de los dos cristales. La
// entrada queda en el plano oblicuo, al lado del primero.
function cristales(m,t,w,h,detalle){
  azulejos(m,0,w,h,detalle)
  const b=w/2
  for(const s of par){
    const x=s*b*.5
    vitrina(m,x,.926,b-.315,h-1.415,detalle,burdeos,M.grocers,0,s<0?.357:.722)
    const a=.5*h+.133
    paño(m,x,a,.157,2.262,.701,hueso)
    letrero(m,'PIRIPI',x,a,.172,2.071,.752,rojo,M.decal)
    m.box(x,.972,.224,b-.14,.117,.436,burdeos,M.iroko)
    if(detalle){
      m.box(x,h-.406,.196,b-.147,.241,.414,rojo,M.metal)
      m.box(x,h-.535,.207,b-.196,.041,.356,cal,M.lamp)
    }
  }
  return true
}

function entrada(m,t,w,h,detalle){
  azulejos(m,0,w,h,detalle)
  vitrina(m,0,.027,1.784,h-.849,detalle,burdeos,M.grocers,0,.809,true)
  numero(m,1.326,2.003,'1',rojo)
  m.box(0,h-.467,.143,w-.141,.617,.232,burdeos,M.metal)
  letrero(m,'PIRIPI',-.158,h-.472,.273,1.878,.487,hueso)
  if(detalle){
    const x=1.383
    m.tube([x-.12,h-.697,.29],[x+.148,h-.193,.29],.016,.016,arena,M.iroko,6)
    for(const k of [-1,1])m.ellipsoid(x+k*.036,h-.458+k*.085,.293,.123,.078,.064,k>0?0xb7bb45:0x859139,M.plaster,9,6)
  }
  return true
}

export function* esquinaSanPedro(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-45.55,130.145,6,20.829,bloque)
  const fila=b?.facades?.get(6),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='La chica de ayer' || t.modelo || b.facades.has(3) || b.facades.has(5))return
  fachada(-45.55,130.145,3,21.321,bloque)
  fachada(-45.55,130.145,4,1.474,bloque)
  fachada(-45.55,130.145,5,4.342,bloque)
  b.levels=10
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,6,.081,8.944)
  Object.assign(t,{modelo:cristales,number:'1',street:'Calle San Pedro',title:'Piripi',kind:'pub',
    nombres:['La Chica de Ayer','Pub La Chica de Ayer','Bar Piripi']})
  city.fixture(t.face,city.land.base(...t.wall)+2.598,.396)
  yield
  const emisora=alta(city,b,3,8.957,15.389,'office','COPE Almería','11',radio,'Calle Padre Luque')
  const puerta=alta(city,b,5,.029,4.293,'door','','1',entrada,'Calle San Pedro')
  city.fixture(puerta.face,city.land.base(...puerta.wall)+2.639,.403)
  yield
  return {t,emisora,puerta}
}
