import { encuadre, repetir } from './deporte-sala.js'
import { avanzarFutbolin, campo, inicioFutbolin, mesaRock, tirar } from './futbolin-fisica.js'

function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  if(tirar(p))sim.event('click',.48)
}

function paso(p,dt,input,sim){
  avanzarFutbolin(p,dt,(input.right||0)+(input.turn||0))
  p.sonido=Math.max(0,p.sonido-dt)
  if(p.impacto>1.5 || !p.sonido && p.impacto>.132){
    sim.event('golpeMesa',p.impacto)
    p.sonido=.052
  }
  p.impacto=0
}

function camara(p,r,hour,aspect,height=Infinity){
  // Con la propia portería siempre abajo, las flechas de la pantalla
  // y el movimiento de las barras coinciden en ambas perspectivas.
  const h=campo.alto
  const ojo=p.side?[0,h+1.964,.068]:[0,h+1.875,.666]
  // El marcador y las flechas ocupan las esquinas. En horizontal
  // caben junto a las bandas. En vertical dejan libre el centro
  // entre la fila superior y la inferior de botones.
  const ancho=aspect*height
  const lateral=ancho<=554 && aspect>=1.2?192:ancho<=760?224:276
  const arriba=ancho<=495 && height<=675?147:171
  const entreLados=.237/Math.max(.1,aspect-2*lateral/height)
  const entreFilas=.423/Math.max(.1,1-2*arriba/height)
  const fov=2*Math.atan(Math.max(p.side?.438:.431,.299/aspect,Math.min(entreLados,entreFilas)))
  return encuadre(r,p.sitio,hour,ojo,[0,h,p.side?.001:.069],fov)
}

export const futbolin={
  modo:'futbolin',puestos:[mesaRock],salir:'Dejar el futbolín',
  inicio:inicioFutbolin,paso,pulsar,camara,
  actores(items,people,camera){return !!camera.roomState?.practica}
}
