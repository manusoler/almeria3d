import { M } from './mesh.js'
import { along, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, surface } from './suelo.js'
import { campusFrame } from './ual-plan.js'
import { letters } from './lettering.js'

const blanco=0xf5f2e7,arena=0xcebba8,marco=0xbbc5c6

// Cubierta tensada del acceso sur. Cuatro puntos de anclaje alternan
// cotas en cada módulo y la lona se recoge hacia el centro de los bordes.
export function vela(site,a,b,k){
  const {m,on}=site
  const p=(u,v)=>{
    const t=.071*Math.sin(v*Math.PI),s=.086*Math.sin(u*Math.PI)
    const x=u+(1-2*u)*t,z=v+(1-2*v)*s
    const q=along(along(a[0],a[1],z),along(b[0],b[1],z),x)
    const y=3.948+(k%2?1:-1)*.719*(1-2*u)*(1-2*v)-.213*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)
    return on(...q,y)
  }
  for(let i=0;i<5;i++){
    const l=i/5,r=(i+1)/5
    for(let j=0;j<5;j++)m.quad(p(l,j/5),p(l,(j+1)/5),p(r,(j+1)/5),p(r,j/5),blanco,M.cloth)
    for(const s of [0,1]){
      m.tube(p(l,s),p(r,s),.025,.025,marco,M.metal,4,false)
      if(!i && !s)m.tube(p(l,0),p(l,1),.059,.059,marco,M.metal,6)
    }
  }
  for(const s of [0,1])for(const u of k===0?[0,1]:[1]){
    const [x,z]=(u?b:a)[s]
    const cabecera=x>-10.26 && x<2.88
    if(!cabecera && !site.city.collision(...site.p(x,z),.44) && !site.city.net.surface(...site.p(x,z),.473)){
      m.tube(on(x,z,-.11),p(u,s),.085,.067,blanco,M.metal,7)
      m.tube(on(x,z,-.02),on(x,z,.288),.126,.126,marco,M.metal,7)
      site.prop(x,z,.099,4.413)
    }
    const [i,y,j]=p(u,s)
    m.post(i,y-.11,j,.094,.164,0xffe6c6,M.lamp,7)
  }
}

function espera(site){
  const {m,city,p}=site
  // El punto 144, las puertas del autobús y el paso desde el estanque
  // comparten su postación original. Las velas se separan en esa boca.
  const ejes=[
    [[-21.644,5.949],[-22.643,12.61]],[[-13.851,6.392],[-14.839,13.153]],
    [[-6.339,8.591],[-8.349,15.081]],[[-.244,10.971],[-2.202,17.465]],
    [[6.92,13.67],[4.538,20.387]],[[13.53,15.012],[13.187,22.017]],
    [[19.897,13.806],[22.076,20.749]],[[25.149,9.886],[30.501,15.418]],
    [[28.11,4.176],[34.683,6.433]],[[28.438,-2.62],[35.128,-3.711]]]
  for(let i=1;i<ejes.length;i++){
    const [a,b]=[ejes[i-1],ejes[i]]
    if(i!==3)vela(site,a,b,i-1)
    const [x,z]=along(along(...a,.338),along(...b,.338),.5)
    if(i===3 || i===4 || city.collision(...p(x,z),1.85) || city.net.surface(...p(x,z),1.528))continue
    const yaw=Math.atan2(b[0][1]-a[0][1],b[0][0]-a[0][0])
    site.at(x,z,yaw,()=>{
      m.box(0,.553,0,3.813,.172,.668,blanco,M.metal)
      m.box(0,1.971,-.458,3.827,2.669,.067,0x7d969c,M.glass)
      m.box(0,2.179,-.396,3.919,.183,.076,blanco,M.metal)
      for(const s of [-1,1]){
        m.box(s*1.829,1.707,-.477,.096,3.469,.113,marco,M.metal)
        m.box(s*1.379,.246,0,.252,.578,.581,marco,M.metal)
      }
    })
    site.rect(x,z,3.834,1.067,3.456,yaw)
  }
  const fondo=ejes.map(([q])=>q),borde=ejes.map(([,q])=>q)
  const suelo=[...borde,...fondo.toReversed()]
  paving(site,suelo,arena,M.tile,.039,4.301)
  surface(site,suelo,.039)
  ribbon(site,borde,.178,blanco,M.marble,.051)
  site.at(-11.983,4.038,.248,()=>{
    m.box(0,1.987,0,2.426,4.164,.267,0xb7a692,M.stone)
    for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      for(const [j,t] of ['UNIVERSIDAD','DE','ALMERÍA'].entries())letters(m,t,[0,3.157-j*.637,.147],[1,0],2.113,.511,0x4b4343)
    })
  })
  site.rect(-11.983,4.038,2.47,.279,4.132,.248)
}

function estanque(site){
  const {m,rng,rect}=site
  m.post(0,-.753,0,1.058,9.12,blanco,M.marble,60)
  m.post(0,.301,0,.057,8.467,0x375355,M.water,60)
  // La isla de la orilla norte recibe la palmera del plano incluido.
  const islas=[[-3.516,-3.213],[.02,-4.731],[3.581,-2.027],[-.687,-.03],[1.84,2.668],[-4.076,1.858],[.362,5.519],[1.85,-7.07]]
  for(const [i,[x,z]] of islas.entries()){
    m.post(x,.355,z,.069,.873,0x714e42,M.dirt,9)
    for(let j=0;j<11;j++){
      const a=j*2.3999,r=.931*rng(),h=.817*rng()+.591
      const u=x+r*Math.sin(a),v=z+r*Math.cos(a)
      m.tube([x,.379,z],[u,h,v],.024,.019,0x476037,M.plaster,4,false)
      m.ellipsoid(u,h,v,.288,.344,.268,(i+j)%3?0x647747:0xd9ad70,M.grass,5,4)
    }
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    rect(8.93*Math.sin(a),8.93*Math.cos(a),3.64,.52,.368,-a)
  }
  const arco=r=>Array.from({length:44},(_,i)=>[r*Math.sin(i*TAU/44),r*Math.cos(i*TAU/44)])
  const plaza=arco(20.766),vaso=arco(9.035)
  paving(site,plaza,0xd7c8b3,M.tile,.013,4.611,[vaso])
  surface(site,plaza,.013,[vaso])
  ribbon(site,arco(19.866),.226,blanco,M.marble,.033,true)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    ribbon(site,[[9.121*Math.sin(a),9.121*Math.cos(a)],[19.796*Math.sin(a),19.796*Math.cos(a)]],.155,blanco,M.marble,.032)
  }
}

export function paradaUniversidad(world){
  forecourt(world,campusFrame(7.747,141.493),estanque,24,341)
  forecourt(world,campusFrame(0,156),espera,51,347)
}
