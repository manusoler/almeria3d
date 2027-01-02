import { vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { numero } from './huecos-tiendas.js'
import { paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { farolDePub, luzDePub } from './pubs-eduardo.js'
import { ventana } from './ventanas.js'

const calle='Calle Séneca',crema=0xeadcc1,mostaza=0xc59c45,piedra=0x6c6762,hierro=0x2d2b2c
const topo=0x9b846f,sombra=0x7c6a5c,claro=0xd3c8b9,listones=0x4e4038,chapa=0xb4b1a9

function puertaCinco(m,t,w,h,detalle){
  const alto=Math.min(2.58,h-.47)
  paño(m,0,alto/2,.033,w,alto,0x1e1b1c,M.iroko)
  paño(m,0,alto/2,.055,w-.127,alto-.114,0x393433,M.window)
  m.box(0,alto+.071,.069,w+.213,.127,.153,0x8c867f,M.marble)
  numero(m,-w/2-.271,alto-.129,'5')
  farolDePub(m,t,detalle)
  if(detalle)reja(m,0,alto/2,.094,w-.058,alto-.066,hierro)
  return true
}

// La casa del 5 sube escalonada sobre un bajo de piedra oscura. Cada
// planta vuela algo menos que la anterior y remata en una cornisa ocre.
function cinco(o){
  const {m,w,y,nivel,top,cota,detalle}=o
  paño(m,0,(y+top)/2,0,w,top-y,crema,M.plaster,[0,0,w/3,(top-y)/3])
  paño(m,0,(y+nivel)/2,.012,w,nivel-y,piedra,M.marble,[0,0,w/2.4,(nivel-y)/2.4])
  const x=-.872,b=cota(x)
  paño(m,x,b+1.421,.031,2.787,2.853,0x494543,M.metal)
  paño(m,x,b+1.386,.047,2.611,2.742,0x99927f,M.shutter,[0,0,2.611,2.742])
  paño(m,.903,b+1.617,.034,.581,1.034,0xe7dfce,M.tile,[0,0,2,3])
  if(detalle)m.box(x,b+.071,.071,2.787,.142,.111,0x4f4a47,M.metal)
  const n=5,h=(top-nivel)/n
  for(let j=0;j<n;j++){
    const v=nivel+j*h,ancho=w-j*.262,fondo=.548-j*.083
    m.box(0,v+h/2,fondo/2,ancho,h,fondo,crema,M.plaster)
    m.box(0,v+h-.094,fondo/2+.052,ancho+.236,.187,fondo+.217,mostaza,M.marble)
    if(!j)continue
    for(const [u,hueco] of [[-ancho*.226,1.482],[ancho*.247,1.094]]){
      const alto=h-1.348,centro=v+.417+alto/2,largo=alto*[.91,.62,.97,.34][(j+(u>0?1:0))%4]
      ventana(m,u,centro,fondo+.021,hueco,alto,0xf3ead8,0x454b4d,detalle)
      paño(m,u,centro+(alto-largo)/2,fondo+.072,hueco-.094,largo,0x8a6a56,M.shutter,[0,0,hueco,largo])
      if(detalle)reja(m,u,v+.563,fondo+.155,hueco+.247,.642,hierro)
    }
  }
  m.box(0,top+.126,.206,w*.71,.252,.412,crema,M.plaster)
}

function portonSeis(m,t,w,h,detalle){
  const ancho=2.391,alto=Math.min(3.03,h-.33)
  paño(m,0,(alto+.24)/2,.037,w,alto+.24,claro,M.marble,[0,0,w/1.6,alto/1.6])
  paño(m,0,alto/2,.066,ancho,alto,0x1d1b1d,M.iroko)
  m.box(0,alto+.082,.101,w+.094,.163,.224,claro,M.marble)
  numero(m,w/2+.262,alto-.337,'6')
  farolDePub(m,t,detalle)
  if(!detalle)return true
  m.box(0,alto/2,.093,.058,alto,.071,hierro,M.metal)
  for(const s of [-1,1]){
    const u=s*ancho*.253
    for(const v of [.27,.51,.8])paño(m,u,alto*v,.081,ancho*.41,.039,0x3a3637,M.metal)
    for(let k=0;k<4;k++)for(const d of [-.31,.31])
      m.post(u+d*ancho*.41,alto*(.155+k*.21),.086,.031,.033,0x6d6a68,M.metal,6)
    m.box(s*.142,1.114,.118,.047,.171,.071,0x8f8a84,M.chrome)
  }
  return true
}

// Cada balcón del 6 queda dentro de un cajón de hormigón con celosías
// de lamas. El ático se retira tras la barandilla y el toldo verde.
function seis(o){
  const {m,w,y,nivel,top,cota,detalle}=o
  paño(m,0,(y+top)/2,0,w,top-y,topo,M.plaster,[0,0,w/3,(top-y)/3])
  paño(m,0,(y+nivel)/2,.011,w,nivel-y,sombra,M.plaster,[0,0,w/3,(nivel-y)/3])
  const garaje=-4.873,b=cota(garaje)
  paño(m,garaje,b+1.204,.043,4.527,2.408,chapa,M.shutter,[0,0,4.527,2.408])
  paño(m,garaje,b+2.791,.039,4.527,.766,0x4b423c,M.rail,[0,0,4.527,.766])
  m.box(garaje,b+2.408,.079,4.621,.094,.117,0x5d534b,M.metal)
  const c=cota(3.118)
  ventana(m,3.118,c+2.437,.046,.842,.913,0x4c443f,0x3b4144,detalle)
  const arco=5.582,e=cota(arco)
  paño(m,arco,e+1.137,.041,2.247,2.274,0xa39d94,M.shutter,[0,0,2.247,2.274])
  for(let k=0;k<6;k++){
    const a=Math.PI*k/6,d=Math.PI*(k+1)/6,r=1.124
    m.quad([arco,e+2.274,.041],[arco+r*Math.cos(a),e+2.274+r*.53*Math.sin(a),.041],
      [arco+r*Math.cos(d),e+2.274+r*.53*Math.sin(d),.041],[arco,e+2.274,.041],0xa39d94,M.shutter,undefined,[0,0,1])
  }
  if(detalle){
    reja(m,3.118,c+2.437,.118,.861,.934,hierro)
    for(const s of [-1,1])m.box(arco+s*1.171,e+1.137,.066,.094,2.274,.091,claro,M.marble)
  }
  m.box(0,nivel-.071,.094,w,.142,.207,sombra,M.marble)
  const piso=(top-nivel)*.537,alto=piso-.884
  for(const x of [-4.984,.317,5.112]){
    const ancho=3.227
    paño(m,x,nivel+.266+alto/2,.047,ancho-.314,alto,listones,M.shutter,[0,0,ancho,alto*1.6])
    vuelo(m,x,nivel+.153,ancho,.742,sombra,detalle)
    m.box(x,nivel+piso-.271,.518,ancho+.317,.342,1.036,sombra,M.plaster)
    for(const s of [-1,1])m.box(x+s*(ancho/2+.094),nivel+.153+(piso-.424)/2,.431,.129,piso-.424,.862,sombra,M.plaster)
    if(detalle)m.box(x,nivel+.266+alto/2,.071,.066,alto,.058,0x3d322c,M.metal)
  }
  const atico=nivel+piso
  paño(m,0,(atico+top)/2,.017,w,top-atico,0xcdbba6,M.plaster,[0,0,w/3,(top-atico)/3])
  m.box(0,atico+.094,.147,w,.188,.331,topo,M.marble)
  paño(m,0,atico+.642,.284,w-.214,.908,hierro,M.rail,[0,0,w,1])
  m.box(0,atico+1.107,.284,w-.214,.053,.061,hierro,M.metal)
  m.box(-1.284,top-.337,.271,w*.724,.218,.391,0x3e6b57,M.cloth)
  m.box(0,top-.094,.094,w+.071,.188,.277,topo,M.marble)
  if(!detalle)return
  for(let k=0;k<4;k++){
    const x=w*(k/3-.5)*.957
    m.box(x,(atico+top)/2+.094,.284,.047,top-atico-.188,.047,0x7f8783,M.metal)
  }
}

// Este tramo no tiene farolas de pie. Los dos portales llevan un farol
// de brazo para que la acera estrecha se vea también de noche.
export function* casasSeneca(city){
  const fachada=fachadasEduardo(city)
  const torre=fachada(-115.84,262.535,4,5.086,cinco)
  const portalCinco=torre && alta(city,torre,4,3.907,4.951,'door','','5',puertaCinco,calle)
  if(portalCinco)luzDePub(city,portalCinco,-1.094,2.781,.412)
  yield
  const baja=fachada(-120.23,242.915,11,15.027,seis)
  const portalSeis=baja && alta(city,baja,11,6.381,9.271,'door','','6',portonSeis,calle)
  if(portalSeis)luzDePub(city,portalSeis,2.163,3.352,.463)
  return {torre:portalCinco && torre,baja:portalSeis && baja}
}
