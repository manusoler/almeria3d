// Public-facing shop signs and street numbers. Other OSM attributes,
// including contact details, are deliberately left out of the game.
export const tradeNames={
  cafe:'Cafetería',food:'Restaurante',pub:'Bar',bakery:'Panadería',fresh:'Alimentación',
  grocery:'Supermercado',pharmacy:'Farmacia',clinic:'Clínica',optics:'Óptica',bank:'Banco',
  studio:'Peluquería',fashion:'Moda',repair:'Taller',office:'Oficina',sport:'Deporte',
  lodging:'Alojamiento',decor:'Hogar',store:'Tienda',door:'Portal'
}
function business(t){
  const a=t.amenity
  if(a==='cafe'||a==='ice_cream')return 'cafe'
  if(a==='pub'||a==='bar'||a==='biergarten')return 'pub'
  if(a==='restaurant'||a==='fast_food')return 'food'
  if(a==='pharmacy'||t.healthcare==='pharmacy')return 'pharmacy'
  if(a==='bank')return 'bank'
  if(/^(clinic|dentist|doctors|veterinary)$/.test(a)||
    /^(dentist|clinic|physiotherapist|optometrist|doctor|podiatrist)$/.test(t.healthcare))return 'clinic'
  if(/^(hotel|hostel|guest_house|motel)$/.test(t.tourism))return 'lodging'
  if(t.leisure==='fitness_centre')return 'sport'
  if(t.shop && !/^(vacant|no|mall|construction|closed|kiosk|ticket|boat|fuel|vending_machine)$/.test(t.shop)){
    const shop=t.shop
    if(/^(bakery|pastry|confectionery|chocolate)$/.test(shop))return 'bakery'
    if(/^(butcher|greengrocer|seafood|deli|organic|beverages|wine|cheese|health_food|food)$/.test(shop))return 'fresh'
    if(/^(supermarket|convenience|frozen_food|department_store)$/.test(shop))return 'grocery'
    if(/^(clothes|shoes|fashion|bag|fashion_accessories|boutique|jewelry|fabric|sportswear|leather)$/.test(shop))return 'fashion'
    if(/^(hairdresser|beauty|perfumery|cosmetics|nail_salon|tattoo|barber)$/.test(shop))return 'studio'
    if(/^(furniture|interior_decoration|curtain|bed|fireplace|kitchen|carpet|lighting)$/.test(shop))return 'decor'
    if(shop==='optician')return 'optics'
    if(/^(motorcycle|tyres|car|motorcycle_repair|car_repair|car_parts|car_bodyshop)$/.test(shop))return 'repair'
    if(shop==='sports'||shop==='bicycle')return 'sport'
    return 'store'
  }
  if(a==='driving_school'||a==='language_school'||a==='post_office')return 'office'
  if(t.office && !/^(government|diplomatic|administrative|religion|political_party|association|ngo|educational_institution)$/.test(t.office))return 'office'
  if(t.craft && /^(photographer|electrician|electronics_repair|shoemaker|tailor|glaziery|locksmith)$/.test(t.craft))return 'repair'
}
const txt=s=>typeof s==='string'?s.replace(/[\u0000-\u001f]/g,' ').replace(/\s+/gu,' ').trim().slice(0,84):''
export function streetPoint(map,p,t,diameter=0){
  if(t.amenity==='bicycle_parking' && !diameter){
    const n=parseInt(t.capacity,10)
    map.racks.push([...p,n>0?Math.min(n,48):6])
    return
  }
  if(t.access==='private'||t.location==='underground'||t.indoor==='yes'||t.level && !/(^|;)0(;|$)/.test(t.level))return
  const label=txt(t.name || t['name:es'])
  const kind=label && business(t)
  const number=txt(t['addr:housenumber'])
  const entrance=t.entrance && !/^(no|emergency|exit|service|garage)$/.test(t.entrance)
  if(!kind && (!number || diameter && !t.building || !entrance && t.amenity))return
  if(!kind && !/^\d{1,4}[ ºª-]*[a-z]?(?:[-/]\d{1,4})?$/i.test(number))return
  const street=txt(t['addr:street'])
  map.fronts.push([p[0],p[1],kind||'door',kind?label:'',street,number.slice(0,10),diameter])
}
