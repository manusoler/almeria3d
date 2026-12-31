import { frentesEgea } from './frentes-egea.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { plazaEgea } from './plaza-egea.js'

const calle='Calle Antonio González Egea',plaza='Plaza Antonio González Egea'

export function* paseoGuarapo(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',18.315)
  const anterior=city.vistasBarrio.get('Centro')?.get('PortalEgea'),ruta=anterior?.parkWalk
  if(!ruta || !anterior.streetWalk)return
  const locales=yield* frentesEgea(city)
  if(!locales)return
  const silla=yield* plazaEgea(world)
  yield
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const eje=[p(15.434,88.494),p(12.68,88.471),p(10.262,88.865),p(7.731,89.237),p(5.065,89.412),
    p(2.614,89.57),p(0.061,89.844),p(-1.974,88.8),p(-1.707,86.368),p(-1.467,84.393),
    p(-1.39,81.791),p(-1.47,79.591),p(-1.728,77.743),p(-2.25,74.997),p(-2.485,72.201),
    p(-2.545,69.692),p(-0.317,69.254),p(2.092,69.795),p(3.813,72.341),p(6.281,73.617),
    p(8.013,74.283),p(8.407,76.439),p(8.505,78.932),p(8.344,81.375),p(8.48,84.497),
    p(8.665,86.431),p(8.49,88.032)]
  const via=i=>i<18?eje.slice(0,i):[...eje.slice(0,4),...eje.slice(i+1).reverse()]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...via(i)])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('EntradaEgea','De la persiana de Calle 13 a la plaza',0,p(3.021,85.471),-.083)
  vista('BalconConsentida','La galería sobre la brasería',5,p(-6.419,85.542),-.515)
  vista('Consentida','La Consentida en la plaza de González Egea',9,locales.c.face,-.177,locales.c)
  vista('CasaEgea','Los postigos del rincón de la plaza',12,p(-4.123,71.122),-.338)
  vista('VentanasGuarapo','El balcón de ladrillo sobre Guarapo',14,p(2.42,66.729),-.599)
  vista('Guarapo','Guarapo en el rellano',18,locales.g.face,-.091,locales.g)
  vista('EscaleraEgea','Las escaleras junto a la barandilla',20,p(6.207,78.174),.216)
  vista('FarolesEgea','El farol sobre la terraza',23,p(2.378,75.978),-.226)
  const fin=vista('TerrazaEgea','La terraza desde González Egea',26,p(1.452,79.419),-.109)
  if(!inicio || !fin)return
  const mesas=[eje[5],p(3.735,86.23),p(3.991,84.492),silla.cafe.stand]
  zona.vista('MesaConsentida','La mesa bajo el farol',silla.cafe.stand,[silla.x,silla.z],.096,
    [...desde,...eje.slice(0,5),...mesas.slice(0,-1)],{seat:silla,activityInfo:{
      group:'cafe',icon:'cafe',title:'Un café en la plaza',venue:'La Consentida · González Egea',
      hint:'Busca la mesa libre al pie de la escalera.',aliases:'Centro terraza Guarapo La Consentida plaza González Egea'}})
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...eje.slice(1,8))
  r.leg(plaza,...eje.slice(8))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoGuarapo',hour:inicio.hour,
    from:'Entrada de González Egea',to:'Guarapo y La Consentida',aliases:'Centro plaza Antonio González Egea brasería pub',
    hint:'Sube junto a la puerta de La Consentida. Gira a la derecha al llegar a Guarapo y baja las escaleras a la terraza.'}
  paseo.ramales=[[calle,inicio.access,...ruta.points.slice(11).reverse()],['Calle San Pedro',...ruta.points.slice(0,12)],
    [plaza,eje[26],eje[3]],[plaza,...mesas],...ruta.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
