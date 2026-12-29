import { forecourt } from './forecourt.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { riberaUAL } from './ribera-ual.js'
import { terrazaUAL } from './terraza-ual.js'
import { onCampus } from './ual-plan.js'

const hour=14.2

// El paso de la carretera queda al este de la glorieta. Los otros
// cruces dan continuidad a las aceras de los accesos del Edificio Central.
function campus(city,q,caminos){
  const sur=caminos.find(t=>t[0]==='Acceso sur').slice(1).reverse()
  const access=city.entrances.get(19).access
  const parada=sur[0]
  const cruces=[
    [[5384.4,1287.86],[5386.4,1291.46],[5388.431,1295.116]],
    [[5436.18,1276.027],[5440.63,1273.906],[5445.189,1271.43]],
    [q(-14.67,43.72),q(-14.67,40.744),q(-14.67,37.284)],
    [q(-4.732,37.284),q(-4.732,40.4),access],
    [[5474.76,1321.39],[5477.33,1326.39],[5481.284,1334.139]]
  ]
  const calle=[5361.37,1352.66],anden=[5363.442,1348.263]
  return {anden,cruces,velas:sur[1],frente:[5376,1343],desde:[calle],lona:[calle,parada],sur,
    central:[onCampus(37,121.63),...cruces[0],[5394.93,1289.528],[5405.31,1285.858],
      [5428,1274.993],...cruces[1],...cruces[2]],
    patio:cruces[2].slice(1),vuelta:[q(10.19,37.284),...cruces[3]],
    playa:[[5456.132,1266.377],[5455.185,1285.42],[5469.901,1316.365],...cruces[4]]}
}

function local(world,q){
  const access=world.city.entrances.get(19).access
  const paso=[[5435,1308.062],[5434.799,1314.255],[5436.19,1320.43]]
  const anden=[5435.723,1306.663],velas=[5434,1305.4],frente=[5434.277,1300.076]
  const central=[[5433,1258.661],q(-14.67,22)]
  const desde=[paso[1],paso[0]],lona=[...desde,anden],sur=[velas,frente,access]
  // El eje del paseo que atraviesa la carretera termina en la arena.
  // Prolongarlo hasta el tramo de la escollera del plano aproximado.
  forecourt(world,[5434.234,1351.36,.063],site=>{
    site.patch(0,0,4.217,61.194,0xe3cead,M.paving,.021)
    for(const s of [-1,1])for(let i=-2;i<=2;i++){
      const v=i*11.48+s*1.251
      if(!site.city.collision(...site.p(s*3.761,v),1.6))site.tree(s*3.761,v,'tree',4.639+site.rng()*1.651)
    }
  },43,448)
  return {anden,velas,frente:[5441.76,1305.944],sur,central,desde,lona,cruces:[paso],
    patio:[...lona,...sur,...central],vuelta:[q(10.19,22),[5443,1284],[5444,1305]],
    playa:[...paso,[5432.121,1380.974],[5432.09,1386.667]]}
}

export function* paseoRiberaUAL(world,caminos,calles,origen){
  const {city}=world,zona=paseoBarrio(city,'Universidad',hour)
  zona.calles.push(...calles)
  const cafe=terrazaUAL(world,origen)
  yield
  const mar=yield* riberaUAL(world)
  const q=(u,v)=>offset(origen,u,v,origen[2])
  const t=city.survey?campus(city,q,caminos):local(world,q)
  const puerta=q(12.1,6.42),patio=[q(-14.67,7.36),q(-4.732,6.42),puerta]
  const r=walkingPath(t.anden)
  r.leg('Las velas del acceso sur',...t.sur)
  r.leg('Edificio Central',...t.central)
  r.leg('Patio de los Naranjos',...patio)
  r.leg('Café entre naranjos',q(10.19,7.839),...t.vuelta)
  r.leg(city.survey?'Camino de Ribera':'Carretera de la Universidad',...t.playa)
  r.leg('Paseo de Ribera',...mar.puntos,mar.espera)

  const inicio=zona.vista('BusCampus','Parada de la Universidad',t.anden,t.velas,-.184,t.desde,
    {aliases:['Universidad de Almería','UAL','Parada 144']})
  zona.vista('VelasUniversidad','Las velas del acceso sur',t.velas,t.frente,-.12,t.lona)
  zona.vista('NaranjosUAL','Patio de los Naranjos',patio[0],patio[1],-.119,t.patio)
  zona.vista('CafeNaranjos','Café entre naranjos',cafe.cafe.stand,q(13.13,1.79),-.287,
    [...t.patio,...patio],{seat:cafe,aliases:['Cafetería del Edificio Central']})
  const costa=t.playa.slice(t.playa.indexOf(t.cruces.at(-1)[1])),ribera=t.playa.at(-1)
  zona.vista('RiberaUAL','La escollera de Ribera',ribera,mar.puntos.at(-1),-.052,costa.slice(0,-1))
  const fin=zona.vista('BancoRibera','El banco frente al mar',mar.espera,
    offset(mar.espera,0,-12,mar.seat.yaw),.041,[...costa,...mar.puntos],{seat:mar.seat})
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoRiberaUAL',hour,
    from:'Parada de la Universidad',to:'Banco del paseo de Ribera',
    aliases:'Universidad de Almería UAL campus 144 velas patio cafetería paseo marítimo',
    hint:'Pasa bajo las velas hasta el patio del Edificio Central. Desde la cafetería, cruza al paseo junto al mar y busca el banco.'}
  yield* zona.enlazar(ruta,t.cruces,[...caminos,['Café entre naranjos',puerta,cafe.cafe.stand]])
}
