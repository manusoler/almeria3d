import { letters } from './lettering.js'
import { arco, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { fronton, oculo } from './portadas.js'

const rojo=0xa23a3d,crema=0xeed6af,piedra=0xdec09b,cal=0xf5ebd6,metal=0xa3a5a2
const lados=[-1,1]

function pilastra(m,x,y,h,w,detalle){
  m.box(x,y+h/2,.154,w,h,.256,piedra,M.marble)
  m.box(x,y+.051,.184,w+.111,.111,.331,crema,M.marble)
  const v=y+h
  m.box(x,v-.051,.182,w+.16,.135,.387,crema,M.marble)
  if(!detalle)return
  m.box(x,v-.211,.173,w+.069,.058,.347,crema,M.marble)
  for(const s of lados){
    const u=x+w*.476*s
    m.tube([u,v-.126,.31],[u,v-.126,.423],.086,.096,crema,M.marble,10)
    m.tube([u,v-.126,.427],[u,v-.126,.451],.044,.036,0xb09272,M.marble,8)
    m.ellipsoid(u,v-.126,.453,.022,.023,.016,cal,M.marble,6,3)
  }
  for(const i of [-1,0,1])paño(m,x+i*w*.257,y+h*.451,.291,w*.081,h-.511,0xc0a480)
}

// El cerco de piedra sobresale sobre el disco ciego. La cruz del
// lucernario se ve sólo en el óculo del cuerpo superior.
function ojo(m,x,y,r,tope,detalle,cruz=false){
  oculo(m,x,y,.103,r,crema,0xe4d5be,detalle)
  const v=y+r*1.173
  m.box(x,(v+tope)/2,.183,r*.764,tope-v,.194,piedra,M.marble)
  if(!detalle)return
  if(cruz){
    m.box(x,y,.126,r*2,.039,.037,cal,M.marble)
    m.box(x,y,.127,.039,r*2,.037,cal,M.marble)
  }
  arco(m,x,y,.142,r-.047,.048,0xa88b66,20)
}

function taquilla(m,x,detalle){
  paño(m,x,2.795,.071,.723,2.094,crema,M.marble)
  paño(m,x,2.793,.093,.534,1.923,0x354854,M.glass)
  for(let i=0;i<4;i++)m.box(x,1.827+.641*i,.118,.582,.058,.081,cal,M.metal)
  fronton(m,x,4.123,.096,.822,.183,piedra,crema,false)
  if(!detalle)return
  m.ellipsoid(x,4.047,.212,.091,.092,.057,piedra,M.marble,9,5)
  m.box(x,1.775,.18,.848,.094,.344,cal,M.marble)
  paño(m,x,2.092,.157,.427,.406,0xe4d4b8)
  for(let i=0;i<4;i++)paño(m,x,2.201-.057*i,.176,.318,.018,metal)
}

function cartel(m,x,detalle){
  m.box(x,2.643,.154,1.037,1.651,.218,cal,M.metal)
  m.tri([x-.519,3.456,.275],[x+.519,3.456,.275],[x,3.786,.275],cal,M.metal)
  paño(m,x,2.636,.279,.932,1.514,0x31343b,M.metal)
  paño(m,x,2.636,.294,.851,1.394,0xdedbc3)
  if(!detalle)return
  letters(m,'APOLO',[x,2.102,.314],[1,0],.706,.163,rojo)
  m.tri([x-.28,2.604,.307],[x+.28,2.604,.307],[x,3.174,.307],rojo,M.plaster)
  for(const s of lados){
    paño(m,x+s*.238,2.357,.319,.223,.227,0x364238)
  }
}

export function puertasApolo(m,x,y,w,tope,detalle){
  const h=tope-y
  paño(m,x,y+h*.5,.054,w+.098,h+.095,0x776b5e,M.marble)
  paño(m,x,y+h*.5,.077,w,h,0x243135,M.glass)
  for(const i of [-1,0,1])m.box(x+i*w*.5,y+h/2,.103,.071,h,.071,cal,M.metal)
  for(const v of [0,.119,.367,.634,.876,1])m.box(x,y+h*v,.109,w,.061,.084,cal,M.metal)
  m.box(x,y+.031,.147,w+.19,.122,.326,cal,M.marble)
  if(!detalle)return
  paño(m,x,y+h*.058,.114,w-.104,.233,0x6a2c2d)
  for(const s of lados)m.box(x+s*.12,y+1.062,.172,.037,.459,.093,metal,M.chrome)
}

// Desde el eje de los tres arcos, con la taquilla y la cartelera
// en los paños de piedra a los dos lados.
export function portadaApolo(m,cota,detalle){
  for(let i=0;i<10;i++){
    const y=.225+.516*i
    paño(m,0,y,.034,12.286,.511,piedra,M.marble,[0,i*.16,3,(i+1)*.16])
    if(detalle)for(const s of lados)paño(m,4.804*s,y-.254,.051,2.681,.019,0x977559)
  }
  for(const x of [-2.143,0,2.143]){
    puertasApolo(m,x,cota(x),1.538,3.422,detalle)
    m.box(x,3.571,.084,1.581,.342,.109,0xc0a482,M.marble)
    oculo(m,x,3.796,.073,.832,piedra,0xcfb695,detalle,true)
    m.box(x,4.846,.198,.267,.763,.238,crema,M.marble)
    if(detalle){
      arco(m,x,3.796,.214,.89,.062,crema,18)
      arco(m,x,3.796,.121,1.02,.051,0xaf9070,20)
      arco(m,x,3.796,.116,.777,.054,0x917156,18)
      m.box(x,3.765,.138,1.647,.074,.157,crema,M.marble)
    }
  }
  for(const x of [-3.214,-1.071,1.071,3.214]){
    const y=cota(x)
    m.box(x,(3.638+y)/2,.118,.554,3.638-y,.273,piedra,M.marble)
    m.box(x,3.639,.162,.641,.303,.373,crema,M.marble)
    m.box(x,3.781,.212,.732,.067,.422,piedra,M.marble)
    if(detalle)m.box(x,y+.194,.163,.611,.405,.316,0xc1a582,M.marble)
  }
  for(const s of lados)taquilla(m,s*4.571,detalle)
  cartel(m,5.522,detalle)
  paño(m,0,6.412,.048,12.347,2.418,rojo)
  for(const [h,a,z,c] of [[5.172,.152,.135,crema],[5.344,.163,.109,piedra],
    [7.183,.154,.167,crema],[7.49,.491,.094,piedra],[7.787,.118,.291,crema],[7.966,.242,.318,piedra]]){
    m.box(0,h,.067,12.349,a,z*2,c,M.marble)
  }
  for(const x of [-4.688,-2.323,0,2.323,4.688])ojo(m,x,6.228,.413,7.344,detalle)
  for(const s of lados)for(const d of [3.521,5.772]){
    pilastra(m,s*d,5.412,1.711,.392,detalle)
    if(detalle){
      m.box(s*d,7.638,.218,.314,.427,.35,crema,M.marble)
      m.box(s*d,7.709,.226,.387,.154,.399,piedra,M.marble)
    }
  }
}

export function aticoApolo(m,detalle){
  // La crujía del ático sólo alcanza el primer tramo de la cubierta.
  m.box(0,9.531,-2.018,6.003,2.978,4.182,piedra,M.plaster)
  paño(m,0,9.549,.082,5.987,2.946,rojo)
  m.box(0,8.084,.138,6.189,.137,.336,crema,M.marble)
  for(const s of lados){
    for(const d of [1.01,2.749])pilastra(m,s*d,8.163,2.163,.39,detalle)
    const x=s*1.906
    paño(m,x,9.134,.124,.483,1.087,cal,M.marble)
    m.box(x,8.549,.169,.869,.146,.218,piedra,M.marble)
    fronton(m,x,9.741,.16,.768,.208,piedra,crema,false)
    if(detalle){
      m.ellipsoid(x,9.688,.288,.079,.077,.06,crema,M.marble,8,4)
      for(const y of [8.471,9.951])paño(m,s*.433,y,.109,.453,.556,piedra)
    }
  }
  ojo(m,0,9.114,.503,10.451,detalle,true)
  m.box(0,10.399,.146,6.011,.133,.252,crema,M.marble)
  letters(m,'TEATRO APOLO',[0,10.738,.163],[1,0],3.626,.436,0xffddb1)
  fronton(m,0,11.132,.134,6.214,1.462,piedra,rojo,detalle)
  for(const s of lados){
    const p=[s*3.06,11.127,-.038],q=[0,12.552,-.038]
    const b=[s*3.06,11.127,-4.119],c=[0,12.552,-4.119]
    if(s<0)m.quad(p,q,c,b,0xbd845d,M.terrace)
    else m.quad(p,b,c,q,0xbd845d,M.terrace)
  }
  m.tri([0,12.586,-4.096],[3.038,10.971,-4.096],[-3.038,10.971,-4.096],piedra,M.plaster)
}
