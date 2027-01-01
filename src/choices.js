// What the interaction key can do at a bus stop, at a taxi rank or on foot
// with nothing in reach. With two or more entries the game shows them as a
// short list instead of asking the player to remember a key for each.
const metres=n=>n>=1000?(n/1000).toFixed(1).replace('.',',')+' km':Math.round(n)+' m'
export function stopChoices(sim){
  if(sim.cabalgata || sim.pesca || sim.juntoPesca || sim.uvas || sim.juntoReloj)return []
  if(sim.cometa || sim.nearbyKite || sim.nearbyPuppets)return []
  if(sim.penalties || sim.nearbyPenalty || sim.juntoAl59 || sim.nearbyPress || sim.nearbyMarbles || sim.nearbyTop || sim.nearbyStickers || sim.nearbyGumballs || sim.nearbyValve || sim.damas || sim.nearbyDamas)return []
  if(sim.nearbyPlan || sim.rayuela || sim.nearbyRayuela || sim.weighing || sim.nearbyScale || sim.nearbySchool || sim.nearbyKart)return []
  const bike=sim.bikePickup
  if(bike){
    if(sim.bikeTarget!=null)return []
    // El aparcamiento puede coincidir con una puerta o con el coche.
    // Mantener ambas acciones sin obligar a alejarse de la bicicleta.
    const door=sim.doorway
    const label=door?'Entrar · '+door.label:sim.nearCar?'Subir al vehículo':null
    if(!label)return []
    return [{id:'board',key:'F',label},{id:'bike',key:'B',label:bike===sim.parkedBike?'Volver a la bici':'Coger bicicleta'}]
  }
  if(sim.skate || sim.nearbyRink || sim.voyage || sim.nearbyHarbour || sim.agility || sim.nearbyCourse)return []
  if(sim.passenger || sim.rider || sim.ride || sim.room || sim.walker?.bench || sim.camera?.scope || sim.car.work?.exchange)return []
  if(sim.drive){
    // At the wheel of a stationary Surbus or taxi. A private car just opens its door.
    const {bus,work,speed=0}=sim.car,taxi=work?.kind==='taxi'
    if(!bus && !taxi || Math.abs(speed)>=.88)return []
    const list=[{id:'board',key:'F',label:bus?'Bajar del autobús':'Bajar del taxi'}]
    const service=sim.serviceHint
    if(service)list.push({id:'drive',key:'Y',label:service})
    if(bus && work?.path)list.push({id:'assist',key:'U',label:work.assist?'Pasar a dirección manual':'Volver a la dirección asistida'})
    list.push({id:'recover',key:'R',label:bus?'Volver a la última parada':'Recolocar el taxi'})
    return list
  }
  // These take the key first, as in Simulation.interact().
  if(sim.car.bus && sim.nearCar || sim.canRide || sim.doorway)return []
  const offer=sim.boarding
  if(!offer){
    // Away from the car and from any door: the usual ways to move on.
    if(sim.nearCar || sim.canBoard || sim.canLeaveDeck || sim.nearbyRide || sim.walker?.onDeck || sim.nearbyScope || sim.nearbyStar || sim.nearbyBench || sim.nearbyWalk || sim.nearbyEncounter)return []
    return [{id:'recover',key:'R',label:'Traer el coche'+(sim.toCar>=0?' · Está a '+metres(sim.toCar):'')},
      {id:'scooter',key:'G',label:'Sacar el patinete'},{id:'map',key:'M',label:'Abrir el mapa'}]
  }
  if(offer.taxi)return [{id:'board',key:'F',label:'Ir en taxi · Elegir destino'},{id:'drive',key:'Y',label:'Conducir el taxi'}]
  const list=[{id:'board',key:'F',label:offer.label}]
  if(offer.departure)list.push({id:'drive',key:'Y',label:'Conducir L'+offer.departure.line})
  if(offer.count>1)list.push({id:'line',key:'B',label:'Otra línea · '+(offer.index+1)+' de '+offer.count})
  return list.length>1?list:[]
}
// A notice for a touch screen, without the parts that only name a key.
// «Patinete eléctrico · B timbre · F bajar» becomes «Patinete eléctrico».
const keyHint=/(^|\s)(?:[BFGMRUVWY]|A y D)(\s|$)/
// El primer tramo dice qué hacer: se conserva, con el control que toca.
const leadKey=/^(?:Pulsa )?F(?= (?:para|junto)\b)/
export const touchNotice=message=>{
  const [first,...rest]=String(message).split(' · ')
  return [first.replace(leadKey,'Toca el botón').replace(' con A y D',' con la palanca'),...rest.filter(part=>!keyHint.test(part))].join(' · ')
}
// The same notice for a gamepad, with each key replaced by its button.
// «Noria · V para cambiar de vista · F para bajar» names Y and A instead.
const padNames={F:'A',R:'X',V:'Y',G:'✚↑',B:'✚↓',Y:'✚←',U:'✚→'}
export const padNotice=message=>{
  const [first,...rest]=String(message).split(' · ')
  const parts=[first.replace(leadKey,all=>all.replace('F',padNames.F)).replace(' con A y D',' con la palanca')]
  for(const part of rest){
    if(!keyHint.test(part))parts.push(part)
    else if(!/(^|\s)(?:[MW]|A y D)(\s|$)/.test(part))parts.push(part.replace(/(^|\s)([BFGRUVY])(?=\s|$)/g,(all,gap,key)=>gap+padNames[key]))
  }
  return parts.join(' · ')
}
export const choiceTitle=sim=>{
  const offer=sim.boarding
  if(sim.drive)return sim.car.bus?'Surbus · L'+sim.car.line:'Taxi'
  if(!offer)return 'A pie'
  return offer.taxi?'Parada de taxis':offer.stop?.name?'Parada · '+offer.stop.name:'Parada'
}
