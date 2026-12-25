import { M } from './mesh.js'
import { along, distance, offset } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { connectStreet } from './paseos.js'
import { ribbon, walkway } from './suelo.js'
import { SURFACE } from './terrain.js'

// En el plano local hay una hilera continua de casas al oeste de la
// carretera. El hueco frente al Camino de la Sismológica da a las lomas.
const entrada=[[70,-2026],[62.516,-2025.621],[55.382,-2025.977],[42.89,-2026.336]]
const arcos=[[33.148,-2041.465],[26.15,-2060.51],[10.732,-2079.412],[-14.385,-2091.865],
  [-27.963,-2113.548],[-56.761,-2144.707],[-66.942,-2168.151],[-84.131,-2176.852],[-109.638,-2191.127]]
const campita=[[17.74,-2029.068],[-18.51,-2022.413],[-39.168,-2021.171],[-58.011,-2022.315],
  [-78.128,-2018.427],[-99.24,-2011.145],[-119.264,-2013.711],[-134.486,-2010.13],
  [-137.629,-2006.246],[-140.358,-2004.671]]
const azul=0x266782,ocre=0xc57435,cal=0xf5ebca,madera=0x815137

function cartel({m,at,rect},x,z,inicio){
  const a=-Math.PI/2,w=inicio?2.798:2.101
  at(x,z,a,()=>{
    for(const s of [-1,1]){
      m.box(s*w*.371,.983,0,.129,2.638,.142,madera,M.iroko)
      m.box(s*w*.371,.104,0,.21,.458,.207,0xcac1ab,M.ashlar)
    }
    if(inicio){
      m.box(0,2.148,.088,w,.414,.106,0x345843,M.iroko)
      letters(m,'LA MOLINETA',[0,2.16,.155],[1,0],2.171,.37,cal)
      m.box(0,2.389,0,w+.198,.106,.423,madera,M.iroko)
    }
    for(const [j,color,nombre,d] of [[0,azul,'TRES ARCOS','260 M'],[1,ocre,'LA CAMPITA','210 M']]){
      const y=1.692-j*.414
      m.box(0,y,.102,w,.345,.098,color,M.iroko)
      letters(m,inicio?nombre+' · '+d:nombre,[0,y,.162],[1,0],w-.196,.269,cal)
      if(!inicio){
        const u=(j?-1:1)*w*.499
        m.tri([u,y+.172,.15],[u*1.243,y,.15],[u,y-.171,.15],color,M.iroko)
      }
    }
  })
  rect(x,z,w,.229,inicio?2.467:2.304,a)
}

function hito(site,x,z,color){
  const {m,at,prop}=site
  at(x,z,0,()=>{
    m.post(0,-.224,0,1.121,.098,madera,M.iroko,7)
    m.post(0,.554,0,.127,.106,cal,M.plaster,7)
    m.post(0,.685,0,.159,.107,color,M.plaster,7)
  })
  prop(x,z,.109,.896)
}

function rama(world,view,ramal,color,planta){
  connectStreet(world.city,view,...entrada,...ramal)
  const inicio=entrada.at(-1),fin=view.access
  const [x,z]=along(inicio,fin,.5),a=Math.atan2(fin[1]-inicio[1],fin[0]-inicio[0])
  const camino=[inicio,...ramal,fin].map(([u,v])=>offset([0,0],u-x,v-z,-a))
  const d=distance(inicio,fin)
  forecourt(world,[x,z,a],site=>{
    const lado=walkway(site,camino,1.846,0xdeb97e,M.dirt,color===azul?.018:.027)
    for(let i=1;i<camino.length-2;i++){
      const s=i%2
      const [u,v]=along(camino[i],lado[i][s],1.807)
      if(i%2===1)hito(site,u,v,color)
      for(let j=0;j<4;j++){
        const r=site.rng()
        const [l,h]=along(camino[i],camino[i+1],r)
        planta(site,l,h+(j%2?1:-1)*(2.357+site.rng()*2.572),i+j)
      }
    }
  },d*.5+7,255)
}

export function* sendasMolineta(world,tres,mirador,planta){
  if(!tres || !mirador)return
  // La cuadrícula del plano local prolonga las baldosas del barrio por
  // las dos laderas sin edificar. Se respeta la última hilera de casas.
  world.city.land.paint([[39,-2029],[33,-2106],[38,-2191],[26,-2278],
    [-84,-2328],[-247,-2293],[-249,-2112],[-203,-1961],[-145,-1943],
    [-98,-1948],[-12,-1961],[35,-1981]],SURFACE.rock)
  forecourt(world,[62,-2026,0],site=>{
    const camino=entrada.slice(1).map(([x,z])=>[x-62,z+2026])
    const lados=walkway(site,camino,1.869,0xd7b784,M.paving,.007)
    for(const j of [0,1])ribbon(site,lados.map(par=>par[j]),.134,0x99734a,M.tile,.016)
    cartel(site,-.975,-3.324,true)
    cartel(site,-24.469,-4.082,false)
    for(let j=0;j<6;j++){
      planta(site,-.976,-5.284-j*.677,j)
      planta(site,-22.684-j*.833,1.752+site.rng(),j+1)
    }
  },32,215)
  // El coche queda al norte del cruce. Las dos trazas comparten el
  // acceso señalizado y toman su color en la bifurcación tras las casas.
  tres.carAccess=mirador.carAccess=[69.39,-2041.819]
  rama(world,tres,arcos,azul,planta)
  yield
  rama(world,mirador,campita,ocre,planta)
}
