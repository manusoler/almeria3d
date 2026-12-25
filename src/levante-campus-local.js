import { bounds, offset } from './math.js'
import { M } from './mesh.js'
import { forecourt } from './forecourt.js'
import { settleGarden, surface } from './suelo.js'
import { libre } from './levante-arquitectura.js'
import { mata, naranjo } from './levante-jardin.js'

// Los dos edificios siguen la cuadrícula del campus local. Entre la
// escalinata y el pabellón queda una calle peatonal de unos diez metros.
const giro=-.0675,cite=[5496,1007,giro],phn=[5508,1061,giro]
export const jardinSal=[5507,1097,giro]
const punto=(o,u,v)=>offset(o,u,v,giro)

function cuerpo(city,o,planta,height,bajo){
  const points=planta.map(([u,v])=>punto(o,u,v))
  const b={points,height,levels:2,type:'school'}
  if(bajo){
    b.minHeight=bajo.height
    b.datum=[bajo.cx,bajo.cz]
    b.part=true
    bajo.plinth=true
  }
  city.addBuilding(b,bounds(points))
  return city.buildings.at(-1)
}

export function cientificoLocal(city){
  if(!libre(city,...punto(cite,-2,-9),74,51,giro))return
  // El cuerpo alto deja terrazas sobre los dos laterales del basamento.
  const base=cuerpo(city,cite,[[-34.9,0],[34.9,0],[34.9,-22],[11.3,-22],[12.1,-25.8],
    [-3.2,-28.9],[-5.4,-21.1],[-13,-21.4],[-13,-32.8],[-34.9,-32.8]],10.055)
  const alto=cuerpo(city,cite,[[18.2,-12.8],[9.6,-14.6],[11.8,-25.6],[-.9,-28.3],[-3.1,-17.3],
    [-6.5,-17.9],[-6.2,-20.1],[-10.5,-20.8],[-10.9,-18.9],[-18.4,-20.5],[-18.4,-18.6],
    [-11.2,-17.1],[-12.1,-11.7],[-7.7,-10.9],[-6.8,-16.2],[-3.5,-15.5],[-6,-2.6],[6.6,-.1],
    [9.3,-12.9],[18.2,-11],[17.9,-1.9],[34.8,-1.3],[34.6,-19.6],[18.5,-20.2]],19.563,base)
  return [base,alto]
}

export function pabellonLocal(city){
  if(!libre(city,...punto(phn,-5,-5),36,68,giro))return
  return cuerpo(city,phn,[[8.835,0],[8.835,-36.82],[-8.835,-36.82],[-8.835,0]],7.51)
}

// Una calle de palmeras bordea el pabellón. Quedan libres el encuentro
// con el jardín volcánico y el paso transversal hacia las salinas.
export function paseoCampus(world){
  const {city}=world,desde=city.streetProps.length
  forecourt(world,phn,site=>{
    const {m,a,on,p,tree,rng}=site
    const alcorque=(u,v,tipo)=>{
      if(!libre(city,...p(u,v),2.833,2.833,a))return
      site.patch(u,v,2.548,2.548,0xbca17b,M.dirt,-.048)
      surface(site,[[u-1.274,v-1.274],[u+1.274,v-1.274],[u+1.274,v+1.274],[u-1.274,v+1.274]],-.048)
      if(tipo==='palm')tree(u,v,tipo,7.281+rng()*2.741)
      else naranjo(site,u,v,1.128)
      for(let j=0;j<7;j++){
        const x=u+Math.sin(j*.898)*.895,z=v+Math.cos(j*.898)*.895
        mata(m,...on(x,z,-.022),.286+rng()*.164,j%3?0xffe6a1:0xd25961,rng)
      }
    }
    for(let i=0;i<5;i++){
      const z=-32.31+i*7.283
      alcorque(-14.683,z,'palm')
      alcorque(13.811,z,'tree')
      if(i%2!==0)tree(-14.683,z+3.625,'bench',.851,Math.PI*.5)
    }
    for(let i=0;i<7;i++){
      const x=-35.661+i*9.564
      if(i!==4)alcorque(x,44.573,i%3?'tree':'palm')
    }
    for(const z of [-2.156,6.45,17.963,25.322])alcorque(-26.433,z,'palm')
    for(const z of [1.341,13.145,23.427])alcorque(14.866,z,'tree')
  },64,242)
  settleGarden(city,desde)
}
