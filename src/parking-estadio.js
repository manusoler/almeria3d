import { M, UP } from './mesh.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { paving,ribbon } from './suelo.js'

// Calle Acebo runs obliquely to the long parking aisles. Their southern
// segments are progressively shorter as they approach the fountain.
export const eastParking=[2700,43,-.082]
const asphalt=0xe6e5e3,white=0xf5f2e8,blue=0x1c5f9a
const roadEdge=[[-113,115],[-7,53],[-4,48],[-3,-159],[1,-167],[11,-165],[104,-96],
  [106,176],[102,185],[94,188],[82,186],[-67,135],[-113,119]]
const north=[[.26,16.18,-154.5],[16.18,32.33,-143.3],[32.33,52.21,-128.6],
  [52.21,70.2,-115.3],[70.2,86.11,-103.7],[86.11,102.38,-92.1]]
const south=[[-97,-80,109,119],[-80,-64,101,124],[-64,-48,92,129],[-48,-32,83.8,134.3],
  [-32,-16,75.2,139.5],[-16,0,66.1,144.8],[0,16.15,56,150.2],[16.15,32.59,56,155.7],
  [32.59,52.07,56.2,161.2],[52.07,70.21,56.2,167.6],[70.21,85.83,56.2,173.7],[85.83,102.31,56.2,179.6]]

function island(site,x,z,lamp,gap){
  const {m,tree,at,rng}=site
  if(!tree(x,z,lamp?'lamp':'tree',lamp?8.68:4.9+rng()*3.92,lamp?Math.PI*.5:0))return
  const w=Math.min(1.746,gap-14.44)
  at(x,z,0,()=>{
    m.box(0,-.101,0,w,.394,2.073,0xc0b8a7,M.plaster)
    m.floor(0,.101,0,w-.257,1.812,0x64513c,M.dirt)
    if(lamp)m.box(0,.217,0,.413,.382,.415,0x535f64,M.metal)
    else for(const s of [-1,1])m.ellipsoid(.045,.125,.721*s,.43,.183,.284,0x7d8c49,M.grass,5,3)
  })
}
function lane(site,left,right,from,to,key){
  const {bays}=site
  const n=Math.floor((to-from)/2.455)
  if(n<2)return
  const mid=(left+right)*.5,gap=right-left
  const pitch=Math.min((to-from)/n,2.525)
  const center=(from+to)*.5
  const start=center-n*pitch*.5
  const rate=mid<18?.223:mid>61?.09:.144
  for(let i=1;i<n;i+=4){
    const light=key%2===0 && (i+4*key)%20===5
    island(site,mid,start+i*pitch,light,gap)
  }
  for(const s of [-1,1]){
    bays(mid+s*(gap*.5-5.01),center,-s*Math.PI*.5,n,pitch,rate)
  }
}
function wayfinding(site,x,z,turn,number){
  const {m,prop,at,p,city}=site
  if(city.collision(...p(x,z),.51) || city.net.surface(...p(x,z),.43))return
  prop(x,z,.098,2.95)
  at(x,z,turn,()=>{
    m.post(0,-.31,0,2.98,.052,0xaab3b3,M.metal,6)
    m.box(0,2.486,.054,.966,.978,.088,white,M.metal)
    m.box(0,2.486,.104,.903,.912,.029,blue,M.metal)
    letters(m,'P',[0,2.51,.128],[1,0],.65,.727,white)
    m.box(0,1.774,.033,1.584,.39,.121,white,M.metal)
    letters(m,'ESTADIO  '+number,[0,1.766,.102],[1,0],1.454,.297,0x354351)
  })
}
function paintArrow(site,x,z,angle){
  const {m,at}=site
  at(x,z,angle,()=>{
    m.floor(0,.037,.532,.175,2.63,white,M.stripe)
    m.tri([-.556,.039,-.691],[.556,.039,-.691],[0,.039,-1.873],white,M.stripe,UP)
  })
}
function lot(site){
  paving(site,roadEdge,asphalt,M.road,-.076,8.5,[],3.62)
  ribbon(site,roadEdge,.185,0xe3dac4,M.plaster,-.075,true,.127)
  for(const [i,[a,b,v]] of north.entries()){
    for(const [low,high] of [[v,-90.46],[-85.95,-45.51],[-38.86,3.54],[7.34,51.25]]){
      lane(site,a,b,low,high,i)
    }
  }
  for(const [i,[a,b,v,end]] of south.entries())lane(site,a,b,v+2.35,end-1.144,i)
  for(const z of [-88.28,5.29]){
    ribbon(site,[[-1.88,z],[102.22,z]],2.244,0xdedacc,M.tile,.014)
    for(const x of [.21,16.18,32.355,52.14,70.18,86.1,102.21]){
      for(let j=-3;j<=3;j++)site.patch(x+.775*j,z,.378,2.249,white,M.stripe,.024)
    }
  }
  for(const [x,z,a,id] of [[100.71,188.4,1.682,1],[49.773,176.37,.378,2],[-61.878,136.41,.349,3],
    [4.67,-168.87,Math.PI,4],[-8.26,57.22,1.881,5]]){
    wayfinding(site,x,z,a,id)
  }
  for(const x of [0,16.145,32.44,52.16,70.12,86]){
    for(const z of [-62,-12.4,32.24,71.25,128.38]){
      paintArrow(site,x+1.171,z,0)
      paintArrow(site,x-1.171,z-5.52,Math.PI)
    }
  }
}
export function parkingEstadio(world){
  forecourt(world,eastParking,lot,211,846)
}
