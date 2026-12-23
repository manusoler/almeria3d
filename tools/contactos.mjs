import { contact,person,strollerParts,twoWheels,vehicleParts } from '../src/contactos.js'

// Comprobar la posición real de todos los actores al final de cada paso,
// también al girar, al esperar en un semáforo y al abrir las puertas.
export function checkContacts(sim,v){
  const {traffic}=sim
  const parts=vehicleParts(v)
  const near=(a,r=15)=>Math.abs(a.x-v.x)<r && Math.abs(a.z-v.z)<r
  const check=(name,bodies)=>{
    for(const a of parts)for(const b of bodies){
      const gap=contact(a,b)?.gap
      if(gap<-.01)throw new Error('Solapamiento con '+name+' de '+(-100*gap).toFixed(1)+' cm a los '+sim.time.toFixed(2)+' s')
    }
  }
  for(const a of traffic.cars)if(a!==v && near(a,27))check(a.bus?'autobús':'coche',vehicleParts(a))
  for(const a of traffic.peds)if(near(a))check('peatón',[person(a)])
  for(const a of traffic.riders.list)if(near(a))check(a.cycle?'bici':'patinete',[twoWheels(a,a.cycle)])
  for(const a of traffic.strollers.list)if(near(a))check('paseante',strollerParts(a))
  for(const a of sim.city.parkedCars.cell(v.x,v.z))if(!a.departed && near(a,16))check('coche aparcado',vehicleParts(a))
  if(sim.car!==v && near(sim.car,27))check('coche propio',vehicleParts(sim.car,true))
}
