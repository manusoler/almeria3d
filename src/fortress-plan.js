import { clamp, heading, inside, mix, offset, smooth } from './math.js'

// En el plano aproximado la subida tiene un único giro en horquilla.
// La torre y el tramo de escaleras que pasa bajo ella comparten la traza.
export const accesoLocal=[[-566,28],[-618,-19],[-575,-46]]
export const guardiaLocal={t:.42,fondo:7.426}

// La escalinata de la cartografía incluida gira dos veces junto al
// lienzo sur. Cada punto lleva la altura del rellano en metros.
export const climb=[
  [-554.25,1.32,27.49],[-558.76,-3.1,29.3],[-572,-6.07,31.29],
  [-578.88,-8.56,32.43],[-585.79,-13.82,34.87],[-593.24,-15.35,35.9],
  [-603.05,-17.1,37.41],[-611.32,-19.02,39.16],[-612.69,-20.47,39.86],
  [-612.81,-22.34,40.65],[-610.98,-24.05,41.37],[-603.24,-25.03,42.08],
  [-595.92,-25.74,43.14],[-593.48,-27.42,44.08],[-593.67,-30.89,45.46],
  [-598.41,-35.13,47.41],[-604.19,-40.04,49.94],[-603.54,-44.57,51.63],
  [-593.07,-48.12,54.35],[-588.87,-50.18,54.35]
]
// La cara sur bordea el sendero de la ladera. Si coinciden los dos
// trazados, el generador de arcos abre el muro en toda su longitud.
export const fortBelt=[
  [-884,-150.9],[-856.1,-173],[-810.2,-185],[-772,-197.6],[-711.6,-181.7],[-663.4,-164.5],
  [-630.4,-142.6],[-587.6,-115.4],[-563,-103],[-537,-91],[-514,-77],[-483,-66],[-468,-54],
  [-478,-38],[-512,-43],[-540,-29],[-572,-21],[-589,-52],[-627.3,-44.5],[-675,-65],
  [-704.4,-73.9],[-744,-94.6],[-803.3,-121.1],[-836.5,-127.6]
]

// El camino de ronda bordea por dentro las dos torres y el baluarte.
// En la punta de levante el MDT promedia la cima con la ladera del
// barranco. La meseta conserva su cota hasta el borde de la muralla.
export const adarve=[
  fortBelt[6],fortBelt[7],[-562.3,-104.82],[-531.06,-93.41],[-510.32,-69.15],
  [-491.25,-65.06],[-479.02,-61.97],[-469.24,-53.34],[-483.29,-36.79],
  [-504.74,-40.53],[-519.39,-43.27],[-541.76,-31.12],[-574.56,-23.48],
  [-575.49,-17.61],[-588.86,-18.96],[-587.62,-32.15],[-592.38,-45.57]
]
const recinto=[...adarve,[-604.03,-46.48],fortBelt[18],fortBelt[19],[-695,-76],[-663.4,-164.5]]
export const inicioJardin=[-583.51,-54.39],campana=[-685.47,-112.38]
export const giroVela=.358-Math.PI/2
export const juntoVela=(u,v)=>offset(campana,u,v,giroVela)
// El sendero público termina delante de la torre. Tras el recodo
// se sigue la cara interior del lienzo hasta el eje de la ermita.
export const pasoVela=[juntoVela(-25.73,4.91),juntoVela(-27.53,4.91),
  juntoVela(-27.53,.237),campana]
export const ejeJardin=heading(inicioJardin,campana)
const este=Math.sin(ejeJardin),sur=-Math.cos(ejeJardin)
export const avanceJardin=(x,z)=>(x-inicioJardin[0])*este+(z-inicioJardin[1])*sur
// Perfil longitudinal del cerro, desde levante hasta la explanada
// de la Vela. Los bancales de la acequia siguen otro eje.
export const cotaJardin=t=>54.35+clamp(t-9,0,12)*.2+clamp(t-31,0,60)*.308+clamp(t-97,0,9)*.304

export function planoLevante(){
  const a=ejeJardin
  return {a,p:(u,t)=>offset(inicioJardin,u,-t,a),h:cotaJardin,real:true}
}

// Las escaleras unen las dos fuentes en diagonal hacia la muralla
// norte. Los caminos laterales pueden girar sin mover la acequia.
const giroAcequia=-.358
const origen=offset([-620.58,-78.76],0,26.28,giroAcequia)
const cotaAcequia=t=>56.75+clamp(t-4.2,0,16.8)*.22+clamp(t-31,0,48)*.308

// El plano aproximado deja el eje de la acequia a un lado de la
// calle peatonal existente, que sigue la escalera por su lado sur.
export function planoJardin(real){
  const a=real?giroAcequia:heading(accesoLocal[2],[-647,-79])
  const o=real?origen:offset(accesoLocal[2],3.07,0,a)
  const p=(u,t)=>offset(o,u,-t,a)
  const h=real?cotaAcequia:t=>53.39+clamp(t-17,0,40)*.154
  const inicio=real?31:17,fin=real?79:57
  return {a,p,h,real,inicio,fin,ancho:real?2.77:5.63,culebra:inicio-4.72,estrella:fin+3.06}
}

// El último ramal bordea los frutales y baja en diagonal desde el
// paseo de la Vela hasta el rellano de la Estrella.
export function planoVela(){
  const {p,estrella}=planoJardin(true),o=p(-4.902,estrella+.83)
  const a=heading(o,juntoVela(-.184,12.41))
  const h=t=>cotaAcequia(estrella)+clamp(t-21,0,9)*.304
  return {a,p:(u,t)=>offset(o,u,-t,a),h}
}

function terraza(x,z,h){
  const y=cotaJardin(avanceJardin(x,z))
  if(inside(x,z,recinto))return y
  let d=36
  for(let i=0;i<recinto.length;i++){
    const a=recinto[i],b=recinto[(i+1)%recinto.length]
    const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1]
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz),0,1)
    d=Math.min(d,(u-t*dx)**2+(v-t*dz)**2)
  }
  // La pendiente exterior empieza en la cara del muro. Una transición
  // demasiado ancha sepultaría los paños entre los contrafuertes.
  const margen=mix(6,.92,smooth(-599,-582,x))
  return mix(y,h,smooth(0,margen,Math.sqrt(d)))
}
export function rampGround(x,z,h){
  if(x < -702 || x> -463 || z>3 || z< -171)return h
  if(z < -11)h=terraza(x,z,h)
  if(x < -618 || x> -551 || z>3 || z< -56)return h
  let best=32,y
  for(let i=1;i<climb.length;i++){
    const a=climb[i-1],b=climb[i],dx=b[0]-a[0],dz=b[1]-a[1]
    const u=x-a[0],v=z-a[1]
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz),0,1)
    const d2=(u-t*dx)**2+(v-t*dz)**2
    if(d2>=best)continue
    best=d2
    const corte=i<7?.295:i<18?.568:i===18?.568*(1-t):0
    y=mix(a[2],b[2],t)-corte
  }
  return best===32?h:mix(y,h,smooth(1.979,5.63,Math.sqrt(best)))
}
