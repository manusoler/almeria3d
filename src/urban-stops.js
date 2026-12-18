// Direction on divided streets matters: a sign on the verge of a service
// road may refer to a different carriageway. Positions are local metres,
// heading in degrees clockwise from north. See docs/referencias.md.
const position={
  7:[276.1,319.9,28,/García Lorca/],
  177:[4520,-72,70,/Níjar/],
  210:[4512.8,-75.7,249,/Níjar/],
  // Return loop at the Loma Cabrera terminus. The pole faces the
  // turning area, which has its own one-way service road.
  349:[7299.2,-1865.35,130,/^$/],
  444:[2891.4,2659,273,/Cabo de Gata/],
  445:[1587.6,540.4,78,/Lentisco/],
  478:[276.6,234.8,181,/García Lorca/],
  484:[2605.2,-2512.5,233,/Pérez Company/]
}
// These stops have no platform in the extract. Place them only on a
// matching stretch of road. Label them as estimates in the journey planner.
const estimates=[
  [511,'Av. del Mediterráneo · Adolfo Suárez',1640,1283,352,/Mediterráneo/],
  [510,'Av. del Mediterráneo, 29',1643,1306,173,/Mediterráneo/],
  [488,'Acebo',2590,220,104,/Acebo/],
  [483,'Espacio ALMA',2460,213,57,/Belladona/],
  [434,'Camino de la Goleta',2455,424,283,/Goleta/],
  [447,'Vega de Acá · Glorieta Patatas Salcedo',2266,468,176],
  [437,'Vega de Acá, 133',2283,734,176],
  [439,'Miguel de Molina',2004,864,263,/Muñoz Zamora/],
  [448,'Vega de Acá · Jardín Legión Española',2315,1035,176,/Vega de Acá/],
  [501,'Vega de Acá · Adolfo Suárez',2332,1270,176,/Vega de Acá/],
  [450,'Vega de Acá · Pilar Miró',2208,1620,206,/Vega de Acá/],
  [451,'Vega de Acá · La Térmica',2067,1917,206,/Vega de Acá/],
  [449,'Vega de Acá · Camino del Bobar',2059,1931,25,/Vega de Acá/],
  [452,'Vega de Acá · Parque infantil',2230,1571,25,/Vega de Acá/],
  [453,'Vega de Acá · Jardines 28 de Junio',2284,1462,25,/Vega de Acá/],
  [502,'Vega de Acá · Adolfo Marsillach',2318,1064,356,/Vega de Acá/],
  [433,'Avenida de la Vega de Acá',2292,695,356,/Vega de Acá/],
  [454,'Vega de Acá · Camino de la Goleta',2279,508,356,/Vega de Acá/],
  [455,'Antonio Muñoz Zamora, 1',1847,887,263,/Muñoz Zamora/],
  [456,'Antonio Muñoz Zamora, 4',1864,883,83,/Muñoz Zamora/],
  [76,'Valdivia',-1198,177,106,/Valdivia/]
]

function align(city,pt){
  const [x,z,bearing,name]=pt
  const heading=bearing*Math.PI/180
  const snap=city.net.nearest(x,z,{drive:true,radius:28,filter:e=>{
    const r=e.road
    if(r.private || r.roundabout || r.parking || r.width<3.96 || name && !name.test(r.name))return false
    const parallel=Math.cos(heading-e.yaw)
    return parallel>.77 || !r.oneway && parallel<-.77
  }})
  if(!snap)return null
  return {snap,side:Math.cos(heading-snap.e.yaw)<0?-1:1}
}
export function* cityPlatforms(city){
  const source=city.map.stops||[]
  if(!city.survey){yield* source;return}
  const known=new Set()
  for(const entry of source){
    const [x,z,name,ref]=entry
    const key=Number(ref)
    if(key===76 || (!key && /Valdivia/.test(name))){
      known.add(76)
      yield [x,z,name,76]
      continue
    }
    const p=position[key]
    const course=p && Math.hypot(p[0]-x,p[1]-z)<65 && align(city,p)
    if(key)known.add(key)
    yield [x,z,name,ref,course]
  }
  for(const [ref,name,...p] of estimates){
    if(known.has(ref))continue
    const course=align(city,p)
    if(course)yield [p[0],p[1],name,ref,course,true]
  }
}
