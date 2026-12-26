import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, surface } from './suelo.js'
import { ellipse } from './estadio-piel.js'
import { venueGate } from './parking-gates.js'

export const stadiumSite=[2545,-4,.055]
const ivory=0xf2eee3,cream=0xe7d8b8,slate=0x6a6b63,steel=0x969da0
const path=[[-166.7,1.3],[-154.6,-22],[-126.6,-79.2],[-121,-109.4],[-101.2,-135.97],[-31.4,-163.84],
  [5.5,-164.4],[67.84,-125.6],[111.4,-99.2],[132.4,-49.1],[138.23,-4.2],[133.41,12.3],
  [137.1,62.4],[90.84,101.4],[39.96,136.7],[29.21,151.8],[-46.1,152.26],[-66.13,158.7],
  [-110.78,46.6],[-125.34,25.9],[-159.56,20.7],[-181.24,25.19],[-202,26.8]]
const outline=[[-162.1,-3.7],[-122.63,-79.2],[-118.2,-109.11],[-100.3,-134.04],[-32,-161.67],
  [4.94,-162.17],[100.7,-102.3],[130.1,-55.97],[126.3,70.99],[88.38,104.29],
  [37.46,139.67],[-64.01,155.76],[-110.16,46.56],[-124.36,26.531],[-159.94,20.94],[-183.92,27.73]]
// La explanada deja su hueco al aparcamiento. Dos suelos casi a la
// misma altura se atravesaban en las pendientes.
const court=[[-155.2,-13.43],[-141.8,-21.59],[-98.8,-22.38],[-94.8,-13.8],[-95.16,14.22],[-116.26,13.87],[-143.48,5.02]]
const gardens=[
  [[-143,-25],[-130.1,-58.56],[-92.39,-52.11],[-99.19,-27.32]],
  [[-117.8,-73.8],[-79.49,-65.46],[-82.94,-59.81],[-99.73,-61.48]],
  [[-111.4,-107.4],[-77.31,-89.07],[-83.73,-71.24],[-116.26,-79.94]],
  [[-99.12,-129.3],[-47.6,-119.55],[-66.37,-97.83]],
  [[-72.8,-132.3],[-26.04,-152.34],[9.4,-151.06],[37.11,-134.59],[14.78,-137.4],[-32.87,-134.191]],
  [[85.57,-85.35],[98.6,-90.46],[119.08,-51.18],[118.7,-41.41]],
  [[87.2,86.77],[95.48,71.62],[116.24,66.84],[108.62,74.62]],
  [[-57.63,113.1],[-45.7,120.46],[-5.65,129.36],[-18.98,143.32]],
  [[-91.24,77.32],[-78.26,78.39],[-71.36,96.03],[-25.94,143.72],[-46.13,146.18]],
  [[-110.46,19.1],[-101.99,17.26],[-94.02,25.5],[-88.03,39.6],[-98.54,39.66],[-114.5,26.07]]
]
function slabs(site){
  const gap=Array.from({length:64},(_,i)=>ellipse(1.5*i,.948))
  paving(site,path,cream,M.tile,-.068,5.25,[gap,court],2.96)
  surface(site,path,-.068,[gap,court])
  ribbon(site,outline,1.033,slate,M.tile,-.043)
  for(const area of gardens){
    paving(site,area,0x899852,M.grass,-.036,2.1,[],2.137)
    ribbon(site,area,.175,0xafa599,M.plaster,-.072,true,.118)
  }
  paving(site,[[91.16,-70.36],[119.56,-39.81],[117.97,61.53],[83.46,78.81],[92.81,30.52],[94.19,-26.44]],0xc9c6bc,M.tile,-.046)
  for(const x of [104.42,113.133])for(let i=0;i<11;i++){
    const v=-32.124+8.091*i
    if(Math.abs(v)<7)continue
    if(site.tree(x,v,'tree',4.153+site.rng()*1.752)){
      site.patch(x,v,1.811,1.812,0x817656,M.dirt,.005)
    }
  }
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const v=side*(11.7+14.54*i)
    site.tree(98.74,v,'lamp',9.821,-Math.PI*.5)
    site.tree(121.81,v,'bench',.84,Math.PI*.5)
  }
  for(let i=0;i<8;i++){
    const x=-96.27+4.77*i,v=77.96+9.537*i
    site.tree(x,v,'palm',6.73+site.rng()*2.58)
    if(i%2===1)site.tree(x-2.37,v,'lamp',6.25)
  }
  for(const [x,v] of [[-45.5,124.4],[-39.5,127.6],[-31.2,130.3],[-24.4,132.8],[34.5,126.6]])site.tree(x,v,'tree',5.81)
}

// Paired, curved lighting columns along the access to Tribuna.
function yLamp(site,u,v,turn){
  const {m,p,at,prop,city}=site
  if(city.collision(...p(u,v),.58) || city.net.surface(...p(u,v),.35))return
  prop(u,v,.149,12.56)
  at(u,v,turn,()=>{
    m.post(0,-.32,0,.808,.225,steel,M.metal,9,.163)
    m.post(0,.438,0,5.134,.124,steel,M.metal,9,.086)
    for(const s of [-1,1]){
      const arm=t=>[s*(.038+3.83*t*t),5.487+6.334*t+1.512*t*(1-t),0]
      for(let j=0;j<10;j++)m.tube(arm(j/10),arm((j+1)/10),.09-j*.005,.085-j*.005,steel,M.metal,6,false)
      m.at(pose(...arm(1),0,0,s*.227),()=>{
        m.ellipsoid(.149*s,0,0,.479,.118,.217,0x636b71,M.metal,9,4)
        m.ellipsoid(.177*s,-.067,0,.354,.085,.174,ivory,M.lamp,8,4)
      })
    }
  })
}
function parking(site){
  paving(site,court,0xd8d6ca,M.tile,-.036,3.8,[],1.842)
  surface(site,court,-.036)
  // Two short, slightly oblique rows. A continuous opening from the
  // barrier to the tunnel leaves room to cross on foot or drive through.
  const {m,bays,tree}=site
  bays(-126.51,-13.18,-.088,7,2.687,.73)
  bays(-104.85,-14.53,-.093,5,2.633,.76)
  bays(-109.97,9.475,.18,7,2.712,.8)
  bays(-130.92,7.52,.184,5,2.645,.75)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const v=s*(6.71+i*4.148)
      site.at(-93.76,v,0,()=>{
        m.post(0,-.155,0,1.164,.109,0x646862,M.metal,9)
        m.post(0,.882,0,.096,.116,0xeee8d7,M.stripe,9)
      })
      site.prop(-93.76,v,.121,1.069)
    }
    for(let i=0;i<3;i++)yLamp(site,-101.67-i*18.72,s>0?6.63+i*.94:-7.353-i*3.23,.195*s)
    for(let i=0;i<3;i++){
      const x=-107.89+3.35*i,v=s*(28.93+4.761*i)
      tree(x,v,i===0?'tree':'palm',6.16+i*.422)
    }
  }
}
function guard(site){
  const {m,at,rect}=site
  const u=-163.504,v=-29.862,a=.474
  rect(u,v,4.527,17.053,3.51,a)
  at(u,v,a,()=>{
    m.box(0,1.481,0,4.56,4.133,17.24,ivory,M.plaster)
    m.box(0,.28,0,4.661,1.575,17.361,0x7f8582,M.plaster)
    m.box(0,3.574,0,4.784,.219,17.423,0xcacbc1,M.metal)
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const z=5.1-5.34*i
        m.box(s*2.293,1.919,z,.144,1.623,2.792,0x4e6066,M.glass)
        m.box(s*2.374,1.119,z,.179,.102,2.949,ivory,M.marble)
        for(let k=-4;k<=4;k++)m.box(s*2.386,1.91,z+.298*k,.043,1.578,.043,0xc3c6b8,M.metal)
      }
    }
    m.box(0,1.452,8.678,3.845,2.828,.133,0x344653,M.glass)
    m.box(0,1.408,8.758,.095,2.82,.122,steel,M.metal)
    m.box(0,2.881,9.251,5.253,.187,1.79,0xd2d3cc,M.metal)
    letters(m,'TRIBUNA',[0,3.254,8.671],[1,0],3.625,.559,steel)
    m.box(0,3.978,-1,1.613,.726,1.315,0xd1d3d4,M.metal)
  })
}
export function entryPlaza(world){
  forecourt(world,stadiumSite,site=>{
    slabs(site)
    parking(site)
    guard(site)
  },218,978)
  venueGate(world,2389.72,-23.76,1.787295)
}
