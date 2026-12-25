import { M, tint } from './mesh.js'
import { forecourt } from './forecourt.js'
import { offset, pose, TAU } from './math.js'
import { agave } from './nature.js'
import { paving, ribbon, settleGarden, surface } from './suelo.js'
import { letters } from './lettering.js'
import { sheet } from './precinct.js'
import { vistaBarrio } from './vistas-barrio.js'

const park=[-3173,1129,.49],sand=0xe0bb8f,ivory=0xfff3d9,teal=0x427b79

function parterre(site,x,z,w,d,paint){
  const {m,on,rng}=site
  const q=(a,r)=>[x+w*Math.cos(a)*r,z+d*Math.sin(a)*r]
  const ring=Array.from({length:22},(_,i)=>q(i*TAU/22,1))
  paving(site,ring,0xa98b69,M.dirt,.089)
  ribbon(site,ring,.162,ivory,M.marble,-.15,true,.289)
  for(let i=0;i<15;i++){
    const [u,v]=q(i*TAU/15,.731)
    if(i%3===0){
      agave(m,...on(u,v,.094),.484+.186*rng(),rng,true)
      continue
    }
    const h=.173+rng()*.151
    m.ellipsoid(...on(u,v,.206),.434,h,.361,i%2?0x718743:0x5d7338,M.grass,6,3)
    for(let j=0;j<3;j++)
      m.ellipsoid(...on(u+rng()*.45-.225,v+rng()*.279-.14,h+.151),.113,.081,.106,paint,M.cloth,5,3)
  }
}

function jardin(site,outline){
  const {tree,city,p}=site
  const center=outline.map(([x,z])=>[x*.803,z*.736])
  paving(site,outline,ivory,M.paving,.021,3.54,[center],1.53)
  paving(site,center,sand,M.dirt,.021,3.17,[],1.53)
  surface(site,outline,.022)
  ribbon(site,center,.146,teal,M.marble,.049,true)
  const path=[[-10.15,-.463],[-6.284,1.643],[-1.385,1.026],[4.63,.163],[8.013,-.491],[11.367,-.294]]
  ribbon(site,path,1.869,0xf6e2bf,M.paving,.048)
  ribbon(site,path,.162,0xc38963,M.marble,.066)
  for(const [x,z,r,c] of [[-5.174,-2.324,3.032,0xf09d68],[-3.997,4.582,2.966,0xe47594],
    [5.628,-3.48,3.724,0xf5c159],[7.648,3.176,2.189,0xf38886]])parterre(site,x,z,r,1.44,c)
  const start=city.streetProps.length
  for(const [x,z] of [[-6.42,-.97],[5.38,5.04],[-.15,-6.16],[-11.95,2.58]]){
    const existing=city.objectAt(...p(x,z),.087)
    if(existing?.type==='tree'){
      existing.copa=x< -9?'estrecha':'redonda'
      existing.y=city.land.base(existing.x,existing.z)+.018
    }
  }
  for(const [x,z] of [[-4.62,4.563],[4.274,-3.318],[7.32,3.014]]){
    const o=tree(x,z,'tree',3.467)
    if(o)o.copa='naranjo'
  }
  tree(7.856,-3.567,'palm',8.82)
  tree(-9.551,3.818,'palm',8.05)
  tree(-2.87,-2.251,'palm',6.855)
  tree(.795,4.848,'bench',.978,-.162)
  tree(1.949,-3.273,'bench',.978,Math.PI-.162)
  tree(10.633,-1.987,'lamp',4.272)
  tree(-8.926,-.989,'lamp',4.272)
  settleGarden(city,start)
}

export function jardinCastell(world){
  const {city}=world
  const bed=city.map.areas.find(a=>a.kind==='park' && a.points.some(([x,z])=>Math.hypot(x-park[0],z-park[1])<14))
  if(!bed)return
  const ring=bed.points.map(([x,z])=>offset([0,0],x-park[0],z-park[1],-park[2]))
  const {p}=forecourt(world,park,site=>jardin(site,ring),24,296)
  vistaBarrio(city,'Barranco Caballar',{key:'Castell',description:'Castell del Rey · Jardín de la calle Carlos III',
    access:p(-4.237,1.306),face:p(6.418,1.057),pitch:-.063})
}

// Dos diseños de azulejo para el muro, uno de la bahía con la torre
// sobre el acantilado y otro de un naranjo cargado de fruta.
function mural({m,rng},tree){
  const width=tree?20:36,d=.108
  for(let i=0;i<width;i++)for(let j=0;j<16;j++){
    const x=i-width/2+.5,z=j-8
    let c
    if(tree){
      if(Math.hypot(x*.86,z-2.34)<5.5)c=rng()>.846?0xe98631:rng()>.55?0x47835d:0x709247
      if(Math.abs(x)<.76 && z<2 || Math.abs(x+z+2)<.81 && z>=-2 && z<1)c=0x9c5e33
      if(z===-8 && Math.abs(x)<4.4)c=0xcf974c
      if(!c)continue
    }else{
      c=z< -1?i%9===j?ivory:j%2?0x1c7193:0x379cb0:0x7dbbd3
      if(Math.hypot(x-8,z-3)<3.15)c=0xffd457
      if(j<5.64-x*.414+1.53*Math.cos(i*.364) && x<2)c=j<4?0x9f6339:0xcc9351
      if(x< -7 && x> -12 && z>=2 && z<6)c=i%3===0 && z===4?teal:ivory
    }
    sheet(m,x*d,z*d,.227,d-.006,d-.005,tint(c,.93+rng()*.098),M.porcelain)
  }
}

function rotulo(m){
  const iron=0x403c37
  letters(m,'CASTELL DEL REY',[0,.152,.246],[1,0],6.354,.823,iron)
  m.box(0,-.727,.241,3.187,.101,.054,iron,M.metal)
  for(const s of [-1,1]){
    m.at(pose(1.411,-.728+s*.109,.242,0,0,-s*.458),()=>{
      m.box(0,0,0,.526,.109,.064,iron,M.metal)
    })
  }
  // Crestería de hierro, con la corona encima de las almenas.
  const line=(a,b)=>m.tube([...a,.242],[...b,.242],.035,.035,iron,M.metal,6,false)
  for(let i=-2;i<3;i++){
    const x=.428*i
    line([x-.212,.846],[x-.212,1.134])
    line([x-.212,1.134],[x+.022,1.134])
    line([x+.022,1.134],[x+.022,.846])
    line([x+.022,.846],[x+.216,.846])
  }
  for(const s of [-1,1]){
    line([1.067*s,.894],[1.53*s,.894])
    for(let i=0;i<3;i++)line([s*(1.177+i*.132),.913],[s*(1.081+i*.23),1.264])
  }
}

export function entradaCastell(world){
  const {city}=world,yaw=-1.479,wall=6.329
  const center=offset([-3417.55,1495.51],15.47,-wall,yaw)
  if(!city.site(...center,31.28,.431,yaw,0))return
  const {p}=forecourt(world,[...center,yaw],site=>{
    const {m,h,rect}=site
    const pale=0xfffcf6
    const top=x=>h(x,wall)+3.218
    for(let i=0;i<26;i++){
      const x=(i-12.5)*1.2,y=top(x)
      m.box(x,y-3.393,0,1.2,6.786,.41,pale,M.plaster)
      m.box(x,y-.04,0,1.2,.144,.45,ivory,M.plaster)
      m.box(x,y+.168,0,.58,.472,.41,pale,M.plaster)
      m.box(x,y+.417,0,.624,.086,.473,ivory,M.marble)
    }
    rect(0,0,31.197,.435,5.413)
    m.at(pose(-10.861,top(-10.861)-1.401,0),()=>rotulo(m))
    for(const [x,tree] of [[-1.812,false],[3.32,true]])
      m.at(pose(x,top(x)-1.572,0),()=>mural(site,tree))
    for(const x of [-14.951,-6.589,6.081,14.971]){
      const y=top(x)-.374
      m.box(x,y,.286,.309,.313,.228,teal,M.metal)
      m.box(x,y-.087,.412,.267,.151,.09,ivory,M.lamp)
      city.fixture(site.p(x,.451),y+site.y-.127,.417)
    }
    for(let i=0;i<27;i++){
      const u=site.rng()*28-12,v=-1.72-site.rng()*3.43
      const y=city.land.triangleHeight(...site.p(u,v))-site.y-.122
      if(y>top(u))agave(m,u,y,v,.84+site.rng()*.622,site.rng,false)
    }
  },23,266)
  // La acera de la curva descansa sobre el desmonte, por encima de la
  // triangulación del monte. El apoyo sigue la cota de su baldosa.
  city.addStep(...p(0,wall),42,16,yaw,0,(u,v)=>{
    const q=p(u,wall+v),e=city.net.surface(...q,4.1,true)
    if(!e || e.delta<0 || e.e.road.name!=='Paseo de Castell del Rey')return null
    return city.land.base(...q)+.091
  })
  vistaBarrio(city,'Barranco Caballar',{key:'Almenas',description:'Paseo de Castell del Rey · Muro de entrada',
    access:p(-15.247,11.353),face:p(.273,0),pitch:-.082,hour:11.92})
}
