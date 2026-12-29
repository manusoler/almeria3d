import { ribera } from './ribera.js'
import { prepareBay } from './bahia.js'
import { costacabana } from './costacabana.js'
import { sandLife } from './playas.js'
import { refreshments } from './merenderos.js'
import { lifeguards } from './salvamento.js'
import { meetingCorners } from './esquinas.js'
import { villaPepita } from './villa-pepita.js'
import { paseoMaritimo } from './paseo-mar.js'
import { padillaSchools } from './padilla.js'
import { youthPavilion } from './rivera.js'
import { youthStadium } from './juventud.js'
import { estadioAccess } from './goleta.js'
import { swimmingClub } from './club.js'
import { fairWheel } from './wheel.js'
import { portada } from './portada.js'
import { urbanAvenue } from './avenida.js'
import { forecourt } from './landscape.js'
import { otherMolinosCourts } from './cortes.js'
import { deportesMolinos } from './molinos-deporte.js'
import { historicMolinos } from './molinos.js'
import { sanIsidro } from './regiones.js'
import { bolaAzul } from './bola.js'
import { moises } from './regiones-plan.js'
import { rafael, sportsHall } from './pabellones.js'
import { nueva } from './nueva.js'
import { schools } from './institutos.js'
import { residences } from './trivium.js'
import { sportingPlaza } from './explanada.js'
import { palace } from './palacio.js'
import { runningTrack } from './annex.js'
import { urbano } from './urbano.js'
import { barcelona } from './barcelona.js'
import { bridges } from './bridges.js'
import { hoya } from './hoya.js'
import { lighthouse } from './lighthouses.js'
import { salmeron } from './salmeron.js'
import { campus } from './campus.js'
import { parks } from './parks.js'
import { velas } from './rambla.js'
import { bullring } from './toros.js'
import { abastos, pavia } from './abastos.js'
import { supermarket } from './market.js'
import { fortress } from './fortress.js'
import { sagradoCorazon } from './casco-oeste-cristobal.js'
import { huellasJayran } from './casco-oeste-jayran.js'
import { torreHomenaje } from './casco-oeste-castillo.js'
import { stadium } from './stadium.js'
import { auditorium } from './auditorium.js'
import { streetCourts } from './courts.js'
import { fortBelt } from './fortress-plan.js'
import { station } from './estacion.js'
import { masonry } from './architecture.js'
import { cathedral } from './cathedral.js'
import { cloister } from './claustro.js'
import { port, platforms } from './port.js'
import { heritage } from './heritage.js'
import { shoppingPark } from './mediterraneo.js'
import { generalifeResidences } from './generalife.js'
import { torreCardenas } from './torrecardenas.js'
import { hospitalDistrict } from './hospital.js'
import { exteriorBahia } from './consultas-bahia.js'
import { juanRojas } from './juan-rojas.js'
import { northDistrict } from './north.js'
import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { caves } from './caves.js'
import { memorial } from './memorial.js'
import { cable } from './cable.js'
import { TAU, along, area, bounds, clamp, distance, len2, mix, offset, pose, random, unit } from './math.js'

const stone=0xffeed1, cream=0xf9e2bf, limestone=0xe5ca9d, bronze=0x5c6358
function merlons(m,x,y,z,len,w,d,c,step=1.49) {
  const count=Math.floor(len/step)
  for(let i=0;i<count;i++) m.box(x+(i-(count-1)*.5)*len/count,y+.53,z,w,1.06,d,c,M.plaster,false)
}
function shadowSide(m,x,y,z,w,h,depth) {
  m.box(x,y+h*.5,z,w,h,depth,0x382d24,M.rubber)
}
function* alcazaba(world) {
  const {city}=world, land=city.land, m=new LandmarkMesh()
  const belt=city.survey?fortBelt:[[-844,-110],[-826,-170],[-774,-194],[-696,-169],[-640,-135],[-569,-122],[-539,-63],[-545,-24],[-592,-10],[-641,-31],[-724,-40],[-782,-79]]
  const material=0xfcebd6
  function tower(x,z,w,h,round=false){
    if(city.map.source!=='local' && city.net.surface(x,z,w*.61))return
    const y=land.base(x,z)
    let foot=y-6
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      foot=Math.min(foot,land.triangleHeight(x+i*w*.5,z+j*w*.5)-.55)
    }
    if (round) {
      m.post(x,foot,z,y+h-foot,w/2,material,M.stone,18,w*.46)
      m.post(x,y+h-.6,z,.6,w*.498,limestone,M.plaster,18)
      for(let i=0;i<18;i++) m.at(pose(x,y+h,z,TAU*i/18),()=>m.box(0,.66,w*.43,1,1.32,.93,cream,M.plaster,false))
    } else {
      masonry(m,x,foot,z,w,y+h-foot,w,material)
      m.box(x,y+h-.34,z,w+.22,.31,w+.22,0xd4ac76,M.plaster)
      for(const s of [-1,1]) {
        merlons(m,x,y+h,z+s*(w/2-.4),w,.8,.82,limestone)
        m.at(pose(x,y+h,z,Math.PI/2),()=>merlons(m,0,0,s*(w/2-.4),w-1.6,.8,.82,limestone))
        for(let i=-1;i<=1;i++) shadowSide(m,x+i*w*.264,y+h-3.1,z+s*(w/2+.011),.21,1.32,.05)
      }
    }
    if (!city.net.surface(x,z,w*.5)) city.prop('wall',x,z,0,w*.45,h)
  }
  function wall(a,b,h=9) {
    const len=distance(a,b),n=Math.ceil(len/3.01)
    const theta=Math.atan2(b[1]-a[1],b[0]-a[0])
    let gap=-1
    // Carry a shallow arch over paths on the steep side of the rampart.
    // Springing and soffit follow the grade of the underlying road.
    const archway=end=>{
      const w=len*(end-gap)/n
      const position=(t,side,band=0,base=false)=>{
        const p=along(a,b,(gap+(end-gap)*t)/n)
        const [u,v]=offset(p,0,side*(band?.025:0)+side*1.214,theta)
        const f=1-Math.sqrt(Math.max(0,4*t*(1-t)))
        const y=land.base(...p)+h-1.752
        return [u,y+(base?.761:-Math.min(w*.223,h*.199)*f+band-.626),v]
      }
      const k=Math.max(9,Math.ceil(w/.613))
      for(let j=0;j<k;j++){
        const d=j/k,e=(j+1)/k
        for(const s of [-1,1]){
          m.quad(position(d,s),position(e,s),position(e,s,0,true),position(d,s,0,true),0xdab88a,M.plaster)
          m.quad(position(d,s,.018),position(e,s,.018),position(e,s,.374),position(d,s,.374),j%2?stone:limestone,M.plaster)
        }
        m.quad(position(d,-1),position(e,-1),position(e,1),position(d,1),0xbc916d,M.stone)
      }
      gap=-1
    }
    for(let i=0;i<n;i++) {
      const t=(i+.5)/n
      const [x,z]=along(a,b,t),y=land.base(x,z)
      const w=len/n+.088
      const road=city.net.surface(x,z,1.95)
      if (road) {
        if(gap<0)gap=i
        m.at(pose(x,y+h-1.8,z,theta),()=>masonry(m,0,0,0,w,1.8,2.42,material))
        if(i===n-1)archway(n)
      } else {
        if(gap>=0)archway(i)
        m.at(pose(x,y,z,theta),()=>masonry(m,0,-2.5,0,w,h+2.5,2.42,material))
        city.prop('wall',x,z,0,1.37,h)
      }
      m.at(pose(x,y+h,z,theta),()=>{
        m.box(0,-.18,0,w,.34,2.57,0xd9b57e,M.plaster)
        merlons(m,0,0,0,w,.84,1.61,limestone,1.41)
      })
    }
  }
  for(let i=0;i<belt.length;i++) {
    if(land.ascent && i>=6 && i<18)continue
    const a=belt[i],b=belt[(i+1)%belt.length]
    wall(a,b,i<3?11:8.6)
    if(!land.ascent || i!==18)tower(...a,i<3?14:9,i<3?17:12,i===0 || i===2 || i===11)
  }
  if(city.survey){
    wall([-811.94,-184.53],[-807.61,-164.07],11.13)
    wall([-807.61,-164.07],[-817.13,-123.81],11.13)
    for(const [x,z,r,h] of [[-857,-144,14,14],[-821,-135,11,14]])tower(x,z,r,h,true)
    torreHomenaje(city,m)
  }else{
    wall([-770,-193],[-756,-60],11)
    if(city.map.source!=='local')wall([-642,-135],[-641,-31],10)
    if(city.map.source==='local')torreHomenaje(city,m)
    else tower(-784,-134,19,20)
    tower(-640,-93,9,16)
  }
  yield
  yield* fortress(world)
  const rng=random(247)
  for(const [x,z,count,yaw] of [[-628,-48,11,.34],[-581,-83,9,.12],[-664,-63,8,.35],[-695,-119,12,.43],
    [-533,-144,7,-.64],[-591,26,6,-.04],[-519,-167,9,-.35],[-373,-259,5,-.51]]){
    // Los árboles de la Hoya siguen las paratas y el paseo de las Gacelas.
    if(city.survey && (x===-533 || x===-519))continue
    // Los bancales del primer recinto ya contienen su arbolado.
    if((land.ascent || city.map.source==='local') && (x===-628 || x===-581))continue
    // La última fila ocupaba la nueva plaza mirador de San Cristóbal.
    if(x===-373 && (city.survey || city.map.source==='local'))continue
    for(let i=0;i<count;i++){
      // Despejar el eje de la ermita y el paso bajo la campana.
      const retiro=city.survey && x===-695 && i===6?-4.94:0
      const [u,v]=offset([x,z],(i-count*.5)*5.64+retiro,rng()*2.2,yaw)
      if(land.ascent && city.stepAt(u,v)!=null)continue
      if(city.net.surface(u,v,.52) || city.objectAt(u,v,1.58) || city.buildingAt(u,v,1.45)) continue
      city.prop(i%5===3?'palm':'cypress',u,v,yaw,.26,6.83+rng()*4.23)
    }
  }
  // El plano de detalle sigue las huellas de la muralla. Si faltan,
  // se conserva la aproximación sin cruzar la explanada del monumento.
  const path=huellasJayran(city)?[]:city.survey?[[-665,-159],[-623,-193],[-595,-229],[-558,-264],[-513,-287],[-476,-309],[-433,-320],[-416,-287]]:[[-564,-119],[-545,-160],[-544,-208],[-510,-234],[-462,-249],[-411,-279],[-354,-289]]
  for (let i=1;i<path.length;i++){
    wall(path[i-1],path[i],!city.survey && i===path.length-1?6.75:5.3)
    tower(...path[i],7.2,8.05,true)
  }
  sagradoCorazon(world)
  world.attachLandmark(-652,-99,m,363,2950,.85)
}

function fountains(world) {
  const m=new LandmarkMesh(),land=world.city.land
  for(const [x,z,r] of [[558,-420,8.3],[-93,7,3.11]]) {
    if(x===-93 && world.city.survey)continue // La fuente de San Pedro se dibuja con la plaza.
    if(world.city.net.surface(x,z,r) || world.city.buildingAt(x,z,r))continue
    const y=land.base(x,z)
    m.post(x,y-.22,z,.79,r,0xeee2ca,M.plaster,24)
    m.post(x,y+.58,z,.1,r-.41,0x2d99b2,M.glass,24)
    m.post(x,y+.66,z,2.2,.43,0xb6aea1,M.plaster,10)
    m.post(x,y+2.81,z,.31,r*.37,limestone,M.plaster,24,r*.46)
    m.post(x,y+3.1,z,.91,.23,bronze,M.metal,10)
    if (!world.city.net.surface(x,z,r))world.city.prop('wall',x,z,0,r,.76)
  }
  world.attachLandmark(95,194,m,700)
}

function waterfront(world) {
  const {city}=world, m=new LandmarkMesh(),r=random(2047)
  const umbrellas=[0xf9ead8,0xeeb15a,0x5ca9bc,0xde765b]
  for(let i=0;i<116;i++){
    const x=971+i*16.5+r()*4
    let z=1110
    while(z<2450 && !city.land.water(x,z)) z+=3
    if (z>2350 || z<1230) continue
    z-=15+26*r()
    const y=city.land.height(x,z)
    if(city.net.surface(x,z,3.2) || city.buildingAt(x,z,2)) continue
    if (r()>.5) {
      m.post(x,y-.2,z,2.38,.038,0xd3c5a6,M.plaster,6)
      const c=umbrellas[Math.floor(r()*4)]
      for(let j=0;j<10;j++){
        const a=j*TAU/10,b=(j+1)*TAU/10
        m.tri([x,y+2.42,z],[x+1.6*Math.cos(a),y+1.86,z+1.6*Math.sin(a)],[x+1.6*Math.cos(b),y+1.86,z+1.6*Math.sin(b)],j%2?0xf9f4e3:c,M.cloth)
      }
      m.at(pose(x,y,z,-.48),()=>m.floor(.29,.084,1.1,.97,2.05,c,M.cloth))
    } else if (i%9===0) {
      m.at(pose(x,y,z,.33),()=>{
        for(const s of [-1,1]) for(const u of [-1,1]) m.post(s*1.2,-.25,u*1.25,3.57,.14,0xd9c298,M.bark,6)
        m.box(0,3.76,0,3.5,1.18,3.4,0xf2eee6,M.plaster)
        m.box(0,4.76,0,3.46,.92,3.37,0x528096,M.glass)
        m.box(0,5.32,0,4.09,.28,4.46,0xdc5141)
      })
    }
  }
  world.attachLandmark(1900,1734,m,1150,2010,0)
}
export function* addLandmarks(world){
  // Order matters. Later construction checks the plots, entrances and
  // obstacles already reserved by earlier buildings.
  function* group(...builders){
    for(const build of builders){
      // A large site can be a generator that yields between its parts.
      const parts=build(world)
      if(typeof parts?.next==='function')yield* parts
      yield
    }
  }
  const local=world.city.map.source==='local'
  yield* group(supermarket,residences,schools,nueva,rafael,urbanAvenue,youthStadium,
    youthPavilion,padillaSchools)
  sportsHall(world,moises,51,true)
  yield* group(bolaAzul,sanIsidro,historicMolinos,deportesMolinos,otherMolinosCourts,
    portada,fairWheel,swimmingClub,estadioAccess)
  if(local)forecourt(world)
  yield* group(salmeron,barcelona,urbano)
  if(local)northDistrict(world)
  if(world.city.survey)yield* group(shoppingPark,juanRojas,hospitalDistrict,torreCardenas,
    generalifeResidences,villaPepita,meetingCorners)
  if(local || world.city.survey)yield* group(exteriorBahia)
  yield [64,'Preparando la Universidad…']
  yield* group(campus,parks)
  yield [65,'Situando el centro histórico…']
  yield* group(heritage,alcazaba)
  if(local)yield* group(hoya)
  if(local)yield* group(caves)
  yield* group(cathedral,cloister,station,cable,memorial,bullring)
  yield [66,'Preparando el Estadio y el Palacio…']
  yield* group(stadium,runningTrack,palace,sportingPlaza,lighthouse,abastos,pavia,
    auditorium,streetCourts,velas,fountains)
  yield [67,'Trazando el puerto y las playas…']
  yield* group(ribera,prepareBay,port)
  yield* bridges(world)
  platforms(world)
  if(world.city.survey)yield* group(paseoMaritimo,lifeguards,refreshments,sandLife,costacabana)
  else waterfront(world)
}
