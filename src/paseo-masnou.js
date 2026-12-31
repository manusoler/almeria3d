import { localesMasnou } from './casas-masnou.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enMasnou as p } from './paseo-seneca.js'
import { walkingPath } from './paseos.js'

const calle='Plaza Masnou',barrio='Centro'
// En el antiguo Demodé, Murillo se desvía hacia el suroeste.
const curva=(u,v)=>p(u,v+Math.max(0,(-35.105-u)*.207))

export function* paseoMasnou(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,19.746)
  const plaza=city.vistasBarrio.get(barrio)?.get('VeladoresLupion')
  if(!plaza?.parkWalk)return
  const bares={}
  yield* localesMasnou(city,bares)
  const {cinco,amar,metal,escondite,dem}=bares
  if(!cinco || !amar || !metal || !escondite || !dem)return
  yield

  const norte=[plaza.access,p(-21.144,-6.466),p(-25.473,-7.327),p(-27.893,-12.862),
    p(-27.561,-6.414),p(-29.166,-4.076),p(-31.091,-3.891),p(-33.051,-3.876),curva(-36.008,-2.775)]
  const paso=[norte.at(-1),curva(-36.379,.003),curva(-36.829,3.419)]
  const sur=[paso[2],curva(-39.056,3.407),curva(-43.894,3.057),curva(-45.737,2.977)]
  const ultimo=[sur.at(-1),curva(-45.149,0),curva(-44.573,-3.321)]
  const vuelta=[ultimo[2],curva(-43.031,-3.201),curva(-40.352,-3.205),curva(-38.15,-3.083),paso[0]]
  const metalSur=[paso[2],p(-33.153,2.953),p(-30.118,3.027),p(-27.221,3.111)]
  const arriba=n=>[paso[1],...norte.slice(n+1).reverse()]

  const vista=(k,desc,access,local,pitch,desde)=>{
    const v=zona.vista(k,desc,access,local.face,pitch,desde)
    if(v){
      const {carAccess,streetWalk,continueOnFoot}=v
      local.arrival={access,face:local.face,pitch,carAccess,streetWalk,continueOnFoot}
    }
    return v
  }

  const inicio=zona.vista('MasnouOeste','Desde las sombrillas hacia los antiguos pubs',norte[0],
    p(-30.998,-6.441),-.162,arriba(0))
  vista('AmarPilates','El chaflán de Amar',norte[2],amar,-.196,arriba(2))
  vista('CincoMentario','El disco redondo del 5mentario',norte[3],cinco,-.276,arriba(3))
  zona.vista('GarajeMasnou','El garaje de la casa roja del 4',norte[6],p(-30.021,5.19),-.292,arriba(6))
  vista('MetalMasnou','La funda del Metalmorfosis',metalSur[1],metal,-.217,[paso[1],paso[2]])
  vista('Escondite','El recuerdo de El Escondite en el 12',sur[0],escondite,-.157,[paso[1]])
  zona.vista('PersianasMasnou','Las persianas que cambiaron de nombre',sur[1],p(-46.326,6.328),-.163,
    [paso[1],paso[2]])
  zona.vista('Nala','Los dos soles de Nala',vuelta[0],p(-45.427,6.109),-.149,[ultimo[1]])
  const fin=vista('Demode','El recuerdo del Demodé',vuelta[3],dem,-.095,[ultimo[1],...vuelta.slice(0,3)])
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,...norte.slice(1),paso[1],...sur,ultimo[1],...vuelta.slice(0,4))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPubsMasnou',hour:inicio.hour,
    from:'Veladores de Masnou',to:'Antiguo Demodé',
    aliases:'Centro pubs plaza Masnou Metal Metalmorfosis 5mentario El Escondite Demodé Nala Amar',
    hint:'Busca las fundas de discos de los antiguos pubs. Cruza junto al 12 y sigue hasta los dos soles de Nala.'}
  const anterior=plaza.parkWalk
  yield* zona.enlazar(paseo,[paso,ultimo],[[calle,...metalSur],[calle,...vuelta],[calle,...anterior.points],...anterior.ramales])
}
