import { campusParking } from './ual-parking.js'
import { classrooms } from './ual-aulas.js'
import { departments } from './ual-departamentos.js'
import { government } from './ual-gobierno.js'
import { students } from './ual-estudiante.js'
import { library } from './ual-biblioteca.js'
import { universityPlaza } from './ual-plaza.js'
import { mainCollege } from './ual-central.js'
import { college } from './ual-plan.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU, offset } from './math.js'
import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { aularioIII } from './ual-aulario-iii.js'
import { places } from './almeria.js'
import { paseosCampus } from './ual-caminos.js'

// Approximate envelopes around the georeferenced campus buildings. Imported
// data keeps the actual ground plans and uses the institutional façade in buildings.js.
const sites=[
  [5432,1215,73,37,3,'Edificio central',0],
  [5346,1204,62,43,3,'Biblioteca Nicolás Salmerón',2],
  [5604,1117,68,35,3,'Paraninfo',0],
  [5579,1030,89,55,3,'Ciencias de la Salud',1],
  [5119,1035,69,34,2,'Servicios técnicos',2],
  [5070,1301,76,45,2,'Atención al estudiante',0],
  [5286,1303,75,27,2,'Aulario I',1],
  [5256,1247,56,28,2,'Aulario II',1],
  [5244,1179,65,41,3,'Aulario III',1],
  [5090,1197,94,34,2,'Aulario IV',1],
  [5215,1114,57,38,3,'CITE II',0],
  [5174,1070,72,34,3,'CITE III',2],
  [5332,1093,62,52,3,'Educación',1],
  [5396,1117,54,30,3,'Humanidades',2],
  [5528,1205,48,28,2,'Rectorado',0],
  [5243,1050,76,43,3,'Ingeniería',1]
]
const white=0xf6f3e8,alum=0xc4c7c1,navy=0x164478,blue=0x27679a,frame=0x455158

function building(m,w,d,levels,name,variant,rng){
  const h=levels*3.983+.56
  const raised=name==='Edificio central'
  const solid=variant===1?0xe5a77e:0xf9fafa
  masonry(m,0,-1.24,0,w,h+1.24,d,solid,variant===1?M.brick:M.plaster,4.7)
  m.box(0,h-.136,0,w+.914,.37,d+.912,alum,M.plaster)
  m.box(0,h+.179,0,w+.37,.37,d+.52,white,M.plaster)
  for(let f=0;f<4;f++){
    m.at(pose(0,0,0,f*TAU/4),()=>{
      const k=f%2?d:w,v=(f%2?w:d)*.5
      const n=Math.floor((k-2)/(variant===2?3.43:4.091))
      const step=(k-2.31)/n
      for(let j=0;j<levels;j++){
        const top=3.48+3.99*j,bottom=top-(variant===2?2.16:2.55)
        const fac=v+.207
        for(let i=0;i<n;i++){
          const x=step*(i-(n-1)*.5),l=x-step*.446,r=x+step*.446
          const c=tint(0x6393a4,.57+.322*rng())
          m.quad([l,bottom,fac],[r,bottom,fac],[r,top,fac],[l,top,fac],c,M.window)
          m.box(x,bottom+.041,fac,r-l+.276,.134,.364,alum,M.metal)
          m.box(x,(top+bottom)*.5,fac+.058,.127,top-bottom,.142,frame,M.metal)
          if(variant===1 || i%3===0)m.box(r+.126,(top+bottom)*.5,fac+.26,.218,top-bottom+.31,.841,white,M.plaster)
          if(variant===2){
            for(let u=0;u<4;u++)m.box(x,top-.177-u*.298,fac+.244,step*.921,.121,.24,alum,M.metal,false)
          }
        }
        m.box(0,top+.128,v+.407,k+.056,.23,variant===1?.96:1.55,white,M.plaster)
      }
      if(f%2===0 && k>22) {
        const length=Math.min(k*.7,raised?34.12:22.48)
        const wall=raised?6.314:4.61
        m.box(0,wall*.5-.414,v+.5,length,wall+.72,1.58,white,M.plaster)
        m.box(0,1.944,v+1.46,14.24,4.344,.537,0x214457,M.glass)
        m.box(0,4.347,v+2.036,length+.441,.498,4.151,white,M.plaster)
        for(let j=-4;j<=4;j++)m.box(j*1.728,2.053,v+1.76,.111,4.206,.154,alum,M.metal)
        for(const s of [-1,1]){
          m.box(s*(length*.5-.449),1.69,v+3.42,.451,5.08,.451,alum,M.metal)
          m.box(s*4.9,4.067,v+3.48,4.78,.037,.164,0xffefd0,M.lamp)
        }
        const sign=raised?'UNIVERSIDAD DE ALMERÍA':name
        m.box(0,5.42,v+1.534,length,1.769,.401,navy,M.metal)
        letters(m,sign,[0,5.436,v+1.768],[1,0],length*.939,1.94)
        if(raised){
          m.box(0,9.189,v+.642,11.353,6.229,.951,blue,M.metal)
          letters(m,'UAL',[0,9.438,v+1.188],[1,0],9.923,5.64)
          m.box(0,6.45,v+1.16,11.353,.33,.51,white,M.metal)
        }
      }
    })
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const v=d*(i-2)/6
      m.at(pose(w*.228*s,h+.96,v,0,-.196),()=>{
        m.box(0,0,0,w*.31,.11,2.21,0x283941,M.glass)
        m.box(0,.01,1.111,w*.31,.13,.087,alum,M.metal)
      })
    }
  }
}

export function* campus(world){
  const {city}=world
  if(city.survey){
    for(const build of [mainCollege,library,students,government]){
      build(world)
      yield
    }
    yield* departments(world)
    yield* classrooms(world)
    yield* universityPlaza(world)
    yield
    yield* campusParking(world)
    yield
    yield* paseosCampus(world,college)
    return
  }
  if(city.map.source!=='local')return
  const rng=random(826)
  const views={}
  let central
  for(const [x0,z0,w0,d0,l,name,v] of sites){
    const yaw=-.069
    for(const scale of [1,.92,.78,.62]){
      const w=w0*scale,d=d0*scale
      const site=city.site(x0,z0,w+1,d+3,yaw,19)
      if(!site)continue
      const [x,z]=site,m=new LandmarkMesh()
      if(name==='Biblioteca Nicolás Salmerón' || name==='Aulario III'){
        const sala=name==='Aulario III',key=sala?'Aulario':'Biblioteca'
        if(sala)aularioIII(world,[x,z,yaw],w,d)
        else library(world,[x,z,yaw])
        views[key]={access:offset(site,sala?-1.625:0,sala?35.277:38.392,yaw),
          face:offset(site,0,sala?20.62:17.1,yaw),pitch:sala?-.185:-.19,description:name}
        yield
        break
      }
      city.solid(x,z,w,d,yaw,l*4+.56)
      const y=city.land.base(x,z)
      m.at(pose(x,y,z,yaw),()=>building(m,w,d,l,name,v,rng))
      // El cuerpo central sobresale 1,29 m del resto del edificio.
      if(name==='Edificio central')central=[...offset(site,0,d/2+1.29,yaw),yaw]
      for(const dir of [-1,1]){
        const [u,p]=offset(site,0,dir*(d/2+.63),yaw)
        if(city.site(u,p,14.6,.849,yaw,0))city.solid(u,p,14.57,.82,yaw,4.4)
      }
      world.attachLandmark(x,z,m,w*.75,767,.34)
      break
    }
  }
  city.entrances.set(19,{...places[19],views})
  for(const [x,z] of [[5430,1255],[5326,1241],[5217,1151],[5109,1153]]){
    const nearFront=x===5430
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      const [u,v]=offset([x,z],(i+(s<0?.45:0))*9.59,nearFront?s*10.83:s*7.28,-.056)
      if(nearFront && Math.abs(u-5433)<11)continue
      if(x===5326 && u>5331 && u<5366)continue
      if(city.net.surface(u,v,.63)||city.collision(u,v,1.137))continue
      if(nearFront || i%2)city.prop('palm',u,v,0,.25,7.63+rng()*3.92)
      else city.prop('tree',u,v,0,.265,5.5+rng()*1.28)
      const [a,b]=[u+2.84,v]
      if(city.site(a,b,1.94,.69,-.056,0))city.prop('bench',a,b,s>0?0:Math.PI,.574,.8)
    }
  }
  yield* paseosCampus(world,central)
}
