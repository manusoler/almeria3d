import { pisosSobre, replantear } from './fincas.js'
import { frente, paño } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'

const l=.537,r=4.862,fondo=3.522,alto=2.289
const grafito=0x343233,piedra=0xb39f8b,laton=0x9b8165

// La persiana queda por encima de la entrada, al nivel del techo.
// La cancela interior y el cambio de suelo limitan el espacio visitable.
function hueco({m,b,i,y,w,top,detalle}){
  const paso=b.umbralAlix,techo=paso+alto
  const centro=(paso+techo)/2,cancela=i===2
  paño(m,0,(y+top)/2,0,w,top-y,cancela?grafito:piedra,M.plaster)
  if(cancela){
    m.box(0,paso-.082,fondo/2,w,.164,fondo+.284,0x645e58,M.plaster)
    m.box(0,(techo+top)/2,fondo/2,w,top-techo,fondo,0x857669,M.plaster)
    paño(m,0,centro,.037,w-.041,alto,0x474440,M.shutter,[0,0,w,alto])
    paño(m,0,(techo+top)/2,fondo+.037,w,top-techo,0x97866e,M.shutter,[0,0,w,2.38])
    m.box(0,techo+.031,fondo+.067,w,.078,.164,laton,M.metal)
    for(const s of [-1,1]){
      m.box(s*(w/2-.022),centro,fondo+.044,.112,alto,.153,piedra,M.marble)
      m.floor(s*w*.42,paso+.006,fondo*.5,.074,fondo,0xe7dcb0,M.paint)
    }
    if(!detalle)return
    for(let i=0;i<5;i++){
      const v=fondo-.344+i*.061
      m.floor(0,paso+.008,v,w-.196,.032,0x2d2e2e,M.metal)
    }
    for(const s of [-1,1])m.box(s*(w/2-.165),centro,.081,.235,alto,.197,grafito,M.metal)
    m.box(0,techo-.038,.834,1.694,.074,.156,0xffefd0,M.lamp)
  }else{
    m.box(0,paso+.234,.021,w,.468,.043,0x635852,M.plaster)
    if(i===1){
      m.box(-.227,paso+1.414,.058,1.05,.094,.069,laton,M.metal)
      m.box(-.227,paso+1.413,.098,1.017,.053,.024,0xfffaeb,M.lamp)
    }
  }
}

function marco({m,w,y,top}){
  paño(m,0,(y+top)*.5,0,w,top-y,piedra,M.marble)
  m.tube([0,top-.955,.027],[0,top-.955,.082],.153,.153,0xac2a26,M.metal,14)
  m.tube([0,top-.955,.082],[0,top-.955,.091],.114,.114,0x214972,M.metal,14)
  m.tube([-.103,top-.851,.103],[.103,top-1.059,.103],.017,.017,0xc93228,M.metal,4,false)
}

export function vadoAlix(city,b,planta,fachada,superiores){
  const {x,z,w,yaw}=frente(planta,0)
  const p=(u,v)=>offset([x,z],u-w/2,v,yaw)
  const medio=(l+r)/2
  const y=b.umbralAlix=city.land.base(...p(medio,0))+.096
  b.levels=1
  b.height=y+3.312-city.land.base(b.cx,b.cz)
  const pisos=pisosSobre(city,b,planta,6,22.397-b.height)
  pisos.frentesCentro=[superiores,superiores]
  // La crujía superior continúa sobre el vado. Sólo se retranquea
  // el volumen a pie de calle entre el chaflán y el portal del 7.
  replantear(city,b,[planta[0],p(l,0),p(l,-fondo),p(r,-fondo),p(r,0),...planta.slice(1)])
  b.frentesCentro=[marco,hueco,hueco,hueco,fachada,fachada]
  city.addStep(...p(medio,-fondo/2),r-l,fondo+.312,yaw,y)
  city.addCeiling(...p(medio,-fondo/2),r-l,fondo,yaw,y+alto)
  city.fixture(p(medio,-fondo+.916),y+alto-.113,.248)
  return r
}
