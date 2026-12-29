import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { offset } from './math.js'
import { M, tint } from './mesh.js'
import { surface, walkLevel } from './suelo.js'
import { ejeVilches, vilches, vilchesLocal, cruceVilches } from './vilches-plan.js'

const gris=0x9f9e99,cal=0xf5eddb,acero=0x384343,beige=0xd6c6b5
function losas(site,u,v,w,d,nivel=.046){
  const {patch}=site
  patch(u,v,w,d,0xd7d1bd,M.paving,nivel,3.911)
  for(const s of [-1,1]){
    patch(u+s*(w/2-.312),v,.39,d,gris,M.paving,nivel+.008,2.117)
    patch(u+s*(w/2-.06),v,.117,d,cal,M.paving,nivel+.008,1.81)
  }
  surface(site,[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]],nivel)
}

function jardinera({m,h,rect,rng},u,v,d){
  const n=Math.ceil(d/1.76)
  for(let i=0;i<n;i++){
    const z=v+((i+.5)/n-.5)*d,y=h(u,z)
    m.box(u,y+.12,z,.863,.337,d/n,0x928879,M.granito)
    m.box(u,y+.298,z,.914,.081,d/n,beige,M.marble)
    const verde=i%2?0x4e6636:0x5d742c
    m.box(u,y+.505,z,.773,.445,d/n+.013,verde,M.grass)
    for(let k=0;k<4;k++){
      const x=u+(rng()-.5)*.212,b=z+((k+.5)/4-.5)*d/n
      m.ellipsoid(x,y+.714,b,.406,.194+rng()*.135,.343,tint(verde,.85+rng()*.373),M.grass,7,4)
    }
  }
  rect(u,v,.906,d,.974)
}

function rejilla({m,rect,at},u,v,largo){
  at(u,v,0,()=>{
    m.box(0,.334,0,1.193,1.055,largo,0xb97156,M.exposed)
    m.box(0,.893,0,1.345,.122,largo+.14,0xa69b8c,M.granito)
    m.box(0,.979,0,1.196,.073,largo,acero,M.metal)
    for(let i=0;i<17;i++)m.box(0,1.027,largo*(i-8)/17,1.204,.037,.044,0x83827d,M.metal)
    for(const s of [-1,1])m.box(.601*s,.596,0,.026,.419,largo-.435,0x3e4543,M.rejilla)
  })
  rect(u,v,1.348,largo+.14,1.038)
}

// Salidas a la superficie. La parte visible de los accesos es de
// ladrillo con paños de vidrio ahumado y una banda azul en el testero.
function acceso({m,at,rect},u,v,s){
  at(u,v,s<0?Math.PI:0,()=>{
    m.box(0,1.317,-.811,1.785,3.031,1.78,0xb47459,M.exposed)
    m.box(0,1.372,.791,1.759,2.834,1.541,0x496477,M.window)
    for(const k of [-1,1]){
      for(const z of [.054,.784,1.578])m.box(.891*k,1.419,z,.081,2.891,.086,acero,M.metal)
      m.box(.371*k,1.111,1.596,.708,2.086,.081,0x436575,M.glass)
      m.box(.055*k,1.136,1.634,.056,2.252,.054,cal,M.metal)
      m.box(0,2.548,k*1.692,1.823,.539,.256,0x155b95,M.metal)
      letters(m,'P  VILCHES',[0,2.547,k*1.837],[k,0],1.554,.269,cal)
    }
    m.box(0,2.92,-.041,2.055,.173,3.647,0xb7b9b3,M.metal)
    m.box(0,3.035,-.041,1.786,.069,3.387,gris,M.metal)
  })
  rect(u,v,1.862,3.579,3.075)
}

function farola({m,at,prop},u,v,s){
  at(u,v,0,()=>{
    m.post(0,0,0,5.63,.068,acero,M.metal,9)
    m.post(0,0,0,.754,.101,acero,M.metal,10)
    m.tube([0,5.393,0],[s*.793,5.278,0],.047,.047,acero,M.metal,7)
    m.tube([0,5.061,0],[s*.63,5.292,0],.033,.033,acero,M.metal,7)
    m.post(s*.814,5.072,0,.214,.043,acero,M.metal,8)
    m.post(s*.814,4.984,0,.116,.281,acero,M.metal,13)
    m.post(s*.814,4.957,0,.036,.213,0xffedb5,M.lamp,13)
  })
  prop(u,v,.103,5.6)
}

function descanso(city,p,giro,face){
  const seat=city.prop('bench',...p,giro,.462,.965)
  seat.y=walkLevel(city,...p)
  seat.neighbourhood='Plaza de Toros'
  seat.finish={family:'forja',paint:0x485352}
  return {seat,access:offset(p,0,-1.14,giro),face}
}

export function* andenVilches(world){
  const {city}=world
  if(!city.survey){
    forecourt(world,[...vilchesLocal(34,0),cruceVilches[2]+Math.PI/2],site=>{
      losas(site,5.763,0,2.944,42.364)
      losas(site,-5.529,6,2.684,28.781)
    },24,164)
    return descanso(city,vilchesLocal(37.05,6.615),cruceVilches[2],vilchesLocal(30,-7.3))
  }
  // Tramos independientes para mantener el coste de la acera, los
  // setos y las luminarias acotado al trozo que entra en cámara.
  for(const [a,b,setos,luces,cajas,salida] of [
    [-73.191,-25,[[1,-64,10],[-1,-57,8],[1,-39,6]],[-70,-46,-29],[[1,-50]],[-1,-32]],
    [-25,21,[[-1,-21,5],[1,-6,9],[-1,4,8]],[2,17],[[-1,-13]],null],
    [21,47.664,[[1,32,14],[-1,36,9]],[22,41],[[1,45]],[-1,25]],
    // El enlace de Quintana cruza por aquí entre las dos calzadas.
    [54.832,63,[[1,57.43,3.338]],[],[],null],
    [63,105.45,[[1,73,9],[-1,79,10],[1,96,10]],[81,103],[[-1,96]],[-1,67]]
  ]){
    const c=(a+b)/2
    forecourt(world,[...vilches(0,c),ejeVilches[2]],site=>{
      losas(site,0,0,5.786,b-a)
      for(const [s,v,largo] of setos)jardinera(site,s*2.176,v-c,largo)
      for(const [s,v] of cajas)rejilla(site,s*2.013,v-c,3.588)
      if(salida)acceso(site,salida[0]*1.851,salida[1]-c,salida[0])
      for(const [u,v] of [[-1.998,-49.32],[-1.987,-38.49],[2.013,-27.48],[1.999,7.974],[-1.992,10.365],[1.989,84.483]]){
        if(v<a || v>b)continue
        site.patch(u,v-c,.914,.932,0x775d46,M.dirt,.062,1.2)
        site.tree(u,v-c,v===-38.49?'palm':'tree',v===-38.49?7.617:5.258)
      }
      for(const v of luces)farola(site,2.663,v-c,-1)
    },(b-a)/2+4,188)
    yield
  }
  // Acera ancha entre Emilio Berruezo y Quintana. Las baldosas llegan
  // hasta el quiebro del portal del número 11.
  forecourt(world,[...vilches(-13.15,27),ejeVilches[2]],site=>{
    losas(site,0,0,5.345,42.09)
    for(const z of [-17,-5.15,7.728,18.13]){
      site.patch(-1.812,z,.98,1.046,0x746a59,M.dirt,.062,1.2)
      site.tree(-1.812,z,'tree',5.884)
    }
  },26,148)
  return descanso(city,vilches(1.958,13.292),ejeVilches[2]-Math.PI/2,vilches(-17.48,-9.558))
}
