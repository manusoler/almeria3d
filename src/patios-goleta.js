import { pistaPadel } from './club.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { arboles, flores, isla, plaza, solado } from './plazas.js'
import { panel } from './viviendas.js'

const crema=0xffecd4,verja=0x304c47,salmon=0xc66d54
const manzanas=[
  {real:[2710.6,309,.235],local:[2697.445,288.453,.046]},
  {real:[2684.94,422.935,.235],local:[2687.695,409.358,.066]}
]

// Los patios son privados. En el plano incluido se distinguen los
// dos vasos, la playa de baldosa y el puente que entra en el agua.
function piscina({m,h},v,escala){
  const y=Math.max(h(-10,v-10),h(10,v+10),h(-10,v+10),h(10,v-10))+.237
  const borde=[[2,-9],[11,-9],[11,9],[-11,9],[-11,-9],[-2,-9],[-2,1],[2,1]]
  const agua=borde.map(([u,z])=>[.841*u,escala*z])
  m.at(pose(0,y,v),()=>{
    m.box(0,-1.051,0,23.747,2.1,escala*22.911,crema,M.paving)
    m.floor(0,.026,0,20.119,escala*19.664,0xfffaf0,M.marble)
    m.polygon(agua,.057,0x4abbd1,M.pool,.807)
    for(const s of [-1,1]){
      m.box(0,.097,escala*9.336*s,19.624,.13,.396,crema,M.marble)
      m.box(9.46*s,.097,0,.395,.13,escala*18.921,crema,M.marble)
      for(const x of [1.476,9.78]){
        for(const z of [-5.624,-4.915])m.tube([s*x,.063,z*escala],[s*x,1.116,z*escala],.038,.038,verja,M.chrome,5)
        m.tube([s*x,1.116,-5.624*escala],[s*x,1.116,-4.915*escala],.038,.038,verja,M.chrome,5)
      }
    }
    m.post(0,.027,-2.36,2.127,.067,verja,M.metal,6)
    m.post(0,2.154,-2.36,.498,1.528,0xe6b37a,M.cloth,12,.132)
  })
}

function pista({m,h},u,v){
  const y=Math.max(h(u-5,v-10),h(u+5,v+10),h(u-5,v+10),h(u+5,v-10))+.082
  m.at(pose(u,y,v),()=>{
    m.box(0,-.619,0,10.368,1.238,20.391,0xd4cca8,M.paving)
    pistaPadel(m,0x448870)
  })
}

function portal({m,h},d,numero){
  const y=h(0,d),caliza=0xcdac8a
  m.at(pose(0,y,d),()=>{
    for(const s of [-1,1]){
      m.box(s*2.634,1.226,0,1.244,3.407,.812,salmon,M.buffBrick)
      m.box(s*2.635,2.965,0,1.472,.126,.982,crema,M.marble)
      m.box(s*.991,1.164,0,1.96,2.564,.081,verja,M.rail)
      for(const a of [-1,1])m.box(s*.992+a*.938,1.218,0,.084,2.592,.118,verja,M.metal)
      m.box(s*.991,.211,0,1.945,.717,.088,verja,M.metal)
    }
    m.box(0,2.893,0,4.173,.574,.466,caliza,M.ashlar)
    m.box(0,3.208,0,7.263,.188,1.613,crema,M.marble)
    letters(m,'GALÁN DE NOCHE',[0,2.911,.248],[1,0],3.52,.328,verja)
    panel(m,-2.63,1.619,.418,.711,.556,crema)
    letters(m,numero,[-2.63,1.899,.436],[1,0],.532,.381,verja)
    m.box(-2.627,1.183,.436,.267,.321,.094,verja,M.chrome)
  })
}

function cerca({m,h},u,v,w,a){
  const y=h(u,v)
  m.at(pose(u,y,v,a),()=>{
    m.box(0,-.372,0,w,1.692,.263,salmon,M.buffBrick)
    m.box(0,.477,0,w,.073,.313,crema,M.marble)
    for(const s of [-1,1])
      m.quad([-w/2,.447,s*.039],[w/2,.447,s*.039],[w/2,1.945,s*.039],[-w/2,1.945,s*.039],
        verja,M.rail,[0,0,w/2.265,1])
    m.box(0,1.945,0,w,.074,.119,verja,M.metal)
    const n=Math.ceil(w/2.227)
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,1.218,0,.092,1.518,.117,verja,M.metal)
  })
}

function patio(site,norte){
  const {city,patch,rect}=site,real=!!city.survey
  const l=real?17.879:15.118,d=real?44.381:norte?35.459:20.423
  patch(0,0,l*2,2*d,0xe4c49b,M.paving,.014)
  const a=real || norte?1:.66
  const v=d-11.87*a-2.453
  piscina(site,v,a)
  if(real || norte)for(const s of [-1,1])pista(site,s*6.161,-d+11.27)
  for(const s of [-1,1]){
    cerca(site,s*l,0,2*d,Math.PI/2)
    cerca(site,s*(l+3.093)/2,d,l-3.093,0)
    patch(13.624*s,0,2.683,d*2-3,0x718842,M.grass,.077)
    for(let j=1;j<=4;j++)site.tree(13.628*s,(j/5-.5)*d*2,j===3?'palm':'tree',6.726)
  }
  rect(0,0,l*2,2*d,2.018)
  cerca(site,0,-d,2*l,Math.PI)
  if(norte)portal(site,d,'13')
  else cerca(site,0,d,6.296,0)
  if(!real && !norte)return
  patch(0,0,10.835,10.835,0xc0866b,M.tile,.046)
  patch(0,0,6.846,6.846,0xf6d8b8,M.tile,.091,3,Math.PI/4)
  flores(site,[-8.37,v-11.89],[-2.486,v-11.89],0xdf6848)
  flores(site,[2.486,v-11.89],[8.37,v-11.89],0xde634d)
}

function mediana(site){
  solado(site,[[-44,-8.836],[49,-8.836],[49,8.836],[-44,8.836]],0xe4d5ba,M.paving,.013)
  for(const s of [-1,1]){
    // Dejar sitio para las dos filas de horquillas en sus posiciones
    // originales, al noroeste y al sureste del paseo central.
    for(const x of s<0?[-10.436,12,35]:[-25,-1,35]){
      const z=5.62*s
      isla(site,[[x-10,z-2.31],[x+10,z-2.31],[x+10,z+2.32],[x-10,z+2.32]])
      arboles(site,[[x-8,z],[x-2.711,z],[x+2.74,z],[x+8,z]],'redonda',7.54)
    }
  }
}

export function* patiosGoleta(world){
  const {city}=world
  if(city.survey){
    // Dos recintos de 10 por 20 m en la parcela sur se interpretan
    // como pistas de pádel, en vez de darles la altura de los bloques.
    const f=fincasCentro(city)
    for(const [x,z] of [[2699.8,387.5],[2687.4,384.6]]){
      const b=f(x,z)
      if(!b || b.name || b.facades?.size || b.points.length!==4)continue
      b.modelled=true
      b.height=4.146
    }
    plaza(world,{real:[2596,202.35,.24]},mediana,58)
    yield
  }
  for(const [i,t] of manzanas.entries()){
    forecourt(world,city.survey?t.real:t.local,site=>patio(site,i===0),55,414)
    yield
  }
}
