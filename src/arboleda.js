import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { letters } from './lettering.js'
import { M, UP, tint } from './mesh.js'
import { distance, nearest, offset, TAU } from './math.js'
import { agave } from './nature.js'
import { paving, ribbon, surface } from './suelo.js'

const ivory=0xf9ecd0,terra=0xbb6242,blue=0x15546e,green=0x226153,gold=0xf5c256
const circle=(u,v,r,n=16)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(i*TAU/n),v+r*Math.sin(i*TAU/n)])

// La franja despejada incluye el primer paso al salir del columpio,
// los accesos del mapa y las uniones donde el GPS alcanza la calle.
function planting(site){
  const {city,p,tree,rng}=site,plan=city.nueva
  const routes=Object.values(plan.walks||{})
  const district=city.districtViews?.get('Nueva Andalucía')
  const views=district?[district,...district.angles]:[]
  for(const view of views)if(view.streetWalk)routes.push(view.streetWalk)
  const clear=(u,v,r)=>{
    const point=p(u,v)
    if(plan.onCrossing?.(...point) || city.collision(...point,r) || city.net.surface(...point,r*.63,true))return false
    if(views.some(q=>distance(q.access,point)<2.141+r))return false
    return !routes.some(w=>w.points.some((a,i)=>i && nearest(...point,w.points[i-1],a).d<r+1.231))
  }
  const plant=(u,v,type='tree',height=6.441+rng()*2.58,angle=0)=>{
    if(!clear(u,v,type==='bench'?1.22:type==='lamp'?.538:1.04))return
    if(type==='bench' && city.collision(...p(...offset([u,v],0,-1,angle)),.387))return
    return tree(u,v,type,height,angle)
  }
  return {...site,clear,plant}
}

function blooms({m,on,rng},u,v,c){
  const h=.19+.13*rng()
  crown(m,...on(u,v,h+.054),.527,h,.463,Math.floor(rng()*65352),0xebe19c)
  for(let i=0;i<8;i++){
    const a=TAU*i/8,r=.089+rng()*.279
    const [x,y,z]=on(u+Math.cos(a)*r,v+Math.sin(a)*r,.079+2*h-.22*r)
    const col=tint(c,.889+.185*rng())
    m.tri([x-.071,y+.023,z-.064],[x+.043,y+.014,z+.073],[x+.066,y-.036,z-.034],col,M.plain,UP)
    m.tri([x-.03,y+.051,z+.082],[x+.029,y-.013,z-.057],[x+.061,y-.035,z+.005],col)
  }
}

// Bancales con árido y plantas de secano, a ambos lados de los caminos.
function bed(site,u,v,rx,rz,dry=false){
  const {clear,m,on,rng}=site
  const outline=[],n=24
  if(!clear(u,v,.851))return
  for(let i=0;i<n;i++){
    const a=i*TAU/n,x=u+rx*Math.cos(a),z=v+rz*Math.sin(a)
    if(i%3===0 && !clear(x,z,.366))return
    outline.push([x,z])
  }
  paving(site,outline,dry?0xcf955f:0x789040,dry?M.dirt:M.grass,.067)
  surface(site,outline,.067)
  ribbon(site,outline,.157,ivory,M.marble,-.121,true,.227)
  for(let i=0;i<12;i++){
    const a=TAU*i/12,x=u+(rx-.584)*Math.cos(a),z=v+(rz-.584)*Math.sin(a)
    if(dry)agave(m,...on(x,z,.063),.469+.422*rng(),rng,false)
    else blooms(site,x,z,i%3?0xffab2a:0xdf4760)
  }
}

function nameBoard(site,u,v,yaw,name,subtitle){
  const {at,m,rect}=site
  at(u,v,yaw,()=>{
    m.box(0,.277,0,4.522,1.05,.433,terra,M.brick)
    m.box(0,.823,0,4.581,.087,.552,ivory,M.marble)
    for(const s of [-1,1])m.post(s*1.894,.796,0,1.534,.071,green,M.metal,9)
    m.box(0,1.702,0,4.523,1.176,.182,green,M.metal)
    for(const s of [-1,1]){
      const z=s*.102
      letters(m,name,[0,1.899,z],[s,0],4.183,.449,ivory)
      letters(m,subtitle,[0,1.487,z],[s,0],3.876,.226,gold)
      for(const h of [1.209,2.184])m.box(0,h,z,4.42,.022,.021,gold,M.metal)
    }
  })
  rect(u,v,4.526,.467,2.368,yaw)
}

function palmCourt(site){
  const {plant,m,on,rng}=site
  const path=[[-14.99,-14.53],[14.93,-14.53],[14.93,14.53],[-14.99,14.53]]
  paving(site,path,0xeccba1,M.paving,-.024,4)
  surface(site,path,-.024)
  ribbon(site,path,.217,terra,M.paving,.014,true)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const u=i*5.813,v=j*5.822
    if(!plant(u,v,'palm',6.26+rng()*3.716,rng()*TAU))continue
    const edge=circle(u,v,1.068)
    paving(site,edge,0xb57b51,M.dirt,.009)
    ribbon(site,edge,.161,ivory,M.marble,-.104,true,.179)
    for(let k=0;k<6;k++){
      const a=k*TAU/6
      const x=u+Math.cos(a)*.731,z=v+Math.sin(a)*.731
      m.ellipsoid(...on(x,z,.078),.297,.213,.282,k%3?0x627f37:0x91a446,M.grass,6,3)
    }
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])plant(s*14.088,t*9.39,'lamp',5.01)
    plant(2.897*s,4.692,'bench',.93)
    plant(8.68*s,-4.684,'bench',.93,Math.PI)
  }
  if(site.city.survey)nameBoard(site,-12.778,5.344,1.466,'SAN ISIDRO','NUEVA ANDALUCÍA')
  else nameBoard(site,-9.843,9.614,2.978,'SAN ISIDRO','NUEVA ANDALUCÍA')
}

function ronda(site){
  const {plant,rng}=site
  if(site.city.survey){
    for(const s of [-1,1])for(const t of [-1,1]){
      for(let i=0;i<5;i++){
        const u=(6.034+i*6.28)*s,v=(4.978+rng()*.942)*t
        plant(u,v)
        if(i%2!==0)plant(u+2.576*s,v-2*t,'bench',.93,t<0?Math.PI:0)
        if(i%2===0)plant(u-1.742*s,9.579*t,'tree',7.634+rng()*2.545)
      }
      plant(4.32*s,3.719*t,'lamp',5.347)
    }
    for(const t of [-1,1])for(const x of [-37.429,-30.212])plant(x,7.263*t,'tree',9.413)
    for(const s of [-1,1])bed(site,15.986*s,-7.631,3.952,1.431,s>0)
  }else{
    for(const s of [-1,1])for(let i=-4;i<=3;i++){
      const u=7.188*i,v=s*(9.553+1.963*rng())
      plant(u,v)
      if(i%2===0)plant(u+1.754,v-s*2.983,'bench',.94,s<0?Math.PI:0)
    }
    for(const u of [-21.12,19.41]){
      plant(u,4.137,'lamp',5.16)
      bed(site,u,1.191,5.04,1.846)
    }
  }
}

function grove(site){
  const {plant,rng,city}=site
  if(city.survey){
    for(const v of [-10.223,-3.858,3.543])for(let j=-4;j<=4;j++){
      const x=j*6.377+.922*rng()
      plant(x,v+.763*rng(),'tree',7.44+2.96*rng())
    }
    for(const u of [-14.746,-6.292,5.351,13.153])plant(u,-1.59,'bench',.92)
    for(const u of [-27.99,-12.378,11.831,21.072])plant(u,7.126,'lamp',5.16)
    bed(site,1.56,1.679,5.103,1.63)
  }else{
    for(let i=-3;i<=3;i++){
      const x=i*6.974
      plant(x,-1.665)
      plant(x-2.851,-6.962,i%2?'palm':'tree',8.414)
      if(i%2===0)plant(x-2.77,1.229,'lamp',4.974)
    }
  }
}

function playShade({plant,city}){
  for(const s of [-1,1]){
    for(const i of [-1,0,1])plant(12.866*s,5.181*i,'tree',6.311+.699*i)
    for(const i of [1,2])plant(5.035*s*i,9.087,'tree',7.761+.814*i)
    if(!city.survey){
      for(const i of [1,2,3])plant(5.073*s*i,-14.613,'tree',9.738-.934*i)
      plant(10.328*s,13.146,'palm',10.692)
      plant(7.5*s,12.328,'bench',.921,Math.PI)
    }
  }
}

function east(site){
  const {plant,city,rng}=site
  for(const t of [-1,1]){
    for(let i=-4;i<=4;i++){
      const u=i*7.052,v=t*(9.48+rng()*1.254)
      plant(u,v,i%3?'tree':'palm',7.34+rng()*2.86)
      if(i%3===0)plant(u+2.752,v-3.353*t,'lamp',4.848)
    }
    if(!city.survey)for(let i=-4;i<=4;i++)plant(i*6.562,18.066*t)
  }
  for(const u of [-25.611,-16.875,17.146,26.421]){
    plant(u,.211,'tree',8.36)
    plant(u-2.729,.732,'bench',.93,Math.PI/2)
  }
  bed(site,-17.953,-7.414,3.157,1.435)
  bed(site,16.217,7.256,2.949,1.671,true)
}

function plaza(site){
  const {plant,rng,city}=site
  if(city.survey){
    for(const z of [-8.161,9.428]){
      for(let i=-9;i<=9;i++){
        const u=i*6.944,v=z+1.088*rng()
        plant(u,v,'tree',6.982+rng()*3.92)
        if(i%2===0)plant(u+2.432,v-1.958,'bench',.937,z<0?Math.PI:0)
        if(i%3===1 || i%3===-1)plant(u-1.96,v-1.323,'lamp',5.083)
      }
    }
    for(let i=-2;i<=2;i++){
      plant(i*7.473,2.269,'tree',8.162+2.232*rng())
      plant(i*7.473+2.9,3.102,'bench',.932,Math.PI)
    }
    bed(site,1.273,-1.931,9.364,2.639)
    bed(site,20.631,-2.131,5.127,2.522,true)
    nameBoard(site,12.213,1.962,.112,'SANTIAGO','NUEVA ANDALUCÍA')
  }else{
    for(const s of [-1,1])for(let i=-4;i<=4;i++){
      plant(s*18.963,i*7.258,i%2?'tree':'palm',6.99+3.09*rng())
      if(i%3===0)plant(s*15.3,i*7.258,'lamp',5.21)
    }
    for(let j=-2;j<=2;j++)for(const v of [3.022,-28.57,28.944])plant(j*6.664,v)
    for(let i=-2;i<=2;i++)plant(i*6.663,2.22,'bench',.937)
    bed(site,1.284,-.338,7.551,1.872)
    nameBoard(site,9.354,1.537,-.2,'SANTIAGO','NUEVA ANDALUCÍA')
  }
}

function padre(site){
  const {city,plant,rng}=site
  const n=city.survey?13:4
  for(const s of [-1,1])for(let j=-3;j<=n;j++){
    const u=j*7.745,v=s*(city.survey?12.384:10.46)+.881*rng()
    plant(u,v,j%3?'tree':'palm',6.844+rng()*3.011)
    if(j%2===0)plant(u-2.478,v-s*2.083,'bench',.941,s<0?Math.PI:0)
    if(j%3===0)plant(u+2.478,v-s*2.981,'lamp',4.814)
  }
  for(const u of [-12.879,12.12])bed(site,u,.374,3.571,1.967,true)
  if(!city.survey)return
  for(const u of [26.344,35.916,52.464,78.96,89.082]){
    plant(u,0)
    plant(u-1.256,2.841,'bench',.924)
  }
  for(const [u,v] of [[22.75,-3.92],[40.73,1.49],[50.72,6.91],[80.27,-1.114]])
    bed(site,u,v,4.622,1.943,u>48)
}

export function* nuevaTrees(world,plan){
  const real=world.city.survey
  const spots=[
    [plan.west,real?[984.114,-70.119,-.128]:plan.west,ronda,53],
    [plan.rink,real?[1036.31,-76.64,-.124]:[1039.68,-95.524,-.133],palmCourt,33],
    [plan.play,real?[1091.42,-94.614,-.124]:[1086,-110.66,-.061],grove,44],
    [plan.play && real,[1156.42,-94.98,-.127],grove,44],
    [plan.play,plan.play,playShade,37],
    [plan.basin,plan.basin,east,46],
    [plan.plaza,real?[1356.114,-135.347,.014]:[1283.241,-150.116,-.124],plaza,84],
    [plan.padre,plan.padre,padre,real?116:54]
  ]
  for(const [enabled,origin,draw,r] of spots)if(enabled){
    forecourt(world,origin,site=>draw(planting(site)),r,279)
    yield
  }
}
