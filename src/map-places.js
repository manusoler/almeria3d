import { places, destination } from './almeria.js'
import { districtCorners, districtVisits } from './rincones.js'
import { distance } from './math.js'

// The east side and the most recognisable sights come first. IDs are stable
// in save games and URLs, so the display order is independent of the array.
const first=[30,9,36,37,40,41,42,43,46,47,51,52,53,50,48,44,59,3,7,15,0,1,14,2,63,64,65,66]
const order=[...first,...places.map(p=>p.id).filter(id=>!first.includes(id))]
const filters={
  transport:[73,74,75,76,8,30,9,19,77],
  sports:[9,36,37,38,39,44,51,57,61,62,65,26,70,71],
  east:[30,9,36,37,38,39,40,41,42,43,44,45,57,58,63,64,65,66,67,68,69,70,71,72,73,74,76,77,78],
  nueva:[46,47,48,49,50,51,52,55,56,44,57,67,68],
  molinos:[53,54,59,60,61,62,18,45],
  heritage:[0,31,10,3,7,6,2,14,11,8,27,18,15,1,33,34,32,28,20,35,53,54,59,60],
  parks:places.filter(p=>['palm','beach','pier'].includes(p.icon)).map(p=>p.id)
}
export function orderedPlaces(category,sim){
  if(category==='districts')return districtVisits(sim.city)
  if(category==='corners'){
    const here=[sim.player.x,sim.player.z]
    return districtCorners(sim.city).sort((a,b)=>distance(a.p,here)-distance(b.p,here))
  }
  const ids=filters[category]||order
  const list=ids.map(i=>sim.resolve(places[i])).filter(p=>category!=='pending'||!sim.found.has(p.id))
  if(category==='near'||category==='pending'){
    const here=[sim.player.x,sim.player.z]
    list.sort((a,b)=>distance(destination(a,sim.drive),here)-distance(destination(b,sim.drive),here))
  }
  if(category==='alpha'){
    const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true})
    list.sort((a,b)=>collator.compare(a.name,b.name))
  }
  return list
}

export function districtMarkers(sim,xy,w,h,selected,list){
  const entries=list?.slice()||orderedPlaces('districts',sim)
  const hits=[]
  if(selected?.district)entries.unshift(selected)
  for(const item of entries){
    const [u,v]=xy(item.p)
    if(u<0 || v<0 || u>w || v>h)continue
    if(hits.some(p=>(p.u-u)**2+(p.v-v)**2<18**2))continue
    hits.push({item,u,v,text:item.rincon?item.description.split(' · ')[0]:item.name})
  }
  return hits
}

// Leave enough room to hit a point when two destinations share one block.
// The drawn circles and the clickable items are always the same set.
const short={
  0:'Alcazaba',2:'Purchena',3:'Catedral',4:'El Zapillo',8:'Estación',9:'Estadio',
  10:'San Cristóbal',12:'Parque de las Familias',14:'Mercado Central',15:'Auditorio',17:'San Telmo',
  18:'Casa del Cine',19:'Universidad',21:'Andarax',22:'La Cañada',23:'C. C. Mediterráneo',
  24:'Hospital Torrecárdenas',25:'C. C. Torrecárdenas',30:'Carrefour',31:'Muro de la Vela',
  32:'Los Peces',33:'Mirador',34:'Almadrabillas',36:'Anexo',37:'Palacio',38:'Glorieta',39:'ALMA',
  40:'Trivium I',41:'Trivium II',42:'IES Bahía',43:'Manuel Azaña',44:'Rafael Florido',
  45:'Parque del Diezmo',47:'Padre Méndez',48:'Nueva Andalucía',49:'Conservatorio',
  50:'Plaza de San Isidro',51:'Moisés Ruiz',53:'Plaza de Fátima',54:'Molino de los Díaz',
  55:'San Isidro Labrador',56:'Virgen de la Luz',58:'Generalife',59:'Castillo del Diezmo',
  61:'Constantino Cortés',62:'Tenis',63:'Portada',64:'Noria',65:'Club Natación',66:'McDonald’s',67:'Fuente',68:'Sierra Alhamilla',69:'Lentisco',
  70:'Emilio Campra',71:'Antonio Rivera',72:'IES M. Padilla',73:'Parque Carrefour',74:'Surbus Estadio',75:'Taxis',76:'Patinetes'
}
const major=[30,9,0,3,15,7,1,4,19,24,17,21,53,51,36,18,20,22,25,11,27,12,8]
const priorities=major.concat(order.filter(id=>!major.includes(id)))
export function visiblePlaces(sim,xy,w,h,scale,selected){
  const points=[],priority=selected?.id
  for(const id of priority==null?priorities:[priority,...priorities]){
    if(scale<.165 && !major.includes(id) && id!==priority)continue
    const item=sim.resolve(places[id])
    const [u,v]=xy(item.p)
    if(u<0 || v<0 || u>w || v>h)continue
    if(points.some(p=>(p.u-u)**2+(p.v-v)**2<14**2))continue
    const text=scale<.196 && !major.slice(0,8).includes(id)?'':scale<.984?(short[id]||item.name):item.name
    points.push({item,u,v,text})
  }
  return points
}

export function markerAt(hits,u,v){
  let nearest=null,best=18**2
  for(const m of hits){
    const d=(m.u-u)**2+(m.v-v)**2
    if(d<best){nearest=m.item;best=d}
  }
  if(nearest)return nearest
  for(const {item,box} of hits)if(box&&Math.abs(u-box[0])<=box[2]*.5+3&&Math.abs(v-box[1])<=box[3]*.5+2)return item
}
