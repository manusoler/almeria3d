import { distance } from './math.js'
import { proponerPaseo } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// Conservar el lado de la calle, el nombre de cada tramo y los pasos
// de peatones de los paseos cortos. No hace falta crear otra red.
function unir(city,origen,destino,{salida,...datos},tramos){
  const g=city.vistasBarrio.get('Centro')
  const a=g.get(origen[0]),b=g.get(destino[0])
  if(!a || !b)return
  const {leg,points,edges}=walkingPath(a.access),accesos=new Set()
  for(const [sitio,desde=0,hasta=-1] of tramos){
    const camino=g.get(sitio)?.parkWalk
    if(!camino)return
    const p=camino.points
    const i=desde<0?p.length+desde:desde,j=hasta<0?p.length+hasta:hasta
    if(!p[i] || !p[j] || i===j)return
    if(camino.canJoin)accesos.add(camino.canJoin)
    // De Eva al soportal y del soportal al paso de Eduardo Pérez
    // se sigue el mismo camino que en el GPS de cada local.
    const ultimo=points.at(-1)
    if(distance(ultimo,p[i])>4){
      const cruces=g.get('ArcosReal')?.parkWalk?.ramales
      const cruce=cruces?.find(([,inicio,...resto])=>inicio===ultimo && resto.at(-1)===p[i] ||
        inicio===p[i] && resto.at(-1)===ultimo)
      if(!cruce)return
      const [calle,...pasos]=cruce
      leg(calle,...(pasos[0]===ultimo?pasos:pasos.reverse()))
    }
    const paso=i<j?1:-1
    for(let k=i;k!==j;k+=paso){
      const nombre=camino.edges[Math.min(k,k+paso)].road.name
      leg(nombre,p[k],p[k+paso])
    }
  }
  leg('Calle Conde Ofalia',b.access)
  const enlaces=[...accesos]
  const parkWalk={...datos,points,edges,canJoin:(p,q)=>enlaces.some(libre=>libre(p,q))}
  function registrar(v,[,key,description]){
    const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
    vistaBarrio(city,'Centro',{key,description,access,face,pitch,carAccess,continueOnFoot,
      streetWalk,hour:datos.hour,parkWalk})
  }
  registrar(a,origen)
  registrar(b,destino)
  // La puerta tiene al menos 2,4 m de radio. Ofrecer el GPS unos pasos
  // más allá, donde ya se puede avanzar sin volver a entrar al local.
  const acera=points.find(p=>distance(p,a.access)>2.7)
  if(acera)proponerPaseo(city,acera,'Centro',destino[1],salida)
}

export function* paseoVueltaNoche(world){
  const {city}=world
  if(!city.survey)return
  unir(city,['PuertaRock','NocheRock','De noche por los pubs desde Séneca'],
    ['EntradaBrutus','NocheBrutus','El final de la ronda en el karaoke'],{
      activity:'PaseoNoche',hour:21.455,salida:'GPS a Brutus',from:'Noche de pubs en Séneca',to:'Brutus por la Unión',
      aliases:'Centro ruta nocturna de pubs Psychedelic Porrón Vhada Siloy Padre Luque San Pedro Calle 13 Cafetín Sócrates callejón del gato Conde Ofalia',
      hint:'Del futbolín del Psychedelic a los dardos del Porrón, al billar de Calle 13 y al karaoke. Al salir de Brutus da unos pasos hacia Trajano y pulsa «GPS a Palo Santo».'
    },[
      ['PuertaRock',-1,0],['Porron',-1,0],['DesdeEva'],['DesdeSiloy'],
      ['UnionEste',0,9],['Entrefinos',5],['YoSinTi',7],['DeLaTabla',0,10],['LuqueOnce'],
      ['BancosSanPedro',0,10],['HaciaCuatro',0,3],['HaciaCafetin'],['BocaSocrates'],
      ['EntradaTrajano',7,2],['HaciaOfalia',0,12]
    ])
  yield
  unir(city,['EntradaBrutus','DeBrutus','Del karaoke a la pista de baile'],
    ['EntradaPaloSanto','NochePalo','La discoteca al final de Eduardo Pérez'],{
      activity:'PaseoCabina',hour:22.783,salida:'GPS a Palo Santo',from:'Brutus por Trajano',to:'Palo Santo Club',
      aliases:'Centro ruta nocturna de pubs y discotecas karaoke cabina DJ Jarapa Dial 3 Beethoven La Lupe Eva Vértice',
      hint:'Baja desde Brutus por Trajano. Busca las teclas de Beethoven y cruza Real frente a Eva. Entra en Palo Santo para bailar o probar la cabina del DJ.'
    },[
      ['HaciaOfalia',12,0],['EntradaTrajano',2],['ArcosReal',0,2],['CuatroCalles',1,7],['HaciaMayorazgo']
    ])
}
