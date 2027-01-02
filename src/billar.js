import { avanzarBillar, inicioBillar, mesaTrece, taco, tapete } from './billar-fisica.js'
import { encuadre, marca, repetir } from './deporte-sala.js'

function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  if(taco(p) && p.fase==='fuerza')sim.event('click',.38)
}

function paso(p,dt,input,sim){
  if(p.fin)return
  const dentro=p.metidas.length+p.faltas
  avanzarBillar(p,dt,(input.right||0)+(input.turn||0))
  p.sonido=Math.max(0,p.sonido-dt)
  if(p.golpe>.238 && (!p.sonido || p.golpe>1.3)){
    sim.event('bolaBillar',p.golpe)
    p.sonido=.042
  }
  p.golpe=0
  if(p.metidas.length+p.faltas>dentro)sim.event('tronera',.8)
  if(p.fin)marca(sim,p,p.golpes+p.faltas)
}

// La vista principal es casi cenital. En la oblicua se siguen viendo
// las dos troneras de abajo incluso con el mando de fuerza desplegado.
function lente(p,aspect,height){
  const u=aspect*height
  const estrecho=u<=574 || height<=530
  const margen=estrecho?196:u<=780?211:246
  const arriba=estrecho?127:167
  const ancho=Math.max(.08,aspect-2*margen/height)
  const alto=Math.max(.443,1-2*arriba/height)
  const escala=Math.max(1.194,(p.side?.762:.671)/aspect,Math.min((p.side?.739:.648)/ancho,1.107/alto))
  const y=Math.min(2.435,Math.max(p.side?1.831:2.266,escala*1.041)),z=p.side?1.141:.036
  const centro=p.side?.171:0
  const k=Math.hypot(y,z-centro)
  const tan=Math.min(.974,escala/k)
  return {y,z,centro,k,tan}
}
function camara(p,r,hour,aspect,height=Infinity){
  const {y,z,centro,tan}=lente(p,aspect,height)
  const h=tapete.alto+tapete.radio
  return encuadre(r,p.sitio,hour,[0,h+y,z],[0,h,centro],2*Math.atan(tan))
}

// x e y son coordenadas del puntero entre 0 y 1 dentro del lienzo.
// Intersección del rayo con el plano de los centros de las bolas.
export function apuntarMesa(p,x,y,w,h){
  if((p.fase!=='apuntar' && p.fase!=='fuerza') || !(w>0 && h>0))return
  const {y:alto,z,centro,k,tan}=lente(p,w/h,h)
  const sy=(1-2*y)*tan,d=z-centro
  const caida=alto-sy*d
  if(caida<.001)return
  const dist=alto/caida
  const u=(2*x-1)*tan*w/h*k*dist,v=z-dist*(d+sy*alto)
  const q=p.bolas[0]
  if(Math.hypot(u-q.x,v-q.z)<tapete.radio*1.1)return
  const cerca=p.bolas.slice(1).find(o=>!o.fuera && Math.hypot(o.x-u,o.z-v)<tapete.radio*1.28)
  p.angulo=Math.atan2((cerca?.x??u)-q.x,q.z-(cerca?.z??v))
  p.girando=0
}

export const billar={
  modo:'billar',puestos:[mesaTrece],salir:'Dejar el billar',
  inicio:inicioBillar,paso,pulsar,camara,apuntar:apuntarMesa,
  actores(items,people,camera){return !!camera.roomState?.practica}
}

// Otra sala puede jugar con las mismas reglas en su propia mesa.
export const billarEn=puestos=>({...billar,puestos})
