import { plant } from './landscape.js'
import { letters } from './lettering.js'
import { inside, pose } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon } from './suelo.js'
import { panel } from './viviendas.js'
import { bancada } from './intermodal-vestibulo.js'

const blanco=0xf5f2e7,tinta=0x20343f,piedra=0xddd2bb,ambar=0xd3923b,azul=0x226086

// Dos gradas bajas en el atrio. En su flanco sur el adoquín continúa
// hasta la fachada y en el norte sigue libre la acera de la glorieta.
function atrio(m,s){
  const {p,city,h,y,a,escala}=s
  for(let i=0;i<2;i++){
    const izq=-36.465+i*.337,norte=-2.468+i*.384,sur=6.028-i*.384,alto=.017+i*.084
    const borde=[[izq,norte],[-29.466,norte],[-29.466,-.787],[-32.428,-.787],[-32.428,3.664],
      [-29.467,3.664],[-29.467,sur],[izq,sur]]
    paving({m,on:s.on},borde,i?piedra:blanco,M.porcelain,alto,1.22,[],1.614)
    ribbon({m,on:s.on},[borde[6],borde[7],borde[0],borde[1]],.063,0x806b57,M.metal,alto-.144,false,.16)
    city.addStep(...p(-33,1.77),7.2*escala,8.53*escala,a,y,(x,z)=>{
      const u=x/escala-33,v=z/escala+1.77
      return inside(u,v,borde)?h(u,v)+alto:null
    })
  }
  ribbon({m,on:s.on},[[-36.034,1.137],[-32.421,1.137]],.336,0xe3c68d,M.tactile,.128)
}

// El plano de orientación reproduce la L de la estación y las tres
// filas de dársenas. El norte queda a la izquierda al mirar a la entrada.
function plano(m,s){
  const u=-36.521,v=12.017
  s.solid(u,v,2.643,.26,2.787,1.277)
  m.at(pose(...s.on(u,v),1.277),()=>{
    for(const k of [-1,1])m.box(k*1.218,1.287,0,.139,3.038,.169,tinta,M.metal,false)
    m.box(0,1.641,0,2.599,2.117,.169,tinta,M.metal)
    m.box(0,2.751,0,2.872,.129,.582,tinta,M.metal)
    panel(m,0,.754,.092,2.315,1.417,blanco,M.plaster)
    panel(m,0,2.297,.093,2.311,.308,azul,M.metal)
    letters(m,'INTERMODAL',[0,2.465,.105],[1,0],2.116,.389)
    panel(m,-.944,1.499,.103,.219,.989,azul)
    panel(m,-.381,.911,.103,1.341,.251,azul)
    for(const k of [-1,1]){
      panel(m,k*.498,1.661,.109,.116,.909,ambar)
      m.box(k*1.126,2.684,.187,.18,.043,.182,0xffddb4,M.lamp)
    }
    panel(m,0,1.248,.108,.976,.083,ambar)
    panel(m,.866,1.395,.102,.136,1.121,0x66796f)
    letters(m,'BUS',[0,1.723,.123],[1,0],.743,.29,tinta)
    letters(m,'TAXI',[-.686,2.061,.124],[1,0],.453,.168,tinta)
    for(let i=0;i<4;i++)panel(m,0,.861+i*.173,-.091,1.886,.086,azul,M.metal)
  })
}

function alcorque(m,s,x,z){
  const alto=.041,esquinas=[[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([i,j])=>[x+i*.864,z+j*.864])
  paving({m,on:s.on},esquinas,0x776147,M.dirt,alto,.91,[],1.08)
  ribbon({m,on:s.on},esquinas,.153,piedra,M.ashlar,-.12,true,.205)
  s.city.addStep(...s.p(x,z),1.853*s.escala,1.853*s.escala,s.a,s.y,
    (u,v)=>s.h(x+u/s.escala,z+v/s.escala)+alto)
}

export function plaza(m,s){
  atrio(m,s)
  plano(m,s)
  if(!s.real){
    paving({m,on:s.on},[[-41.624,-2.62],[-29.419,-2.62],[-29.264,51.271],[-38.961,51.271],
      [-41.624,25.832]],0xd7bf9c,M.paving,-.039,3.6)
  }
  for(const [u,z] of [[-40.48,13.64],[-39.81,25.93],[-39.71,38.78],[-39.45,51.18]]){
    const x=s.real?u:-38.994
    const palmera=s.real?s.city.objectAt(...s.p(x,z),.12):plant(s.city,...s.p(x,z),'palm',8.62,s.a)
    if(palmera?.type==='palm')alcorque(m,s,x,z)
  }
  for(const [x,z] of [[-37.134,21.876],[-37.075,34.737],[-37.292,47.486]])
    bancada(m,s,x,z,Math.PI/2,0x776449)
}
