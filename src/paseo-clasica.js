import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const barrio='Centro',plaza='Plaza del Marqués de Heredia',calle='Calle Poeta Villaespesa'

// El itinerario de día discurre por la hilera de árboles de levante.
// Esta vuelta sale de Trajano y pasa entre las mesas de la acera de Ofalia.
export function paseoClasica(city,p,local,kiosco,mesa,inicio,aceras){
  const sala=city.frontage.find(t=>t.title==='La Clásica')
  if(!sala)return
  const zona=city.vistasBarrio.get(barrio),hora=21.674
  const vista=(key,description,access,face,pitch,desde,pasos,extra={})=>{
    const copia=desde.streetWalk,camino=copia.leadIn
    const v={key,description,access,face,pitch,carAccess:desde.carAccess,continueOnFoot:true,hour:hora,...extra}
    connectStreet(city,v,...copia.points,...pasos)
    if(!v.streetWalk || !vistaBarrio(city,barrio,v))return
    const r=walkingPath(camino.points[0])
    r.leg(plaza,...camino.points.slice(1),...pasos,v.access)
    v.streetWalk.leadIn=r
    aceras.push(v.streetWalk)
    return zona.get(key)
  }
  const boca=local?p(59.22,12.65):[2.769,221.562]
  const paso=local?[]:[[2.566,227.985],[1.033,222.542]]
  const entrada=vista('HaciaClasica',local?'Desde la terraza hacia La Clásica':'Trajano y Conde Ofalia hacia la plaza de los Burros',
    boca,kiosco.access,-.082,kiosco,paso)
  if(!entrada)return
  const r=walkingPath(boca)
  r.leg(plaza,...paso.slice().reverse(),kiosco.access)
  if(local){
    r.leg(plaza,p(56.541,9.281),p(55.274,1.29))
  }else{
    const mesas=[[-.512,242.36],[-.244,248.441],[-1.465,257.869],[-1.152,263.626],[-2.227,268.876]]
    const fin=mesas.at(-1)
    vista('TerrazasBurros','Las terrazas de la plaza de los Burros',fin,[-7.182,241.649],-.108,mesa,mesas.slice(0,-1))
    r.leg(plaza,mesa.access,...mesas,[-4.97,270.47],[-5.773,272.226],[-6.607,274.83],[-7.46,289.009])
    r.leg(calle,p(58.238,1.29),inicio.access)
  }
  const puerta=p(local?39.641:33.071,1.29)
  const fin=vista('LaClasica','La Clásica · Frente al Cervantes',puerta,sala.face,-.148,inicio,[],
    {nombres:['La Clásica','Pub La Clásica','Sala La Clásica'],aliases:'Poeta Villaespesa 4'})
  if(!fin)return
  sala.arrival=fin
  r.leg(calle,puerta)
  return entrada.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoClasica',hour:hora,
    from:local?'Plaza de los Burros':'Trajano y Conde Ofalia',to:'La Clásica',
    hint:'Pasa junto al quiosco y sigue las estrellas de cine hasta los toldos de La Clásica, frente al Cervantes.',
    aliases:'Villaespesa Marqués de Heredia plaza de los Burros terrazas La Clásica'}
}
