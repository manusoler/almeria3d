import { pretil } from './aparcamiento-orbera.js'
import { forecourt } from './forecourt.js'
import { kioscoJulio } from './kiosco-julio.js'
import { letters } from './lettering.js'
import { contorno, frente } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { along, distance, inside, offset, pose } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xefe9dc,gris=0xa7a392,acero=0x5d686a

// Nivelar la plaza antes de enlosarla. El modelo del terreno conserva
// una elevación de más de un metro bajo la cubierta del quiosco.
export function terrazaConcordia(world){
  const {city}=world
  const biblioteca=fincasCentro(city)(447.83,-198.18)
  if(!biblioteca || contorno(biblioteca).length!==24)return
  const {x,z,yaw}=frente(contorno(biblioteca),18)
  const centro=offset([x,z],36.212,-5.616,yaw)
  const cota=city.land.base(...offset([x,z],31.36,2.351,yaw))
  city.land.platform(...centro,10.392,6.293,yaw,5.698,cota)
  forecourt(world,[x,z,yaw],kioscoJulio,56,253)
  forecourt(world,[x,z,yaw],parking,69,235)
}

// El acceso al aparcamiento y la calle de la Concordia giran uno
// junto al otro. El interior de la curva deja una isleta con árboles.
function parking(site){
  const {tree,m,h,rng}=site
  const borde=[[51.13,-23.561],[49.411,-23.823],[43.829,-26.096],[40.242,-29.263],
    [39.096,-32.141],[39.651,-35.439],[41.879,-38.357]]
  for(let i=1;i<borde.length;i++){
    const a=borde[i-1],b=borde[i],d=distance(a,b)
    const n=Math.ceil(d/1.717),giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let j=0;j<n;j++){
      const punto=along(a,b,(j+.5)/n)
      pretil(site,...punto,d/n+.027,.218+.106*(i+j/n),giro)
    }
  }
  const jardin=[[49.317,-25.938],[44.235,-27.866],[41.548,-30.274],[40.811,-32.291],
    [41.744,-35.615],[44.451,-38.56],[48.359,-39.283]]
  paving(site,jardin,0x82985a,M.grass,.151,2.793,[],1.45)
  surface(site,jardin,.153)
  ribbon(site,jardin,.281,cal,M.marble,.178,true)
  for(const [u,v] of [[43.638,-32.506],[46.546,-28.663],[46.32,-36.821]]){
    const obj=tree(u,v,'tree',7.915+rng())
    if(obj)Object.assign(obj,{copa:'ficus',poda:true,anchoCopa:3.153})
  }
  for(let i=0;i<42;i++){
    const u=41+rng()*7.316,v=-38+rng()*12
    if(inside(u,v,jardin))m.ellipsoid(u,h(u,v)+.207,v,.591,.248+rng()*.182,.613,
      i%3?0x687d42:0x9ca84f,M.grass,6,3)
  }
}

// La tapia separa el 18 de Julio de la parada y de las dos entradas de
// la plaza. Cada paño absorbe la pendiente con un pequeño escalón.
function cierre({m,h},a,b,puerta){
  const n=Math.ceil(distance(a,b)/3.7)
  const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(let i=0;i<n;i++){
    const p=along(a,b,i/n),q=along(a,b,(i+1)/n),centro=along(p,q,.5),w=distance(p,q)
    const alto=Math.max(h(...p),h(...q))+2.179
    m.at(pose(centro[0],alto,centro[1],giro),()=>{
      if(i===puerta){
        m.box(0,-1.318,0,w,2.482,.076,acero,M.metal)
        for(let j=0;j<=32;j++)m.box((j/32-.5)*w,-1.311,0,.048,2.436,.109,0x939e9b,M.metal)
        for(const y of [-.135,-1.121])m.box(0,y,0,w,.073,.147,0x4c5653,M.metal)
        m.box(0,-1.25,0,.065,2.455,.163,acero,M.metal)
        return
      }
      m.box(0,-1.42,0,w+.022,2.728,.196,i%3?cal:0xd9d3be,M.plaster)
      m.box(0,-.055,0,w+.037,.114,.238,gris,M.marble)
      m.box(w/2,-1.275,0,.221,2.587,.267,cal,M.plaster)
      m.box(0,-2.14,0,w,.611,.23,gris,M.ashlar)
    })
  }
}

function solar(site){
  const {m,p,h,city,rng}=site
  const linde=[[-79.28,5.67],[-31.278,-22.216],[-29.43,18.534],[-62.326,36.64]]
  city.solidShape(linde.map(q=>p(...q)),2.314)
  paving(site,linde,0xb5a180,M.dirt,.058,4.114)
  for(const [i,a] of linde.entries())cierre(site,a,linde[(i+1)%linde.length],i===1?2:null)
  for(let j=0;j<258;j++){
    const x=-79+rng()*49,z=-22+rng()*59
    if(!inside(x,z,linde))continue
    m.ellipsoid(x,h(x,z)+.014,z,.236+rng()*.639,.111+rng()*.155,.36+rng()*.611,
      [0x938256,0x81764c,0x72784c,0xbeae92][j%4],M.dirt,6,3)
  }
}

export function concordia(site){
  const {m,prop,at}=site
  solar(site)
  // El paso de la biblioteca a la plaza queda al exterior de la
  // curva del aparcamiento. El asfalto ya lo genera la red de calles.
  const oeste=[[-85,-4],[-28,-36],[-22,-36],[-22,22],[-47,35],[-46,54],[-28,66],[-27,80],
    [-65,73],[-57,60],[-62,41],[-77,36]]
  paving(site,oeste,0xdac6af,M.tile,-.068,3.911,[],1.496)
  const x=-30.967,z=34.282
  prop(x,z,.079,2.86)
  at(x,z,-1.734,()=>{
    m.post(0,-.273,0,2.994,.061,acero,M.metal,9)
    m.box(0,2.376,0,.843,.94,.068,cal,M.metal)
    for(const s of [-1,1]){
      m.box(0,2.376,s*.036,.762,.846,.013,0x16568e,M.metal)
      letters(m,'P',[0,2.38,s*.052],[s,0],.532,.695,cal)
    }
  })
}
