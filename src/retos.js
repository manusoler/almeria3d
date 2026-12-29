import { dentroHospital, estacionado, pistaHospital } from './aparcar-hospital.js'
import { completarBajada, empezarBajada, restoBajada } from './bajada-granada.js'

// Los juegos mantienen el marcador y deciden si la acción ha sido válida.
// Consultarlos no mueve al personaje ni adelanta la simulación.
export const enSala=(s,plan)=>!!s.room && s.room.id===plan.start.roomId

export function enVisita(s,plan){
  if(!enSala(s,plan))return false
  const sitio=s.room.arrivals?.[plan.start.insideAt]
  if(!sitio)return false
  const [x,z]=s.room.point(...sitio)
  return Math.abs(s.room.deck-(sitio[4]||0))<.2 && Math.hypot(s.walker.x-x,s.walker.z-z)<3.2
}

function carrera(s,plan){
  const t=s.training
  return t?.meters===plan.start.trial && t.track===(plan.start.id===70?s.city.campra:s.city.track)
}

// Un servicio puede haber empezado antes de la misión. Cambiar de coche,
// recuperar el autobús o cancelar una carrera no entrega una postal.
export function inicioReto(s){
  const w=s.car.work
  return {trabajo:w,atendidos:w?.served??w?.passengers??0,bici:s.distanceCycled,lavando:false}
}

function servicio(s,tipo,marca){
  const w=s.car.work
  if(!w || (tipo==='taxi'?w.kind!=='taxi':w.kind!=='bus' || s.car.line!==11))return false
  const n=tipo==='taxi'?w.passengers:w.served
  const atendido=w===marca.trabajo && n>marca.atendidos
  marca.trabajo=w
  marca.atendidos=n
  return atendido
}

export function reto(s,{tipo,lugar},evento,marca){
  const r=enSala(s,lugar)?s.roomState:null
  const b=s.walker.bench
  const sentado=b && !b.rising && b.seat===lugar.seat
  switch(tipo){
    case 'explanada':return dentroHospital(s)
    case 'encajar':return estacionado(s,marca)
    case 'cabecera':return empezarBajada(s,marca)
    case 'descenso':return completarBajada(s,marca)
    case 'taxi':case 'parada':return servicio(s,tipo,marca)
    case 'pianista':return r?.piano && r.playing
    case 'teclas':return r?.piano && r.playing && r.tocadas.size>=3
    case 'skate':return !!s.skate
    case 'truco':return s.skate?.points>0
    case 'baquetas':return sentado && !!s.music
    case 'laminas':return sentado && s.music?.tocadas.size>=3
    case 'eco':return sentado && s.music && s.music.mode!=='free'
    case 'respuesta':return sentado && s.music && (s.music.round>0 || s.music.mode==='won')
    case 'mitades':return r?.recogida>=0 && r.primera!==r.segunda && r.segunda!=null
    case 'dibujos':return s.kart?.lane?.end && s.kart.lane.practica.pasos===2
    case 'cesta':return r?.cesta.length===3
    case 'caja':return !!r?.caja
    case 'carrera':return carrera(s,lugar) && s.training.started
    case 'metaPista':return carrera(s,lugar) && s.training.finish
    case 'portada':return r?.portada>0
    case 'boletin':return !!r?.boletin
    case 'bici':return !!s.bike
    case 'pedalear':return s.distanceCycled-marca.bici>=100
    case 'piedra':return s.rayuela && s.rayuela.board===lugar.start.rayuela && (s.rayuela.phase!=='aim' || s.rayuela.round>0)
    case 'cielo':return s.rayuela && s.rayuela.board===lugar.start.rayuela && (s.rayuela.returning || s.rayuela.round>0)
    case 'oyente':return r?.playing && r.listening
    case 'camara':return r?.playing && r.listening && r.camera!==0
    case 'lavar':case 'aclarar':{
      const t=s.city.tunnel
      if(s.drive && t?.active){
        marca.lavando=true
        return tipo==='lavar'
      }
      const sale=marca.lavando && s.drive && t.forward<0 && Math.abs(t.lateral)<1.86
      marca.lavando=false
      return tipo==='aclarar' && sale
    }
    case 'via':case 'entrenar':return !!r?.practica
    case 'presas':return r?.practica?.paso>=3
    case 'stop':return s.scooter?.lane?.practica?.pasos>=1
    case 'stopDos':return s.scooter?.lane?.practica?.pasos>=2
    case 'repetir':return r?.practica?.reps>=3
    case 'dirigir':return r?.playing && !r.listening
    case 'pulsos':return r?.playing && !r.listening && r.hits>=3
    case 'columpio':return sentado && !!b.swing
    case 'balanceo':return sentado && b.swing?.time>=8
    case 'barra':return sentado && !!b.exercise
    case 'dominadas':return sentado && b.exercise?.reps>=3
    case 'cerrarAgua':return r?.open===false
    case 'abrirAgua':return evento==='click' && r?.open===true
    case 'vagon':return s.passenger?.train && s.passenger.stop.i===0
    case 'anden':return s.passenger?.train && s.passenger.stop.i===1
    case 'visita':return enVisita(s,lugar)
  }
}

export function progresoReto(s,tipo,marca){
  switch(tipo){
    case 'encajar':return pistaHospital(s,marca)
    case 'descenso':return restoBajada(marca)
    case 'mitades':{
      const e=s.roomState
      if(e?.segunda==null)break
      if(e.primera===e.segunda)return 'Son iguales. Recoge la caja y pide otra.'
      return 'Recoge la caja con las dos mitades'
    }
    case 'dibujos':{
      if(!s.kart)break
      if(!s.kart.lane)return 'Vuelve a activar la guía para empezar'
      for(const {p,nombre} of s.city.parqueTrafico.figuras){
        if(Math.hypot(p[0]-s.walker.x,p[1]-s.walker.z)<2.188)return 'Pista · '+nombre
      }
      break
    }
    case 'pedalear':return Math.max(0,Math.floor((s.distanceCycled-marca.bici)/10)*10)+' / 100 m en bici'
    case 'teclas':if(s.roomState?.piano)return s.roomState.tocadas.size+' / 3 teclas distintas';break
    case 'laminas':if(s.music?.tone==='wood')return s.music.tocadas.size+' / 3 láminas distintas';break
    case 'balanceo':if(s.walker.bench?.swing)return Math.floor(s.walker.bench.swing.time)+' / 8 s en el columpio';break
    case 'dominadas':if(s.walker.bench?.exercise)return s.walker.bench.exercise.reps+' / 3 dominadas';break
  }
  return ''
}
