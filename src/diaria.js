import { activities, beginActivity } from './actividades.js'
import { Agenda, diaAlmeria } from './agenda.js'
import { dentroHospital } from './aparcar-hospital.js'
import { destination } from './almeria.js'
import { alongBeach, beachU } from './carmen-plan.js'
import { tieneBocado } from './desayuno.js'
import { heading } from './math.js'
import { revisarFoto, tiranArroz } from './foto-boda.js'
import { puntoBano } from './paseo-mar.js'
import { faceWalk, walkingPath } from './paseos.js'
import { districtEntry } from './rincones.js'
import { enSala, enVisita, inicioReto, progresoReto, reto } from './retos.js'

const cerca=(p,q,r)=>Math.hypot(p.x-q[0],p.z-q[1])<r
const ocupado=s=>s.passenger || s.ride || s.car.work || s.voyage || s.penalties || s.agility ||
  s.weighing || s.skate || s.rayuela || s.training || s.kart || s.scooter?.lane?.practica
const aPie=s=>!s.drive && !s.room && !s.rider && !s.transfer && !s.walker.bench && !ocupado(s)
const alFinal=(s,plan)=>plan.goal && aPie(s) && (plan.start.id!==1 || s.walker.onDeck) && cerca(s.walker,destination(s.resolve(plan.goal),false),3.2)
const sitioSombrilla=lugar=>alongBeach(beachU(...lugar.p)+2.4,25)

// La orilla no está a la misma distancia de la tarima en ambos planos.
// Terminar aún sobre tierra firme, sin atravesar el límite de colisión.
function orilla(city,sombra){
  let v=24
  while(v<95 && !city.collision(...alongBeach(puntoBano,v),.36))v+=.5
  const p=alongBeach(puntoBano,v-1),nombre='Orilla de El Palmeral'
  const camino=walkingPath(sombra.access)
  camino.leg(nombre,p)
  return {p,access:p,name:nombre,description:nombre,parkWalk:camino}
}

// La grúa queda a dos alturas en la misma planta. La ruta de la calle
// acaba al pie de la escalera. En la plataforma hay que rodear la cabina.
function ribera(city,desde,visor){
  const {point:p,bottom,axis}=city.ribera
  const camino=walkingPath(desde)
  camino.leg('Muelle de Ribera I',p(bottom-2.534,axis))
  camino.leg('Escalera de la grúa',p(-3.71,axis))
  camino.leg('Prismáticos',p(-3.528,2.572),...(city.survey?[]:[p(1,2.572)]),visor.p)
  return {...visor,parkWalk:camino}
}

export function pasosDelDia(sim,mision,planes){
  if(mision.callejero && !sim.city.survey)return
  let plan
  const pasos=mision.pasos.map(p=>{
    if(p.plan)plan=planes.get(p.plan)
    return {...p,lugar:plan}
  })
  if(pasos.some(p=>!p.lugar || p.tipo==='paseo' && !p.lugar.goal))return
  const salida=planes.get(mision.inicio)?.start || (mision.inicio && sim.resolve(districtEntry(mision.barrio,mision.inicio)))
  if(mision.inicio && !salida)return
  if(mision.id==='muelle'){
    if(!sim.city.ribera)return
    const visor=pasos.at(-1).lugar
    const desde=salida?.access||pasos[0].lugar.goal.access
    for(const paso of pasos)if(paso.lugar===visor)paso.lugar=ribera(sim.city,desde,visor)
  }
  for(const paso of pasos){
    const {lugar,tipo}=paso
    if(tipo==='descenso')paso.destino=sim.city.bajadaGranada.meta
    else if(tipo==='orilla')paso.destino=orilla(sim.city,lugar.goal)
    else if(tipo==='plantar')paso.destino={...lugar,goal:null,name:'Playa de las Tres Torres'}
    else if(!paso.plan && lugar.goal)paso.destino=lugar.goal
    else paso.destino=lugar
  }
  return {pasos,salida}
}

// En las pruebas de conducción y los juegos se usa el mismo acceso que
// en «Qué hacer». En los recorridos se comienza a pie, junto al acceso.
function viajar(sim,paso,salida,directa){
  const {lugar,tipo}=paso
  // Al retomar el reparto se sigue llevando el pedido ya preparado.
  // «Ir al paso» deja al jugador en la puerta de la pizzería.
  if(paso.recogida)return sim.visit(districtEntry('Cortijo Grande',paso.recogida),false)
  if(directa)return beginActivity(sim,lugar)
  if(salida){
    if(!sim.visit(salida,tipo==='aparcar'))return false
    if(sim.drive)sim.resetCamera()
    return true
  }
  if(tipo==='paseo')return sim.visit(lugar.start,false)
  if(tipo==='aparcar')return sim.visit(lugar,true)
  // Al retomar el segundo paso ya se entró en la sala o se empezó
  // la actividad. Se recupera el acceso, sin dar la prueba por hecha.
  if(!paso.plan)return sim.visit(lugar.goal||lugar.start,false)
  const {face,pitch}=sim.resolve(lugar.start)
  const puerta=lugar.start.indoor && sim.city.rooms.get(lugar.start.roomId)
  const p=lugar.p
  if(!sim.visit({p,face,pitch,carAccess:lugar.carAccess},false))return false
  if(puerta)sim.walker.yaw=sim.camera.yaw=puerta.approach
  return true
}

function enMesa(b,lugar){
  if(!b?.seat.cafe || b.rising)return false
  const {seat}=lugar
  // Las dos sillas de una misma mesa quedan enfrentadas.
  return b.seat===seat || cerca(b.seat,[seat.x,seat.z],1.9) &&
    ['churro','cherigan','tostada','americano','zumo'].every(k=>!!b.seat.cafe[k]===!!seat.cafe[k])
}

function cumplido(s,paso,evento,marca){
  const {tipo,lugar,destino}=paso
  const b=s.walker.bench
  switch(tipo){
    case 'paseo':return alFinal(s,lugar)
    case 'llegar':return aPie(s) && cerca(s.walker,lugar.p,1.58)
    case 'orilla':return aPie(s) && cerca(s.walker,destino.p,2.8)
    case 'entrar':return enSala(s,lugar)
    case 'ficha':return evento==='ficha' && s.reading===lugar.start
    case 'banco':return b?.seat===lugar.seat && !b.rising && b.t>=1
    case 'cafe':return enMesa(b,lugar) && b.cafe?.time>=(tieneBocado(b.seat.cafe)?9:4.5)
    case 'noria':return s.ride && s.walker.y>=s.city.wheel.y
    case 'penaltis':return !!s.penalties
    case 'gol':return s.penalties && (s.penalties.points>0 || s.penalties.phase==='finished')
    case 'proyector':return enSala(s,lugar) && s.roomState.foto>0
    case 'aparcar':return evento==='door' && !s.drive && !s.car.bus && !s.car.work &&
      cerca(s.car,destination(lugar,true),24)
    case 'guitarra':return evento==='pluck' && enSala(s,lugar) && s.roomState.playing
    case 'telon':return enSala(s,lugar) && s.roomState.fin===1 && s.time>=s.roomState.desde+s.roomState.duracion
    case 'balanza':return !!s.weighing && s.weighing.scale===lugar.start.scale
    case 'pedido':return s.weighing?.index>0 && s.weighing.scale===lugar.start.scale
    case 'embarcar':return s.voyage?.from===lugar.start.harbour
    case 'navegar':return s.voyage?.from===lugar.start.harbour && s.voyage.finish
    case 'parar':return enSala(s,lugar) && !s.roomState.running
    case 'arrancar':return evento==='whistle' && enSala(s,lugar) && s.roomState.running
    case 'despensa':return enSala(s,lugar) && cerca(s.walker,s.room.point(...s.room.arrivals.Despensa),3)
    case 'circuito':return s.agility?.course===lugar.start.course
    case 'meta':return s.agility?.course===lugar.start.course && s.agility.finish
    case 'estrella':return !!s.camera.scope?.lens.placa
    case 'prismaticos':return s.camera.scope && !s.camera.scope.lens.placa && cerca(s.walker,lugar.p,4)
    default:return reto(s,paso,evento,marca)
  }
}

function accionCercana(sim,paso,marca){
  const {tipo,lugar}=paso
  if(tipo==='descenso' && marca?.bajada?.fallo && sim.drive && !sim.car.work)return 'Reintentar bajada'
  // Salida y meta comparten la línea. Si ya completó la práctica,
  // retomarla en ese punto permite corregir el parte sin dar otra vuelta.
  if(paso.parte && sim.kart && (sim.kart.lane?.end ||
    cerca(sim.walker,sim.city.parqueTrafico.vuelta.points[0],2.3)))return 'Corregir el parte'
  if(paso.recogida && !aPie(sim))return ''
  if(tipo==='elegir' || tipo==='foto'){
    const aqui=lugar.start.indoor?(tipo==='foto'?enVisita(sim,lugar):enSala(sim,lugar)):
      !paso.plan && lugar.goal?alFinal(sim,lugar):
      (aPie(sim) || sim.walker.bench) && cerca(sim.walker,lugar.p,3)
    if(aqui && paso.toma==='arroz')return tiranArroz(sim)?'¡Ahora! · Guardar foto':''
    if(aqui)return tipo==='foto'?'Guardar foto':paso.respuesta==null?'Elegir sombrilla':'Responder'
  }
  if(tipo==='plantar' && aPie(sim) && cerca(sim.walker,lugar.p,2.2))return 'Plantar sombrilla'
  return ''
}

export class Diaria {
  constructor(agenda=new Agenda(),avisar=()=>{}){
    this.agenda=agenda
    this.avisar=avisar
  }
  get hoy(){return this.agenda.hoy}
  get indice(){return Math.min(this.hoy.paso,this.mision.pasos.length-1)}
  get paso(){return this.itinerario?.pasos[this.indice]}
  get activa(){return this.seguir && this.hoy.activa && !this.agenda.completa && !!this.paso}
  get reparto(){
    return this.activa && this.mision.id==='reparto' && this.indice===1 && aPie(this.sim)
  }
  get sombrilla(){
    if(!this.agenda.sombra)return
    const playa=this.catalogo.get('PaseoZapillo')
    if(playa)return {p:sitioSombrilla(playa),color:this.agenda.sombra.color}
  }
  get catalogo(){
    return this.planes??=new Map(activities(this.sim).map(plan=>[plan.activity,plan]))
  }
  disponible(m){
    return !m.callejero || !!this.sim.city.survey
  }
  get propuesta(){
    return this.agenda.siguiente(m=>this.disponible(m))
  }
  elegir(id){
    const ok=this.agenda.elegir(id)
    this.cargar()
    this.avisar(ok?'eleccion':'sincro')
    return ok
  }
  vincular(sim,continuar=true){
    this.sim=sim
    this.planes=null
    this.seguir=continuar
    this.cargar()
  }
  cargar(){
    // Un plano sin líneas de autobús, por ejemplo, no debe anunciar la
    // L11. Si ya hay avances se conservan para volver al mapa completo.
    const a=this.agenda
    if(!a.completa && !this.disponible(a.actual) && !this.hoy.activa && !this.hoy.paso && !this.hoy.salida){
      const otra=this.propuesta
      if(otra)a.elegir(otra.id,true)
    }
    const m=a.actual
    this.mision=!this.sim.city.survey && m.local?{...m,...m.local}:m
    this.itinerario=null
    this.accion=''
    this.espera=''
    this.pendiente=false
    this.marca=inicioReto(this.sim)
    if(this.seguir && this.hoy.activa && this.preparar() && !this.sim.goal)this.guiar()
  }
  preparar(){
    this.itinerario??=pasosDelDia(this.sim,this.mision,this.catalogo)
    return !!this.itinerario
  }
  sincronizar(dia=diaAlmeria()){
    const cambio=dia!==this.hoy.dia
    this.soltarGPS()
    if(cambio)this.agenda.cambiar(dia)
    else this.agenda.leer()
    this.cargar()
    this.avisar(cambio?'dia':'sincro')
  }
  iniciar(ir){
    if(this.agenda.completa || !this.preparar())return false
    const {sim,paso}=this
    const antes=this.hoy
    this.agenda.leer()
    if(this.agenda.completa || antes.turno!==this.hoy.turno || antes.id!==this.hoy.id || antes.paso!==this.hoy.paso){
      this.cargar()
      this.avisar('sincro')
      return false
    }
    if(ir){
      if(!viajar(sim,paso,!this.indice && !this.activa && this.itinerario.salida,this.mision.directa))return false
      sim.hour=this.mision.hora
    }
    if(!this.activa || ir)this.marca=inicioReto(sim)
    this.seguir=true
    if(!this.guardar({activa:true,salida:ir?false:this.hoy.salida}))return false
    this.guiar(true)
    this.avisar('inicio')
    return true
  }
  aplazar(){
    this.soltarGPS()
    if(!this.guardar({activa:false}))return
    this.accion=''
    this.espera=''
    this.avisar('pausa')
  }
  guardar(cambios,fin){
    if(this.agenda.guardar(cambios,fin))return true
    this.cargar()
    this.avisar('sincro')
    return false
  }
  soltarGPS(){
    const s=this.sim
    if(s.destinoDiario && (s.goal===s.destinoDiario || !s.goal && s.planHere===s.destinoDiario))s.target(null)
    s.destinoDiario=null
  }
  marcar(destino,mirar=false){
    const s=this.sim
    s.target(destino)
    s.destinoDiario=s.goal
    if(mirar)faceWalk(s)
  }
  salida(){
    const {sim,paso}=this
    return aPie(sim) && (paso.lugar.start.id===1?sim.walker.onDeck && cerca(sim.walker,paso.lugar.p,7):
      cerca(sim.walker,paso.lugar.p,2.75))
  }
  esperarGPS(){
    const {sim:s,mision:m}=this
    if(ocupado(s))return true
    if(!m.directa)return false
    if(m.id==='hospital')return dentroHospital(s)
    if(this.paso.recogida && s.room)return true
    if(s.walker.bench || enSala(s,this.paso.lugar) || s.bike && m.id==='bici')return true
    const t=s.city.tunnel
    return !!(s.drive && m.id==='lavado' && t && Math.hypot(s.car.x-t.x,s.car.z-t.z)<22)
  }
  guiar(mirar=false){
    if(!this.activa)return
    const {sim:s,paso}=this
    this.accion=accionCercana(s,paso,this.marca)
    // Marcar un destino durante una partida de penaltis, por ejemplo,
    // cerraría el minijuego. Esperar a que el jugador salga por su cuenta.
    this.pendiente=this.esperarGPS()
    if(this.pendiente || this.accion || enSala(s,paso.lugar))return
    const paseo=paso.tipo==='paseo' || paso.tipo==='estrella'
    if(paseo && !this.hoy.salida && this.salida() && !this.guardar({salida:true}))return
    if(paseo && this.hoy.salida)this.marcar(paso.lugar.goal,mirar)
    else this.marcar(paso.destino,mirar)
  }
  avanzar(cambios={}){
    const fin=this.indice+1===this.mision.pasos.length
    this.soltarGPS()
    this.accion=''
    this.espera=''
    if(!this.guardar({paso:this.indice+1,salida:false,...cambios},fin))return
    if(!fin)this.guiar()
    this.avisar(fin?'fin':'paso')
  }
  actualizar(evento){
    if(!this.activa)return
    const {sim,paso}=this
    if(this.pendiente && !this.esperarGPS()){
      this.pendiente=false
      if(!sim.goal)this.guiar()
    }
    if((paso.tipo==='paseo' || paso.tipo==='estrella') && !this.hoy.salida && this.salida()){
      this.guiar(true)
      this.avisar('salida')
    }
    if((paso.tipo!=='paseo' || this.hoy.salida) && cumplido(sim,paso,evento,this.marca))return this.avanzar()
    if(paso.tipo==='descenso' && this.marca.bajada?.fallo && sim.destinoDiario)this.soltarGPS()
    const accion=accionCercana(sim,paso,this.marca)
    const espera=paso.toma==='arroz' && !accion && aPie(sim) && cerca(sim.walker,paso.lugar.p,3)?
      'Espera al arroz…':paso.tipo==='cafe' && enMesa(sim.walker.bench,paso.lugar)?
      tieneBocado(paso.lugar.seat.cafe)?'Espera al primer bocado':'Espera al primer sorbo':progresoReto(sim,paso.tipo,this.marca)
    if(this.accion!==accion || this.espera!==espera){
      this.accion=accion
      this.espera=espera
      this.avisar('accion')
    }
  }
  // La codificación del JPG puede acabar cuando el jugador ya se ha
  // movido. Importa dónde disparó y que se haya guardado la foto.
  fotografiar(camara,aspect){
    this.avisoFoto=''
    const {paso,sim}=this
    if(!this.activa || paso.tipo!=='foto')return
    if(!accionCercana(sim,paso)){
      if(paso.toma==='arroz' && aPie(sim) && cerca(sim.walker,paso.lugar.p,3))
        this.avisoFoto='Espera al próximo lanzamiento de arroz'
      return
    }
    if(paso.toma){
      const aspecto=aspect || sim.aspect || 16/9
      this.avisoFoto=revisarFoto(sim,paso.toma,camara||sim.viewpoint(0,aspecto),aspecto)
      if(this.avisoFoto)return
    }
    return ()=>{if(this.activa && paso===this.paso)this.avanzar()}
  }
  // Volver a comprobar el lugar al pulsar. Abrir la ficha de otra
  // persona en el álbum o hacer una foto en otra calle no cuenta.
  resolver(opcion){
    if(!this.activa || !accionCercana(this.sim,this.paso,this.marca))return false
    const {tipo,opciones,respuesta,lugar}=this.paso
    if(tipo==='descenso' && opcion===tipo)return this.iniciar(true)
    if(tipo==='elegir'){
      if(!Number.isInteger(opcion) || !opciones[opcion] || respuesta!=null && opcion!==respuesta)return false
      this.avanzar(respuesta==null?{color:opcion}:{})
    }else if(tipo==='plantar' && opcion===tipo){
      const {walker,camera,view}=this.sim
      camera.yaw=heading([walker.x,walker.z],sitioSombrilla(lugar))-(view===2?0:.31)
      camera.pitch=.1
      this.avanzar()
    }else return false
    return true
  }
}
