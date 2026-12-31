import { encuadre, repetir } from './deporte-sala.js'
import { altoCentro as h, apuntar, avanzarDardos, iniciarDardos, puestoDardos } from './dardos-tiro.js'

function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  if(apuntar(p))sim.event(p.fase==='vuelo'?'vueloDardo':'click',.58)
}

function paso(p,dt,input,sim){
  const tiro=avanzarDardos(p,dt)
  if(!tiro)return
  sim.event('diana',tiro.puntos)
  if(p.fin){
    const marcas=sim.roomState.marcas
    p.mejor=marcas.dardos=Math.max(marcas.dardos||0,p.total)
    if(p.total)sim.event('arrived',.61)
  }
}

function camara(p,r,hour,aspect,height=Infinity){
  const z=p.side?.792:.747
  const ancho=aspect*height
  const lado=ancho<575?179:ancho<782?209:252
  const arriba=ancho<=574 || height<=530?142:174
  const hueco=Math.max(.35,aspect-2*lado/height,1-2*arriba/height)
  const radio=(p.side?.259:.249)/z
  const fov=2*Math.atan(Math.max(radio,radio/aspect,radio/hueco))
  return encuadre(r,p.sitio,hour,p.side?[.259,h+.103,z]:[0,h,z],[0,h,0],fov)
}

export const dardos={
  modo:'dardos',puestos:[puestoDardos],salir:'Dejar los dardos',
  inicio:iniciarDardos,paso,pulsar,camara,
  actores(items,people,camera){return !!camera.roomState?.practica}
}
