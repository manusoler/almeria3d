import { fincasCentro } from './locales-centro.js'
import { lonjaArtes } from './lonja-artes.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const barrio='Oliveros',hour=12.176,calle='Calle José Artés de Arcos'

// La línea de marcha va por dentro de los tres soportales. Los pasos
// son ortogonales a cada calle, también en el quiebro de los Picos.
export function* paseoArtes(world){
  const {city}=world
  if(!city.survey)return
  const lonja=yield* lonjaArtes(world,fincasCentro(city))
  if(!lonja)return
  const {p,q,labra,portal,discos,dilo}=lonja,zona=paseoBarrio(city,barrio,hour)
  const parada=[451.855,462],plaza=[450.74,438],salida=[447.676,404.159],esquina=[444.086,404.122]
  const isla=[[441.606,385.52],[441.054,381.257],[440.326,377.565]]
  const norte=[p(2.337,1.767),[429.003,347.432],[422.453,348.51]]
  const ingeniero=[[427.032,374],[427.772,378.744],[428.738,384.67]]
  const vicario=[[436.373,434],[441.975,434],[445.998,434]]
  const andén=[[446.242,461.114],[450.586,460.739]]
  const inicio=zona.vista('AndenArtes','Parada 293 · Artés de Arcos',parada,[451.894,465.231],-.116,andén,
    {aliases:['Surbus Artés de Arcos','Autobús del Vicario']})
  const galeria=[450.861,426],pelu=[449.282,414.47]
  const desdeVicario=[vicario[1],vicario[2],[446.564,437.74],plaza]
  zona.vista('GaleriaVicario','Los arcos junto a la plaza del Vicario',galeria,pelu,-.057,
    [...desdeVicario,[451.105,432]])
  const giro=p(31.62,-1.62),entrada=p(31.62,1.099),rincon=q(4.914,-1.618)
  const desdeIsla=[isla[1],isla[2],entrada,giro]
  zona.vista('IslaArtes','Diló en la esquina de Isla de Mallorca',rincon,dilo.face,-.098,desdeIsla)
  const u=p(2.341,-1.62),desdePicos=[norte[1],norte[0],u]
  const tienda=p(18.976,-1.421),acceso=p(10,-1.643)
  zona.vista('Fanzine','Discos Fanzine · José Artés de Arcos, 1',tienda,discos.face,-.067,[...desdePicos,acceso],
    {aliases:['Vinilos Fanzine','Tienda de discos de Oliveros']})
  zona.vista('ArtesUno','Los arcos del número 1 de José Artés de Arcos',norte[2],p(11.521,.045),-.233,[norte[1]])
  for(const [t,pos,desde] of [[labra,p(5.1,-1.46),desdePicos],[portal,acceso,desdePicos],
    [discos,tienda,[...desdePicos,acceso]],[dilo,p(28.55,-1.64),desdeIsla]]){
    if(t)t.arrival=zona.llegar({description:t.title || calle+', 1',access:pos,face:t.face,pitch:-.112},desde)
  }
  const pasaje=[425.188,384.67],banco=[427.751,403.76]
  const regreso=[[431.066,428.5],[431.619,432.648],[435.697,432.777]]
  zona.vista('ArtesOcho','Los soportales del banco de Artés de Arcos, 8',banco,[430.99,429.63],-.109,
    [ingeniero[1],ingeniero[2],pasaje])
  const fin=zona.vista('VueltaVicario','El Aplauso desde la galería de Artés de Arcos',[456.813,440.382],[459.78,439.51],
    -.101,[...desdeVicario,[452.81,439.51]])
  if(!inicio || !fin)return
  const r=walkingPath(inicio.access)
  r.leg(calle,[451.847,454],[451.497,451],[449.774,441],plaza)
  r.leg('Plaza Vicario Andrés Pérez Molina',[451.105,432],galeria,pelu,[447.817,405],salida,esquina)
  r.leg('Calle Isla de Mallorca',[443.081,396],...isla,entrada,giro)
  r.leg('Pasaje de Artés de Arcos',p(28.55,-1.64),tienda,acceso,u)
  r.leg(calle,...norte,[424.858,359],[426.009,368])
  r.leg('Calle Ingeniero López Rodríguez',...ingeniero)
  r.leg('Plaza Doctor Antonio Villaespesa',pasaje,banco,[430.74,426.103],...regreso)
  r.leg(calle,...vicario,[446.564,437.74],plaza,[452.81,439.51],fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoArtes',
    from:'Parada de Artés de Arcos',to:'Plaza del Vicario',
    hint:'Pasa por Fanzine, cruza frente a los Picos y vuelve por la galería de los pares.',
    aliases:'Artés de Arcos Oliveros portal 1 parada 293 discos Fanzine Villaespesa Vicario'}
  yield* zona.enlazar(ruta,[isla,norte,ingeniero,vicario],[['Calle Isla de Mallorca',giro,rincon]])
}
