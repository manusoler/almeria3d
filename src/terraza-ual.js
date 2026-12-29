import { chalk, glazing, grey, nameplate } from './academic.js'
import { forecourt } from './forecourt.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { mesaCalle } from './terrazas-centro.js'
import { orangeTree } from './ual-central.js'
import { vela } from './ual-sur.js'

// En el plano local el patio cabe entre el Edificio Central y la hilera
// de palmeras. Quedan dos caminos libres entre los naranjos y los bancos.
function patioLocal(site){
  const {m,city,p,y,a,h,prop,patch,soffit,rect}=site
  patch(0,14.74,46.7,29.476,0xe3cead,M.tile,.018)
  city.addStep(...p(0,14.74),46.7,29.476,a,y+.018,(u,v)=>h(u,v+14.74))
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const u=-17.166+i*4.974,v=11.173+j*4.64
    if(city.collision(...p(u,v),1.821))continue
    site.at(u,v,0,()=>{
      m.box(0,.026,0,1.48,.152,1.48,0xb4a386,M.plaster)
      m.floor(0,.106,0,1.28,1.28,0x725335,M.dirt)
      orangeTree(m,82+i*37+j)
    })
    prop(u,v,.153,2.61)
  }
  m.box(20.165,1.681,-.683,6.21,3.556,1.366,chalk,M.plaster)
  rect(15.27,-.621,15.73,1.39,3.581)
  m.at(pose(15.27,0,.065),()=>glazing(m,15.73,3.473,10,-.1,grey,0x30424c,true))
  for(let i=0;i<6;i++){
    const u=7.324+3.173*i
    m.post(u,-.33,4.125,3.92,.109,0x7d7a70,M.metal,9)
    prop(u,4.125,.121,3.678)
  }
  m.box(15.27,3.588,2.373,16.371,.296,4.866,chalk,M.metal)
  soffit(15.27,2.337,16.37,4.633,3.38)
}

function techo(m){
  const azul=0x1b6383
  m.box(15.27,3.42,2.24,16.18,.093,4.446,azul,M.metal)
  for(let j=0;j<5;j++){
    const x=8.91+j*3.173
    m.box(x,3.356,2.24,.074,.054,4.438,0xafcfde,M.metal)
    for(const z of [1.357,3.305]){
      m.post(x,2.872,z,.496,.013,0x383c46,M.metal,5)
      m.post(x,2.823,z,.089,.198,0xddb06a,M.metal,11,.078)
      m.post(x,2.785,z,.04,.176,0xffedb5,M.lamp,12)
    }
  }
  m.box(15.27,3.277,4.613,16.424,.873,.239,0x143965,M.metal)
  nameplate(m,'CAFÉ ENTRE NARANJOS',15.27,3.283,4.748,10.43,.574,chalk)
  for(const u of [8.894,21.646]){
    m.ellipsoid(u,3.23,4.753,.226,.223,.035,0xf68722,M.plaster,12,6)
    m.ellipsoid(u+.082,3.478,4.769,.115,.06,.02,0x9aca63,M.plaster,8,4)
  }
}

function velasLocales(world){
  forecourt(world,[5426,1302.517,-.077],site=>{
    const juntas=[[[5.125,1.441],[5.3,6.874]],[[10.481,2.597],[10.423,6.37]],[[16.521,2.472],[16.874,6.15]]]
    for(let i=0;i<2;i++)vela(site,juntas[i],juntas[i+1],i)
    site.patch(11.021,4.217,12.532,5.571,0xe9d2b6,M.paving,.02)
  },19,318)
}

export function terrazaUAL(world,origen){
  const real=world.city.survey
  if(!real)velasLocales(world)
  let seat
  forecourt(world,origen,site=>{
    if(!real)patioLocal(site)
    techo(site.m)
    for(const [i,u] of [8.944,13.087,17.886,21.492].entries()){
      const silla=mesaCalle(site,u,2.124,0,i===1?0:1+2*i,null,chalk,.052)
      if(silla)seat=silla
    }
  },real?29:46,377)
  return seat
}
