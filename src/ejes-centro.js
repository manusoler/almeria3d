import { offset } from './math.js'
import { andenNorte } from './ejes-rambla.js'
import { aceraSebastian } from './sebastian-plan.js'

// Eje del andén entre Paco Aquino y la Plaza de las Velas. La abscisa
// mide la distancia al centro y la ordenada crece hacia el puerto.
const eje=[425.146,-.942]
export const giroRambla=Math.atan(.534)
const c=Math.cos(giroRambla),s=Math.sin(giroRambla)
export const rambla=(u,v)=>offset(eje,u,v,giroRambla)
export const lateral=(x,z)=>(x-eje[0])*c+(z-eje[1])*s
export const tramo=(x,z)=>(z-eje[1])*c-(x-eje[0])*s
export const losaRambla=-.062
// Las losas laterales arrancan bajo la cuadrícula de Reyes Católicos.
// La pequeña diferencia de cota evita solapar los dos despieces.
export const nivelBocacalle=.016

// Desde Purchena hacia la Rambla. Los pares están al sur de la calzada.
const origenOrbera=[30.96,-162.16]
export const giroOrbera=Math.atan(.721)
export const orbera=(u,v)=>offset(origenOrbera,u,v,giroOrbera)

// Cabecera de la fila medida desde el primer nodo de la calzada. Los
// destinos a pie miran hacia el primer taxi desde detrás del bordillo.
export const paradasCentro=[
  {calle:'Calle Rambla Obispo Orberá',inicio:[306.32,36.17],distancia:21.314,
    key:'TaxiOrbera',nombre:'Obispo Orberá',access:[290.134,13.795],face:[296.459,21.939],hour:10.614,pitch:-.048},
  {calle:'Calle General Tamayo',inicio:[65.83,342.28],distancia:31.923,
    key:'TaxiTamayo',nombre:'General Tamayo',access:[29.317,339.907],face:[40.406,339.787],hour:13.512,pitch:-.071}
]

// Las dos grandes áreas verdes del plano incluyen el paseo, sus plazas y
// el carril bici. Se plantan por filas en vez de dispersar árboles al azar.
export function andenRambla(x,z){
  if(z< -129 && andenNorte(x,z,-3.014))return true
  if(x<112 || x>526 || z< -159 || z>551 || Math.abs(lateral(x,z))>16.45)return false
  const v=tramo(x,z)
  return v> -160 && v<612
}

// Cada serie termina en un cruce. Las divisiones interiores sólo acotan
// el coste de construir y dibujar un tramo.
const andenes=[[-157,-64,13,91],[108,218],[230,322,405,484,547,610]]
export const tramosRambla=andenes.flatMap(a=>a.slice(1).map((b,i)=>[a[i],b]))
export function sueloRambla(x,z,margen=0){
  if(z< -129 && andenNorte(x,z,margen))return losaRambla
  if(!andenRambla(x,z) || Math.abs(lateral(x,z))>12.26-margen)return null
  const v=tramo(x,z)
  for(const a of andenes)if(v>=a[0]+margen && v<=a.at(-1)-margen)return losaRambla
  return null
}

// Distancia a las fachadas medida desde el bordillo. En la Rambla las dos
// calzadas son de sentido único y las casas quedan a la derecha de ambas.
// La acera interior termina antes del carril bici y de los jardines.
export function aceraCentro(e,real){
  // En la acera de los impares de Séneca
  // iluminan los faroles de los bares, sin pie en mitad de la acera.
  if(real && e.road.name==='Calle Séneca' && e.a[0]<-149 && e.len>36){
    e.luzEnFachada=true
    return
  }
  // En la boca de Marín el paseo de las Claras gira hacia los
  // soportales. Alinear los postes con el bordillo del acceso de
  // servicio para que el quiebro quede libre también si hay señal.
  if(real && e.road.hw==='service' && Math.abs(e.a[0]+253.51)<.08 && Math.abs(e.a[1]+88.62)<.08){
    e.margenSenal=.239
    return
  }
  // La calzada norte de Níjar discurre separada de los bajos del
  // Heraldo e Indalpizza. Incluir la explanada en la malla y la pisada.
  if(real && e.road.name==='Carretera de Níjar' && e.dx<0 && e.a[0]>4398 &&
    e.a[0]<4463 && e.a[1]<-33 && e.b[1]>-34 && e.road.oneway){
    e.pavement=[0,10.717]
    return
  }
  // Los apliques de las pasarelas iluminan las dos aceras estrechas
  // de los dúplex. Un poste a pie de escalera cortaría la salida.
  if(real && e.a[0]>2820 && e.a[0]<2843 && e.a[1]<-450 && e.a[1]>-675 &&
    /^Calle (Malagueñas|Romances|Tangos|Tonás|Soleares|Seguirillas|Verdiales)$/.test(e.road.name)){
    e.luzEnFachada=true
    e.pavement=[2.19,2.19]
    return
  }
  if(real && e.road.name==='Calle Ruiseñor'){
    e.pavement=[2.19,1.832]
    e.terrazo=0xbc795e
    e.luzEnFachada=true
    return
  }
  if(real && e.road.name==='Calle General Luque' && e.road.lanes===1){
    e.margenSenal=1.412
    return
  }
  if(real && e.road.name==='Calle San Juan' && e.a[1]>=52 && e.a[1]<123){
    // Entre la plaza de San Antón y la iglesia los postes cortarían
    // el paso por la acera del lado de la muralla.
    e.luzEnFachada=true
    e.pavement=[1.619,1.975]
    e.margenSenal=1.387
    return
  }
  if(real && e.road.ildefonso){
    // En Acosta y Granados el paso queda entre las paredes del templo
    // y la calzada. Los apliques de la fachada sustituyen al poste.
    e.luzEnFachada=true
    e.pavement=[1.983,1.983]
    e.margenSenal=1.41
    e.terrazo=0xd4b296
    return
  }
  if(real && e.road.tejar){
    e.pavement=[3.278,3.376]
    e.luzEnFachada=true
    e.terrazo=0xb47664
    return
  }
  if(real && e.road.sebastian)return aceraSebastian(e)
  if(real && (e.road.chantre || e.road.crucesBajas || e.road.sereno)){
    e.luzEnFachada=true
    e.terrazo=0xd2c7af
    e.pavement=[1.58,1.92]
    return
  }
  if(real && e.road.jover){
    // En el paso entre la Reina y la Misericordia los brazos de
    // luz van en la pared y las señales junto al bordillo.
    e.luzEnFachada=true
    e.margenSenal=.239
    return
  }
  if(real && e.road.hospital){
    // La línea de farolas ocupaba el centro de la acera, incluso
    // delante del arco. Los apliques se apoyan en la propia fachada.
    e.luzEnFachada=true
    const estrecha=e.road.name==='Calle Hospital'
    e.pavement=estrecha?[1.276,1.622]:[1.615,1.763]
    e.terrazo=0xcdbca6
    if(estrecha)e.margenSenal=1.293
    return
  }
  const {name}=e.road
  if(real && e.road.foot){
    if(name==='Calle de las Tiendas'){
      e.tiendas=true
      e.anden=4.025
      return
    }
    // Ensanches peatonales entre las dos torres y hacia Salitre. El
    // extremo más próximo al carril se funde con la acera de la Rambla.
    if(e.len>20 && (name==='Calle Calar Alto' || name==='Calle Salitre')){
      e.anden=name==='Calle Calar Alto'?5.429:4.261
      return
    }
    // El tramo sin nombre entre la salida de Juan Leal y la rampa
    // de Orberá cierra el anillo peatonal por el lado de García Alix.
    if(name==='Calle Circunvalación Ulpiano Díaz' ||
      !name && Math.hypot(e.a[0]-162.01,e.a[1]+18.37)<.15 && e.len>45){
      e.ulpiano=true
      return
    }
    if(name==='Calle Aguilar de Campoo' || name==='Calle Juan Antonio Martínez de Castro'){
      e.entornoDiputacion=true
      return
    }
  }
  if(real && !e.road.foot && (name==='Calle General Tamayo' || name==='Calle Rambla Obispo Orberá')){
    const [x,z]=e.a
    for(const t of paradasCentro)if(name===t.calle && Math.hypot(x-t.inicio[0],z-t.inicio[1])<.15)e.paradaTaxi=t
  }
  if(real && !e.road.foot && (name==='Calle General Tamayo' || name==='Calle Gerona')){
    e.travesiaPaseo=true
    if(name==='Calle General Tamayo' && e.road.oneway)e.pavement=[3.642,3.682]
    return
  }
  if(real && e.road.foot && e.len>20 && e.a[0]<170 && e.b[0]<235 &&
    ['Calle Zaragoza','Calle Minero','Calle Méndez Núñez','Calle Padre Santaella'].includes(name)){
    e.bocacalleReyes=true
    e.anden=name==='Calle Méndez Núñez'?5.417:4.413
    if(name==='Calle Méndez Núñez' && e.a[0]<100)e.entradaMendez=true
    // Santaella termina junto a la calzada oblicua de Javier Sanz.
    if(name==='Calle Padre Santaella')e.fin=4.147
    return
  }
  if(real && name==='Calle Marqués de Comillas' && e.road.foot){
    // Misma loseta y cuadrícula que Reyes Católicos. El extremo
    // norte se encuentra en oblicuo con la calzada de Rueda López.
    e.reyes=true
    // El portal del 3 queda más retirado que las casas de los pares.
    e.plataforma=7.684
    if(e.a[1]>320)e.inicio=3.521
    if(e.b[1]<250)e.fin=5.648
    return
  }
  if(name==='Calle Reyes Católicos' || name==='Calle de Reyes Católicos'){
    e.reyes=true
    if(e.road.foot){
      // De Navarro Rodrigo a Rueda López. Los dos extremos se ajustan
      // al borde de la calzada transversal y conservan la salida en coche.
      if(real || e.a[1]>10){
        e.plataforma=real?7.34:7.18
        if(e.a[1]<(real?41:15))e.inicio=real?1.791:3.26
        if(e.b[1]>(real?230:257))e.fin=real?3.103:3.145
        if(real && Math.abs(e.b[1]-151.45)<.12)e.mendez=-1
        if(real && Math.abs(e.a[1]-151.45)<.12)e.mendez=1
      }
      return
    }
  }
  if(!real && name==='Calle de Navarro Rodrigo' && e.a[0]<117 && e.b[0]>82){
    e.pavement=[3.324,2.45]
    return
  }
  if(real && name==='Calle Rueda López' && e.road.width<3.5 && !e.road.foot){
    if(e.b[0]<72)return // Cruce enlosado del Paseo.
    e.rueda=true
    e.entornoDiputacion=true
    if(e.a[0]<72){
      e.pavement=[7.089,3.951]
      e.margenSenal=.446
      return
    }
    // Dos ensanches triangulares junto al instituto y la heladería.
    e.pavement=e.road.salidaRambla?[12.452,15.284]:[3.758,3.546]
    if(e.road.salidaRambla)e.terrazo=0xccb6a7
    if(e.b[0]>225)e.margenSenal=.339
    return
  }
  if(real && !e.road.foot && name==='Calle General Moscardó'){
    // Los dos ramales parten de la entrada trasera del colegio. El
    // del gimnasio alcanza las plazas en batería y la esquina del 27.
    e.moscardo=true
    e.pavement=e.dz>0?[4.362,8.936]:[6.384,7.739]
    e.terrazo=0xc28b7a
    return
  }
  if(real && name==='Calle Hermanos Machado' && Math.hypot(e.a[0]-381.62,e.a[1]-454.74)<.15){
    e.pavement=[2.45,9.287]
    e.terrazo=0xc28b7a
    return
  }
  if(real && name==='Calle Valero Rivera' && !e.road.foot){
    e.pavement=[3.796,3.718]
    return
  }
  if(real && name==='Calle Ricardos' && !e.road.foot && !e.road.oneway){
    // Junto al Goya, dejar el rótulo detrás del paso junto al bordillo.
    e.margenSenal=1.43
    return
  }
  if(real && name==='Calle Lachambre' && e.road.oneway && e.road.width<4){
    // Los apliques de La Cueva iluminan el tramo de las vitrinas.
    // Una farola al lado del alcorque cortaría la acera de ese lado.
    e.luzEnFachada=true
    return
  }
  if(real && name==='Calle Terriza' && e.a[0]>420){
    e.pavement=[3.467,2.833]
    e.margenSenal=.318
    return
  }
  if(real && e.road.realSur){
    e.ciclocalle=!!e.road.cycle?.[1]
    e.pavement=name==='Calle Gravina'?[3.827,4.282]:[3.377,3.763]
    e.terrazo=name==='Calle Gravina'?0xc2ae98:0xcabda6
    e.luzEnFachada=true
    return
  }
  if(real && e.road.casco){
    e.ciclocalle=!!e.road.cycle?.[1]
    e.pavement=e.road.enlosado?[2.268,4.663]:[4.656,4.93]
    e.terrazo=0xd4c4ac
    e.luzEnFachada=true
    return
  }
  if(real && e.road.santiago){
    e.ciclocalle=!!e.road.cycle?.[1]
    e.pavement=name==='Calle Siloy'?[4.419,4.217]:[2.376,3.985]
    e.terrazo=0xca9a82
    e.luzEnFachada=true
    return
  }
  if(real && !e.road.foot && e.road.cycle?.[1] && (name==='Plaza Virgen del Mar' || name==='Calle Martínez Almagro')){
    // La pintura de bicicleta se queda en la calzada. En el tramo
    // estrecho la banda lateral llegaría hasta los portales.
    e.ciclocalle=true
    e.terrazo=0xd4c4ae
    e.pavement=[2.534,2.973]
    return
  }
  if(real && name==='Calle Murcia' && e.road.oneway && e.road.cycle?.[1]){
    // Las bicicletas comparten la calzada en sentido a la Rambla.
    // El bajo de la farmacia queda a 7,7 m del eje junto al chaflán.
    e.ciclocalle=true
    if(e.a[0]<157){
      e.pavement=[2.876,2.862]
      e.luzEnFachada=true
      e.terrazo=0xd4c4ae
    }else if(e.a[0]>446){
      e.pavement=[4.236,6.042]
      e.terrazo=0xc4c6c6
    }
    return
  }
  if(real && e.road.garbin){
    e.pavement=[3.753,3.073]
    e.margenSenal=.318
    e.luzEnFachada=true
    return
  }
  if(real && name==='Calle San Leonardo' && e.road.oneway){
    // Plataforma única hasta Santos Zárate. Al otro lado de la
    // intersección se recuperan los bordillos hacia Alcalde Muñoz.
    e.sanLeonardo=e.a[1]>-210
    e.pavement=e.sanLeonardo?[3.014,e.a[1]<-160?4.994:3.817]:[4.137,2.724]
    if(e.sanLeonardo)e.margenSenal=.318
    return
  }
  if(!real && name==='Rambla de Almería' && e.road.foot && e.a[1]<=562.1 && e.b[1]>=-147.1){
    e.anden=9.548
    return
  }
  if(name==='Calle Rambla Obispo Orberá' || name==='Rambla del Obispo Orberá'){
    const x=(e.a[0]+e.b[0])/2
    if(x>398)return
    e.orbera=true
    if(real){
      const mercado=x<178
      // Hasta la puerta del Apolo, retranqueada igual que la del 29.
      e.pavement=mercado?[8.06,8.925]:x<230?[7.933,7.823]:x<265?[7.933,6.434]:[7.935,6.42]
    }
    return
  }
  if(real && e.road.foot && name==='Calle García Alix' && e.a[1]<40){
    e.alix=true
    e.anden=5.051
    return
  }
  if(real && !e.road.foot && (name==='Calle Navarro Rodrigo' || name==='Calle Juan Leal' ||
    name==='Calle García Alix' || name==='Calle Reyes Católicos')){
    e.entornoDiputacion=true
    e.pavement=name==='Calle Navarro Rodrigo'?[3.025,4.274]:[3.417,3.686]
    if(name==='Calle Navarro Rodrigo')e.margenSenal=.317
    // Los brazos de forja liberan el paso junto a las vitrinas.
    if(name==='Calle Navarro Rodrigo' && e.b[0]>180 || name==='Calle García Alix' && e.a[0]>180)
      e.luzEnFachada=true
    return
  }
  if(name==='Avenida Federico García Lorca'){
    const z=(e.a[1]+e.b[1])/2
    const inicio=real?(e.dz>0?-462:-452):-196
    if(z<inicio || z>553)return
    const este=e.dz<0
    e.rambla=true
    if(real){
      const v=tramo(...e.a)
      const fondo=z>501?16.964:v>109 && v<223?13.813:11.31
      e.pavement=[4.1,z< -192?5.83:este?fondo:6.514]
      if(!este && Math.hypot(e.a[0]-252.62,e.a[1]-278.9)<.1)e.pavement[1]=18.433
      if(!este && z< -342)e.pavement[1]=z< -426?8.923:7.638
      if(este && v>0 && v<104)e.losaSalle=true
    }
  }else if(real && name==='Calle Doctor Gregorio Marañón' && e.a[0]>633 && e.a[0]<737){
    // Frente del centro comercial y salida a Hermanos Pinzón. El eje
    // de la calle discurre hacia poniente. Los pares están a la izquierda.
    e.andenAltamira=true
    e.pavement=[3.278,5.336]
    e.terrazo=0xd49d91
  }else if(real && name==='Calle Doctor Gregorio Marañón' && lateral(...e.a)<119){
    // Desde la marquesina hasta la tapia del colegio.
    e.pavement=[4.1,5.386]
  }else if(real && name==='Calle Doctor Giménez Canga-Argüelles' && lateral(...e.a)<98){
    e.pavement=[6.429,5.077]
    e.terrazo=0xd49d91
  }else if(real && name==='Calle Profesor López Neyra' && lateral(...e.a)<50){
    e.pavement=[2.876,2.638]
  }else if(real && name==='Calle Poeta Paco Aquino' && lateral(...e.a)<31){
    // Dos frentes de distinta profundidad entre la Rambla y el 10.
    e.pavement=[5.489,4.734]
    e.terrazo=0xd0b7a3
  }else if(real && name==='Avenida Reina Regente' && e.dz<0 && e.road.width<7){
    // Los soportales de Oliveros quedan muy retirados de la calzada
    // de subida, hasta la esquina de Maestro Serrano.
    e.rambla=true
    e.pavement=[4.1,e.a[1]<=653?15.524:6.371]
  }else if(real && name==='Calle Javier Sanz' && e.a[1]<312){
    if(e.a[1]>158){
      e.pavement=[6.963,5.544]
      // Paso entre los dos extremos de los aparcabicis y el bordillo.
      e.margenBici=1.348
    }else{
      // Entre Méndez Núñez y Orberá el eje cambia tres veces de
      // dirección. Los portales quedan a 7-10 m del centro del carril.
      const z=e.a[1]
      e.pavement=z>132?[7.134,6.216]:z>78?[5.16,6.932]:[7.322,5.879]
    }
  }else if(real && name==='Calle Santos Zárate' && e.a[0]>373){
    // Los dos últimos tramos llegan hasta los pies de la marquesina
    // del autobús y el frente curvo de la Biblioteca José María Artero.
    e.pavement=[5.816,5.584]
  }
}

// Las puertas y la parada de la Compañía de María comparten acera. Dejar
// despejados los accesos también en la segunda pasada de estacionamientos.
export function accesoCentro(e,x,z){
  if(e.road.jover || e.road.ildefonso || e.road.tejar || e.orbera || e.reyes || e.rueda || e.sanLeonardo || e.moscardo || e.alix || e.entradaMendez ||
    e.entornoDiputacion && e.road.name==='Calle Aguilar de Campoo')return true
  if(e.rambla && e.pavement && andenRambla(x,z))return true
  if(e.rambla && e.dz<0){
    if(!e.pavement)return Math.abs(z-67)<6 || Math.abs(z-324)<8
    return Math.abs(z-48)<7 || Math.abs(z-349)<7
  }
  if(e.road.name!=='Calle Javier Sanz')return false
  const instituto=(z-e.a[1])*e.dx-(x-e.a[0])*e.dz>0
  if(!instituto && (Math.abs(z-137.5)<6.63 || Math.abs(z-173)<4.817))return true
  return Math.abs(z-227)<(instituto?17.45:6.31)
}
