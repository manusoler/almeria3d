import { M, UP } from './mesh.js'
import { offset } from './math.js'
import { forecourt } from './forecourt.js'
import { arabeOrigen } from './levante-agua.js'
import { libre } from './levante-arquitectura.js'
import { arcilla, cal, crema, naranjo, panel, verde } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const base=.187,paso=.801,subida=.342,filas=6,inicio=4.874,exterior=inicio+paso*filas
const mitad=Math.PI*.5,cortes=[-mitad,-.826,-.614,-.119,.119,.614,.826,mitad]
const pt=(a,d,y)=>[Math.sin(a)*d,y,Math.cos(a)*d]

// Tres pasillos radiales tienen dos huellas por cada banco de piedra.
function gradas(site){
  const {m,p,a,y,city,tree,rect}=site
  for(let i=0;i<cortes.length-1;i++){
    const left=cortes[i],right=cortes[i+1],escalera=i%2===1
    const n=escalera?2:6,mult=escalera?2:1,depth=paso/mult,rise=subida/mult
    for(let k=0;k<n;k++){
      const l=left+(right-left)*k/n,r=left+(right-left)*(k+1)/n
      for(let j=0;j<filas*mult;j++){
        const d=inicio+j*depth,t=base+(j+1)*rise
        m.quad(pt(l,d,t),pt(l,d+depth,t),pt(r,d+depth,t),pt(r,d,t),
          escalera?arcilla:(j+k)%3?crema:0xf0d4ad,M.marble,[0,0,d*(r-l)/1.795,depth/1.795],UP)
        m.quad(pt(l,d,t-rise),pt(l,d,t),pt(r,d,t),pt(r,d,t-rise),
          escalera?0xa05d37:0xce935b,M.ashlar)
        if(escalera && j%2===0){
          for(const [angle,edge] of [[l,k===0],[r,k===n-1]])if(edge){
            m.quad(pt(angle,d,t),pt(angle,d,t+rise),pt(angle,d+depth,t+rise),pt(angle,d+depth,t),arcilla,M.plaster)
          }
        }
        if(i===0 && k===0 || i===6 && k===n-1){
          const angle=i===0?l:r
          m.quad(pt(angle,d,-.526),pt(angle,d,t),pt(angle,d+depth,t),pt(angle,d+depth,-.526),0xd6ac7d,M.ashlar)
        }
      }
      const top=base+filas*subida
      m.quad(pt(l,exterior,-.537),pt(l,exterior,top),pt(r,exterior,top),pt(r,exterior,-.537),0xd8b28a,M.ashlar)
      for(const h of [.481,.978])m.tube(pt(l,exterior,top+h),pt(r,exterior,top+h),.044,.044,verde,M.metal,6,false)
      m.tube(pt(l,exterior,top),pt(l,exterior,top+1.068),.054,.054,verde,M.metal,6)
      const mid=(l+r)/2
      rect(Math.sin(mid)*exterior,Math.cos(mid)*exterior,(r-l)*exterior+.029,.117,top+1.053,-mid)
    }
  }
  for(const s of [-1,1]){
    rect(s*(inicio+exterior)*.5,.04,exterior-inicio,.173,base+filas*subida)
    tree(s*10.331,4.466,'cypress',7.336)
    naranjo(site,s*8.179,8.468)
    naranjo(site,s*4.055,11.115)
    tree(s*7.875,-1.067,'palm',6.72)
  }
  city.addStep(...p(0,exterior/2),2*exterior,exterior,a,y,(u,w)=>{
    const v=w+exterior/2,d=Math.hypot(u,v)
    if(d>exterior)return null
    if(d<inicio)return base
    const t=Math.atan2(Math.abs(u),v),mult=t<.119 || t>.614 && t<.826?2:1
    return base+subida*Math.ceil((d-inicio)*mult/paso)/mult
  })
}

function escena(site){
  const {m,p,city,a,y,h}=site
  // La pendiente de la orquesta desaparece justo antes del mosaico.
  const level=(u,v)=>base+(h(u,v)-base-.036)*(-v/2.034)
  const q=(u,v)=>[u,level(u,v),v]
  const n=56
  for(let i=0;i<n;i++){
    const l=i*Math.PI/n-mitad,r=(i+1)*Math.PI/n-mitad
    m.tri([0,base,0],pt(l,inicio+.069,base),pt(r,inicio+.069,base),crema,M.marble,UP)
    m.quad(pt(l,4.189,base+.011),pt(l,4.371,base+.011),pt(r,4.371,base+.011),pt(r,4.189,base+.011),verde,M.porcelain,undefined,UP)
    if(i%2)continue
    for(const angle of [l,l+Math.PI]){
      const b=angle+Math.PI/n
      const t=(a,d)=>{const [x,y,z]=pt(a,d,base+.024);return [x,y,z+2.128]}
      m.tri(t(angle,.617),t(b,1.63),t(b+Math.PI/n,.617),i%4?verde:arcilla,M.porcelain,UP)
      m.tri(t(angle,.577),t(b+Math.PI/n,.577),t(b,0),0xe8a543,M.porcelain,UP)
    }
  }
  for(let i=0;i<8;i++){
    const l=inicio*(i/4-1),r=l+inicio/4
    m.quad(q(l,0),q(r,0),q(r,-2.034),q(l,-2.034),crema,M.marble,undefined,UP)
  }
  city.addStep(...p(0,-1.017),inicio*2,2.035,a,y,(u,v)=>level(u,v-1.017))
}

export function anfiteatro(world){
  const {city}=world,origen=arabeOrigen(-53.673,-1.5)
  if(!libre(city,...offset(origen,0,4.896,origen[2]),19.551,9.829,origen[2]))return
  const {p}=forecourt(world,origen,s=>{
    escena(s)
    gradas(s)
    panel(s,-8.332,-1.96,Math.PI,'EL BOTICARIO','ANFITEATRO')
  },17,298)
  vistaBarrio(city,'La Cañada',{key:'Anfiteatro',description:'Anfiteatro de El Boticario',
    access:p(2.328,-5.813),face:p(0,3.719),pitch:.045,hour:10.47})
}
