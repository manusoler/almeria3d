import { aticoSamfer, lonjaSamfer, pisosSamfer } from './alzados-samfer.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { ladrillo } from './miradores-rambla.js'
import { cajamar, fruta, joyasMurcia, robles } from './murcia-comercios.js'

const calle='Calle Murcia'
function ladrilloClaro(datos){
  const {m,y,nivel,w}=datos
  paño(m,0,(y+nivel)*.5,0,w,nivel-y,0xb6aba1,M.ashlar,[0,0,w/3,(nivel-y)/3])
  ladrillo(datos,0xd3a68e)
}

// En los portales estrechos, llegar en oblicuo por la acera para
// mantener la puerta y el número visibles por encima del hombro.
function acera(city,t,u,d){
  const access=offset(t.wall,u,d,Math.atan2(t.dz,t.dx))
  const q=city.net.nearest(...t.wall,{drive:true,radius:14,filter:e=>e.road.name===calle})
  if(q)t.arrival={access,face:t.face,carAccess:[q.x,q.z],pitch:-.066}
}

function entrada(city,b,t,i,x,alias){
  colocar(t,b,i,x-1.239,x+1.239)
  t.modelo=portalRambla
  t.aliases=alias
  acera(city,t,1.412,1.534)
}

function sanMiguel(city,b){
  const t=b?.facades?.get(5)?.[0]
  if(t?.number!=='76' || t.street!==calle || contorno(b).length!==6)return
  b.facades.delete(5)
  b.facades.set(1,[t])
  entrada(city,b,t,1,5.377,'Edificio San Miguel')
  b.frentesCentro=[ladrilloClaro,'balcones',,,,ladrilloClaro]
}

function bolardos({city,m,at,p,prop}){
  // La fila de prismas sigue la curva de la calzada hasta el portal.
  for(let i=0;i<6;i++){
    const u=i*2.176-5.327
    const q=city.net.nearest(...p(u,0),{drive:true,radius:10,filter:e=>e.road.name===calle})
    if(!q)continue
    const v=q.d-q.e.road.width/2-.549
    prop(u,v,.219,.688)
    at(u,v,0,()=>{
      m.box(0,.336,0,.341,.682,.341,0x848582,M.marble)
      m.box(0,.68,0,.32,.034,.32,0xadada5,M.marble)
    })
  }
  for(const u of [-7.184,2.812,9.424])at(u,1.097,0,()=>{
    m.floor(0,.116,0,.756,.531,0x5b5956,M.metal)
    m.floor(0,.124,0,.69,.467,0x89857e,M.metal)
    for(const s of [-1,1])m.floor(s*.245,.133,0,.068,.028,0x42413e,M.metal)
  })
}

export function* samfer(world){
  const {city}=world
  const finca=fincasCentro(city)
  sanMiguel(city,finca(460.88,-414.74))
  const a=finca(499.55,-437.99),b=finca(478.12,-430.09)
  const primer=a?.facades?.get(2)?.[0],segundo=b?.facades?.get(4)?.[0]
  if(primer?.number!=='84' || segundo?.number!=='78' ||
    contorno(a).length!==6 || contorno(b).length!==5)return

  // Una misma losa para las dos fincas, incluido el ático retranqueado.
  // Los centros de los casetones y los del bajo tienen rasantes distintas.
  const cota=city.land.base(a.cx,a.cz),dintel=cota+3.972
  for(const [bajo,caras] of [[a,[0,1,2]],[b,[4]]]){
    const height=6.799+(cota-city.land.base(bajo.cx,bajo.cz))
    Object.assign(bajo,{plinth:true,height,levels:2,frentesCentro:[],dintelesCentro:[]})
    for(const i of caras){
      bajo.frentesCentro[i]=lonjaSamfer
      bajo.dintelesCentro[i]=dintel
    }
  }
  entrada(city,a,primer,2,13.029,'Edificio Samfer II')
  entrada(city,b,segundo,4,16.873,'Edificio Samfer I')
  const banco=alta(city,a,2,.048,11.704,'bank','Cajamar','86',cajamar,calle)
  banco.aliases='Cajamar Rambla Belén'
  acera(city,banco,1.914,1.749)
  const tienda=alta(city,a,2,14.427,18.006,'fresh','Frutería','84',fruta,calle)
  acera(city,tienda,1.51,1.963)
  const farmacia=alta(city,a,2,18.132,frente(contorno(a),2).w,'pharmacy','Farmacia Robles','84',robles,calle)
  acera(city,farmacia,3.182,2.109)
  const joyas=alta(city,b,4,3.628,9.273,'store','Joyería','78',joyasMurcia,calle)
  acera(city,joyas,2.134,1.957)
  const {x,z,yaw}=frente(contorno(a),2)
  forecourt(world,[x,z,yaw],bolardos,14,145)
  yield
  for(const [x,z,caras,bajo] of [
    [a.cx,a.cz,[0,1,2,10],a],[b.cx,b.cz,[3,4],b],
    [499.02,-436.59,[5,6,7]],[482.37,-431.08,[0]]
  ]){
    const t=city.blocks.cell(x,z).find(t=>t.minHeight && !t.modelo && !t.modelled && Math.hypot(t.cx-x,t.cz-z)<.1)
    if(!t)continue
    // datum sólo enlaza las plantas que descansan directamente en su bajo.
    // Para los áticos convertir la cota de cubierta a la rasante de cada pieza.
    if(bajo)t.datum=[bajo.cx,bajo.cz]
    else delete t.datum
    const minHeight=bajo?bajo.height:31.599+(cota-city.land.base(t.cx,t.cz))
    const levels=bajo?8:1
    Object.assign(t,{minHeight,height:minHeight+3.1*levels,levels,frentesCentro:[]})
    for(const i of caras)t.frentesCentro[i]=bajo?pisosSamfer:aticoSamfer
  }
  yield
}
