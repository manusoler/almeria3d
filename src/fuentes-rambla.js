import { forecourt } from './forecourt.js'
import { nozzle } from './familias.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { M } from './mesh.js'
import { pose, TAU } from './math.js'

const marmol=0xf5ebd8,borde=0xc6beb0,agua=0x5ca6b2,chorro=0xb6e5f1

// El obelisco de Santos Zárate termina en pirámide. Arranca sobre
// cuatro faldones inclinados en el centro del vaso de mármol claro.
function aguja(m){
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    const pie=(x,y)=>[x,y,3.126-y*1.829]
    m.quad(pie(-3.126,0),pie(3.126,0),pie(1.489,.895),pie(-1.489,.895),marmol,M.marble)
    m.tri([-1.489,.895,1.489],[1.489,.895,1.489],[0,.895,0],marmol,M.marble,[0,1,0])
    const canto=y=>.956-y*.018
    for(let k=0;k<12;k++){
      const a=.87+k*1.35,b=a+1.35,u=canto(a),v=canto(b)
      m.quad([-u,a,u],[u,a,u],[v,b,v],[-v,b,v],k===0?0xc2a575:0xead6b2,M.marble)
      if(k<11)m.quad([-v,b-.019,v+.009],[v,b-.019,v+.009],[v,b,v+.009],[-v,b,v+.009],0xb4a48c,M.marble)
    }
    const v=canto(17.07)
    m.tri([-v,17.07,v],[v,17.07,v],[0,18.181,0],0xe8cda6,M.marble)
    m.post(0,.01,3.627,.047,.171,0xdef2f6,M.lamp,8)
  })
}

function arco(m,origen,fin,altura){
  const [x,y,z]=origen
  const p=t=>[x+t*(fin[0]-x),y+t*(fin[1]-y)+4*t*(1-t)*altura,z+t*(fin[2]-z)]
  m.post(x,y-.162,z,.17,.062,0x646356,M.metal,6,.044)
  for(let i=0;i<8;i++)m.tube(p(i/8),p((i+1)/8),.025,.023,chorro,M.jet,4,false)
}

export function sonidoFuente({city,p},u,v,index){
  const [x,z]=p(u,v)
  ;(city.fuentesBarrio??=[]).push({x,z,index})
}

// En el plano se distingue el ensanchamiento en torno al obelisco, el
// canal de la cascada y el vaso con remate en punta que mira al mar.
// Cada lámina de agua es horizontal. Los saltos absorben el desnivel.
function estanques(site){
  const {m,y,h,rect,city,p}=site
  const vaso=(a,b,w,alto)=>{
    const v=(a+b)*.5,d=b-a
    rect(0,v,w,d,1.14)
    m.box(0,alto-.849,v,w,1.514,d,borde,M.marble)
    m.box(0,alto-.129,v,w+.169,.178,d+.056,marmol,M.marble)
    m.floor(0,alto,v,w-.404,d-.266,agua,M.water,[0,0,w/3.5,d/3.5])
    for(const s of [-1,1])m.box(s*(w-.182)*.5,alto+.012,v,.206,.124,d,marmol,M.marble)
  }
  const alto=h(0,-29)+.479
  vaso(-37,-16,14.864,alto)
  m.box(0,alto+.015,-36.95,15,.136,.207,marmol,M.marble)
  m.at(pose(0,alto-.04,-28.87),()=>aguja(m))
  for(let i=0;i<24;i++){
    const a=TAU*i/24,c=Math.cos(a),s=Math.sin(a)
    arco(m,[c*5.991,alto+.087,-28.87+s*5.991],[c*3.303,alto,-28.87+s*3.303],1.731)
  }
  const bajo=h(0,17)+.214
  for(const s of [-1,1])m.box(s*4.988,alto+.014,-16,5.08,.109,.232,marmol,M.marble)
  for(let k=0;k<8;k++){
    const v=-16+k*2.624,t=(alto-bajo)/8
    vaso(v,v+2.624,4.914,alto-t*(k+1))
    m.box(0,alto-t*(k+.5),v+.041,4.538,t+.044,.176,0x98d4de,M.jet)
  }
  vaso(4.992,35.467,8.94,bajo)
  for(const s of [-1,1])m.box(s*3.509,bajo+.036,5,2.067,.129,.222,marmol,M.marble)
  const punta=[[-2.81,35.4],[2.81,35.4],[0,38.199]]
  city.solidShape(punta.map(q=>p(...q)),.73)
  for(const s of [-1,1]){
    m.box(s*3.54,bajo+.011,35.39,1.98,.132,.231,marmol,M.marble)
    m.at(pose(s*1.387,bajo,36.768,s*Math.PI/4),()=>{
      m.box(0,-.84,0,.227,1.8,4.056,marmol,M.marble)
    })
  }
  m.polygon(punta,bajo-.036,borde,M.marble,2)
  m.polygon([[-2.673,35.132],[2.673,35.132],[0,37.829]],bajo+.008,agua,M.water,3.8)
  for(const s of [-1,1])for(let i=0;i<11;i++){
    const v=6.9+i*2.622
    arco(m,[s*4.033,bajo+.121,v],[s*.474,bajo,v+.874],1.537+.136*Math.sin(i))
    m.post(s*3.583,bajo,v,.034,.146,0xd4f4ff,M.lamp,7)
  }
  for(const v of [10,20,30]){
    nozzle(m,0,bajo,v,v===20?3.619:2.141,81+v,y)
    sonidoFuente(site,0,v,81+v)
  }
  sonidoFuente(site,0,-28.87,81)
}

function redonda(site){
  const {m,y}=site,r=3.76
  site.prop(0,0,r,.575)
  m.post(0,-.377,0,.814,r-.063,borde,M.marble,48)
  m.post(0,.419,0,.136,r,marmol,M.marble,48)
  m.post(0,.546,0,.024,r-.268,agua,M.water,48)
  for(let i=0;i<16;i++){
    const a=TAU*i/16,x=Math.cos(a),z=Math.sin(a)
    arco(m,[x*3.237,.68,z*3.237],[x*.677,.572,z*.677],1.142)
    if(i%2===0)m.post(x*2.619,.571,z*2.619,.037,.113,0xe3fbff,M.lamp,7)
  }
  nozzle(m,0,.581,0,2.96,86,y)
  sonidoFuente(site,0,0,86)
}

function jesutina(site){
  const {m,y,city,p}=site
  const planta=(w,d)=>[[-w,-d],[0,-d-w],[w,-d],[w,d],[0,d+w],[-w,d]]
  const bordeExterior=planta(3.606,6.488)
  city.solidShape(bordeExterior.map(q=>p(...q)),.519)
  m.polygon(bordeExterior,.489,marmol,M.marble,2.6)
  m.polygon(planta(3.309,6.412),.513,agua,M.water,3.5)
  for(let j=0;j<bordeExterior.length;j++){
    const [x,z]=bordeExterior[j],[u,v]=bordeExterior[(j+1)%bordeExterior.length]
    m.quad([x,-.471,z],[u,-.471,v],[u,.489,v],[x,.489,z],borde,M.marble)
  }
  for(let i=0;i<13;i++){
    const v=(i-6)*1.103
    for(const s of [-1,1])arco(m,[s*3.092,.633,v],[s*.268,.516,v],1.039)
    if(i%3===0)nozzle(m,0,.517,v,i===6?2.798:1.393,114+i,y)
  }
  sonidoFuente(site,0,0,120)
}

export function* fuentesRambla(world){
  const {city}=world
  // Sólo se nivela el interior de las pilas. Las aceras, las rampas y
  // las calzadas laterales conservan el perfil medido.
  city.land.platform(...rambla(0,-137),7.432,9.96,giroRambla,3.184)
  city.land.platform(...rambla(0,-88),5.92,17.92,giroRambla,6.17,
    city.land.base(...rambla(0,-84))-.164)
  forecourt(world,[...rambla(0,-109),giroRambla],estanques,46,874)
  yield
  city.land.platform(418.69,11.16,3.763,3.763,giroRambla,3.221)
  forecourt(world,[418.69,11.16,giroRambla],redonda,6,282)
  city.land.platform(205.55,408.58,3.606,9.967,giroRambla,3.12)
  forecourt(world,[205.55,408.58,giroRambla],jesutina,12,322)
  yield
}
