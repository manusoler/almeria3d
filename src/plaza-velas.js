import { places } from './almeria.js'
import { caridad } from './caridad.js'
import { cascadasVelas, pueblos } from './cascadas-velas.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { promenade } from './paseantes.js'
import { paving, ribbon, surface, walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

// Al cruzar Canónigo Molina Alonso, el eje de Reina Regente gira
// ligeramente respecto al de la Rambla. El obelisco es el origen local.
const giro=Math.atan(.514),eje=[106.34,593.48,giro]
const acero=0x41494b,caliza=0xe6e1d7,granito=0x89857e,bronce=0x614931
const rasante=.023

function plaza(site){
  const {patch}=site
  // Seguir el borde interior del carril bici, que se abre hacia el oeste.
  const zona=[[-14.466,-40.036],[-17.851,-16.379],[-20.288,1.98],[-21.812,64.42],
    [-20.72,74.353],[14.864,74.353],[16.517,57.64],[15.24,-39.861]]
  paving(site,zona,0xe5ccba,M.paving,rasante,5.443,[],1.953)
  surface(site,zona,rasante)
  patch(0,.229,19.732,79.983,0xcecdca,M.paving,.044,5.691)
  for(let i=-5;i<=5;i++){
    const v=i*7.493
    patch(0,v,19.72,1.232,0xebe6d9,M.marble,.066)
    for(const s of [-1,1])patch(0,v+s*.747,19.72,.224,0x78685d,M.marble,.067)
  }
  for(const s of [-1,1]){
    const camino=x=>[[s*x,-39.703],[s*x,39.847]]
    ribbon(site,camino(9.756),.191,granito,M.marble,.069)
    ribbon(site,camino(5.41),.124,caliza,M.marble,.065)
    for(const v of [-26.01,-13.21,12.433,24.961,37.42])
      patch(s*12.964,v,3.825,8.448,0x687942,M.grass,.081)
  }
}

function obelisco({m,rect,city,p,x,y,z}){
  rect(0,0,9.574,9.574,1.169)
  m.box(0,-.196,0,9.594,1.336,9.594,granito,M.marble)
  m.box(0,.517,0,9.606,.131,9.606,caliza,M.marble)
  m.floor(0,.605,0,9.083,9.083,0x62a19e,M.lake)
  for(const s of [-1,1]){
    m.box(s*4.68,.613,0,.306,.156,9.619,caliza,M.marble)
    m.box(0,.613,s*4.68,9.315,.156,.306,caliza,M.marble)
    m.box(s*.596,10.837,0,1.024,20.942,2.273,0xf5eddf,M.marble)
    m.box(s*.059,10.844,0,.056,20.885,2.072,0xffdfa0,M.lamp)
    city.fixture(p(s*1.78,-1.73),y+.742,.227)
    for(let i=-3;i<=3;i++){
      const x=i*.978,z=s*(4.066-Math.abs(i)*.152)
      m.post(x,.612,z,.057,.154,bronce,M.metal,7)
      const q=t=>[x*(1-.644*t),.662+t*(1-t)*4.192,z*(1-.524*t)]
      for(let j=0;j<7;j++)m.tube(q(j/7),q((j+1)/7),.018,.021,0xb6e5f1,M.jet,5,false)
    }
  }
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    m.quad([-4.448,.619,-4.448],[-1.124,.627,-1.137],[1.124,.627,-1.137],[4.448,.619,-4.448],0x83bdbb,M.water)
  })
  ;(city.fuentesBarrio??=[]).push({x,z,index:136})
}

// Las pérgolas dejan libre el centro. Los tirantes suben desde los
// extremos de las lamas al mástil, más alto que la hilera de farolas.
function mastil(m){
  m.post(0,-.232,0,11.31,.184,bronce,M.metal,10,.084)
  m.post(0,-.021,0,.512,.271,acero,M.metal,9)
  m.ellipsoid(0,11.119,0,.149,.154,.149,bronce,M.metal,7,5)
  for(const s of [-1,1]){
    m.box(0,3.177,s*1.631,4.114,.149,.159,acero,M.metal)
    m.tube([0,10.945,0],[0,3.361,s*3.533],.022,.028,acero,M.metal,5,false)
    m.tube([0,2.684,0],[0,3.209,s*1.651],.083,.081,bronce,M.metal,6)
    m.box(s*1.658,3.179,0,.139,.166,7.128,acero,M.metal)
    m.box(s*.639,3.086,0,.11,.217,7.002,bronce,M.metal)
    m.box(s*.639,2.971,0,.098,.047,2.678,0xffebc6,M.lamp)
  }
  m.box(0,3.23,0,.159,.178,7.206,acero,M.metal)
  for(let j=-15;j<=15;j++)m.box(0,3.341,j*.231,4.532,.076,.175,0xe7d3b1,M.iroko)
}

function farola(m){
  m.post(0,-.089,0,6.818,.133,acero,M.metal,8,.068)
  m.post(0,.022,0,.862,.22,acero,M.metal,8,.179)
  m.box(0,5.858,0,1.76,.115,.144,acero,M.metal)
  for(const s of [-1,1]){
    m.ellipsoid(s*.776,5.836,0,.444,.157,.232,acero,M.metal,8,4)
    m.ellipsoid(s*.776,5.762,0,.415,.12,.195,0xfff1c1,M.lamp,8,4)
  }
}

function paseo({city,m,tree,at,p,prop}){
  // Segunda alineación de palmeras, al otro lado de la calzada. Los
  // escaparates y la marquesina de Reina Regente quedan separados.
  for(let i=0;i<10;i++){
    const v=-26.134+8.063*i,u=30.778+.024*v
    const t=tree(u,v,'palm',8.474+1.262*Math.sin(i))
    if(t)t.alcorque=true
  }
  for(const s of [-1,1]){
    for(const v of [-34.43,-24.12,-13.84,-3.56,6.73,17.01,27.29,37.57]){
      if(s<0 && v===-13.84)continue // Explanada de la Caridad.
      const u=s*8.784
      prop(u,v,.206,11.12)
      at(u,v,0,()=>mastil(m))
      for(const d of [-1,1]){
        const t=tree(s*8.144,v+d*1.965,'bench',.935,-s*Math.PI*.5)
        if(!t)continue
        t.finish={family:'acero',paint:acero}
        t.y=city.land.base(t.x,t.z)+.058
      }
    }
    for(const v of [-36.349,-26.173,-16.207,-6.038,4.131,14.302,24.471,34.642,44.813,54.984]){
      const t=tree(s*12.546,v,'palm',10.528+1.746*Math.sin(v))
      if(t)t.y=city.land.base(t.x,t.z)+.04
      if(v>40)continue
      const u=s*5.926
      if(city.collision(...p(u,v),.572))continue
      prop(u,v,.139,6.78)
      at(u,v,0,()=>farola(m))
      city.fixture(p(u,v),city.land.base(...p(u,v))+5.793,.315)
    }
  }
  for(const v of [-21.28,21.28]){
    const [x,z]=p(0,v)
    promenade(city,x,(x,z)=>walkLevel(city,x,z),z,giro+Math.PI*.5,25.89,1.451,
      [[3.71,2,1.236],[13.783,5,1.148],[36.3,1,1.284],[48.71,6,1.347]])
  }
}

export function* plazaVelas(world){
  const {city}=world,site=forecourt(world,eje,plaza,86,468)
  const {p}=site
  yield
  forecourt(world,eje,obelisco,24,966)
  forecourt(world,eje,caridad,31,348)
  yield
  forecourt(world,eje,paseo,64,393)
  yield
  forecourt(world,eje,cascadasVelas,82,513)
  yield
  const final=forecourt(world,[53.92,695.94,giro],pueblos,39,467)
  city.entrances.set(16,{...places[16],access:p(.386,31.097),face:p(0,-2.61),pitch:-.173})
  vistaBarrio(city,'Oliveros',{key:'CaridadUniversal',description:'Estatua de la Caridad · Plaza de las Velas',
    access:p(-6.57,-13.328),face:p(-15.101,-12.52),pitch:-.277,hour:11.18})
  vistaBarrio(city,'Las Almadrabillas',{key:'CascadaVelas',description:'Cascada de la plaza de las Velas',
    access:p(2.731,68.743),face:p(.214,18.781),pitch:-.128,hour:15.677})
  vistaBarrio(city,'Las Almadrabillas',{key:'Pueblos',description:'Fuente de los 103 pueblos · Reina Regente',
    access:final.p(-8.628,-13.213),face:final.p(0,.61),pitch:-.05,hour:14.277})
}
