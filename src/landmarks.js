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
import { stadium } from './stadium.js'
import { auditorium } from './auditorium.js'
import { streetCourts } from './courts.js'
import { fortBelt } from './fortress-plan.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh,masonry } from './architecture.js'
import { cathedral } from './cathedral.js'
import { port, platforms } from './port.js'
import { heritage } from './heritage.js'
import { shoppingPark } from './mediterraneo.js'
import { generalifeResidences } from './generalife.js'
import { torreCardenas } from './torrecardenas.js'
import { hospitalDistrict } from './hospital.js'
import { juanRojas } from './juan-rojas.js'
import { northDistrict } from './north.js'
import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { caves } from './caves.js'
import { memorial } from './memorial.js'
import { cable } from './cable.js'
import { TAU, along, area, bounds, clamp, distance, len2, mix, offset, pose, random, unit } from './math.js'

const stone=0xffeed1, cream=0xf9e2bf, limestone=0xe5ca9d, bronze=0x5c6358, iron=0x72432d
function merlons(m,x,y,z,len,w,d,c,step=1.49) {
  const count=Math.floor(len/step)
  for(let i=0;i<count;i++) m.box(x+(i-(count-1)*.5)*len/count,y+.53,z,w,1.06,d,c,M.plaster,false)
}
function arch(m,x,y,z,w,h,fill=0x382921,trim=cream) {
  const r=w*.5, top=y+h-r
  m.quad([x-r,y,z],[x+r,y,z],[x+r,top,z],[x-r,top,z],fill,M.plaster)
  for(let s of [-1,1]) m.box(x+s*r,top*.5+y*.5,z,.23,top-y,.32,trim,M.plaster)
  for(let i=0;i<14;i++){
    const t=i*Math.PI/14,u=(i+1)*Math.PI/14
    const a=[x+Math.cos(t)*r,top+Math.sin(t)*r,z],b=[x+Math.cos(u)*r,top+Math.sin(u)*r,z]
    m.tri([x,top,z],a,b,fill)
    m.tube(a,b,.136,.136,trim,M.plaster,5,false)
  }
}
function shadowSide(m,x,y,z,w,h,depth) {
  m.box(x,y+h*.5,z,w,h,depth,0x382d24,M.rubber)
}
function alcazaba(world) {
  const {city}=world, land=city.land, m=new LandmarkMesh()
  const belt=city.survey?fortBelt:[[-844,-110],[-826,-170],[-774,-194],[-696,-169],[-640,-135],[-569,-122],[-539,-63],[-545,-24],[-592,-10],[-641,-31],[-724,-40],[-782,-79]]
  const material=0xfcebd6
  function tower(x,z,w,h,round=false){
    if(city.map.source!=='local' && city.net.surface(x,z,w*.61))return
    const y=land.base(x,z)
    if (round) {
      m.post(x,y-6,z,h+6,w/2,material,M.stone,18,w*.46)
      m.post(x,y+h-.6,z,.6,w*.498,limestone,M.plaster,18)
      for(let i=0;i<18;i++) m.at(pose(x,y+h,z,TAU*i/18),()=>m.box(0,.66,w*.43,1,1.32,.93,cream,M.plaster,false))
    } else {
      masonry(m,x,y-5,z,w,h+5,w,material)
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
    const a=belt[i],b=belt[(i+1)%belt.length]
    wall(a,b,i<3?11:8.6)
    tower(...a,i<3?14:9,i<3?17:12,i===0 || i===2 || i===11)
  }
  if(city.survey){
    wall([-805,-184],[-810,-127],11.13)
    for(const [x,z,r,h] of [[-857,-144,14,14],[-816,-171,13,16.3],[-821,-135,11,14],[-782,-155,16,15]])tower(x,z,r,h,true)
  }else{
    wall([-770,-193],[-756,-60],11)
    wall([-642,-135],[-641,-31],10)
    tower(-784,-134,19,20)
    tower(-640,-93,9,16)
  }
  fortress(world)
  const rng=random(247)
  for(const [x,z,count,yaw] of [[-628,-48,11,.34],[-581,-83,9,.12],[-664,-63,8,.35],[-695,-119,12,.43],
    [-533,-144,7,-.64],[-591,26,6,-.04],[-519,-167,9,-.35],[-373,-259,5,-.51]]){
    for(let i=0;i<count;i++){
      const [u,v]=offset([x,z],(i-count*.5)*5.64,rng()*2.2,yaw)
      if(city.net.surface(u,v,.52) || city.objectAt(u,v,1.58) || city.buildingAt(u,v,1.45)) continue
      city.prop(i%5===3?'palm':'cypress',u,v,yaw,.26,6.83+rng()*4.23)
    }
  }
  const path=city.survey?[[-665,-159],[-623,-193],[-595,-229],[-558,-264],[-513,-287],[-476,-309],[-433,-320],[-416,-287],[-401,-271]]:[[-564,-119],[-545,-160],[-544,-208],[-510,-234],[-462,-249],[-411,-279],[-354,-289]]
  for (let i=1;i<path.length;i++){
    wall(path[i-1],path[i],5.3)
    tower(...path[i],7.2,8.05,true)
  }
  const sy=land.base(-401,-269)
  masonry(m,-401,sy-2,-269,6.7,7,6.7,stone)
  m.post(-401,sy+4.8,-269,2.2,2.85,limestone,M.plaster,12,2.32)
  m.post(-401,sy+7,-269,6.72,1.63,0xe5ded1,M.plaster,12,.87)
  m.ellipsoid(-401,sy+14.2,-269,.73,.96,.78,0xeae3cf,M.plaster)
  m.tube([-401,sy+12,-269],[-403.6,sy+13,-269],.64,.27,0xd7d1c6,M.plaster)
  m.tube([-401,sy+12,-269],[-398.4,sy+13,-269],.64,.27,0xd7d1c6,M.plaster)
  world.attachLandmark(-652,-99,m,363,2950,.85)
}

function station(world) {
  const {city}=world, m=new LandmarkMesh(), site=fitPlot(city,704,612,87,16,-.371,/estaci[oó]n|ferrocarril/i)
  if(!site)return
  const [x,z,scale,yaw]=site
  entrance(city,8,[704,612,-.371],site)
  city.solid(x,z,86*scale,15*scale,yaw,15*scale)
  m.at(pose(x,city.land.base(x,z)-.51,z,yaw),()=>{
    const wall=0xca7352, structure=0x8c4d39
    for(const s of [-1,1]) {
      const a=s*28
      masonry(m,a,0,0,30,10.61,15,wall,M.plaster)
      for(const t of [0,4.9,9.97]) m.box(a,t+.35,0,30.82,.38,15.36,cream,M.plaster)
      for(const u of [-11.4,-5.7,0,5.7,11.4]){
        for(const v of [-7.56,7.56]){
          arch(m,a+u,.4,v,2.47,3.77,0x36404a)
          arch(m,a+u,5.65,v,2.22,3.31,0x33404a)
          m.box(a+u,5.57,v,3.18,.27,.54,limestone,M.plaster)
        }
      }
      for(const u of [-13.9,13.9]) m.box(a+u,5.44,-7.59,.88,10.88,.8,cream,M.plaster)
      m.box(a,10.85,0,30.35,.55,15.5,structure,M.plaster)
      m.box(a,11.35,0,27,.56,12.73,0x5e645d,M.metal)
    }
    m.box(0,7.8,0,26,15.6,15,structure,M.plaster)
    for(const s of [-1,1]){
      const zz=s*7.58
      m.quad([-12.9*s,.16,zz],[12.9*s,.16,zz],[12.9*s,15.6,zz],[-12.9*s,15.6,zz],0xffffff,M.station)
      for(const i of [-13,-9,9,13]) m.post(i,0,zz,16,.22,iron,M.metal,8)
      m.tri([-13,15.6,zz],[13,15.6,zz],[0,18.2,zz],0x52636c,M.glass)
      for(let i=-12;i<=12;i++) m.box(i,15.6+(13-Math.abs(i))*.096,zz,.096,(13-Math.abs(i))*.192,.23,iron,M.metal)
      m.quad([s*13,15.66,7.87],[s*13,15.66,-7.87],[0,18.2,-7.87],[0,18.2,7.87],0x7d7b6f,M.metal)
    }
    m.box(0,5.81,-7.75,8.35,1.15,.42,cream,M.plaster)
    m.quad([4,5.29,-7.97],[-4,5.29,-7.97],[-4,6.29,-7.97],[4,6.29,-7.97],0xffffff,M.decal,[0,.879,1,.999])
  })
  fitMesh(m,x,city.land.base(x,z),z,scale)
  world.attachLandmark(x,z,m)
}

function fountains(world) {
  const m=new LandmarkMesh(),land=world.city.land
  for(const [x,z,r] of [[558,-420,8.3],[-93,7,3.11]]) {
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

function harbour(world){
  const m=new LandmarkMesh(), sea=world.city.land, r=random(173)
  for(const [x,z,yaw] of [[-561,935,.45],[-141,1060,.46],[-1097,1052,-1.34]]) {
    if (!sea.water(x,z)) continue
    m.at(pose(x,0,z,yaw),()=>{
      m.box(0,2.1,0,24,5.2,125,0x243b4b,M.metal)
      m.box(0,5.55,0,24.3,1.9,126,0x206b84,M.metal)
      m.box(0,10.25,0,23.91,7.61,125.3,0xf1f0e2,M.plaster)
      for (let s of [-1,1]) {
        m.tri([s*12,6,-62],[s*12,14,-62],[0,14,-88],0xe8edeb)
        m.tri([s*12,6,-62],[0,14,-88],[0,.21,-77],0x275674)
        m.box(s*12,12,0,.2,1.3,114,0x475465,M.glass)
        for(let i=0;i<11;i++)m.ellipsoid(s*11.83,15.3,-45+i*9,.96,1.28,3.54,0xe68c47,M.plaster,6,4)
      }
      for(let j=0;j<4;j++) {
        m.box(0,15+j*2.7,-8,21,2.94,106-6*j,0xf8f8ef,M.plaster)
        m.box(0,15.4+j*2.7,-8,21.2,1.11,106.27-6*j,0x344c5c,M.glass)
      }
      m.box(0,26,16,8,11,13,0x1d708b,M.plaster)
      m.box(0,31,16,8.1,2.25,13.2,0x27323b,M.metal)
      m.post(0,24,-33,12,.45,0xf5ebda,M.metal)
    })
  }
  for(const [x,z] of [[-853,707],[-768,695],[-369,872],[-1448,515],[-1247,508]]){
    m.at(pose(x,0,z,r()),()=>{
      for(let s of [-1,1]){
        m.tube([s*5,1.4,0],[s*2,27,0],.84,.62,0x3f6282,M.metal,6)
        for(let i=0;i<8;i++){
          m.tube([s*1.52,26+3*i,4-4*i],[s*1.52,29+3*i,-4*i],.44,.43,0xe7a449,M.metal,6)
          m.tube([s*1.52,26+3*i,4-4*i],[-s*1.52,29+3*i,-4*i],.169,.167,0xe7a449,M.metal,5)
        }
      }
      m.box(0,23,1,7,5.51,11.4,0x33557b)
      m.tube([0,50,-28],[0,14,-28],.059,.063,0x363638,M.metal,5)
    })
  }
  world.attachLandmark(-572,989,m,1000,3080,.26)
  const boats=new LandmarkMesh()
  for(let i=0;i<42;i++){
    const x=535+r()*263,z=1119+r()*229
    if(!sea.water(x,z)) continue
    boats.at(pose(x,.13,z,.44+r()*.48),()=>{
      boats.box(0,.27,0,2.8,1.01,8.3,0xe3e6e2,M.plaster)
      boats.box(0,1.11,.1,2.17,.77,3.14,0xbecbcc,M.glass)
      boats.post(0,.56,-.56,11+r()*4,.063,0xcac9b9,M.metal,5)
      boats.tube([0,2.26,-.56],[0,2.26,3.05],.11,.11,0xf7eed4,M.cloth,5,false)
    })
  }
  for(const [x,z,a] of [[-118,1793,1.36],[1477,2450,-1.5],[2400,2773,-2.4],[4660,2708,-1.6]]) {
    boats.at(pose(x,.3,z,a),()=>{
      boats.box(0,.27,0,3.7,1.65,13.1,0xedece3,M.plaster)
      boats.post(0,.67,0,21,.11,0xccc8b7,M.metal,6)
      boats.tri([0,20,0],[0,2.7,6.12],[0,2.7,0],0xf5f1da,M.cloth)
      boats.tri([0,18,0],[0,1.37,-6.45],[0,2.68,-1],0xf7eed4,M.cloth)
    })
  }
  world.attachLandmark(1100,1500,boats,925,3620,.09)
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
  yield [67,'Preparando la Universidad…']
  yield* group(campus,parks)
  yield [68,'Situando el centro histórico…']
  yield* group(heritage,alcazaba)
  if(local)yield* group(hoya,caves)
  yield* group(cathedral,station,cable,memorial,bullring)
  yield [70,'Preparando el Estadio y el Palacio…']
  yield* group(stadium,runningTrack,palace,sportingPlaza,lighthouse,abastos,pavia,
    auditorium,streetCourts,velas,fountains)
  yield [72,'Trazando el puerto y las playas…']
  yield* group(harbour,port)
  yield* bridges(world)
  platforms(world)
  if(world.city.survey)yield* group(paseoMaritimo,lifeguards,refreshments,sandLife)
  else waterfront(world)
}
