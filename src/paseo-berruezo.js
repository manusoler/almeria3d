import { casasBerruezo } from './casas-berruezo.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { vilches } from './vilches-plan.js'

const barrio='Plaza de Toros',calle='Calle Emilio Berruezo'
const p=(u,v)=>offset([234.14,-618.75],u,v,Math.atan2(-9.97,31.42))

export function* paseoBerruezo(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,11.31)
  const bulevar=city.vistasBarrio.get(barrio)?.get('GranadaVilches')?.parkWalk
  if(!bulevar)return
  const locales={}
  yield* casasBerruezo(city,locales)
  if(!locales.taller || !locales[27])return
  const sur=[p(-30.468,3.126),p(-32.958,3.158),p(-35.621,3.173)]
  const norte=[p(-35.612,-3.216),p(-32.995,-3.211),p(-30.117,-3.208)]
  const paso=[p(-57.581,1.749),p(-57.581,0),p(-57.581,-1.742)]
  const arqueros=[p(-2.942,-5.941),p(-.592,-5.946),p(1.773,-6.123)]
  const inicio=zona.vista('EmilioVilches','La bocacalle de Emilio Berruezo',vilches(-10.383,14.792),
    p(-5.71,.717),-.158,[vilches(-5.123,14.792)],{aliases:['Casas de Emilio Berruezo']})
  const taller=zona.vista('Souza','Souza Motos en Arqueros',p(5.667,-8.042),
    locales.taller.face,-.244,[arqueros[1],arqueros[2]],{aliases:['Arqueros 1','Souza Motos']})
  if(!inicio || !taller)return
  const pares=[p(-2.08,1.767),p(-8.37,1.761),p(-14.3,1.761),p(-20.441,1.761),p(-26.597,1.761)]
  const rojas=[p(-41.47,1.749),p(-50.64,1.749),paso[0]]
  const bajas=[p(-54.522,-1.745),p(-47.585,-1.745),p(-40.667,-1.745)]
  const impares=[p(-24.412,-1.747),p(-17,-1.741),p(-12.619,-1.741),p(-7.936,-1.745)]
  const casa=(key,numero,punto,desde,pitch=-.217)=>{
    const t=locales[numero]
    if(!t)return
    const v=zona.vista(key,'Emilio Berruezo · '+numero,punto,t.face,pitch,desde)
    if(v)t.arrival={access:v.access,face:t.face,pitch,carAccess:v.carAccess,
      streetWalk:v.streetWalk,continueOnFoot:true}
  }
  casa('PortonBerruezo',27,pares[1],[sur[1],sur[0],p(-30.462,1.763),...pares.slice(2).reverse()])
  casa('ToldoBerruezo',25,pares[2],[sur[1],sur[0],p(-30.462,1.763),...pares.slice(3).reverse()],-.347)
  casa('BlancaBerruezo',23,pares[3],[sur[1],sur[0],p(-30.462,1.763),pares[4]])
  const vuelta=[sur[1],sur[2],p(-35.796,1.777)]
  casa('MoldurasBerruezo',17,rojas[1],[...vuelta,rojas[0]])
  casa('RojaBerruezo',13,rojas[2],[...vuelta,...rojas.slice(0,2)])
  casa('BajaBerruezo',15,p(-52.413,1.749),[...vuelta,...rojas.slice(0,2)])
  const delNorte=[norte[1],norte[0],p(-35.731,-1.745)]
  casa('ForjaBerruezo',14,bajas[0],[...delNorte,bajas[2],bajas[1]])
  casa('BalconBerruezo',12,paso[2],[...delNorte,...bajas.slice().reverse()],-.29)
  casa('MarfilCalvario',16,bajas[2],delNorte,-.357)
  casa('EsquinaCalvario',18,impares[0],[norte[1],norte[2],p(-30.155,-1.747)],-.387)
  locales.taller.arrival={access:taller.access,face:taller.face,pitch:taller.pitch,
    carAccess:taller.carAccess,streetWalk:taller.streetWalk,continueOnFoot:true}
  yield
  const ruta=walkingPath(inicio.access)
  ruta.leg(calle,p(3.237,4.117),p(.783,2.638),...pares,p(-30.462,1.763),...sur,p(-35.796,1.777),
    ...rojas.slice(0,2),p(-52.413,1.749),...paso,...bajas,p(-35.731,-1.745),...norte,p(-30.155,-1.747),
    ...impares,p(-5.119,-1.749),p(-2.562,-1.741))
  ruta.leg('Calle Arqueros',...arqueros,taller.access)
  const paseo=inicio.parkWalk=taller.parkWalk={points:ruta.points,edges:ruta.edges,hour:inicio.hour,
    from:'Vilches y Emilio Berruezo',to:'Taller de Arqueros',activity:'PaseoBerruezo',
    aliases:'Emilio Berruezo Calvario casas bajas rojas rejas Arqueros Souza Motos',
    hint:'Busca la casa roja del 13 y vuelve por la otra acera hasta el taller de motos.'}
  yield* zona.enlazar(paseo,[sur,paso,norte,arqueros],[['Paseo de Vilches',...bulevar.points]])
}
