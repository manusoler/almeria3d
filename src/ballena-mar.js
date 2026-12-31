import { forecourt } from './forecourt.js'
import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// De las aletas caudales al morro. Cada sección indica avance, semiancho,
// flecha de la bóveda y retroceso del borde para curvar las dos puntas.
const lomo=[
  [-7.21,2.95,.067,1.52],[-7.03,3.217,.276,1.36],[-6.74,3.223,.547,1.03],
  [-6.25,2.72,.736,.814],[-5.98,2.24,.748,.525],[-5.54,1.75,.654,.293],
  [-4.94,1.33,.588,.059],[-4.17,1.16,.532,0],[-3.27,1.13,.554,0],
  [-2.46,1.18,.593,0],[-1.42,1.397,.64,0],[-.35,1.75,.729,0],
  [.63,2.014,.946,0],[1.68,2.253,1.229,0],[2.83,2.346,1.506,0],
  [3.77,2.313,1.624,0],[4.62,2.215,1.58,0],[5.41,2.047,1.437,0],
  [6.24,1.9,1.138,0],[6.862,1.696,.844,0],[7.344,1.35,.592,0],
  [7.655,.93,.346,0],[7.834,.577,.225,0],[7.904,.24,.086,0],[7.931,.053,.025,0]
]
const cal=0xfffdfa,piedra=0xc4c6c7,azul=0x304352
function seccion([v,r,h,b],j){
  const a=j*Math.PI/20,u=Math.sin(a)
  return [u*r,.319+h*Math.cos(a),v-b*u*u]
}

function escultura({m,volume,rng}){
  // El borde continuo sigue el entrante central de la cola.
  const lado=[[3.89,-8.565],[3.91,-8.124],[3.74,-7.583],[3.07,-6.522],
    [2.41,-5.756],[2.026,-5.21],[1.774,-4.607],[1.695,-3.832],[1.779,-2.588],
    [1.961,-1.647],[2.316,-.411],[2.659,.847],[2.901,2.146],[2.974,3.36],[2.875,4.658],
    [2.62,5.914],[2.381,6.884],[1.998,7.608],[1.523,8.073],[.799,8.455]]
  const cola=[[.54,-7.895],[1.532,-8.247],[2.75,-9.084],[3.15,-9.254],[3.597,-9.12]]
  const borde=[...cola,...lado]
  const perfil=[[0,-7.825],...borde,[0,8.517],...borde.slice().reverse().map(([x,z])=>[-x,z])]
  volume(perfil,-.29,.307,0xd3d3cc,M.marble,piedra)
  m.polygon(perfil,.312,piedra,M.marble)
  for(let i=0;i<perfil.length;i++){
    const [x,z]=perfil[i],[s,t]=perfil[(i+1)%perfil.length]
    m.tube([x,.282,z],[s,.282,t],.035,.035,0x899096,M.stone,5,false)
  }
  let anterior
  for(const [i,s] of lomo.entries()){
    const curva=[]
    for(let j=-10;j<=10;j++){
      const d=seccion(s,j)
      curva.push(d)
      if(!i || j===-10)continue
      const a=anterior[j+9],b=curva[j+9],c=anterior[j+10]
      const oscuro=i===1 && (j<0||j>1)
      m.quad(a,b,d,c,tint(oscuro?azul:cal,.932+rng()*.075),M.marble,
        [a[0],a[2],d[0],d[2]])
    }
    anterior=curva
  }
  for(const side of [-1,1]){
    m.ellipsoid(side*2.03,1.057,4.851,.071,.089,.133,azul,M.stone)
    m.ellipsoid(side*2.085,1.087,4.887,.022,.027,.035,cal)
  }
}

export function ballenaMar(world){
  const {city}=world,real=city.survey
  const origen=real?[4,850,.449]:[3,814,.449]
  forecourt(world,origen,escultura,11,312)
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const vista={key:'BallenaMar',description:'La Ballena · Las Almadrabillas',
    aliases:'fuente escultura mármol ballena junto al Cable Inglés',access:p(8.15,-10.65),
    face:p(-.26,-1.24),pitch:.219,hour:15.68,carAccess:[161,799]}
  const acceso=real?[[20.91,838.42]]:[[29,791],[21,801]]
  connectStreet(city,vista,...acceso)
  vistaBarrio(city,'Las Almadrabillas',vista)
  return {acceso,origen}
}
