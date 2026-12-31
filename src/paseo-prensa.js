import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { nuevoQuiosco } from './quioscos-centro.js'
import { aguila, fernandez, plaza, toni } from './quioscos-prensa.js'

const hora=11.437,avenida='Paseo de Almería'

// Prensa, tebeos y fascículos tal como se vendían en el centro. Los
// puestos se recuerdan en su calle de entonces, antes de los traslados.
function puesto(city,zona,key,calle,modelo,nombre,subtitulo,alias,detalle,calzada,distancia){
  const [x,z,giro]=detalle
  const p=(u,v)=>offset([x,z],u,v,giro)
  const corto=nombre.slice('Quiosco '.length)
  const nombres=['Kiosco '+corto,'Kiosko '+corto,'Prensa '+corto]
  const f=nuevoQuiosco(city,[x,z],giro,{nombre,calle,modelo,alias,nombres})
  if(!f)return
  const v=zona.vista(key,nombre+' · '+subtitulo,p(0,distancia),p(0,1.21),-.074,calzada,
    {aliases:[...nombres,alias]})
  if(!v)return
  const t=city.frontage.at(-1),{access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  if(modelo===plaza){
    city.cromos={x:f.x,z:f.z,giro:f.yaw,y:city.land.base(x,z)}
    v.activityInfo={id:'CromosPlaza',group:'games',icon:'album',title:'Abrir un sobre de cromos',
      venue:'Quiosco Plaza · Paseo de Almería',
      hint:'Mira los dos de arriba y pega el que falta cuando se ilumine en la fila de abajo.',
      aliases:'Tengui falti álbum cromos quiosco Plaza kiosco sobres'}
  }
  return v
}

export function* paseoPrensa(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const centro=paseoBarrio(city,'Centro',hora)
  puesto(city,centro,'QuioscoPlaza',avenida,plaza,'Quiosco Plaza','Frente a Concepción Arenal',
    'Carmen Gracia periódicos Puerta de Purchena',real?[29.628,-74.551,1.445]:[19.356,-73.985,1.464],
    real?[[5.196,-185.028],[29.5,-112.75],[22.87,-97.821],[24.43,-82.231]]:[[0,-193],[-1.402,-186.84],[7.44,-124.77],[12.047,-80.185]],3.55)
  yield
  puesto(city,centro,'QuioscoToni',avenida,toni,'Quiosco de Toñi',real?'Bajo el ficus del Paseo':'Paseo de Almería',
    'Ficus revistas prensa Lachambre fascículos',real?[55.171,242.03,-1.7]:[51.83,235.142,1.47],
    real?[[68.48,220.76],[66.909,224.87],[61.788,228.419]]:[[45.65,266.89],[44.957,261.401],[44.143,247.382]],3.179)
  yield* centro.enlazar([])
  const zona=paseoBarrio(city,'Oliveros',hora)
  const calle=real?'Calle Javier Sanz':'Calle de Javier Sanz'
  const inicio=puesto(city,zona,'QuioscoAguila',calle,aguila,'Quiosco del Águila','Patio del Celia Viñas',
    'Del Aguila tebeos instituto',real?[239.498,189.47,1.6616]:[189.38,179.501,1.6248],
    real?[[234.97,188.96]]:[[181.27,179.08]],real?1.595:2.38)
  const fin=puesto(city,zona,'QuioscoFernandez',calle,fernandez,'Quiosco Fernández','Esquina con Rueda López',
    'Kiosco de Fernández Rueda López prensa deportes',real?[234.735,262.461,1.666]:[184.521,266.219,1.6248],
    real?[[228.439,256.116],[233.207,256.38],[233.137,259.734]]:[[176.63,265.98]],real?1.933:3.147)
  if(!inicio || !fin)return
  const r=walkingPath(inicio.access)
  if(real){
    // Rodear el coche, el banco y los aparcabicis por lados distintos.
    r.leg(calle,[237.745,192.339],[239.321,198.42],[238.59,207.176],[237.66,212.57],[236.721,217.4],[235.376,219.497],
      [234.924,225.677],[235.287,228.064],[233.819,238.912],[233.561,248.28],[233.143,253.29],[233.137,259.734])
  }else r.leg(calle,[185.61,188.16],[183.988,213.119],[183.713,218.32],[182.446,259.38],[181.594,262.988])
  r.leg(calle,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPrensa',hour:hora,
    from:'Quiosco del Águila',to:'Quiosco Fernández',
    hint:'Pasa por la escalinata del Celia Viñas hasta el puesto azul de Rueda López.',
    aliases:'Prensa quioscos kioscos revistas Javier Sanz Celia Viñas Oliveros'}
  yield* zona.enlazar(paseo)
}
