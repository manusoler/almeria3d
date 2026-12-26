import { M } from './mesh.js'
import { pose } from './math.js'
import { paving, ribbon, surface } from './suelo.js'
import { forecourt } from './forecourt.js'
import { promenade } from './paseantes.js'

const sand=0xe6d4b8,slate=0x5d6656,silver=0x969b9a,shell=0xd4cfc5
const grass=0xa9a969,olive=0x69763f,magnesium=0x4b575a

function bed(site,points,color=grass){
  paving(site,points,color,M.grass,-.026,3,[],1.944)
  ribbon(site,points,.254,0xb2ab98,M.plaster,-.075,true,.139)
}

function lighting(site,u,v,turn=0){
  const {m,p,prop,at,city}=site,xz=p(u,v)
  if(city.collision(...xz,.45)||city.net.surface(...xz,.324))return
  prop(u,v,.135,14.119)
  at(u,v,turn,()=>{
    m.post(0,-.335,0,1.3,.178,magnesium,M.metal,9,.126)
    m.post(0,.841,0,13.491,.126,magnesium,M.metal,8,.089)
    for(let i=0;i<6;i++){
      const sign=i%2?1:-1,y=7.95+i*1.065
      m.tube([0,y,0],[.57*sign,y+.337,0],.046,.043,magnesium,M.metal,6)
      m.at(pose(sign*.612,y+.371,0,sign*.91,0,.81*sign),()=>{
        m.box(0,0,0,.639,.202,.328,magnesium,M.metal)
        m.box(0,-.111,0,.568,.061,.284,0xfff0d7,M.lamp)
      })
    }
  })
}
function palaceWalk(site){
  const {city,tree,rng,p,a}=site
  const outline=[[-68.24,-84.69],[-59.79,-96.39],[41.72,-98.23],[63.33,-102.72],[65,71],
    [54.51,113.56],[26.24,119.44],[-52.42,129.54],[-63.98,123.86],[-68.61,112.28]]
  const footprint=[[-37,-57.42],[37,-57.42],[37,58.4],[-37,58.4]]
  paving(site,outline,0xd1c9bd,M.tile,-.068,3.8,[footprint],2.119)
  surface(site,outline,-.068,[footprint])
  for(const s of [-1,1]){
    ribbon(site,[[s*46.191,-65.121],[s*46.191,66.563]],.369,silver,M.tile,-.046)
    ribbon(site,[[-44.95,s*65.755],[44.395,s*65.755]],.382,silver,M.tile,-.046)
  }
  // Principal approach, paved centre line and the two side paths.
  const entrada=[[-13.112,59],[13.2,59],[13.17,121.44],[-13.102,125.447]]
  paving(site,entrada,0xeacca1,M.tile,-.031,5.812,[],1.831)
  surface(site,entrada,-.031)
  for(const u of [-12.183,12.188]){
    ribbon(site,[[u,60.9],[u,123-u*.152]],.292,0xb9a382,M.tile,-.018)
    lighting(site,u,77.382)
    lighting(site,u,109.49)
    tree(u+Math.sign(u)*2.093,92.64,'bench',.74,Math.sign(u)*Math.PI*.5)
  }
  for(const v of [64.729,86.374,108.02]){
    ribbon(site,[[-13.113,v],[13.196,v]],.184,0xc0ad8e,M.tile,-.014)
  }
  const front=[[-59.54,16.3],[-46.51,16.3],[-46.51,68.86],[-13.082,68.86],[-13.082,125.433],[-54.9,129.43],[-59.54,124.47]]
  bed(site,front)
  bed(site,[[13.2,68.96],[19.71,68.96],[19.71,120.643],[13.2,121.52]],0x818749)
  bed(site,[[28.627,68.941],[52.23,68.941],[52.23,114.24],[28.627,119.374]])
  bed(site,[[-59.177,-13.351],[-59.177,-42.791],[-46.552,-42.791],[-46.552,-13.351]],olive)
  for(const v of [-40.21,-33.5,-26.91,-20.71,-14.53,16.446,24.231,31.139,38.116,44.683,51.229,58.014,65.21]){
    tree(-50.396+rng()*1.97,v,'tree',6.941+1.564*rng())
  }
  for(let i=0;i<8;i++){
    const u=-55+i*5.464
    tree(u,73.068+(i%2?.17:1.591),'tree',6.117+2.831*rng())
    tree(u,121.84+(i%2?1.664:0),'tree',5.723+1.441*rng())
    if(i>1 && i<7)tree(u,92.556+rng()*15.336,'tree',3.529+rng())
    tree(-64.09,26.876+i*12.638,'tree',7.23+rng())
  }
  for(let i=0;i<8;i++){
    const v=73.73+i*5.53
    for(const u of [16.925,31.638])tree(u,v,'tree',5.824+rng()*1.827)
    tree(50.054,v,'cypress',5.07+1.86*rng())
    if(i%3===0)tree(28.183,v,'bench',.918,Math.PI*.5)
  }
  // Narrow paved passage between the east wall and the changing rooms.
  for(const o of [48.861,55.385]){
    const bedline=[[o-1.715,-59.548],[o+1.724,-59.548],[o+1.618,51.917],[o-1.68,51.763]]
    bed(site,bedline,olive)
    for(let i=0;i<18;i++){
      const v=-56.478+i*6.124
      if(i===9)continue
      tree(o,v,i%3===1?'cypress':'tree',4.933+2.213*rng())
    }
    for(const v of [-54.428,-18.231,18.877,49.34])if(o>52)tree(o+.616,v,'lamp',6.931)
  }
  // North gardens are broken in two by the entrance.
  for(const s of [-1,1]){
    const u=s>0?52:-59.847,edge=s*12.241
    bed(site,[[edge,-73.202],[edge,-94.962],[u,-94.962],[u,-73.202]])
    for(let i=0;i<7;i++){
      const x=u+(edge-u)*(.5+i)/7
      for(const v of [-76.854,-92.065])tree(x,v,'tree',5.578+rng()*2.732)
    }
    lighting(site,s*12.66,-85.212)
  }
  for(let i=0;i<8;i++){
    const v=-61+i*17.594
    if(Math.abs(v)<8)continue
    for(const u of [-43.761,43.82])tree(u,v,'bench',.842,Math.sign(u)*Math.PI*.5)
    lighting(site,-61.554,v)
    if(i%2===0)lighting(site,42.473,v)
  }
  // Each walk runs parallel to the door corridor, leaving both gates free.
  const floor=(x,z)=>city.land.base(x,z)
  const walk=(u,v,length,turn,people)=>{
    const [x,z]=p(u,v)
    promenade(city,x,floor,z,a+turn,length,1.029,people)
  }
  walk(7.036,93.224,49.062,Math.PI/2,[[7.66,4,1.28],[18.33,2,1.223],[65.1,1,1.412]])
  walk(-28.624,65.431,26.641,0,[[14.93,6,1.39],[42.171,5,1.19]])
}

function perimeter(site){
  // Dark double border of the track enclosure. Coordinates follow
  // the variable chamfers around the actual lot and the access roads.
  const rim=[[-70.34,-41.37],[-59.446,-81.689],[-31.22,-99.821],[-8.23,-107.618],[24.21,-105.513],
    [61.87,-82.49],[61.87,76.431],[38.551,90.011],[1.874,99.906],[-22.779,94.683],[-44.181,86.74],[-59.646,70.971],[-70.34,45.851]]
  const base=[[-73.12,-67.591],[-66.24,-92.134],[-23.714,-105.13],[39.222,-126.44],[84.24,-90.13],[87.32,-65.32],
    [73.14,-26.73],[91.11,18.653],[101.713,76.04],[69.21,81.74],[59.34,100.28],[26.96,108.466],
    [-65.823,132.14],[-72.63,88.59]]
  const oval=[]
  for(const s of [-1,1]){
    for(let j=0;j<=32;j++){
      const theta=j*Math.PI/32
      oval.push([-s*46.11*Math.cos(theta),s*(42.195+46.11*Math.sin(theta))])
    }
  }
  paving(site,base,sand,M.tile,-.074,5.483,[oval],2.613)
  surface(site,base,-.074,[oval])
  ribbon(site,rim,5.134,slate,M.tile,-.043,true)
  ribbon(site,rim,.622,0xe9e5d7,M.marble,-.027,true)
  const verge=[[-53,-69.43],[-32,-91.43],[-8.24,-101.86],[22,-100.054],[56,-78.57],
    [56,72.51],[38.4,83.37],[1.796,94.472],[-21.08,88.723],[-43.29,78.34],[-53.92,62.281]]
  paving(site,verge,0x6a7c58,M.grass,-.055,3.128,[oval],2.686)
  surface(site,verge,-.055,[oval])
  for(const dir of [-1,1]){
    const edge=dir>0?51.79:-52.71
    const banda=[[edge,-61.526],[edge,61.526],[dir*43.214,61.526],[dir*43.214,-61.526]]
    paving(site,banda,shell,M.tile,-.019,3.6)
    surface(site,banda,-.019,[oval])
  }
  for(const dir of [-1,1]){
    const v=dir*95
    site.patch(0,v,7.836,18.71,sand,M.tile,-.018)
    ribbon(site,[[0,v-6.317],[0,v+6.354]],.441,0xb6a885,M.tile,-.009)
  }
  for(let i=0;i<13;i++){
    const v=-69.736+i*11.786
    if(Math.abs(v)<7)continue
    site.tree(54.971,v,'tree',5.82+site.rng()*1.631)
    if(i%3===0)site.tree(57.408,v,'lamp',8.544)
    else site.tree(57.373,v,'bench',.83,Math.PI*.5)
  }
  for(let i=0;i<7;i++){
    const u=-34.15+11.361*i
    if(Math.abs(u)<4)continue
    site.tree(u,-96.31+.0071*u*u,'tree',5.381+site.rng()*1.624)
  }
  bed(site,[[64.77,-24.273],[73.34,-24.231],[76.25,44.92],[65.1,53.35]],0x8c9753)
  for(let i=0;i<9;i++){
    const v=-20.643+8.321*i
    if(Math.abs(v)<5.42)continue
    site.tree(67.934+i*.177,v,'palm',6.855+site.rng()*1.652)
  }
  bed(site,[[-47.61,99.736],[-7.54,103.677],[31.427,101.716],[39.641,99.83],[-53.062,127.336]])
  for(const [u,v] of [[-45.5,110.8],[-34.34,111.28],[-22.15,112.61],[24.25,92.036],[35.21,84.85],[45.98,81.024]]){
    site.tree(u,v,'tree',5.436+site.rng()*1.937)
  }
}
export function sportsGardens(world){
  const {x,z,yaw}=world.city.land.annex
  forecourt(world,[x,z,yaw],perimeter,153,866)
  forecourt(world,[2272.14,168.69,-.3683],palaceWalk,152,894)
}
