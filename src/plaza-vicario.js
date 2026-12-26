import { aplauso } from './aplauso.js'
import { forecourt } from './forecourt.js'
import { edificiosVicario } from './edificios-vicario.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { cafePair, table } from './merenderos.js'
import { quioscoOnce } from './quioscos-rambla.js'
import { soportalVicario } from './soportal-vicario.js'
import { paving, ribbon, surface } from './suelo.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const plaza='Plaza Vicario Andrés Pérez Molina',cota=.137,hierro=0x2d2c32

// En el borde de la calle las dos luminarias están a distinta altura.
function farola({m,at,rect,city,p},u,v,doble){
  at(u,v,0,()=>{
    m.box(0,.085,0,.465,.198,.421,0x646267,M.metal)
    for(const s of [-1,1]){
      const alto=4.133+(s===1 && doble?1.336:0)
      m.box(0,alto*.5,s*.06,.186,alto,.113,hierro,M.metal)
      m.box(0,alto-.061,s*.614,.24,.122,1.203,hierro,M.metal)
      m.box(0,alto-.124,s*.718,.186,.032,.88,0xffefc6,M.lamp)
      const q=p(u,v+s*.718)
      city.fixture(q,city.land.base(...q)+alto-.133,.195)
    }
  })
  rect(u,v,.275,.267,5.441)
}

function aromatica({m,on,rng},u,v,h,r){
  const gris=h<.443
  m.ellipsoid(...on(u,v,.268+h*.375),r,h*.578,r*.92,gris?0x879a73:0x557043,M.grass,7,4)
  for(let i=0;i<4;i++){
    const a=2.41*i+u,du=Math.cos(a)*r,dv=Math.sin(a)*r
    const base=on(u+du*.413,v+dv*.413,.228)
    const alto=on(u+du*.93,v+dv*.93,.25+h*(.881+rng()*.357))
    m.quad([base[0]-.391*dv,base[1],base[2]+.391*du],[base[0]+.391*dv,base[1],base[2]-.391*du],
      [alto[0]+.445*dv,alto[1],alto[2]-.445*du],[alto[0]-.445*dv,alto[1],alto[2]+.445*du],
      gris?0xdeebd8:0xc2cd92,M.tree,[.004,.005,.996,.735],UP,[.7,.64,1,.95])
  }
}

function jardin(site){
  const {city,p,tree,rng,m,on}=site
  const borde=[[-3.716,4.118],[-2.973,5.539],[-1.402,6.268],[3.395,6.226],[4.904,5.404],
    [5.382,3.951],[5.075,-4.546],[3.556,-6.599],[-1.966,-6.713],[-3.673,-4.415]]
  paving(site,borde,0x9a7046,M.dirt,.217,1.626)
  ribbon(site,borde,.39,0x555458,M.ashlar,.127,true,.132)
  ribbon(site,borde.slice(4),.396,0xf4e1c5,M.marble,.273)
  for(const [x,z,r,h] of [[2.937,-2.337,3.554,8.243],[-1.727,3.409,2.117,5.737],[-1.772,-4.421,1.544,5.081]]){
    const t=tree(x,z,'tree',h)
    if(t)Object.assign(t,{copa:'ficus',poda:true,anchoCopa:r,y:city.land.base(t.x,t.z)+.213})
  }
  for(let i=0;i<15;i++){
    const x=(i%3)*1.898-1.177,z=Math.floor(i/3)*1.873-3.871
    m.ellipsoid(...on(x,z,.177),1.641,.368+rng()*.27,1.533,i%2?0x688042:0x788343,M.grass,8,4)
  }
  for(const s of [-1,1])for(let i=0;i<10;i++){
    aromatica(site,.681+s*(3.653+.16*rng()),i-4.654,.397+rng()*.782,.546+rng()*.224)
  }
  for(let i=0;i<8;i++){
    const x=i*.767-1.833
    aromatica(site,x,5.661,.269+rng()*.154,.397)
    for(let j=0;j<5;j++){
      const a=on(x+.249*Math.cos(j*2.39),5.723+.182*Math.sin(j*2.39),.551+rng()*.227)
      m.post(...a,.138,.022,j%3?0x89758f:0xb399bf,M.cloth,5,.008)
    }
    aromatica(site,i*.747-1.658,-5.796,.522+rng()*.441,.54)
  }
  city.solidShape(borde.map(q=>p(...q)),.91)
}

// Seis mesas descubiertas y la mampara transparente junto a la palmera.
// Hay sitio para levantarse entre las dos hileras y junto al jardín.
function terraza({world,m,p,on,a,y,h,city,rect,at,tree}){
  let i=0
  for(const z of [-5.382,-1.735,1.916])for(const x of [10.426,13.191]){
    m.at(pose(...on(x,z,cota),0),()=>table(m,hierro,0,2,hierro,0x985e3f))
    rect(x,z,.94,2.045,1.067)
    const suelo=y+h(x,z)+cota
    if([1,2,5].includes(i))cafePair(city,p(x,z),suelo,a,1+i,1.118*i)
    else freeTable(city,p(x,z),suelo,a)
    i++
  }
  const u=11.862,v=3.776,w=5.056
  at(u,v,0,()=>{
    m.box(0,.249,0,w,.217,.254,hierro,M.metal)
    for(let i=-2;i<=2;i++){
      const x=w*i/4
      m.box(x,1.003,0,.04,1.373,.042,hierro,M.metal)
    }
    m.box(0,1.598,0,w,.046,.048,hierro,M.metal)
  })
  const vidrio=new LandmarkMesh(),q=p(u,v)
  vidrio.at(pose(q[0],y+h(u,v),q[1],a),()=>vidrio.quad([-w/2,.346,0],[w/2,.346,0],
    [w/2,1.592,0],[-w/2,1.592,0],0x8db7bd,M.balustrade))
  world.attachLandmark(...q,vidrio,4,125,0,false,true)
  rect(u,v,w,.264,1.648)
  tree(u,v+1.173,'palm',5.174)
}

function ensanche(site){
  const contorno=[[-19.215,11.488],[16.01,11.488],[16.125,-9.984],[22.737,-10.26],
    [22.737,-13.242],[6.609,-13.659],[6.657,-15.318],[-19.215,-14.616]]
  paving(site,contorno,0xb7b6ba,M.paving,cota,2.947,[],1.372)
  surface(site,contorno,cota)
  const {city,a,p,rect}=site
  for(const x of [-5.478,-3.499,2.93,4.909]){
    const z=10.286,b=city.prop('bench',...p(x,z),a,.467,.952)
    b.y=city.land.base(b.x,b.z)+cota
    b.finish={family:'oliveros',paint:0xc56b44}
    rect(x,z,1.959,.576,.912)
  }
  for(const [x,z] of [[-7.023,10.736],[6.338,10.738],[-14.518,-6.578],[11.795,-1.706]])farola(site,x,z,z>10)
  jardin(site)
  aplauso(site,-5.854,-2.631,-.128)
  terraza(site)
}

export function* plazaVicario(world,e,finca){
  const {city}=world,giro=Math.atan2(e.dz,e.dx),centro=offset(e.a,72,-76,giro)
  const via=city.net.names.get(plaza)?.edges[0]
  if(!via?.road.foot || Math.hypot(via.a[0]-445.26,via.a[1]-455.62)>.12)return
  soportalVicario(city,finca)
  const {p}=forecourt(world,[...centro,giro],ensanche,34,217)
  forecourt(world,[...p(-31,5),giro],site=>{
    const losas=[[-13.124,-2.445],[-13.124,2.822],[11.785,3.221],[11.785,-2.206]]
    paving(site,losas,0xc0ad9a,M.tile,.134,3.319,[],1.564)
    surface(site,losas,.134)
  },17,212)
  yield
  const once=quioscoOnce(city,p(-12.72,9.04),giro-Math.PI/2,plaza,'ONCE · Plaza del Vicario',true)
  if(once)once.arrival={access:p(-10.49,7.77),face:once.face,carAccess:p(-11,14.88),pitch:-.119}
  vistaBarrio(city,'Oliveros',{key:'Aplauso',description:'El Aplauso · '+plaza,
    aliases:['Homenaje al personal sanitario','Manos de mármol de Macael','Monumento a los sanitarios','Plaza del Vicario'],
    access:p(-6.815,-.443),face:p(-6.492,-2.651),carAccess:p(-4.2,15.07),pitch:-.101,hour:15.711})
  yield
  edificiosVicario(city,finca,p,plaza)
}
