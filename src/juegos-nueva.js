import { mixedSwings, picketFence, slide, swings } from './columpios.js'
import { forecourt } from './forecourt.js'
import { slide as chute } from './parks.js'
import { M } from './mesh.js'
import { TAU } from './math.js'
import { paving, ribbon, surface } from './suelo.js'

const blue=0x1870a6,red=0xc44035,lemon=0xffc241,steel=0xc0caca,iron=0x314557
const cal=0xfff1de,teal=0x1d8599,turf=0x68a74a,sand=0xdfbd8b,mauve=0x948995
const floor=.019

function mat(site,u,v,rx,rz,color,h=floor){
  const edge=Array.from({length:36},(_,i)=>[u+Math.cos(i*TAU/36)*rx,v+Math.sin(i*TAU/36)*rz])
  paving(site,edge,color,M.rubber,h)
  surface(site,edge,h)
}

function court(site,x,z,paint){
  const path=[[-x,-z],[x,-z],[x,z],[-x,z]]
  paving(site,path,paint,M.turf,floor-.036)
  surface(site,path,floor-.036)
  ribbon(site,path,.162,cal,M.marble,floor-.097,true,.121)
  return path
}

// Dos plataformas comunicadas por una pasarela, red inclinada y
// toboganes de distinta longitud. La salida da al centro de la pradera.
function bridge({m,at,rect}){
  const v=3.012
  for(const s of [-1,1]){
    const u=s*2.174+6.01,len=s===1?2.581:3.34
    at(u,v,Math.PI,()=>{
      m.box(0,1.371,0,1.68,.112,1.694,iron,M.metal)
      for(const i of [-1,1])for(const j of [-1,1]){
        m.post(i*.803,-.236,j*.761,2.911,.063,red,M.metal,8)
        m.ellipsoid(i*.803,2.671,j*.761,.094,.084,.093,lemon,M.rubber,7,4)
      }
      chute(m,0,1.436,.786,len,0,blue)
      for(const z of [-.708,0,.701])m.post(-s*.828,1.373,z,.988,.047,steel,M.metal,7)
      m.box(-s*.837,1.937,0,.089,.849,1.622,blue,M.metal)
      for(const i of [-1,1]){
        m.tube([.613*i,1.384,-.78],[.613*i,-.039,-2.678],.052,.052,iron,M.metal,8)
        m.tube([.643*i,2.377,-.78],[.643*i,.879,-2.663],.043,.043,red,M.metal,7)
        m.post(.642*i,-.111,-2.66,1.014,.042,red,M.metal,7)
      }
      for(let j=0;j<7;j++){
        m.box(0,.177+j*.179,-2.533+.267*j,1.195,.078,s>0?.282:.084,s>0?lemon:blue,M.metal)
        if(s<0)m.tube([-.527+.176*j,1.361,-.841],[-.527+.176*j,.067,-2.677],.019,.019,steel,M.rubber,5)
      }
    })
    rect(u,v,1.694,1.713,2.567)
    rect(u,v-.767-len*.5,1.277,len,1.575)
    rect(u,v+1.654,1.281,1.981,1.845)
    const z=v+s*.736
    for(let i=0;i<11;i++)m.post(4.743+i*.254,1.401,z,.887,.031,iron,M.metal,6)
    m.box(6.01,2.313,z,2.875,.082,.093,red,M.metal)
  }
  for(let i=-5;i<=5;i++)m.box(6.01+i*.248,1.361,v,.236,.123,1.563,blue,M.metal)
  rect(6.01,v,2.67,1.504,2.367)
}

function rocker({m,at,rect},u,v,a){
  at(u,v,a,()=>{
    const pt=t=>[.132*Math.sin(t*.648),.096+t*.0084,.132*Math.cos(t*.648)]
    m.post(0,-.249,0,.357,.27,iron,M.metal,12)
    for(let i=0;i<38;i++)m.tube(pt(i),pt(i+1),.027,.028,red,M.metal,5,false)
    m.box(0,.471,0,.342,.092,.628,blue,M.metal)
    for(const s of [-1,1]){
      const x=.208*s
      m.ellipsoid(x,.481,0,.043,.236,.631,lemon,M.plaster,12,6)
      m.ellipsoid(x,.727,-.431,.047,.298,.268,lemon,M.plaster,11,6)
      m.ellipsoid(x,.733,-.656,.051,.081,.162,red,M.rubber,8,4)
      m.ellipsoid(x*1.185,.831,-.518,.033,.049,.048,iron,M.plaster,7,4)
    }
    m.tube([-.362,.788,-.316],[.362,.788,-.316],.041,.039,iron,M.rubber,8)
  })
  rect(u,v,.493,1.331,1.041,a)
}

function sanIsidro(site){
  const {m,tree,rect,at}=site
  court(site,11.547,7.623,turf)
  mat(site,-5.942,-1.882,5.17,4.629,mauve)
  mat(site,6.111,2.452,4.81,4.417,sand)
  mat(site,3.892,-.755,1.473,1.734,blue,.042)
  mat(site,-1.746,4.509,2.768,2.065,sand)
  mat(site,7.718,-4.913,2.128,1.577,mauve)
  mixedSwings(site,-5.872,-1.716,steel,red,.068).swingPark='San Isidro'
  bridge(site)
  rocker(site,-1.798,4.607,.792)
  rocker(site,7.743,-4.954,-.473)
  for(const s of [-1,1]){
    tree(6.67*s,-8.334,'bench',1.72,Math.PI)
    tree(10.488*s,-8.523,'lamp',4.952)
    // Murete hacia el colegio y barandilla baja a ambos extremos.
    at(6.483*s,7.689,0,()=>{
      m.box(0,.136,0,10.197,.637,.281,0xddc7a6,M.plaster)
      m.box(0,.477,0,10.29,.077,.321,cal,M.marble)
    })
    rect(6.483*s,7.689,10.21,.298,.531)
    const u=11.571*s
    for(const z of [-4.629,4.629]){
      at(u,z,0,()=>{
        for(let i=-2;i<=2;i++)m.post(0,-.137,1.463*i,.855,.038,steel,M.metal,6)
        for(const y of [.27,.694])m.tube([0,y,-2.97],[0,y,2.97],.037,.037,steel,M.metal,7)
      })
      rect(u,z,.068,5.929,.759)
    }
  }
}

function santiago(site){
  const path=court(site,10.568,5.469,0x45966b)
  mat(site,4.756,0,4.325,4.516,teal)
  mat(site,-4.57,0,4.789,4.313,0xdd964f)
  picketFence(site,path,floor,i=>i%2?0:3.803)
  slide(site,-4.518,-.952,{floor,turn:.189,slats:true})
  swings(site,4.756,0)
  for(const s of [-1,1]){
    site.tree(5.914*s,7.183,'bench',.93)
    site.tree(8.412*s,-6.84,'tree',7.594)
    site.tree(11.513*s,4.859,'lamp',4.441)
  }
}

function tower(site){
  const path=court(site,4.449,4.391,0x318e83)
  mat(site,.49,-.091,3.674,3.923,0xd9754b)
  picketFence(site,path,floor,i=>i%2?2.43:0)
  slide(site,.028,-1.123,{floor,turn:-.166})
  rocker(site,-2.115,1.682,1.892)
}

export function* playGardens(world,plan){
  if(plan.play){
    const {p}=forecourt(world,plan.play,sanIsidro,24,342)
    plan.angles.push({key:'Juegos',description:'Juegos de San Isidro',access:p(-1.842,-8.917),face:p(3.814,.488),pitch:.061})
    yield
  }
  if(plan.plaza){
    forecourt(world,plan.plaza,santiago,18,314)
    yield
    forecourt(world,plan.extra,site=>{
      if(!world.city.survey){
        mat(site,0,0,5.368,4.654,teal)
        swings(site,0,0)
      }else tower(site)
    },17,327)
    yield
  }
  if(plan.tower)forecourt(world,plan.tower,tower,15,327)
}
