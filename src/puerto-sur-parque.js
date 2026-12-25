import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { TAU } from './math.js'
import { agave } from './nature.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfcf7ec,verde=0x336d54,gris=0xa7a699,oliva=0x829154
const plaza=[151,795,.52]

// El memorial ya tiene sus 142 pilares y el grupo de la escalera.
// Se conserva el eje que conduce a él y las calles entre las filas.
function explanada(site){
  const {m,h,city,p}=site
  const zona=[[-14.429,-13.343],[14.429,-13.343],[16.628,-9.31],[16.628,9.31],[14.429,13.343],[-14.429,13.343]]
  paving(site,zona,cal,M.paving,-.047,4.676,[],1.896)
  surface(site,zona,-.047)
  const exterior=zona.map(([x,z])=>[x*.981,z*.971])
  ribbon(site,exterior,.176,gris,M.marble,-.028,true)
  for(const s of [-1,1]){
    ribbon(site,[[3.477,s*1.467],[12.736,s*1.467],[15.947,s*2.85]],.129,gris,M.marble,-.028)
    for(let i=0;i<6;i++){
      const z=s*(i*1.479+2.997),end=i===0?8.423:10.273
      ribbon(site,[[-10.271,z],[end,z]],.478,0xcac7b9,M.marble,-.031)
    }
    for(const x of [-10.0265,-4.5575,.9115,6.3805,10.0265]){
      const z=s*11.638
      m.post(x,h(x,z)-.06,z,.061,.161,0x535f5b,M.metal,10)
      m.post(x,h(x,z)+.001,z,.021,.127,0xffefcd,M.lamp,10)
      city.fixture(p(x,z),site.y+h(x,z)+.114,.204)
    }
  }
}

export function tolerancia(world){
  const {city}=world
  if(!city.buildingAt(107,851)?.monument)return
  forecourt(world,[107,851,0],explanada,24,319)
  vistaBarrio(city,'Las Almadrabillas',{key:'Tolerancia',description:'Monumento a la Tolerancia · Explanada',
    access:[120.519,852.261],face:[106.089,849.676],pitch:-.119,hour:11.327,carAccess:[161,799]})
}

function jardinera(site,x,z,w,d){
  const {m,rng,on,h}=site
  const forma=Array.from({length:16},(_,i)=>[x+w*Math.cos(TAU*i/16),z+d*Math.sin(TAU*i/16)])
  paving(site,forma,0xaa8764,M.dirt,.021,3.664,[],1.726)
  ribbon(site,forma,.167,cal,M.marble,-.141,true,.343)
  for(let i=0;i<15;i++){
    const u=x+w*.628*Math.cos(TAU*i/15),v=z+d*.733*Math.sin(TAU*i/15)
    const alto=.267+rng()*.264
    if(i%5===1)agave(m,u,h(u,v),v,.84+rng()*.225,rng,true)
    else{
      m.ellipsoid(...on(u,v,.219),.673,alto,.478,tint(oliva,.796+rng()*.275),M.grass,6,3)
      for(let j=0;j<3;j++)
        m.ellipsoid(...on(u+.668*rng()-.334,v+.447*rng()-.223,alto+.167),.146,.089,.123,
          i%2?0xe29263:0xec8b93,M.cloth,5,3)
    }
  }
}

function cartel({m,at,prop},x,z,a){
  at(x,z,a,()=>{
    m.post(0,-.264,0,3.336,.073,0x747b73,M.metal,8)
    m.box(0,2.953,0,4.124,1.498,.117,verde,M.metal)
    for(const s of [-1,1]){
      m.box(0,2.953,s*.065,4.036,1.399,.023,cal,M.plaster)
      for(const [i,t] of ['PARQUE','DE LAS VÍCTIMAS','DEL TERRORISMO'].entries())
        letters(m,t,[0,3.375-i*.422,.101*s],[s,0],3.876,.475,verde)
    }
  })
  prop(x,z,.096,3.72)
}

function paseo(site){
  const {city,tree,p}=site,first=city.streetProps.length
  // Se evita cada pata de hierro del Cable Inglés. La red de la carta
  // aproximada pasa por el centro del parque y sólo deja el tramo alto.
  const largo=[[-25,12.5],[-19.567,10],[-12.36,8.034],[-4.779,3.669],[.949,2.573],[5.393,2.188],
    [8.674,3.279],[11.216,-1.26],[17.138,-7.453],[22.179,-10.709],[27.113,-14.741],
    [34.648,-17.451],[40.523,-25.13],[45.168,-33.259],[47.326,-43.529],[49.252,-51.546]]
  const corto=[[22.85,-23.32],[27.113,-18.201],[34.648,-18.447],[40.523,-25.13],[45.168,-30.259]]
  const traza=city.survey?largo:corto
  walkway(site,traza,2.784,cal,M.paving,.029)
  ribbon(site,traza,.243,0xbe7d61,M.marble,.051)
  if(city.survey){
    cartel(site,-2.712,-.664,.639)
    for(const [x,z,w,d] of [[-11.21,3.121,2.928,1.376],[16.458,-1.373,3.221,1.791],
      [26.703,-19.616,3.519,1.427],[41.483,-16.963,2.275,1.462]])jardinera(site,x,z,w,d)
    for(const [x,z,a] of [[-5.369,.827,-.363],[8.494,6.515,2.911],[19.51,-4.517,-2.398],[27.386,-11.446,-2.762]])
      tree(x,z,'bench',.974,a)
    for(const [x,z] of [[-12.879,-.824],[11.041,4.737],[20.134,-5.461],[29.085,-11.878],[41.644,-20.946]]){
      const o=tree(x,z,'tree',4.419)
      if(o)o.copa='naranjo'
    }
    for(const [x,z] of [[-22.199,5.691],[-6.791,-1.173],[12.743,.818],[23.657,-15.792],[39.326,-19.281]])
      tree(x,z,'lamp',4.693)
  }else{
    cartel(site,34.661,-22.348,1.063)
    jardinera(site,36.651,-25.424,3.563,1.741)
    tree(36.156,-25.264,'palm',6.572)
    tree(40.345,-19.214,'bench',.936,-2.14)
    tree(32.672,-22.358,'lamp',4.122)
  }
  settleGarden(city,first)
  vistaBarrio(city,'Las Almadrabillas',{key:'ParqueVictimas',description:'Parque de las Víctimas del Terrorismo',
    access:city.survey?p(-12.36,8.034):p(27.113,-18.201),face:city.survey?p(1.662,-7.862):p(36.337,-26.126),pitch:-.092})
}

export function parque(world){
  forecourt(world,plaza,paseo,84,387)
}
