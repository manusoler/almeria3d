import { times } from './tiempos.js'

// Solo se conservan las series de tiempos, los cambios de calidad y la
// posición de la cámara del peor intervalo. No guardar objetos del juego.
export function medirRecorrido(ajustes,nombres){
  const perfiles=[],intervalo=[],dibujo=[]
  let inicio,anterior,perfil,minimo,peor
  return {
    get iniciado(){return inicio!==undefined},
    frame(antes,ahora,motor,camara,hora){
      if(inicio===undefined)inicio=ahora
      const {quality:q,width:ancho,height:alto}=motor
      if(!perfil || q!==perfil.nivel || ancho!==perfil.ancho || alto!==perfil.alto){
        perfil={ms:ahora-inicio,nivel:q,nombre:nombres[q],ancho,alto}
        perfiles.push(perfil)
        if(!minimo || q<minimo.nivel || q===minimo.nivel && ancho*alto<minimo.ancho*minimo.alto)minimo=perfil
      }
      if(anterior!==undefined){
        const tiempo=ahora-anterior
        intervalo.push(tiempo)
        dibujo.push(ahora-antes)
        if(!peor || tiempo>peor.intervaloMs){
          const [x,y,z]=camara.eye
          peor={indice:intervalo.length-1,finMs:ahora-inicio,intervaloMs:tiempo,hora,camara:{x,y,z}}
        }
      }
      anterior=ahora
      return ahora-inicio>=30000
    },
    terminar(fases,mallas,cargaMs){
      const duracionMs=anterior-inicio
      const seriesMs={intervalo,...fases,dibujo}
      const resumenMs={}
      for(const [nombre,serie] of Object.entries(seriesMs)){
        if(serie.length!==intervalo.length)throw Error('Faltan muestras de '+nombre)
        resumenMs[nombre]=times(serie)
      }
      return {
        version:1,ajustes,cargaMs,duracionMs,fps:1000*intervalo.length/duracionMs,
        memoriaBytes:{mallas:mallas.bytes,picoMallas:mallas.peak,proyeccion:mallas.projection,limites:mallas.bounds.bytes},
        perfiles,minimo,peor,resumenMs,seriesMs
      }
    }
  }
}

export function textoMedicion(datos){
  const {ajustes,perfiles,minimo,resumenMs:s,peor}=datos
  const imagen=p=>p.nombre+' · '+p.ancho+' × '+p.alto
  const inicio=imagen(perfiles[0]),final=imagen(perfiles.at(-1)),bajo=imagen(minimo)
  const cambios=perfiles.length-1,t=s.intervalo
  const decimal=v=>v.toFixed(1).replace('.',',')
  const ms=v=>v.toLocaleString('es-ES')+' ms'
  const par=v=>v.media.toLocaleString('es-ES')+' / '+v.p95.toLocaleString('es-ES')
  return ajustes.motor+' · '+final+' al terminar\n'+
    (cambios?inicio+' al inicio · '+cambios+(cambios===1?' cambio':' cambios')+'\n':'')+
    (bajo!==inicio && bajo!==final?'Mínimo · '+bajo+'\n':'')+
    decimal(datos.fps)+' fps · '+t.muestras+' intervalos · '+t['>50']+' de más de 50 ms\n'+
    'Mediana '+ms(t.p50)+' · p95 '+ms(t.p95)+' · p99 '+ms(t.p99)+' · Máximo '+ms(t.máximo)+'\n'+
    'Media / p95 por fotograma en ms\n'+
    'Tráfico '+par(s.trafico)+' · Animación '+par(s.animacion)+'\n'+
    'Ciudad '+par(s.ciudad)+' · '+(ajustes.motor==='Software'?'Dibujo ':'Envío a WebGL ')+par(s.dibujo)+'\n'+
    'Mayor intervalo a los '+decimal(peor.finMs/1000)+' s · Cámara X '+decimal(peor.camara.x)+' m, Z '+decimal(peor.camara.z)+' m'
}
