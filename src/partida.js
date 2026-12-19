// Where the player left off, kept between visits. Only plain situations
// are recorded: on foot in the street or at the wheel of the personal car.
// Inside a building the street door is kept; a Surbus, a taxi, the Ferris
// wheel or a ride as a passenger keep the last plain situation instead.
export const gameKey='almeria.partida.v1'
const mapId=map=>[map.source,map.date||'',map.roads?.length||0].join('|')
const spot=({x,z,yaw})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw:Math.round(yaw*1000)/1000})

export function snapshot(sim){
  const {car,walker}=sim
  if(sim.passenger || sim.ride || car.bus || car.work || walker.onDeck)return null
  const drive=!!sim.drive
  // On the scooter the player is saved on foot at the same point.
  const foot=sim.room?sim.outside||walker:walker
  if(![car.x,car.z,car.yaw,foot.x,foot.z,foot.yaw].every(Number.isFinite))return null
  return {map:mapId(sim.city.map),drive,car:{...spot(car),lights:!!car.lights},walker:spot(foot),view:sim.view||0,
    driven:Math.round(sim.distanceDriven||0),walked:Math.round(sim.distanceWalked||0),scooted:Math.round(sim.distanceScooted||0)}
}

// The saved game in the shape Simulation.resumeFrom() expects, or null
// when it is missing, damaged or belongs to another map.
export function restorable(data,map,color=0){
  if(!data || typeof data!=='object' || data.map!==mapId(map))return null
  const point=p=>p && [p.x,p.z,p.yaw].every(Number.isFinite) && Math.abs(p.x)<20000 && Math.abs(p.z)<20000
  if(!point(data.car) || !point(data.walker))return null
  const metres=n=>Number.isFinite(n) && n>0?Math.min(n,1e9):0
  const drive=!!data.drive
  const car={x:data.car.x,z:data.car.z,yaw:data.car.yaw,lights:data.car.lights!==false,signal:0,hazards:false,color}
  const walker={x:data.walker.x,z:data.walker.z,yaw:data.walker.yaw,onDeck:false}
  const player=drive?car:walker
  return {car,walker,player,drive,goal:null,camera:{yaw:player.yaw,pitch:drive?.203:.15},
    view:[0,1,2].includes(data.view)?data.view:0,time:0,
    distanceDriven:metres(data.driven),distanceWalked:metres(data.walked),distanceScooted:metres(data.scooted)}
}
