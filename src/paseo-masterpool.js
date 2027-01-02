import { bloqueGaldos } from './bloque-galdos.js'
import { nearest, offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { salaMasterpool } from './sala-masterpool.js'

const galdos='Calle Pérez Galdós',blasco='Calle Blasco Ibáñez'

function llegada(t,v){
  if(!v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoMasterpool(city){
  if(!city.survey)return
  const barrio='Regiones Devastadas',inicio=city.vistasBarrio.get(barrio)?.get('PerezGaldos')
  if(!inicio || inicio.parkWalk)return
  const bloque=yield* bloqueGaldos(city)
  if(!bloque)return
  yield
  // u sigue la fachada del 29 hacia el este y v se aleja de ella
  // hacia la calzada. El café queda al otro lado de Blasco Ibáñez.
  const {cara,entrada,sala}=bloque,p=(u,v)=>offset([cara.x,cara.z],u,v,cara.yaw)
  const cerca=([x,z])=>Math.hypot(x-cara.x,z-cara.z)<150
  const calles=city.net.edges.filter(e=>(e.road.name===galdos || e.road.name===blasco) && (cerca(e.a) || cerca(e.b)))
  const eje=(q,nombre)=>{
    let mejor
    for(const e of calles){
      if(e.road.name!==nombre)continue
      const t=nearest(...q,e.a,e.b)
      if(!mejor || t.d<mejor.d)mejor=t
    }
    return mejor && [mejor.x,mejor.z]
  }
  const cruceBlasco=[p(-43.4,26),eje(p(-39.3,26),blasco),p(-34.9,26)]
  const cruceGaldos=[p(-30.3,16.6),eje(p(-30.3,11.5),galdos),p(-30.3,7.3)]
  const parada=eje(p(8,11.5),galdos),salida=eje(p(-63.5,11.5),galdos)
  if(!cruceBlasco[1] || !cruceGaldos[1] || !parada || !salida)return
  const umbral=offset(sala.wall,0,1.146,cara.yaw),zaguan=offset(entrada.wall,0,3.3,cara.yaw)
  const camino=[inicio.access,...cruceBlasco,p(-31.6,21.8),...cruceGaldos,p(-29.2,3.2),p(-14,3.1),zaguan,p(8.6,2.7),umbral]
  const zona=paseoBarrio(city,barrio,19.42)
  zona.llegar(inicio,[salida,p(-63.5,16.6),p(-65.5,21.5)])
  zona.vista('PasoGaldos','El bloque de ladrillo del 29 desde el paso',cruceGaldos[2],p(-7,0),-.44,[cruceGaldos[1]])
  const portal=zona.vista('PortalGaldos','El portal de Pérez Galdós, 29',zaguan,entrada.face,-.21,[parada,p(8,7.3),p(8,3.2)])
  const fin=zona.vista('Masterpool','Masterpool 3.0 · Pérez Galdós, 29',umbral,sala.face,-.148,[parada,p(8,7.3),p(8.6,2.7)],
    {aliases:'billar pool Master Pool bola 9 semisótano'})
  if(!fin || !inicio.streetWalk)return
  salaMasterpool(city,sala,fin)
  llegada(sala,fin)
  llegada(entrada,portal)
  yield

  const r=walkingPath(inicio.access)
  r.leg(blasco,...camino.slice(1,4))
  r.leg(galdos,...camino.slice(4))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoMasterpool',hour:19.42,
    from:'Café de Pérez Galdós',to:'Masterpool 3.0',
    aliases:'Regiones Devastadas Pérez Galdós Blasco Ibáñez billar pool Masterpool',
    hint:'Cruza Blasco Ibáñez y después Pérez Galdós por los dos pasos. Sigue la acera del bloque de ladrillo hasta el rótulo de la bola 8 y entra a la sala.'}
  yield* zona.enlazar(paseo,[cruceBlasco,cruceGaldos],[[galdos,parada,p(8,7.3),p(8.6,2.7)]])
}
