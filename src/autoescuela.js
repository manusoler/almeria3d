import { angle, distance, heading, offset } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'

// La guía recorre el carril derecho del mismo trazado que genera las
// marcas viales. Las dos líneas de detención son vértices de ese trazado.
export function autoescuela(city){
  const parque=city.parqueTrafico
  if(!parque)return
  const {points:eje,ancho,stops}=parque
  const points=[],lengths=[0],paradas=[]
  for(let i=0;i<eje.length-1;i++){
    const a=heading(eje.at(i?i-1:-2),eje[i]),b=heading(eje[i],eje[i+1])
    const giro=angle(b-a)*.5
    points.push(offset(eje[i],ancho*.25/Math.cos(giro),0,a+giro))
    if(i)lengths.push(lengths[i-1]+distance(points[i-1],points[i]))
    if(stops.some(q=>distance(q,eje[i])<.01))paradas.push(lengths[i])
  }
  lengths.push(lengths.at(-1)+distance(points.at(-1),points[0]))
  points.push(points[0])
  const total=lengths.at(-1),speeds=points.map(()=>2.96**2)
  const access=points[0],face=points[1]
  const aliases='autoescuela parque infantil de tráfico educación vial circuito stop'
  if(vistaBarrio(city,'Regiones Devastadas',{
    key:'Autoescuela',description:'Educación vial en patinete',aliases,access,face,pitch:.16,hour:15.2,practica:true,
    activityInfo:{group:'ride',title:'Aprender las señales en patinete',icon:'scooter',aliases,
      hint:'Acelera para dar una vuelta. Mantén el freno en los dos stop. Gira si prefieres seguir a tu aire.'}
  }))parque.vuelta={points,lengths,total,speeds,paradas}
  if(parque.vuelta && parque.kart){
    const {access,face}=parque.kart
    const titulo='Coche de prácticas · Parque Infantil de Tráfico'
    vistaBarrio(city,'Regiones Devastadas',{
      key:'KartTrafico',description:titulo,aliases:'kart cochecillo coche pequeño parque de tráfico',
      access,face,kart:true,hour:15.238,pitch:.233,
      activityInfo:{group:'ride',title:'Conducir el coche del parque',venue:'Parque Infantil de Tráfico',
        icon:'car',aliases:'kart cochecillo educación vial dos stop circuito La Merced Regiones',
        hint:'Acelera y mantén el freno en los dos stop. Gira para conducir por los desvíos de la pista.'}
    })
  }
}

const espera=.8
// La asistencia limita la velocidad antes de cada cruce. Soltar el
// acelerador o quedarse quieto sin frenar no da por superado el stop.
export function detenerse(sim,input,dt){
  const {lane,speed}=sim.rider,{paradas,practica:p,progress}=lane
  if(p.pasos===paradas.length)return Infinity
  const d=paradas[p.pasos]-progress
  const quieto=d<=2.28 && Math.abs(speed)<.036
  if(quieto && !p.aviso){
    sim.announce('Stop '+(p.pasos+1)+' de '+paradas.length+' · Mantén el freno')
    p.aviso=true
  }
  p.tiempo=quieto && input.brake?p.tiempo+dt:0
  if(p.tiempo+1e-8>=espera){
    p.pasos++
    p.aviso=false
    p.tiempo=0
    sim.announce('Stop '+p.pasos+' de '+paradas.length+' · Puedes continuar')
    return Infinity
  }
  return Math.sqrt(5.52*Math.max(0,d-.921))
}

export function indicacionVial(lane){
  const {paradas,practica:p,progress,total}=lane
  if(lane.end)return 'Vuelta completada'
  if(p.pasos===paradas.length)return 'Meta · '+Math.ceil(total-progress)+' m'
  if(p.tiempo)return 'Freno · '+Math.floor(100*p.tiempo/espera)+' %'
  if(p.aviso)return 'Mantén el freno'
  return 'Stop '+(p.pasos+1)+' · '+Math.ceil(paradas[p.pasos]-progress)+' m'
}
