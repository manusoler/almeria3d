import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon } from './suelo.js'
import { bancada } from './intermodal-vestibulo.js'
import { pieza } from './intermodal-planta.js'
import { autocar } from './intermodal-autocar.js'

const blanco=0xf5f2e8,aluminio=0xc4c8c0,acero=0x5b6468,tinta=0x243b51,ambar=0xe3b44e
const paso=11.293,aleron=5.921,arranque=5.183

// Tres alineaciones de paraguas metálicos. Los cabios convergen en
// la bajante central de cada módulo y el agua cae hacia el soporte.
function paraguas(m,s,x,z,w,d){
  const y=s.h(x,z),h=arranque
  const esquinas=[[-w,-d],[w,-d],[w,d],[-w,d]]
  s.techo(x,z,w,d,h-.251)
  s.solid(x,z,.391,.391,h-y)
  m.at(pose(x,0,z),()=>{
    m.box(0,(h+y)*.5-.142,0,.315,h-y+.381,.315,blanco,M.metal,false)
    m.box(0,y+.406,0,.409,1.083,.409,aluminio,M.metal,false)
    m.box(0,h-.136,0,.74,.28,.74,aluminio,M.metal)
    const centro=[0,h,0]
    for(let i=0;i<4;i++){
      const esquina=(j,t)=>[esquinas[j][0]*.5,aleron+t,esquinas[j][1]*.5]
      const j=(i+1)%4,a=esquina(i,0),b=esquina(j,0)
      m.tri(a,b,centro,0xe7e7e1,M.metal)
      m.tri(esquina(j,.147),esquina(i,.147),[0,h+.147,0],blanco,M.metal)
      m.quad(esquina(i,-.058),esquina(j,-.058),esquina(j,.147),esquina(i,.147),blanco,M.metal)
      m.tube([0,h-.143,0],esquina(i,-.045),.128,.048,aluminio,M.metal,4,false)
      const u=(a[0]+b[0])/2,v=(a[2]+b[2])/2
      m.tube([0,h-.19,0],[u,aleron-.046,v],.089,.042,blanco,M.metal,4,false)
      if(i%2===0)m.box(0,5.397,v*.5,1.849,.076,.26,0xffefd0,M.lamp)
    }
  })
}

function cubiertas(m,s){
  // El extremo suroeste respeta el cuerpo curvo de la cafetería.
  for(let i=0;i<6;i++)paraguas(m,s,.094+11.791*(i+.5),.09+paso*.5,11.791,paso)
  for(let i=1;i<4;i++)paraguas(m,s,5.989,.09+paso*(i+.5),11.791,paso)
  for(let i=0;i<8;i++)paraguas(m,s,3.892+11.353*(i+.5),.09+paso*4.5,11.353,paso)
}

function firme(m,s){
  const site={m,on:s.on}
  const zona=(l,t,r,b,anden=false)=>{
    const alto=anden?.067:-.041
    paving(site,[[l,t],[r,t],[r,b],[l,b]],anden?0xc2bbb0:0xc2c3bd,
      anden?M.paving:M.road,alto,anden?3.5:5.8,[],4.321)
    if(!anden)return
    const u=(l+r)/2,v=(t+b)/2
    s.city.addStep(...s.p(u,v),(r-l)*s.escala+.001,(b-t)*s.escala+.001,s.a,s.y,
      (x,z)=>s.h(u+x/s.escala,v+z/s.escala)+alto)
  }
  zona(.081,.102,72.857,18.447)
  zona(.081,18.447,21.697,41.372)
  zona(.081,41.372,3.884,45.165)
  zona(3.884,41.372,94.839,56.699)
  zona(.081,.102,72.833,5.106,true)
  zona(.081,5.106,6.796,45.216,true)
  zona(3.884,45.216,6.796,52.598,true)
  zona(6.796,45.249,13.512,52.598,true)
  zona(3.884,52.598,94.814,56.693,true)
  const guia=[[72.623,4.418],[6.073,4.418],[6.073,43.72],[9.63,47.432],
    [12.802,47.432],[12.802,53.285],[94.621,53.285]]
  ribbon(site,guia,.423,0xf6c75c,M.tactile,.105)
  ribbon(site,[[.5,25.067],[6.047,25.067]],.318,0xf6c75c,M.tactile,.113)
  // Los recorridos de autobuses y sus postes quedan fuera de las
  // franjas de embarque. Las líneas se interrumpen al entrar en el vial.
  for(const [x,z,a] of darsenas){
    const p=(u,v)=>offset([x,z],u,v,a)
    for(const lado of [-1,1]){
      const u=lado*1.738
      ribbon(site,[p(u,-5.988),p(u,5.829)],.102,blanco,M.stripe,.013)
    }
    ribbon(site,[p(-1.738,-5.859),p(1.738,-5.859)],.098,ambar,M.stripe,.019)
  }
}

// Norte, oeste y sur. Los diez puestos de un lado y los doce del
// otro usan el mismo ángulo de entrada, con sentidos opuestos.
const diagonal=-.511
const darsenas=[
  ...Array.from({length:10},(_,i)=>[11.927+5.865*i,11.584,diagonal]),
  ...Array.from({length:5},(_,i)=>[14.229,18.103+5.769*i,-Math.PI/2]),
  ...Array.from({length:12},(_,i)=>[24.682+5.811*i,46.866,Math.PI+diagonal])
]

function rotulos(m,s){
  for(const [i,[x,z,a]] of darsenas.entries()){
    const lateral=i>=10 && i<15
    const [u,v]=offset([x,z],0,-6.862,a)
    const ang=lateral?Math.PI/2:i<10?Math.PI:0
    const nombre='D '+String(i+1).padStart(2,'0')
    s.techo(u,v,lateral?.194:1.591,lateral?1.591:.194,4.203)
    m.at(pose(u,4.594,v,ang),()=>{
      m.box(0,0,0,1.589,.774,.158,tinta,M.metal)
      m.box(0,-.339,0,1.59,.069,.17,ambar,M.metal)
      for(const k of [-1,1]){
        m.box(k*.544,.614,0,.042,1.216,.042,acero,M.metal)
        letters(m,nombre,[0,.022,k*.091],[k,0],1.466,.725,blanco,null,M.backlit)
      }
    })
  }
  for(const [x,z,a] of [[15.425,1.176,0],[49.243,1.176,0],[1.087,16.384,-Math.PI/2],
    [1.087,35.873,-Math.PI/2],[32.479,55.729,Math.PI],[70.495,55.729,Math.PI]])
    bancada(m,s,x,z,a,0x366280)
  // Paños arriostrados de la galería de servicios de la planta baja.
  for(let i=0;i<8;i++){
    const x=6.374+i*8.766
    for(const lado of [-1,1])m.tube([x-lado*3.351,.835,.178],[x+lado*3.351,4.217,.178],
      .026,.026,aluminio,M.metal,4,false)
  }
  for(const [x,z,a,nombre] of [[7.53,.237,0,'INFORMACIÓN'],[30.164,.238,0,'SERVICIOS'],
    [61.498,.245,0,'ASEOS'],[.047,25.064,-Math.PI/2,'VESTÍBULO']]){
    m.at(pose(x,3.825,z,a),()=>{
      m.box(0,0,0,4.291,.924,.119,tinta,M.metal)
      m.box(0,-.441,0,4.304,.046,.138,ambar,M.metal)
      letters(m,nombre,[0,0,.074],[1,0],4.03,.674,blanco,null,M.backlit)
    })
  }
}

export function* patio(s){
  pieza(s,46,28,61,512,cubiertas)
  yield
  pieza(s,46,28,61,284,firme)
  pieza(s,46,28,61,258,rotulos)
  yield
  autocar(s,darsenas[2],0x275286,0x60b1b8)
  autocar(s,darsenas[12],0xa3332d,0xf2bc5c)
  autocar(s,darsenas[18],0x12665c,0x70bd9f)
  yield
}
