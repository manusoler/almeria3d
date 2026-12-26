import { playground, schoolBasket, schoolGoals } from './courts.js'
import { forecourt } from './forecourt.js'
import { along, distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { bars } from './precinct.js'
import { paving, surface } from './suelo.js'

const piedra=0xe7d2ab,forja=0x30473f
const cemento={court:0x9a9587,key:0x7d867f,border:0xc2b7a3}
const granate={court:0xb96655,key:0x6a937b,border:0xb76a57}

// Recintos ya delimitados por la cartografía. La rasante plana termina
// antes de la acera, que conserva su pendiente y las cotas de los portales.
export function pistaEscolar(site,u,v,largo,ancho,colores=cemento,giro=Math.PI/2){
  const {city,m,p,rect,at}=site
  const [x,z]=p(u,v),yaw=site.a+giro
  const l=largo*.5,w=ancho*.5
  for(const a of [-l,0,l])for(const b of [-w,0,w]){
    const q=offset([x,z],a,b,yaw)
    if(city.net.surface(...q,.437) || city.buildingAt(...q,.15))return
  }
  const y=city.land.platform(x,z,l+1.406,w+1.024,yaw,2.426)
  at(u,v,giro,()=>playground(m,largo,ancho,false,colores))
  city.addStep(x,z,largo+2.32,ancho+1.66,yaw,y+schoolBasket.floor)
  // Las porterías pertenecen al patio privado. No añadir canastas a
  // la lista de pistas públicas que usa el planificador de paseos.
  schoolGoals(rect,u,v,largo,giro,colores.handball)
  return true
}

// Zócalo escalonado y verja. Cada paño se apoya en los dos extremos
// para que no quede luz bajo el muro en las esquinas de las calles.
export function cerramiento({m,h,rect},a,b,{altura=2.347,base=1.074,color=piedra,metal=forja,ciego=false}={}){
  const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
  const largo=distance(a,b),n=Math.ceil(largo/4.844),w=largo/n
  for(let i=0;i<n;i++){
    const p=along(a,b,i/n),q=along(a,b,(i+1)/n),[u,v]=along(p,q,.5)
    const y=h(...p),x=h(...q),pie=Math.min(y,x)-.667,alto=Math.max(y,x)
    const zocalo=alto+(ciego?altura:base)
    m.at(pose(u,0,v,giro),()=>{
      m.box(0,(pie+zocalo)/2,0,w+.011,zocalo-pie,.288,color,M.plaster)
      m.box(0,zocalo,0,w+.017,.119,.366,0xf5ebd7,M.marble)
      if(!ciego)bars(m,w,0,zocalo,altura-base,metal,.143)
      for(const s of i===n-1?[-1,1]:[-1]){
        m.box(s*w/2,(pie+alto+altura)/2,0,.346,alto+altura-pie,.376,color,M.plaster)
        m.box(s*w/2,alto+altura,0,.451,.16,.454,0xf1dfc8,M.marble)
      }
    })
    rect(u,v,w,.319,altura,giro)
  }
}

export function patiosMaria(world,{f}){
  forecourt(world,[f.x,f.z,f.yaw],site=>{
    pistaEscolar(site,-39.24,-23.729,28,15,{court:0x6686ae,key:0x446482,border:0xa8a498})
    for(const x of [44.947,61.519])pistaEscolar(site,x,-78.677,30.196,14.55,cemento,Math.PI*.5+.054)
    site.patch(-39.24,-23.729,22.706,30.973,0xb4a998,M.plaster,-.032)
    site.patch(54.728,-78.053,40.756,46.727,0xaaa79f,M.plaster,-.033,4,.063)
    const tapia={altura:3.47,base:2.537,color:0xb49987,metal:0x53453b}
    cerramiento(site,[-53.58,-66.01],[-53.58,-72.924],tapia)
    cerramiento(site,[33.041,-112.045],[67.447,-112.632],tapia)
    cerramiento(site,[67.447,-112.632],[75.752,-53.867],tapia)
    cerramiento(site,[59.55,-27.582],[59.55,-.221],tapia)
  },124,254)
}

export function patioCelia(world,{f}){
  forecourt(world,[f.x,f.z,f.yaw],site=>{
    // La verja recorta en diagonal la esquina de Eguilior. Unir las
    // aceras sin extender la losa al cruce de las dos calzadas.
    const esquina=[[-70.641,1.409],[-53.841,1.409],[-53.841,-.038],[-60.177,-9.51],
      [-46.973,-40.365],[-53.486,-39.37]]
    paving(site,esquina,0xf7eee7,M.tile,.046,3.8,[],1.343)
    surface(site,esquina,.046)
    pistaEscolar(site,-41.463,-17.451,27.761,15.6,granate)
    site.patch(-41.724,-17.438,18.483,32.264,0xa55547,M.rubber,-.033)
    site.patch(-52.955,-11.78,4.114,15.351,0xa55547,M.rubber,-.041)
    const reja={altura:3.26,base:1.168,color:0xd9bf93,metal:0x414437}
    cerramiento(site,[-54.012,.052],[-30.687,-.165],reja)
    cerramiento(site,[-60.341,-9.518],[-54.012,.052],reja)
    cerramiento(site,[-47.094,-40.38],[-60.341,-9.518],reja)
  },82,323)
}
