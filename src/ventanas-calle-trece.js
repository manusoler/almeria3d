import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton } from './huecos-tiendas.js'
import { maceta, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { pose, random } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const crema=0xffeed9,piedra=0xe7d2ab,arena=0xbaa183,laton=0x988169,blanco=0xfffbef
const neon=0xff4b40,azul=0x42545d,carbon=0x25212b,gris=0x656060

function terraza(m,x,y,w,signo,detalle){
  // Los vuelos de las dos fachadas se encuentran al doblar la esquina.
  const canto=x+signo*(w/2-.055),d=.937
  m.box(x,y-.054,.456,w,.226,d,piedra,M.marble)
  m.box(x,y+.159,d-.056,w,.211,.125,piedra,M.marble)
  m.box(x,y+.936,d,w,.041,.046,laton,M.metal)
  paño(m,x,y+.596,d-.018,w,.674,0x645142,M.rail,[0,0,w,.883])
  if(!detalle)return
  for(const s of [-1,0,1])m.box(x+s*(w/2-.055),y+.593,d,.037,.719,.047,laton,M.metal)
  m.box(canto,y+.936,d/2,.055,.047,d,laton,M.metal)
  m.quad([canto,y+.055,0],[canto,y+.055,d],[canto,y+.928,d],[canto,y+.928,0],laton,M.rail,[0,0,d,.973])
}

function vuelta(m,x,y){
  // Los paños forman un ángulo de algo más de noventa grados.
  const z=.922,u=x+.907,v=-.033
  m.tri([x,y-.163,0],[x,y-.163,z],[u,y-.163,v],piedra,M.marble)
  m.quad([x,y-.163,z],[u,y-.163,v],[u,y+.262,v],[x,y+.262,z],piedra,M.marble)
  m.quad([x,y+.262,z],[u,y+.262,v],[u,y+.931,v],[x,y+.931,z],laton,M.rail)
  m.tube([x,y+.936,z],[u,y+.936,v],.025,.025,laton,M.metal,5)
}

function ventana(m,x,pie,w,h,balcon,j,detalle){
  const y=pie+h*.5
  paño(m,x,y,.041,w+.216,h+.143,arena)
  paño(m,x,y,.059,w,h,azul,M.window)
  if(!detalle)return
  paño(m,x,y,.071,.056,h,laton)
  if(!balcon)m.box(x,pie,.061,w+.343,.111,.264,crema,M.marble)
  const alto=[.231,.099,.94,.662,.459,.833,.337][j%7]*h
  paño(m,x,pie+h-alto*.5,.087,w,alto,crema,M.shutter,[0,0,w*.765,alto])
}

function bloque(o,lateral){
  const {m,i,w,nivel,top,cota,detalle}=o
  muro(o,piedra,crema)
  const h=(top-nivel-.372)/9,san=i===1,egea=i===0
  for(let j=0;j<9;j++){
    const pie=nivel+j*h
    if(egea){
      vuelta(m,w/2,pie)
      terraza(m,w/2-2.612,pie,5.224,-1,detalle)
      ventana(m,w/2-2.436,pie+.077,2.963,h-.691,true,j+5,detalle)
      for(const s of [0,1])ventana(m,-4.21+s*2.694,pie+.851,1.58,h-1.304,false,3*j+s,detalle)
    }else if(san){
      terraza(m,-w/2+2.434,pie,4.868,1,detalle)
      ventana(m,-w/2+2.377,pie+.062,2.672,h-.683,true,j+1,detalle)
      for(let k=0;k<5;k++){
        const vuelo=k===2 || k===4,x=-5.311+k*3.743
        ventana(m,x,pie+(vuelo?.102:.854),vuelo?2.492:1.824,h-(vuelo?.644:1.331),vuelo,5*j+k+2,detalle)
        if(vuelo)terraza(m,x,pie,3.349,1,detalle)
      }
    }else{
      for(let k=0;k<6;k++){
        const x=w*((k+.5)/6-.5)
        ventana(m,x,pie+.979,1.614,h-1.531,false,k*2+3*j,detalle)
      }
    }
  }
  m.box(0,nivel-.137,.118,w,.207,.28,piedra,M.marble)
  if(egea){
    const y=cota(0)
    m.at(pose(0,y,0),()=>vueltaPub(m,lateral,w-.131,nivel-y-.069,detalle))
    return
  }
  if(san){
    const x=-1.227,y=cota(x)
    porton(m,x,y,2.085,nivel-y-.438,detalle,carbon,true)
    numero(m,x+1.317,y+2.207,'6')
    for(const u of [2.774,6.612,10.392]){
      const suelo=cota(u)
      porton(m,u,suelo+.319,2.263,nivel-suelo-.907,detalle,gris,u<10)
    }
    return
  }
  // En González Egea se ven también las ventanas que dan a la plaza.
  for(let k=-2;k<=2;k++){
    const x=k*4.116,y=cota(x)
    if(!k)porton(m,x,y,1.588,nivel-y-.628,detalle,gris)
    else porton(m,x,y+.748,2.582,nivel-y-1.219,detalle,carbon,true)
  }
  if(detalle)for(const x of [-2.734,1.818])maceta(m,x,nivel+.034,.243,.252)
}

// Pegatinas de formas y colores propios en ambas caras de la esquina.
// El mismo patrón se aprecia desde la barra y desde la calle.
export function vinilosTrece(m,x,y,w,h,origen,detalle){
  paño(m,x,y,.058,w+.113,h+.115,carbon)
  paño(m,x,y,.067,w,h,0x354858,M.window)
  paño(m,x,y+h*.451,.075,w,.038,neon,M.backlit)
  const n=Math.max(2,Math.round(w/1.26)),paso=w/n
  for(let i=1;i<n;i++)paño(m,x+paso*i-w*.5,y,.13,.057,h,carbon)
  if(!detalle)return
  const azar=random(Math.trunc(812+origen*2933))
  const colores=[0xf1edd3,0xe6854e,0x212c39,0xbc4d56,0xf5ebca,0x6bb2bd]
  for(let i=0;i<n;i++)for(let j=0;j<45;j++){
    const u=x+paso*(i+.128+.145*(j%6)+azar()*.081)-w*.5
    const v=y+h*(.131+.106*Math.floor(j/6)+.018*azar()-.5)
    const b=.036+.041*azar(),a=azar()*2.2-1.1,t=Math.cos(a)*b,q=Math.sin(a)*b
    const z=.083+.001*(j%4)
    const c=colores[Math.floor(azar()*colores.length)]
    m.quad([u-t+q,v-q-t,z],[u+t+q,v+q-t,z],[u+t-q,v+q+t,z],[u-t-q,v-q+t,z],c,M.paint)
  }
}

function vueltaPub(m,t,w,h,detalle){
  paño(m,0,h*.5-.118,.043,w,h+.322,blanco,M.plaster)
  farolDePub(m,t,detalle)
  const x=-w/2+1.586
  paño(m,x,h*.5,.071,2.214,h,carbon)
  paño(m,x,(h-.744)*.5,.091,1.959,h-.744,gris,M.shutter,[0,0,1.357,h-.744])
  letrero(m,'CALLE 13',x,h-.437,.11,2.022,.436,neon)
  vinilosTrece(m,-.761,h*.542,2.483,1.506,0,detalle)
  vinilosTrece(m,2.855,h*.542,3.319,1.506,2.972,detalle)
  if(detalle){
    for(const s of [-1,1])m.box(x+s*1.008,h*.5,.109,.066,h,.095,carbon,M.metal)
    placaCalle(m,w/2-.748,h-.431,'A. GONZALEZ EGEA')
  }
}

function calleTrece(m,t,w,h,detalle){
  paño(m,0,h*.5-.117,.037,w,h+.342,blanco,M.plaster)
  vinilosTrece(m,-2.262,h*.526,3.221,1.461,6.759,detalle)
  vinilosTrece(m,.687,h*.526,1.597,1.461,10.368,detalle)
  const x=3.325
  paño(m,x,h*.5,.074,2.383,h,carbon)
  paño(m,x,1.218,.085,2.151,2.315,azul,M.window)
  letrero(m,'CALLE 13',x,h-.463,.11,2.209,.437,neon)
  for(const s of [-1,1]){
    m.box(x+s*.092,1.123,.131,.054,.394,.071,laton,M.chrome)
    m.box(x+s*.542,.8,.128,1.064,.116,.064,neon,M.backlit)
    if(detalle)m.box(x+s*.541,.151,.117,1.054,.191,.093,carbon,M.metal)
  }
  m.box(x,1.221,.094,.049,2.367,.044,carbon,M.metal)
  placaCalle(m,-w/2+.799,h-.457,'SAN PEDRO')
  return true
}

export function* ventanasCalleTrece(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-77.72,141.105,1,23.695,bloque)
  const fila=b?.facades?.get(1),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='Campanilla' || t.modelo || b.facades.has(0))return
  // Mismo local al doblar la esquina, sin crear otra dirección en el plano.
  const lateral=colocar({},b,0,.066,10.94)
  fachada(-77.72,141.105,0,11.006,o=>bloque(o,lateral))
  fachada(-77.72,141.105,8,24.537,bloque)
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,1,.062,9.266)
  Object.assign(t,{modelo:calleTrece,title:'Calle 13',kind:'pub',number:'6',
    nombres:['Calle 13','Calle Trece','Pub Calle 13','Campanilla','Pub Campanilla','Discoteca Campanilla']})
  city.fixture(t.face,city.land.base(...t.wall)+2.817,.394)
  yield
  luzDePub(city,lateral,1.064,3.666,.445)
  return {t,lateral}
}
