import { baldosasUnion } from './baldosas-union.js'
import { casasUnion } from './casas-union.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const barrio='Centro',calle='Calle la Unión'

export function* paseoUnion(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,17.429)
  const plaza=city.vistasBarrio.get(barrio)?.get('DesdeSilva')?.parkWalk
  if(!plaza)return
  yield* casasUnion(city)
  yield
  yield* baldosasUnion(world)
  const via=[p(-39.614,3.349),p(-36.032,2.657),p(-32.804,2.294),p(-28.256,1.976),
    p(-24.251,1.714),p(-20.746,.922),p(-16.884,.665),p(-13.748,.518),
    p(-10.253,.356),p(-6.928,.157),p(-4.178,.12),p(0,0)]
  const desde=n=>[[-122.43,59.98],...via.slice(0,n)]
  function casa(k,nombre,j,u,v,pitch,nombres){
    return zona.vista(k,nombre,via[j],p(u,v),pitch,desde(j),{nombres})
  }

  const inicio=casa('DesdeSiloy','La Unión desde la calle Siloy',0,-32.84,3.127,-.082,['Calle la Unión','Calle Unión'])
  casa('VerdeUnion','Las dos casas verdes',1,-29.378,3.436,-.279)
  casa('MiradorUnion','El mirador blanco del 15',3,-24.76,3.254,-.428,['La Unión 15'])
  casa('OcreUnion','Las macetas del 13',5,-16.562,2.343,-.398,['La Unión 13'])
  casa('RojaUnion','La casa roja del 11',7,-7.442,1.829,-.234,['La Unión 11'])
  casa('PlacaUnion','El nombre de la calle',8,-6.289,1.907,-.181)
  const fin=casa('AtajoUnion','La cuesta desde Urrutia',11,-6.791,.834,-.118)
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,...via.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoUnion',hour:inicio.hour,
    from:'Siloy',to:'La Unión y Urrutia',aliases:'Centro Juan Antonio Barrios Calle la Unión Siloy atajo taberna Joseba',
    hint:'Sube por el callejón. Busca el mirador verde y pasa junto a las rejas de la casa roja hasta salir a la plaza.'}
  paseo.ramales=[['Plaza de Urrutia',...plaza.points],...plaza.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
