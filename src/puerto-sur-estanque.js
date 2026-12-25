import { forecourt } from './forecourt.js'
import { prism } from './facade.js'
import { M, tint } from './mesh.js'
import { along, distance, offset, pose, TAU } from './math.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfcf2dc,oscuro=0x30474d,agua=0x5abdc8,chorro=0xb3eaf2

function vertedero(m,w,rng){
  // La lámina de unos 100 cm cae hacia el paseo. Cada nervio se prolonga
  // en la espuma del vaso inferior, con la misma parábola en las juntas.
  m.box(0,.841,.069,w*2,1.121,.347,oscuro,M.porcelain)
  m.box(0,1.399,.131,w*2,.104,.329,cal,M.marble)
  const punto=(x,t)=>[x,1.467-1.163*t*t,.11+t*.923]
  for(let i=0;i<36;i++){
    const l=w*(i/18-1),r=l+w/18
    for(let j=0;j<5;j++){
      const a=j/5,b=(j+1)/5
      m.quad(punto(l,a),punto(r,a),punto(r,b),punto(l,b),i%4?agua:0x96deec,M.pool)
      if(i%2===0)m.tube(punto(l,a),punto(l,b),.027,.023,chorro,M.jet,5,false)
    }
    m.ellipsoid(l,.372,.928+rng()*.278,.164+rng()*.159,.043+rng()*.132,.367,chorro,M.jet,6,3)
  }
}

function surtidor(m,rng){
  m.post(0,.248,0,.199,.208,oscuro,M.metal,10)
  m.post(0,.387,0,6.182,.114,chorro,M.jet,8,.057)
  for(let i=0;i<18;i++){
    const a=TAU*i/18,h=2.553+rng()*3.173,r=.462+rng()*.941
    const q=t=>[r*t*Math.cos(a),.377+4*h*t*(1-t),r*t*Math.sin(a)]
    for(let j=0;j<10;j++)m.tube(q(j/10),q((j+1)/10),.043,.032,chorro,M.jet,4,false)
    m.ellipsoid(...q(1),.312,.048,.215,0xbaeaf1,M.jet,5,3)
  }
}

function alberca(site){
  const {m,p,city,rng}=site,r=city.survey?9.872:8.268
  const borde=Array.from({length:16},(_,i)=>{
    const a=TAU*(i+1)/16,d=i%2?r*.763:r
    return [d*Math.cos(a),d*Math.sin(a)]
  })
  // Los vértices 7 y 15 coinciden con la presa central.
  const arriba=borde.slice(7,16),abajo=[borde[15],...borde.slice(0,8)]
  prism(m,borde,-.637,.346,0x899796,M.marble,null)
  prism(m,arriba,.341,1.395,oscuro,M.porcelain,null)
  m.polygon(arriba,1.434,agua,M.pool)
  m.polygon(abajo,.337,agua,M.pool)
  city.solidShape(borde.map(q=>p(...q)),1.68)
  for(let i=0;i<16;i++){
    const a=borde[i],b=borde[(i+1)%16],w=distance(a,b)
    const [x,z]=along(a,b,.5),ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    const h=i>=7 && i<15?1.438:.376
    m.at(pose(x,h,z,ang),()=>{
      m.box(0,-.106,0,w+.043,.326,.361,oscuro,M.marble)
      m.box(0,.046,0,w+.079,.108,.445,cal,M.marble)
      for(let j=0;j<16;j++)m.box(w*((j+.5)/16-.5),-.106,-.191,w/16-.013,.117,.012,
        j%3?0x4f898d:0x28586d,M.porcelain)
      if(i%2===0)m.box(0,-.278,-.198,.448,.086,.041,0xffe6af,M.lamp)
    })
    if(i%2===0){
      const [u,v]=p(x,z)
      city.fixture([u,v],site.y+h,.218)
    }
  }
  vertedero(m,r*.742,rng)
  m.at(pose(0,0,r*.397),()=>surtidor(m,rng))
}

function jardines(site){
  const {city,a}=site
  const centro=[site.x,site.z],o=([x,z])=>offset([0,0],x-centro[0],z-centro[1],-a)
  for(const area of city.map.areas){
    if(area.kind!=='park' || !area.points.every(q=>q[0]>232 && q[0]<318 && q[1]>770 && q[1]<851))continue
    const ring=area.points.map(o)
    paving(site,ring,tint(0x779950,.937+site.rng()*.159),M.grass,.017)
    ribbon(site,ring,.158,cal,M.marble,-.088,true,.127)
    surface(site,ring,.017)
  }
}

export function estanque(world){
  const {city}=world,eje=city.survey?[291.71,768.381,.468]:[286.66,766.79,.468]
  const {p}=forecourt(world,eje,alberca,18,408)
  if(city.survey)forecourt(world,[277,807,.468],jardines,58,324)
  vistaBarrio(city,'Las Almadrabillas',{key:'Estanque',description:'Estanque y cascada junto a la rotonda del Cable',
    access:p(5.647,14.618),face:p(-.77,1.268),pitch:-.08,hour:15.842})
}
