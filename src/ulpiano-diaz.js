import { forecourt } from './forecourt.js'
import { mercado } from './mercado-central.js'
import { M } from './mesh.js'
import { piedraPaseo } from './paseo.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const granito=0xb9c9d7,acero=0x5e6566,teja=0xd19a81
const nivel=.028

function pavimento(site){
  // Los cuatro paños comparten borde con el suelo interior. La diagonal
  // de levante deja a la vista la rampa y la calle de servicio de García Alix.
  const suelo=(p,color=granito)=>{
    paving(site,p,color,M.tile,nivel,3.737,[],1.275)
    surface(site,p,nivel)
  }
  suelo([[-43.99,-27.107],[-5.117,-27.107],[-5.117,-54.817],[3.99,-46.176],[3.99,-27.107],
    [28.569,-27.107],[35.671,-21.034],[35.671,-19.303],[-43.99,-19.303]])
  suelo([[35.671,-21.034],[41.078,-16.378],[44.34,-15.149],[43.682,-6.451],[45.89,24.466],
    [45.89,27.977],[35.671,27.977]])
  suelo([[35.671,19.303],[35.671,27.977],[4.651,28.456],[4.651,35.676],[-5.17,35.676],
    [-5.17,26.313],[-43.99,26.313],[-43.99,19.303]])
  suelo([[-43.99,-19.303],[-35.671,-19.303],[-35.671,19.303],[-43.99,19.303]])
  // Aguilar de Campoo prolonga los adoquines del Paseo de Almería.
  // El despiece anterior queda en el anillo y en Martínez de Castro.
  suelo([[-78.706,-5.074],[-43.99,-5.074],[-43.99,3.577],[-78.706,3.577]],piedraPaseo)
}

function maceton({m,p,city,a,at},x,z){
  const pos=p(x,z)
  if(city.collision(...pos,.841))return
  const arbol=city.prop('tree',...pos,a,.631,3.211)
  arbol.copa='naranjo'
  arbol.y=city.land.base(...pos)+.641
  arbol.anchoCopa=1.179
  at(x,z,0,()=>{
    m.loft([[.011,.388,.388],[.37,.544,.544],[.813,.64,.64],[.931,.611,.611],[.947,.55,.55]],0x625e57,M.metal,16)
    m.post(0,.847,0,.068,.57,0x684a39,M.dirt,16)
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,u=Math.cos(a)*.447,v=Math.sin(a)*.447
      m.ellipsoid(u,.937,v,.196,.134,.196,i%2?0x616d35:0x3f6931,M.grass,6,3)
      m.ellipsoid(u,1.052,v,.098,.064,.094,i%3?0xcb4631:0xffe6cc,M.plaster,5,3)
    }
  })
}

function entorno(site){
  const {patch,at,city,p,m,a}=site
  // Canales y bandas de granito en las dos entradas del anillo.
  for(const s of [-1,1]){
    patch(-61.028,-.713+s*2.612,33.94,.271,0xd7b5a5,M.marble,nivel+.013)
    patch(-61.028,-.713+s*2.612,33.94,.064,acero,M.metal,nivel+.03)
    patch(-.418+s*2.236,-35.233,.372,20.697,teja,M.marble,nivel+.017)
    patch(-.418+s*2.236,-35.233,.077,20.697,acero,M.metal,nivel+.031)
    maceton(site,-41.421,s*5.647)
    maceton(site,-37.608,s*8.157)
    for(const x of [-23.583,21.866]){
      const pos=p(x,s*20.757)
      if(!city.collision(...pos,1.261)){
        const banco=city.prop('bench',...pos,a+(s===1?0:Math.PI),.461,.936)
        banco.finish={family:'forja',paint:0x374846}
        banco.y=city.land.base(...pos)+nivel
      }
    }
    for(const x of [-15.749,12.735])at(x,s*19.894,0,()=>{
      m.box(0,4.413,0,.483,.192,.653,acero,M.metal)
      m.box(0,4.342,.17*s,.42,.118,.322,0xffedc4,M.lamp)
      city.fixture(p(x,s*20.401),city.land.base(...p(x,s*19.894))+4.31,.61)
    })
  }
}

export function* ulpianoDiaz(world){
  const {city}=world
  if(!city.halls.some(h=>h.name==='Mercado Central' && h.floor!=null))return
  forecourt(world,mercado,pavimento,83,292)
  yield
  const {p}=forecourt(world,mercado,entorno,82,226)
  vistaBarrio(city,'Centro',{key:'AguilarCampoo',description:'Aguilar de Campoo · Casa de Pedro Plaza',
    aliases:['Casa de Pedro Plaza','Guillermo Langle','Aguilar de Campoo 1'],
    access:p(-80.731,-.132),face:p(-72.216,-4.988),carAccess:[3.76,-184.18],pitch:-.439,hour:13.392})
  vistaBarrio(city,'Centro',{key:'NaveMercado',description:'Mercado Central · Entre los puestos',
    access:p(-29.658,.181),face:p(21.333,0),carAccess:[211.14,-104.54],pitch:-.141,hour:11.625})
  yield
}
