import { casaLupion } from './casa-lupion.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enMasnou as p } from './paseo-seneca.js'
import { walkingPath } from './paseos.js'
import { esquinaMasnou as q, porticoMasnou } from './soportal-masnou.js'
import { veladoresMasnou } from './terraza-lupion.js'

const barrio='Centro',real='Calle Real',plaza='Plaza Masnou'

export function* paseoLupion(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,10.623)
  const centro=city.vistasBarrio.get(barrio)
  const seneca=centro.get('MasnouReal')?.parkWalk,arcos=centro.get('Porron')?.parkWalk
  const portal=centro.get('PortalReal'),negocio=casaLupion(city)
  if(!negocio || !seneca || !arcos || !portal)return
  yield
  if(!porticoMasnou(city))return
  const sillas=yield* veladoresMasnou(world,[...p(0,0),Math.atan2(3.7,34.91)])
  const calle=[[-150.129,251.546],[-149.363,249.354],[-148.508,247.169]]
  const cruce=[calle[2],[-150.473,246.455],[-152.244,245.811]]
  const murillo=[p(-5.029,2.911),p(-5.029,0),p(-5.029,-3.126)]
  const inicio=zona.vista('Lupion','El cartel del Café Lupión en Real, 64',calle[0],negocio.face,-.189,
    [cruce[1],cruce[0],calle[1]],{aliases:'Desayunos Café Bar Lupión 1948'})
  if(!inicio)return
  const {access,streetWalk,carAccess,continueOnFoot}=inicio
  negocio.arrival={access,face:negocio.face,pitch:inicio.pitch,streetWalk,carAccess,continueOnFoot}
  zona.vista('BalconesLupion','Los dos balcones con macetas',calle[1],negocio.face,-.634,[cruce[1],cruce[0]])
  const entrada=[p(-3.179,-2.636),q(-2.13,1.321)]
  const bajo=[entrada[1],q(-2.208,-4.532),q(-1.492,-8.836),portal.access]
  const llegar=[murillo[1],murillo[2],...entrada]
  const sombra=[p(-5.127,-5.19),p(-7.467,-6.234),p(-9.743,-5.956),p(-14.839,-5.905),p(-17.211,-5.949)]
  zona.vista('ArcoMasnou','El arco que se abre a Masnou',p(-4.413,2.708),q(-2.121,-.488),-.219,
    [murillo[1],murillo[0]])
  zona.vista('BajoMasnou','El paso entre los balcones del 15 y Real',bajo[1],q(-1.722,.718),-.077,
    [[-143.773,225.266],[-146.158,224.447],portal.access,bajo[2]])
  zona.vista('PlacaMasnou','El rótulo de la plaza Masnou',q(-1.672,2.523),q(-.236,-.004),-.192,
    [murillo[1],murillo[2],entrada[0]])
  const mesa=(key,seat,n,titulo,hint)=>zona.vista(key,titulo,seat.cafe.stand,
    [seat.x,seat.z],.087,[...llegar,...sombra.slice(0,n+1)],{seat,activityInfo:{
      group:'cafe',icon:'cafe',title:titulo,venue:'Café Lupión · Plaza Masnou',
      hint,aliases:'Real 64 desayuno pan con tomate Lupión 1948'}})
  mesa('DesayunoLupion',sillas.cafe,2,'Café y tostada de tomate','Busca la sombrilla azul y siéntate a desayunar.')
  mesa('ZumoLupion',sillas.zumo,3,'Zumo de naranja y tostada','En la mesa de la sombrilla roja hay zumo y pan con tomate.')
  const fin=zona.vista('VeladoresLupion','Las sombrillas de la plaza Masnou',sombra[4],
    p(-9.314,-7.824),-.081,[...llegar,...sombra.slice(0,-1)])
  if(!fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(real,...calle.slice(1),...cruce.slice(1))
  r.leg(plaza,p(-3.178,2.891),...murillo,...entrada,...sombra)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoLupion',hour:inicio.hour,
    from:'Café Lupión',to:'Veladores de Masnou',aliases:'Centro 1948 calle Real 64 desayunos',
    hint:'Mira los balcones del Lupión. Cruza hacia el arco del 15 y sigue entre las mesas y los árboles.'}
  paseo.ramales=[[real,...bajo],[real,...arcos.points],['Calle Séneca',...seneca.points],...arcos.ramales]
  yield* zona.enlazar(paseo,[cruce,murillo],paseo.ramales)
}
