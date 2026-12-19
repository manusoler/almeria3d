import { places, destination } from './almeria.js'

// The route planner links public entrances, never straight lines through
// buildings. The Cable deck and the upper fortress end their respective walks.
export const tours=[
  ['Cinco imprescindibles',[15,9,30,7,3]],
  ['El casco histórico',[2,14,7,3,0,31]],
  ['Del Zapillo al puerto',[15,4,34,33]],
  ['De la Rambla a La Chanca',[5,16,32,13,28,20,35]],
  ['Cine y deporte',[11,26,18,9]],
  ['El Andarax y la Vega',[12,21,19,22]],
  ['El Estadio y el Anexo',[40,36,9,38,39,37]],
  ['De Carrefour a las Trivium',[30,45,44,42,43,41,40]],
  ['Paseo por Nueva Andalucía',[47,49,46,48,44]],
  ['De Regiones a la Bola Azul',[56,50,55,51,52]],
  ['El Diezmo y Los Molinos',[58,59,54,62,53,60]],
  ['Los campos del barrio',[57,44,51,61,62,36,9]],
  ['Del Estadio a la Feria',[9,38,63,64,65]],
  ['Por la avenida del Mediterráneo',[43,67,68,69,12,15]],
  ['De Ciudad Jardín a El Zapillo',[70,71,72,12,15,4]],
  ['Del Paseo a la Estación',[2,6,27,8,1]],
  ['La Hoya y San Cristóbal',[7,29,10,2]],
  ['Hasta el faro de San Telmo',[13,28,20,17]],
  ['Por Torrecárdenas',[23,26,24,25]]
].map(([name,ids],id)=>({name,id,ids}))

const short={
  0:'Alcazaba',1:'El Cable',2:'Purchena',6:'Paseo',8:'Estación',10:'San Cristóbal',17:'Faro',
  23:'C. C. Mediterráneo',24:'Hospital',25:'C. C. Torrecárdenas',27:'Pl. Barcelona',29:'La Hoya',
  3:'Catedral',4:'Zapillo',5:'Rambla',9:'Estadio',
  11:'Plaza de Toros',12:'Las Familias',13:'N. Salmerón',14:'Mercado',15:'Auditorio',
  16:'Las Velas',18:'Casa del Cine',19:'Universidad',21:'Andarax',22:'La Cañada',
  26:'Juan Rojas',28:'Pavía',30:'Carrefour',31:'La Vela',32:'Los Peces',
  33:'Cable Inglés',34:'Almadrabillas',35:'Cuevas',36:'Anexo',37:'Palacio',38:'Glorieta',39:'ALMA',
  40:'Trivium I',41:'Trivium II',42:'Bahía',43:'M. Azaña',44:'R. Florido',45:'El Diezmo',46:'Azcona',47:'P. Méndez',48:'N. Andalucía',49:'Conservatorio',
  50:'Regiones',51:'Moisés Ruiz',52:'Bola Azul',53:'Los Molinos',54:'Molino',55:'San Isidro',56:'La Luz',
  57:'Frontón',58:'Generalife',59:'Castillo',60:'El Ingenio',61:'C. Cortés',62:'Tenis',63:'Portada',64:'Noria',65:'Club Natación',
  67:'Fuente',68:'Sierra Alhamilla',69:'Lentisco',70:'Emilio Campra',71:'A. Rivera',72:'IES Padilla'
}
export const stopName=id=>short[id]||places[id].name

export function stopsFor(tour,sim){
  const stops=tours[tour.id].ids.map(id=>sim.resolve(places[id]))
  // Both fortress destinations share a single road at the bottom of the ramp.
  if(tour.id===1 && sim.drive && tour.index<5)stops.pop()
  return stops
}
export function itinerary(tour,sim){
  const stops=stopsFor(tour,sim),points=[],legs=[],labels=[]
  let total=0,start=null,missing=false
  for(let i=tour.index;i<stops.length;i++){
    const place=stops[i],leg=sim.routeTo(place,start)
    const p=destination(place,sim.drive)
    if(leg){
      total+=leg.total
      for(const q of leg.points)points.push(q)
      legs.push(leg)
    }else missing=true
    labels.push({p,n:i+1})
    points.push(p)
    start=p
  }
  return {stops,labels,total,legs,points,missing}
}
