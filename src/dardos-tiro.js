import { TAU } from './math.js'

// En metros respecto al centro de la diana. El sector 20 va arriba
// y el orden crece en sentido horario hacia el 1 y el 18.
export const sectores=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
export const radios=[.00635,.0159,.099,.107,.162,.17]
export const altoCentro=1.73,distanciaTiro=2.37
export const puestoDardos={tipo:'dardos',nombre:'Dardos',accion:'Jugar a los dardos',color:0x5de6bb,
  u:-.872,v:-3.793,yaw:0,acceso:[-.872,-3.793+distanciaTiro+.162,.943],meta:9}

export function tantos(x,y){
  const [rojo,verde,tri,finTri,doble,borde]=radios
  const r=Math.hypot(x,y)
  if(r>borde)return {puntos:0,nombre:'Fuera'}
  if(r<=rojo)return {puntos:50,nombre:'¡Diana!'}
  if(r<=verde)return {puntos:25,nombre:'Centro verde'}
  const i=Math.round(Math.atan2(x,y)*20/TAU)
  const n=sectores[(i+20)%20]
  if(r>=doble)return {puntos:n*2,nombre:'Doble '+n}
  if(r>=tri && r<=finTri)return {puntos:n*3,nombre:'Triple '+n}
  return {puntos:n,nombre:'Simple '+n}
}

export function iniciarDardos(sitio=puestoDardos){
  return {sitio,fase:'lado',tiempo:0,t:0,fin:false,x:-.191,y:0,tirados:[],total:0}
}

// En cada pulsación se conserva la posición vista en el fotograma.
// El barrido es lineal en el centro y cambia de sentido en los bordes.
function vaiven(t,signo){
  const k=t/1.82%2
  return signo*.191*(1-2*Math.abs(1-k))
}

export const duracionVuelo=.239
export function apuntar(p){
  const n=p.tirados.length
  if(p.fase==='lado'){
    p.fase='altura'
    p.t=0
    p.y=vaiven(0,n%3===2?1:-1)
    return true
  }
  if(p.fase!=='altura')return false
  p.t=0
  p.fase='vuelo'
  return true
}

export function avanzarDardos(p,dt){
  if(p.fin)return
  p.tiempo+=dt
  p.t+=dt
  if(p.fase==='vuelo' && p.t>=duracionVuelo){
    const {x,y}=p
    const tiro={x,y,...tantos(x,y)}
    p.tirados.push(tiro)
    p.total+=tiro.puntos
    p.fase='puntos'
    p.t-=duracionVuelo
    p.fin=p.tirados.length===p.sitio.meta
    return tiro
  }
  const n=p.tirados.length
  if(p.fase==='puntos' && p.t>=(n%3?.834:1.518)){
    p.fase='lado'
    p.t-=n%3?.834:1.518
    p.y=0
  }
  if(p.fase==='lado')p.x=vaiven(p.t,n%2?-1:1)
  if(p.fase==='altura')p.y=vaiven(p.t,n%3===2?1:-1)
}

// La punta llega al punto marcado. La parábola parte desde la mano
// y la inclinación sigue la derivada de la altura durante el vuelo.
export function vuelo(p){
  const t=Math.min(1,p.t/duracionVuelo)
  const z=distanciaTiro-.531,dy=p.y+.105,h=.5*9.81*duracionVuelo**2
  return [.182+(p.x-.182)*t,p.y-(1-t)*(dy-h*t),z*(1-t),
    Math.atan2(p.x-.182,z),Math.atan2(dy+h*(1-2*t),z)]
}
