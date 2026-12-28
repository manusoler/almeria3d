import { readGame, writeGame } from './guardado.js'
import { distance } from './math.js'

// Los identificadores sirven para los enlaces y para el álbum guardado.
// Una ficha puede cambiar de posición en la lámina sin perder la visita.
export const gente=[
  {
    key:'Cantante',tile:0,name:'Cantante Internacional',where:'Recinto ferial · La Goleta',
    quote:'¿Cómo están los máquinas?',
    about:'Un almeriense estrenó en 2024 el nuevo escenario del ferial. Hoy tienes sitio en primera fila.',
    clue:'Pasa bajo el arco de Conciertos y acércate a la valla de primera fila.',
    aliases:'feria escenario conciertos festival máquinas artista rizos'
  },{
    key:'Salmeron',tile:1,name:'Nicolás Salmerón',where:'Puerta de Purchena',
    quote:'¿Un paseo? Tengo un parque aquí abajo.',
    about:'Fue presidente de la Primera República. El parque que lleva su nombre se extiende junto al puerto.',
    clue:'Busca a un presidente al principio del Paseo, en Puerta de Purchena.',
    aliases:'presidente estatua bronce Cañillo'
  },{
    key:'CeliaVinas',tile:2,name:'Celia Viñas',where:'IES Celia Viñas · Javier Sanz',
    quote:'Hoy damos clase en la calle. Abre bien los ojos.',
    about:'Profesora y poeta, escribió para niños y llenó de teatro y literatura las aulas de Almería.',
    clue:'En Javier Sanz hay un instituto con nombre de poeta. Mira junto a la escalinata.',
    aliases:'profesora maestra escritora literatura escuela colegio'
  },{
    key:'Langle',tile:3,name:'Guillermo Langle',where:'Refugios · Plaza Manuel Pérez García',
    quote:'¿Sabes qué hay debajo de tus pies?',
    about:'El arquitecto municipal proyectó con dos ingenieros los refugios que recorren el subsuelo del centro.',
    clue:'Busca al arquitecto en la plaza del Kiosco Amalia, antes de bajar a los Refugios.',
    aliases:'arquitectura arquitecto antiaéreos guerra civil'
  },{
    key:'Colombine',tile:4,name:'Carmen de Burgos',where:'Paseo marítimo · El Zapillo',
    quote:'Si este paseo fuera noticia, ¿qué titular le pondrías?',
    about:'También firmaba como Colombine. La periodista y escritora da nombre al paseo que bordea esta playa.',
    clue:'Una reportera dio nombre al paseo marítimo. Busca su retrato junto a la playa.',
    aliases:'Colombine periodista escritora corresponsal'
  },{
    key:'Jayran',tile:5,name:'Jayrán',where:'Jardines de la Hoya · Alberca alta',
    quote:'Sigue la muralla con la mirada. ¿Ves hasta dónde llega?',
    about:'En tiempos de este rey del siglo XI se levantó la muralla que une la Alcazaba con el cerro de San Cristóbal.',
    clue:'Sube a la alberca alta de la Hoya. Al pie de la muralla te espera un rey.',
    aliases:'Jairán taifa Alcazaba'
  },{
    key:'AntonioTorres',tile:6,name:'Antonio de Torres',where:'Casa taller · La Cañada',
    quote:'¿Qué madera escogerías para tu primera guitarra?',
    about:'En La Cañada se conserva la casa de este guitarrero almeriense, una figura clave en la historia de la guitarra española.',
    clue:'Busca la casa del guitarrero en la calle Real de la Cañada.',
    aliases:'guitarra lutier luthier artesano'
  }
]

// Tanto los paneles de la calle como el álbum usan el mismo recorte.
// El margen evita que los niveles de detalle mezclen dos casillas.
export function retrato(tile){
  const u=tile%3,v=Math.floor(tile/3),m=.017
  return [(u+m)/3,(v+m)/3,(u+1-m)/3,(v+1-m)/3]
}

// Dar una pista cercana a quien sigue a pie. La lista se reduce a los
// encuentros que existen realmente en el plano cargado.
export function siguiente(lista,leidos,desde){
  let cerca,d=Infinity
  for(const p of lista){
    if(leidos.has(p.person.key))continue
    const l=distance(p.access,desde)
    if(l<d){cerca=p;d=l}
  }
  return cerca
}

export const albumKey='almeria.gente.v1'

// Una pestaña puede haber encontrado otra ficha entretanto. Combinar
// las lecturas también al guardar y conservar la sesión sin almacenamiento.
export function leerAlbum(leidos,store){
  const keys=readGame(albumKey,store?{localStorage:store}:globalThis)
  if(Array.isArray(keys))for(const p of gente)if(keys.includes(p.key))leidos.add(p.key)
  return leidos
}

export function guardarFicha(leidos,persona,store){
  leerAlbum(leidos,store)
  if(leidos.has(persona.key))return false
  leidos.add(persona.key)
  writeGame(albumKey,JSON.stringify([...leidos]),store?{localStorage:store}:globalThis)
  return true
}
