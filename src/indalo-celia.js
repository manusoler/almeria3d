import { giroRambla } from './ejes-centro.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'

const bronce=0x456158,canto=0x345149,piedra=0xc6b69e
const lados=[-1,1]

// La escultura se recorta contra las ventanas del instituto al bajar
// la Rambla. El arco tiene el mismo fondo que las piernas y los brazos.
function figura(m){
  m.box(0,.162,0,1.638,.147,.862,piedra,M.marble)
  m.box(0,.249,0,1.644,.043,.868,0xd3c6b3,M.marble)
  const punto=(i,r,z)=>[r*Math.cos(i*Math.PI/28),1.462+r*Math.sin(i*Math.PI/28),z]
  for(let i=0;i<28;i++){
    const a=z=>punto(i,.967,z),b=z=>punto(i+1,.967,z)
    const c=z=>punto(i+1,.811,z),d=z=>punto(i,.811,z)
    m.quad(a(.09),b(.09),c(.09),d(.09),bronce,M.metal)
    m.quad(d(-.09),c(-.09),b(-.09),a(-.09),bronce,M.metal)
    m.quad(a(-.09),b(-.09),b(.09),a(.09),0x526d61,M.metal)
    m.quad(c(-.09),d(-.09),d(.09),c(.09),canto,M.metal)
  }
  m.box(0,1.395,0,1.934,.147,.18,bronce,M.metal)
  m.tube([0,1.616,-.091],[0,1.616,.091],.166,.166,bronce,M.metal,24)
  m.box(0,1.098,0,.151,.453,.178,bronce,M.metal)
  for(const s of lados){
    // Cortes horizontales para apoyar ambos pies en la peana.
    const a=[.569*s,.271],b=[.39*s,.271],c=[-.076*s,.894],d=[.076*s,.916]
    const pts=s>0?[a,d,c,b]:[a,b,c,d]
    const cara=z=>pts.map(([x,y])=>[x,y,z])
    const f=cara(.087),g=cara(-.087)
    m.quad(...f,bronce,M.metal)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      m.quad(f[i],g[i],g[j],f[j],canto,M.metal)
    }
    m.quad(...g.reverse(),bronce,M.metal)
    m.at(pose(0,.328,s*.238,0,-s*.287),()=>{
      m.box(0,0,0,.554,.061,.356,0x443832,M.metal)
      m.box(0,.026,0,.49,.032,.311,0x765741,M.metal)
      for(const k of lados)m.post(.199*k,.041,0,.009,.014,0xcea978,M.metal,7)
    })
  }
}

function placeta({m,city,p,tree,rect,at,patch}){
  figura(m)
  rect(0,0,1.638,.866,2.428)
  // El alcorque cuadrado deja libre el paso bajo las ventanas enrejadas.
  for(const [x,z,r] of [[-1.833,4.441,3.319],[3.214,6.263,3.641],[3.744,-3.229,2.724]]){
    const arbol=tree(x,z,'tree',7.634)
    if(!arbol)continue
    Object.assign(arbol,{copa:'ficus',poda:true,anchoCopa:r,y:city.land.base(...p(x,z))+.094})
    at(x,z,0,()=>{
      m.box(0,.153,0,1.753,.137,1.753,piedra,M.marble)
      m.floor(0,.223,0,1.566,1.566,0x95684a,M.dirt)
    })
  }
  const banco=tree(2.585,-.51,'bench',.945,Math.PI*.5)
  if(banco)banco.y=city.land.base(banco.x,banco.z)+.094
  for(const x of [-1.621,1.534])patch(x,1.62,.137,9.931,0x998778,M.tile,.115)
  for(const [x,z,l] of [[-1.12,2.416,.697],[1.061,-1.246,.477]]){
    patch(x,z,l,l,0x524e4b,M.metal,.119)
    patch(x,z,l-.061,l-.061,0xa69b8a,M.cover,.125)
  }
}

export function indaloCelia(world){
  const punto=[249.57,267.28]
  const {p,city}=forecourt(world,[...punto,giroRambla+Math.PI*.5],placeta,14,231)
  vistaBarrio(city,'Oliveros',{key:'IndaloCelia',description:'Indalo de la Puerta de la Vega · Celia Viñas',
    aliases:['Indalo Celia Viñas','Indalo de la Vega','Indalo Rueda López'],
    access:p(1.047,-3.72),face:p(.773,0),pitch:.045,hour:11.83,carAccess:[240.32,271.09]})
}
