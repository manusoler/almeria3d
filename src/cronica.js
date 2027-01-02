import { activityEntry } from './actividades.js'
import { places } from './almeria.js'
import { accesoColombine, alongBeach, beachU } from './carmen-plan.js'
import { trialTime } from './cronometro.js'
import { readGame, writeGame } from './guardado.js'
import { offset } from './math.js'
import { faceWalk, walkingPath } from './paseos.js'
import { palmeral, pasoColombine } from './paseo-mar.js'
import { villaOrigin } from './villa-plan.js'

export const claveCronica='almeria.cronica.v1'
export const titulares=['El Zapillo se hace a la mar','Ocho pasos entre boyas hasta el Auditorio']
export const etapas=['Descubre la playa del Zapillo','Lee el retrato de Carmen de Burgos',
  'Embarca en El Palmeral','Navega hasta el Auditorio']

// La travesía parte de tierra firme también al reabrir el juego. La
// marca mide solo el tiempo de navegación de una travesía completa.
function leer(env){
  const d=readGame(claveCronica,env)
  const valido=Number.isInteger(d?.paso) && d.paso>=0 && d.paso<=2
  const mejor=Number.isFinite(d?.mejor) && d.mejor>0?d.mejor:null
  return {paso:valido?d.paso:0,activa:valido && d.activa===true,mejor,
    titular:mejor && titulares.includes(d.titular)?d.titular:null,
    revision:Number.isSafeInteger(d?.revision) && d.revision>0?d.revision:0}
}

// Resolver los planes solo al empezar o retomar el paseo. Cada acceso
// conserva sus puntos para aparcar y sus acciones a pie.
function itinerario(s){
  const ficha=activityEntry(s,'Colombine'),barco=activityEntry(s,'El Zapillo-Travesia')
  if(!ficha || !barco)return
  const real=!!s.city.survey
  const paseo=u=>alongBeach(u,real?1.353:3.546)
  const playa=s.resolve(places[4]),p=real?playa.access:paseo(17.9)
  const salida={name:playa.name,description:playa.name,p,access:p,face:paseo(85.4),carAccess:playa.carAccess,
    continueOnFoot:true,icon:playa.icon}
  const frente=paseo(beachU(...ficha.p)-4),calle='Paseo Marítimo Carmen de Burgos'
  const ida=walkingPath(p),vuelta=walkingPath(ficha.p)
  if(real){
    // Salir del saludo por cualquiera de los lados del vecino. La línea
    // recta al paseo atravesaría el banco largo de Villa Pepita.
    const plaza=(x,z)=>offset(villaOrigin,x,z,villaOrigin[2])
    const acceso=walkingPath(plaza(1.5,11.8))
    acceso.leg('Plaza Villa Pepita',plaza(1.5,9.5),plaza(4.5,9.5),plaza(4.5,12.5),
      plaza(10.54,14),plaza(10.54,30),paseo(-746))
    acceso.leg(calle,paseo(-670.5),paseo(-650.3),paseo(-604.7),paseo(-436.3),paseo(-316.4),p)
    salida.parkWalk=acceso
    ida.leg(calle,paseo(-46.2),paseo(17.9))
  }
  ida.leg(calle,paseo(85.4),paseo(146.2),frente,ficha.p)
  const alMuelle=camino=>{
    camino.leg(calle,paseo(146.2),paseo(palmeral))
    camino.leg('Pasarela de El Palmeral',alongBeach(palmeral,8.32),barco.p)
  }
  vuelta.leg(calle,frente)
  alMuelle(vuelta)
  // El retrato cambia de sitio al cambiar de plano. Si la acera queda
  // fuera de alcance, entrar por la abertura del murete o bordear los
  // coches de la bocacalle sin cambiar la posición del jugador.
  const anterior=accesoColombine(!real)
  const enlace=real?[alongBeach(pasoColombine,5.55),paseo(pasoColombine)]:
    [alongBeach(beachU(...anterior)-4,1.353),alongBeach(pasoColombine,1.353)]
  for(const camino of [ida,vuelta]){
    camino.leadIn=walkingPath(anterior)
    camino.leadIn.leg(calle,...enlace)
  }
  if(real)ida.leadIn.leg(calle,frente)
  ida.leadIn.leg(calle,ficha.p)
  alMuelle(vuelta.leadIn)
  return [salida,{...ficha,parkWalk:ida},{...barco,parkWalk:vuelta}]
}

const ocupado=s=>s.passenger || s.ride || s.car.work || s.transfer || s.room || s.voyage ||
  s.agility || s.weighing || s.damas || s.cometa || s.penalties || s.skate || s.rayuela ||
  s.training || s.scooter?.lane?.practica || s.walker.bench || s.camera.scope

export class Cronica {
  constructor(diaria,avisar=()=>{},env=globalThis){
    this.diaria=diaria
    this.avisar=avisar
    this.env=env
    this.datos=leer(env)
  }
  vincular(sim,continuar=true){
    this.sim=sim
    this.tramos=null
    this.disponible=!!(sim.city.litoral?.harbours?.length===2 &&
      sim.city.encuentros?.some(p=>p.person.key==='Colombine'))
    this.activa=false
    this.pendiente=false
    this.fin=null
    this.vista=null
    if(continuar && this.datos.activa && !this.diaria.activa && this.preparar()){
      this.activa=true
      this.guiar()
    }
  }
  preparar(){
    if(!this.disponible)return false
    return !!(this.tramos??=itinerario(this.sim))
  }
  get etapa(){return this.aBordo?3:this.datos.paso}
  get empezada(){return this.activa || this.datos.activa || this.datos.paso>0}
  get resumen(){
    if(this.empezada)return (this.etapa+1)+' / 4'
    if(this.datos.mejor)return this.datos.titular?'Recorte':'4 / 4'
    return '4 min'
  }
  get admiteGPS(){return !ocupado(this.sim)}
  cerrar(){
    if(this.fin){
      this.fin=null
      this.avisar('cerrar')
    }
  }
  get aBordo(){return this.activa && this.datos.paso===2 && this.sim.voyage?.from===this.tramos[2].start.harbour}
  get objetivo(){
    if(this.fin){
      const accion=this.datos.titular?'Ver recorte':'Elegir titular'
      return {titulo:'¡Crónica completa!',texto:accion+' · '+trialTime(this.fin),etapa:etapas.length,fin:true}
    }
    if(this.activa)return {titulo:'Zapillo · '+(this.etapa+1)+' de 4',texto:etapas[this.etapa],etapa:this.etapa}
  }
  get invitacion(){
    const s=this.sim,{message,contact}=s.neighbours
    return this.disponible && !this.empezada && !this.datos.mejor && !this.diaria.activa &&
      this.diaria.agenda.sugerencias && !s.goal && !s.drive && !s.rider && !ocupado(s) &&
      s.hour>=16 && s.hour<20 && contact?.entry?.invitacion==='zapillo' && message?.who===contact &&
      this.vista!==message
  }
  sincronizar(){
    const datos=leer(this.env)
    if(datos.revision<=this.datos.revision)return false
    this.soltarGPS()
    this.datos=datos
    this.fin=null
    this.activa=false
    this.avisar('sincro')
    return true
  }
  guardar(cambios){
    // No reescribir desde una pestaña antigua el titular elegido en otra.
    if(this.sinGuardar!==true && this.sincronizar())return false
    this.datos={...this.datos,...cambios,revision:this.datos.revision+1}
    this.sinGuardar=!writeGame(claveCronica,JSON.stringify(this.datos),this.env)
    return true
  }
  iniciar(ir){
    if(!this.preparar() || this.sincronizar())return false
    const s=this.sim,lugar=this.tramos[this.datos.paso]
    if(ir){
      const {p,carAccess}=lugar,{face,pitch}=lugar.start||lugar
      if(!s.visit({p,access:p,face,pitch,carAccess},false))return false
    }else if(ocupado(s))return false
    if(this.diaria.activa)this.diaria.aplazar()
    if(this.diaria.activa || !this.guardar({activa:true}))return false
    this.activa=true
    this.fin=null
    this.guiar(true)
    this.avisar('inicio')
    return true
  }
  dejar(reiniciar=false){
    this.soltarGPS()
    this.activa=false
    if(this.guardar({activa:false,paso:reiniciar?0:this.datos.paso}))this.avisar('pausa')
  }
  soltarGPS(){
    const s=this.sim
    if(!s)return
    if(s.destinoCronica && (s.goal===s.destinoCronica || !s.goal && s.planHere===s.destinoCronica))s.target(null)
    s.destinoCronica=null
  }
  guiar(expreso=false){
    const s=this.sim
    this.pendiente=!!ocupado(s)
    if(this.pendiente || !expreso && s.goal && s.goal!==s.destinoCronica)return
    s.target(this.tramos[this.datos.paso])
    s.destinoCronica=s.goal
    if(expreso && !s.drive && !s.rider)faceWalk(s)
  }
  avanzar(){
    this.soltarGPS()
    if(!this.guardar({paso:this.datos.paso+1}))return
    this.guiar()
    this.avisar('paso')
  }
  leerFicha(){
    if(this.activa && this.datos.paso===1 && this.sim.reading===this.tramos[1].start)this.avanzar()
  }
  actualizar(){
    if(!this.activa)return
    if(this.diaria.activa)return this.dejar()
    const s=this.sim
    if(this.aBordo){
      this.pendiente=true
      const t=s.voyage
      if(t.finish && t.time>0){
        const mejor=Math.min(t.time,this.datos.mejor??Infinity)
        if(!this.guardar({mejor,paso:0,activa:false}))return
        this.soltarGPS()
        this.activa=false
        this.fin=t.time
        t.cronica='Crónica del Zapillo · '+trialTime(t.time)
        this.avisar('fin')
      }
      return
    }
    if(ocupado(s)){this.pendiente=true;return}
    if(this.pendiente)this.guiar()
    if(!this.datos.paso && !s.drive && !s.rider && s.found.has(4)){
      const [x,z]=this.tramos[0].p
      // Apurar la acera guiada para enlazar con el paseo. El GPS de
      // calle, en cambio, da la llegada a unos diez metros.
      const radio=s.goal===s.destinoCronica && s.route?.guidedWalk?2:12
      if((s.walker.x-x)**2+(s.walker.z-z)**2<radio*radio)this.avanzar()
    }
  }
  recortar(titular){
    if(!this.datos.mejor || this.datos.titular || !titulares.includes(titular))return false
    if(!this.guardar({titular}))return false
    this.fin=null
    this.avisar('recorte')
    return true
  }
}
