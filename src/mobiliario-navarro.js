import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { offset, TAU } from './math.js'
import { M } from './mesh.js'

const hierro=0x323837,plata=0xb3ada3,hojas=0x4b6939

// La lámpara cuelga de un brazo de forja en espiral. El punto de luz
// se calcula con el mismo vuelo que la pantalla, incluso en la esquina.
export function aplique({m,x,z,city,at,a},b,i,l,h){
  if(!b)return
  const f=frente(contorno(b),i)
  const p=offset([f.x,f.z],l-f.w/2,0,f.yaw)
  const u=(p[0]-x)*Math.cos(a)+(p[1]-z)*Math.sin(a)
  const v=(p[1]-z)*Math.cos(a)-(p[0]-x)*Math.sin(a)
  at(u,v,f.yaw-a,()=>{
    m.box(0,h-.258,.173,.178,.931,.384,hierro,M.metal)
    const brazo=t=>[0,h+.297*Math.sin(t*Math.PI)-.146*t,.236+t*1.126]
    const curva=t=>[0,h-.387+Math.cos(t*TAU)*(.084+.139*t),.563+Math.sin(t*TAU)*(.084+.244*t)]
    for(let j=0;j<12;j++){
      m.tube(brazo(j/12),brazo((j+1)/12),.034,.034,hierro,M.metal,6,false)
      m.tube(curva(j/12),curva((j+1)/12),.022,.022,hierro,M.metal,5,false)
    }
    m.tube([0,h-.611,.236],brazo(.656),.022,.022,hierro,M.metal,5)
    m.post(0,h-.286,1.362,.154,.258,hierro,M.metal,12,.061)
    m.ellipsoid(0,h-.288,1.362,.198,.096,.198,0xffefc3,M.lamp,9,4)
  })
  city.fixture(offset(p,0,1.362,f.yaw),city.land.base(...p)+h-.369,.561)
}

function florera({m,city,p,at,rect,rng},u,v){
  for(const x of [u-.637,u,u+.637]){
    if(city.collision(...p(x,v),.454) || city.net.surface(...p(x,v),.355,true))return
  }
  rect(u,v,1.573,.491,.791)
  at(u,v,0,()=>{
    m.box(0,.348,0,1.531,.521,.439,hierro,M.metal)
    m.box(0,.595,0,1.579,.062,.494,0x535553,M.metal)
    m.floor(0,.632,0,1.526,.44,0x574236,M.dirt)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.242
      m.ellipsoid(x,.672,0,.204,.172,.226,hojas,M.grass,6,3)
      for(let j=0;j<3;j++){
        const a=x+rng()*.159-.085,z=rng()*.327-.163,y=.793+rng()*.181
        const color=(i+j)%3===1?0xf9eee7:j%2?0xd62772:0xf85b9e
        m.tube([a,.681,z],[a,y,z],.007,.005,hojas,M.plaster,4,false)
        m.ellipsoid(a,y,z,.087,.058,.081,color,M.plaster,5,3)
      }
    }
  })
}

function granito({m,p,city,at,prop},u,v){
  if(city.collision(...p(u,v),.493) || city.net.surface(...p(u,v),.334,true))return
  prop(u,v,.195,.552)
  at(u,v,0,()=>{
    m.box(0,.312,0,.333,.477,.343,0x8e8881,M.marble)
    m.box(0,.554,0,.328,.017,.333,plata,M.marble)
  })
}

function pivote({m,p,city,at,prop},u,v){
  if(city.collision(...p(u,v),.346) || city.net.surface(...p(u,v),.211,true))return
  prop(u,v,.102,.755)
  at(u,v,0,()=>{
    m.post(0,.076,0,.067,.117,hierro,M.metal,9)
    m.post(0,.142,0,.546,.064,hierro,M.metal,9,.083)
    m.post(0,.698,0,.047,.099,hierro,M.metal,9)
    m.ellipsoid(0,.75,0,.095,.044,.095,hierro,M.metal,8,3)
  })
}

function alcorque({city,p,at,a,m},u,v,y,alto){
  const pos=p(u,v)
  if(city.collision(...pos,.553) || city.net.surface(...pos,.463,true))return
  const arbol=city.prop('tree',...pos,a,.187,alto)
  arbol.copa='redonda'
  arbol.anchoCopa=alto*.263
  arbol.y=city.land.base(...pos)+y
  at(u,v,0,()=>{
    m.box(0,y+.021,0,.976,.174,.976,0x927969,M.marble)
    m.floor(0,y+.113,0,.857,.857,0x504231,M.dirt)
  })
}

function peatonal(site){
  for(const u of [10.227,20.724,31.112]){
    alcorque(site,u,2.184,-.052,6.214)
    alcorque(site,u-1.071,-1.774,-.052,6.855)
  }
}

function alix(site,b){
  const {p,city,a}=site
  for(const u of [1.476,4.118,6.551,8.983,12.715,15.148,17.619])pivote(site,u,3.376-u*.022)
  for(const u of [2.431,4.118,7.663,10.084,12.986,15.505])pivote(site,u,8.126-u*.022)
  alcorque(site,5.717,8.335,.091,8.174)
  const banco=city.prop('bench',...p(10.855,2.964),a,.423,.937)
  banco.finish={family:'acero',paint:plata}
  aplique(site,b,0,9.521,5.76)
}

function navarro(site,finca,esquina,casa,pares){
  // El 25 se adelanta hasta el bordillo. Dejar libre la acera norte
  // desde el último par de cubos del 23 hasta la vuelta a Orberá.
  for(const s of [-1,1]){
    for(const x of [7.187,17.586,27.846,38.476,48.66,59.369,69.673,79.983]){
      const u=x+(s<0?1.475:0)-47
      if(s<0 && x>54)continue
      florera(site,u,s*2.176)
      // El último cubo queda antes del itinerario transversal de Orberá.
      for(const d of [3.383,6.776])if(x+d<85)granito(site,u+d,s*2.083)
    }
  }
  aplique(site,esquina,5,6.256,5.715)
  aplique(site,casa,0,4.913,5.743)
  aplique(site,pares,3,15.542,5.248)
  aplique(site,finca(229.21,15.11),0,11.629,5.721)
  const optica=site.city.buildingAt(...site.p(22.7,5.76))
  if(optica?.umbralNavarro)aplique(site,optica,6,.371,5.893)
}

export function* mobiliarioNavarro(world,finca,b,casa,pares){
  const {city}=world
  const f=frente(contorno(b),0)
  forecourt(world,[...contorno(b)[0],f.yaw],site=>alix(site,b),22,125)
  yield
  const calle=city.net.names.get('Calle García Alix')?.edges.find(t=>t.alix)
  if(calle)forecourt(world,[...calle.a,Math.atan2(calle.dz,calle.dx)],peatonal,36,125)
  const e=city.net.names.get('Calle Navarro Rodrigo')?.edges.find(t=>t.luzEnFachada)
  if(e){
    const a=Math.atan2(-e.dz,-e.dx)
    forecourt(world,[...offset(e.b,47,0,a),a],site=>navarro(site,finca,b,casa,pares),49,143)
  }
}
