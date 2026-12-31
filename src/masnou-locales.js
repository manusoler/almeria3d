import { numero, porton } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { farolDePub, letrero } from './pubs-eduardo.js'

const metal=0x30292b,marfil=0xffefca,ocre=0xc87737

// Los discos de los locales cerrados se leen a la altura de los ojos.
// Se pintan sobre el cierre y quedan sin iluminación propia por la noche.
export function funda(m,x,y,z,r,color,nombre,detalle){
  const n=detalle?24:12
  const plano=(t,d,c)=>m.tube([x,y,z+t-.007],[x,y,z+t],d,d,c,M.paint,n)
  paño(m,x,y,z-.011,2.38*r,2.38*r,marfil,M.paint)
  paño(m,x,y,z-.006,2.281*r,2.281*r,color,M.paint)
  plano(.003,r,metal)
  plano(.013,r*.417,color)
  plano(.022,r*.066,marfil)
  paño(m,x,y-r*.48,z+.031,r*2.174,r*.599,metal,M.paint)
  letrero(m,nombre,x,y-.478*r,z+.037,r*2.061,r*.392,marfil,M.decal)
}

function sol(m,x,y,z,detalle){
  const n=detalle?22:12
  m.tube([x,y,z-.06],[x,y,z],.581,.581,0x522728,M.metal,n)
  m.tube([x,y,z],[x,y,z+.012],.546,.546,0xff963a,M.paint,n)
  for(let i=0;i<4;i++){
    const t=i*.116+.063
    paño(m,x,y-t,z+.022,2*Math.sqrt(.277-t*t),.078,0xc84828,M.paint)
  }
  letrero(m,'NALA',x,y+.09,z+.034,.883,.274,metal,M.decal)
}

export function demode(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const huecos=[-5.478,-1.98,1.297,5.173]
  const plano=(x,d,color)=>{
    paño(m,x,h/2-.157,.024,d,h+.404,color,M.plaster)
    paño(m,x,.052,.041,d,.841,metal,M.marble)
    const n=Math.max(2,Math.round(h/.533))
    for(let i=0;i<n;i++)paño(m,x,.433+i*(h-.51)/n,.044,d,.039,0x4a2d23,M.paint)
  }
  plano(-3.496,w/2+.24,0xdc922f)
  plano(w/2-3.481,6.959,0xad602f)
  for(let i=0;i<huecos.length;i++){
    const x=huecos[i],puerta=i===0 || i===2
    const fondo=puerta?.022:.748
    const alto=h-.56-fondo,ancho=puerta?1.747:1.524
    paño(m,x,alto/2+fondo,.061,ancho+.128,alto+.182,metal,M.metal)
    paño(m,x,alto/2+fondo,.078,ancho,alto,0x624e48,M.shutter)
    m.box(x,h-.433,.097,ancho+.223,.137,.144,metal,M.metal)
    if(detalle){
      for(const s of [-1,1]){
        const u=x+s*(ancho+.223)*.5
        m.tri([u,h-.363,.151],[u+s*.277,h-.479,.102],[u,h-.494,.105],metal,M.metal)
      }
    }
    if(!i)funda(m,x,1.527,.118,.637,ocre,'DEMODÉ',detalle)
    if(i===2)sol(m,x,1.532,.111,detalle)
  }
  porton(m,-.395,0,1.178,h-.302,detalle,metal,true)
  numero(m,.373,2.391,'5')
  sol(m,3.271,2.081,.149,detalle)
  return true
}

export function metalAntiguo(m,t,w,h,detalle){
  // La funda del Metal sigue al lado del local que lo sustituyó.
  paño(m,0,h*.5-.116,.021,w,h+.391,0xe8c39c,M.plaster)
  porton(m,0,0,w-.697,h-.237,detalle,metal,true)
  funda(m,0,1.49,.195,.683,0xab4438,'METAL',detalle)
  return true
}

export function escondite(m,t,w,h,detalle){
  paño(m,0,h*.5-.145,.031,w,h+.433,0xb09272,M.marble)
  paño(m,0,h*.5-.215,.072,w-.414,h-.193,0x67636a,M.shutter)
  funda(m,0,1.546,.108,.785,0x287a7a,'EL ESCONDITE',detalle)
  return true
}

export function cinco(m,t,w,h,detalle){
  paño(m,0,h*.5-.145,.037,w,h+.406,0xae7350,M.marble)
  paño(m,0,h*.5-.153,.068,w-.245,h-.266,0x4a3943,M.shutter)
  funda(m,0,1.51,.125,.659,0xc2343a,'5MENTARIO',detalle)
  farolDePub(m,t,detalle)
  const x=1.173,r=.472
  m.box(x,2.788,.399,.051,.056,.783,metal,M.metal)
  m.tube([x-.073,2.719,.704],[x+.073,2.719,.704],r,r,marfil,M.paint,detalle?20:12)
  for(const s of [-1,1]){
    for(const [texto,y,c] of [['5 MEN',2.944,0xa52226],['TARIO',2.713,0xa52226],['PUB',2.511,metal]])
      letters(m,texto,[x+.084*s,y,.704],[0,-s],.654,.177,c)
  }
  numero(m,1.256,2.269,'14')
  return true
}

function cortina(m,x,w,h,detalle){
  paño(m,x,h/2,.067,w,h,0xd1c4ab,M.cloth)
  if(detalle)for(let i=0;i<9;i++)
    m.box(x+w*((i+.5)/9-.5),h*.5,.087,.022,h,.042,0xeee9cf,M.cloth)
}

export function amar(m,t,w,h,detalle){
  const y=h-.774
  paño(m,0,h*.5-.147,.019,w,h+.404,0xf4eee2,M.plaster)
  paño(m,0,y*.5,.043,w-.123,y,metal,M.metal)
  paño(m,0,y*.5,.052,w-.251,y-.097,0x6a5844,M.window)
  for(const s of [-1,1]){
    cortina(m,s*(w/2-.397),.496,y-.094,detalle)
    m.box(.707*s,y*.5,.109,.074,y,.088,metal,M.metal)
  }
  m.box(-.522,y*.435,.167,.041,.568,.073,marfil,M.chrome)
  m.box(0,y+.406,.146,w+.036,.786,.264,0xf6f0de,M.plaster)
  letrero(m,'AMAR',0,y+.516,.289,1.989,.412,metal,M.decal)
  letrero(m,'PILATES CLUB',0,y+.166,.289,1.524,.144,metal,M.decal)
  if(detalle){
    m.post(.965,.035,.198,.323,.116,0x764d2a,M.iroko,9,.163)
    for(let i=0;i<7;i++){
      const a=i*2.39
      m.tube([.965,.324,.198],[.965+.21*Math.cos(a),.842+.279*(i%3),.207+.136*Math.sin(a)],
        .067,.005,0x4a7034,M.grass,6)
    }
  }
  return true
}
