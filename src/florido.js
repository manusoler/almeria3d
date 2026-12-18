import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { sheet, precinct, fence } from './precinct.js'
import { floodlight } from './molinos-deporte.js'
import { playground } from './courts.js'
import { padel, swimLanes } from './club.js'

const ivory=0xf5f2e9, red=0x9b3b2b, white=0xfffdf4, ash=0xdbd6cf
const steel=0x59636a, blue=0x175589, glass=0x27424c, silver=0xb6b8b6
const yaw=Math.PI/2+.0383
export const floridoSite=[1537.99,-5.7,1,yaw]
const point=(x,z)=>offset(floridoSite,x,z,yaw)
const center=-32.56

// The west side faces Avenida del Mediterráneo. A glazed concourse links
// the older parquet hall on the right and the new aquatic centre on the left.
export function floridoAccess(city){
  const p=city.entrances.get(44)
  Object.assign(p,{access:point(center-3.786,45.791),face:point(center+.043,37.919),pitch:-.118,
    carAccess:[1488,-69],roadside:[1499,-39,-.07],p:point(center,40.5),
    views:{Natacion:{access:point(-53.8,29.3),face:point(-80.02,21.5)}}})
}

// Stylised athletes printed on the folded aluminium cladding.
function mural(m,span,h,w){
  const colors=[0xc9a99d,0xafbdc0,0x939fa5,0xc0ad9b,0x99a9b5,0xb7bbbe]
  for(let i=0;i<Math.floor(span/w);i++){
    const c=colors[i%6],side=i%3===0?-1:1
    const base=span*(i+.5)/Math.floor(span/w)-span*.5
    const p=(u,v)=>[base+side*u*h,3.98+v*h,.078]
    const path=(a,b,r,k)=>{
      const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)
      const edge=(q,w)=>p(q[0]+y*w/l,q[1]-x*w/l)
      m.quad(edge(a,r),edge(a,-r),edge(b,-k),edge(b,k),c,M.plaster)
    }
    const a=.063*(i%3)
    path([0,.402],[.157,.732],.098,.124)
    m.tube(p(.227,.856),[...p(.227,.856).slice(0,2),.089],.102,.1,c,M.plaster,12)
    path([.175,.696],[.381,.538+a],.057,.05)
    path([.338,.536+a],[.51,.854-a],.05,.033)
    path([.131,.686],[-.125,.822-a],.075,.046)
    path([-.119,.811-a],[-.401,.672-a],.041,.03)
    path([.041,.432],[.298,.408+a],.095,.057)
    path([.293,.436+a],[.147,.017+a],.062,.037)
    path([0,.444],[-.197,.157+a],.088,.062)
    path([-.161,.144+a],[-.511,.305-a],.066,.034)
  }
}
function cladding(m,w,bare=false){
  const n=Math.round(w/1.53)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w/n
    m.box(x,7.743,-.058,w/n-.021,7.78,.211,i%5===0?0xc0c1bb:i%3===0?0xc6c7c4:0xcbcac5,M.metal)
    for(const y of [5.82,7.767,9.693])sheet(m,x,y,.054,w/n,.02,0xa3a5a1)
  }
  m.box(0,3.87,-.312,w,.128,.825,steel,M.metal)
  m.box(0,11.67,-.068,w,.121,.253,silver,M.metal)
  if(!bare)mural(m,w,7.525,8.35)
}
function entrancePanel(m,wall){
  m.at(pose(center,0,39.85),()=>{
    for(const s of [-1,1]){
      wall(center+s*6.085,40.07,1.63,2.053,11.86)
      wall(center+s*3.707,39.87,3.215,.257,10.6)
      m.box(s*6.085,5.811,.206,1.63,12.328,2.065,red,M.plaster)
      for(let j=0;j<13;j++)sheet(m,s*6.085,j*.89,1.245,1.632,.022,0x86372a)
      m.box(s*6.11,4.87,1.31,.186,.582,.119,white,M.light)
      for(let j=0;j<3;j++){
        const u=s*(j*1.058+2.656)
        m.box(u,1.424,.049,1.049,2.88,.075,glass,M.glass)
        m.box(u+s*.505,1.433,.072,.062,2.89,.155,steel,M.metal)
        m.box(u,1.131,.135,1.058,.061,.041,white,M.metal)
      }
      m.box(s*2.087,1.388,.031,.111,2.889,.14,steel,M.metal)
      m.box(s*1.994,1.365,-.64,.073,2.731,1.349,glass,M.glass)
      m.box(s*1.937,1.135,-.64,.063,.056,1.321,silver,M.metal)
      m.box(s*1.912,1.219,-1.205,.061,.777,.054,ivory,M.chrome)
      m.box(s*3.178,2.774,.095,4.203,.162,.148,steel,M.metal)
      for(let j=0;j<3;j++){
        const u=s*(j*1.758+.877)
        m.box(u,7.737,0,1.75,7.92,.109,0x486573,M.glass)
        m.box(u-s*.864,7.729,.065,.046,7.941,.091,steel,M.metal)
      }
    }
    for(const y of [3.831,5.391,6.91,8.456,10.13,11.71])m.box(0,y,.096,10.594,.066,.148,steel,M.metal)
    for(const y of [4.57,4.701,4.829])m.box(0,y,.169,10.493,.046,.039,silver,M.metal)
    m.box(0,3.326,.072,10.687,.964,.282,red,M.plaster)
    for(const [text,x,y,w,h] of [['COMPLEJO DEPORTIVO MUNICIPAL',0,3.514,10.28,.627],['RAFAEL FLORIDO',.1,3.101,8.774,.548]]){
      letters(m,text,[x+.029,y-.038,.234],[1,0],w,h,0x432021)
      letters(m,text,[x,y,.261],[1,0],w,h,white,null,M.backlit)
    }
  })
}

export function floridoWing(m,wall){
  // A service wing at the far end, the continuous covered lobby at the front.
  for(const s of [-1,1]){
    const x=s*16.978
    wall(x,-32.647,29.47,15.419,11.42)
    m.box(x,4.981,-32.647,29.47,11.996,15.419,ash,M.plaster)
    m.box(s*16.976,3.969,-40.392,29.471,1.799,.142,glass,M.glass)
    for(let i=0;i<10;i++)m.box(s*(2.524+i*3.011),4.03,-40.462,.151,2.376,.128,ivory,M.metal)
    m.box(s*17.034,5.695,-40.326,29.48,.321,.566,silver,M.metal)
    m.box(s*31.01,4.97,0,1.75,12.011,51.118,ash,M.plaster)
    wall(s*31.01,0,1.75,51.118,11.62)
    m.box(s*31.256,9.211,-.074,1.329,1.712,45,glass,M.glass)
    for(let j=-6;j<=6;j++)m.box(s*31.99,9.215,j*3.678,.213,1.813,.095,silver,M.metal)
    m.box(0,11.106,s*32.679,64.12,.693,15.888,ivory,M.metal)
    m.box(0,11.513,s*40.311,64.31,.812,.251,white,M.metal)
    m.at(pose(s*31.965,0,0,-s*Math.PI/2),()=>cladding(m,80.752,s<0))
    m.box(s*31.708,1.15,s>0?0:-7.68,.53,5.577,s>0?80.513:65.15,0xcac1b2,M.plaster)
    for(let i=0;i<16;i++){
      const v=(i-7.5)*4.926
      m.box(s*32.01,3.192,v,.161,1.151,4.784,glass,M.glass)
      m.box(s*32.074,3.189,v+.353,.047,1.095,.052,silver,M.metal)
    }
    if(s===1)wall(31.685,32.905,.673,15.52,10.94)
  }
  m.box(0,8.116,-32.592,4.671,6.316,15.316,silver,M.metal)
  m.box(-28.19,1.912,25.016,6.465,5.385,.37,ash,M.plaster)
  wall(-28.19,25.016,6.465,.381,4.69)
  m.box(-32.321,5.742,24.923,7.59,12.293,.438,ash,M.plaster)
  wall(-32.321,24.923,7.59,.441,11.87)
  m.box(-32.09,1.555,25.195,3.944,3.221,.317,0x47535c,M.metal)
  m.box(-32.09,2.799,25.387,3.746,.617,.11,blue,M.metal)
  letters(m,'INFORMACIÓN',[-32.09,2.805,25.467],[1,0],3.496,.428,ivory)
  m.box(-32.09,.551,26.043,3.728,1.101,1.216,red,M.plaster)
  m.box(-32.09,1.091,26.051,3.922,.097,1.383,ash,M.marble)
  m.box(-33.058,1.358,26.091,.614,.474,.132,steel,M.metal)
  wall(-32.09,26.043,3.959,1.411,1.176)
  m.box(-32.568,10.76,32.47,16.7,1.16,15.43,ivory,M.metal)
  m.floor(-4.37,.038,32.663,72.31,15.324,0xe3ddd1,M.porcelain,[0,0,81,18])
  for(let j=-7;j<=5;j++){
    const u=j*5.336
    m.box(u,10.111,32.5,.4,.385,15.151,ivory,M.metal)
    for(const v of [28.583,36.478])m.box(u,9.864,v,1.891,.142,1.053,white,M.light)
    if(j>-5){
      m.box(u,2.173,39.708,.487,5.23,.69,ash,M.plaster)
    }
  }
  m.box(3.256,1.564,39.761,57.483,4.773,.348,glass,M.glass)
  wall(3.256,39.761,57.483,.578,11.68)
  m.at(pose(3.231,0,40.456),()=>cladding(m,57.473))
  entrancePanel(m,wall)
  for(const s of [-1,1]){
    const u=center+s*2.773
    m.box(u,3.394,31.978,4.688,.812,.114,blue,M.metal)
    for(const dx of [-1.564,1.564])m.box(u+dx,6.93,31.978,.043,6.403,.043,steel,M.metal)
    letters(m,s>0?'PABELLÓN':'PISCINA',[u,3.396,32.065],[1,0],3.24,.593)
    m.tri([u+1.714*s,3.562,32.066],[u+2.059*s,3.391,32.066],[u+1.714*s,3.213,32.066],white,M.light)
  }
}

export function floridoPool(world,y,wall){
  const city=world.city,pool=new LandmarkMesh(),outside=new LandmarkMesh()
  const [x,z]=point(-72.72,20.44)
  const deck=(u,v,w,d,h)=>wall(u-72.72,v+20.44,w,d,h)
  city.courts.push({id:44,kind:'pool',training:true,x,z,yaw,s:1,w:12.5,d:8.25})
  for(const [u,v,w,d,title] of [[-71.85,20.44,24.34,19.34,'Piscina cubierta'],[-4.5,32.57,36.211,7.63,'Vestíbulo'],[-44,32.35,4.74,7.59,'Piscina cubierta']]){
    const [x,z]=point(u,v)
    city.halls.push({name:title+' · Rafael Florido',x,y,z,cos:Math.cos(yaw),sin:Math.sin(yaw),w,d,h:9.6,floor:.056})
  }
  pool.at(pose(x,y,z,yaw),()=>{
    pool.floor(.969,.044,0,48.47,39.172,0xe6e1d7,M.porcelain,[0,0,77,64])
    swimLanes(pool,16.5)
    deck(0,0,25.846,17.264,.32)
    for(const s of [-1,1]){
      for(let j=0;j<8;j++)deck(s*13.002,(j-3.5)*2.0625,.81,.82,.836)
      if(s>0){
        pool.box(24.96,5.47,-5.7,.721,11.76,28.33,white,M.plaster)
        pool.box(24.96,5.47,16.757,.721,11.76,6.218,white,M.plaster)
        pool.box(24.96,7.091,11.062,.721,8.52,5.292,white,M.plaster)
      }else pool.box(-23.03,5.47,0,.721,11.76,39.73,white,M.plaster)
      pool.box(s>0?24.381:-22.56,2.1,s>0?-3:0,.787,4.446,s>0?22:28,0xb7bdbe,M.plaster)
      for(let i=0;i<10;i++){
        const v=3.878*(i-4.5)
        pool.box(s>0?24.545:-22.615,7.576,v,.234,4.424,3.825,glass,M.glass)
        if(s<0 || v+1.949<8.51 || v+1.949>13.7)pool.box(s>0?24.365:-22.435,5.238,v+1.949,.206,10.614,.273,silver,M.metal)
      }
      pool.box(.969,5.483,s*18.888,48.514,11.839,.621,0xcac8c2,M.plaster)
      pool.box(.969,7.031,s*18.495,48.223,.526,.326,ivory,M.light)
      deck(.969,s*18.838,48.272,.734,10.73)
      for(let i=-5;i<=5;i++){
        const u=i*4.614+.665
        pool.box(u,5.324,s*14.955,.382,10.77,.5,ivory,M.plaster)
        pool.box(u,9.676,s*13.068,.252,.166,2.222,white,M.light)
        pool.box(u,2.865,s*18.511,4.509,4.438,.249,glass,M.glass)
        pool.box(u,3.487,s*18.272,4.52,.111,.31,ivory,M.metal)
        deck(u,s*14.955,.397,.512,10.666)
      }
    }
    deck(-22.921,0,.879,39.69,11.436)
    deck(24.851,-5.401,.879,27.773,11.436)
    deck(24.851,16.738,.879,6.293,11.436)
    for(let i=-7;i<=7;i++){
      pool.box(3.308*i,10.341,.14,.302,1.108,38.177,0xab7246,M.iroko)
      for(const s of [-1,1])pool.box(3.308*i,9.667,s*5.91,.222,.102,2.431,white,M.light)
    }
    pool.box(.969,10.998,0,48.48,.192,39.731,0xe4e1d8,M.metal)
    for(let j=0;j<3;j++){
      pool.box(-18.78-j*1.04,.158+.215*j,0,1.124,.451+.445*j,20.378,0xb3ada1,M.plaster)
      for(let k=0;k<15;k++)pool.box(-18.498-j*1.04,.433+.434*j,(k-7)*1.307,.58,.128,1.129,blue,M.plaster)
    }
    deck(-19.745,0,3.248,20.381,1.763)
    letters(pool,'ALMERÍA',[-22.12,3.141,0],[0,-1],12.779,2.276)
    for(const v of [8.583,13.674])pool.box(24.744,2.172,v,1.206,4.366,.247,blue,M.metal)
  })
  // Open the south end of the natatorium onto the common gallery.
  const west=point(0,0)
  outside.at(pose(west[0],y,west[1],yaw),()=>{
    outside.box(-43.18,5.389,5.465,8.925,12.385,39.717,ash,M.plaster)
    wall(-43.18,5.465,8.925,39.717,11.66)
    outside.box(-66.216,1.888,-9.736,59.634,5.117,19.264,ivory,M.plaster)
    wall(-66.216,-9.736,59.634,19.264,4.613)
    outside.box(-71.489,11.339,19.973,48.681,.536,40.44,0xf5f2ee,M.metal)
    outside.box(-69.081,4.559,-9.741,53.468,.735,19.691,silver,M.metal)
    for(let j=0;j<6;j++){
      outside.box(-91.917+8*j,4.982,-9.636,7.611,.292,18.43,0x40596b,M.glass)
      for(let k=0;k<6;k++)outside.box(-91.903+8*j,5.136,k*3.071-17.24,7.665,.042,.063,silver,M.metal)
    }
    outside.box(-67.271,1.572,39.852,56.955,4.797,.693,ash,M.plaster)
    for(let i=-7;i<8;i++){
      outside.box(-67.227+i*3.657,3.183,40.197,3.767,1.227,.129,glass,M.glass)
      outside.box(-67.227+i*3.657,1.564,40.226,3.735,.057,.086,steel,M.metal)
    }
    wall(-67.271,39.852,56.955,.711,11.625)
    outside.at(pose(-67.24,0,40.358),()=>cladding(outside,56.862))
    outside.at(pose(-95.714,0,20.407,Math.PI*.5),()=>cladding(outside,39.984,true))
    outside.box(-43.136,10.89,32.513,8.925,.475,15.292,white,M.metal)
    outside.floor(-43.784,.04,32.618,10.993,15.629,0xe7dcd1,M.porcelain,[0,0,14,18])
    outside.box(-47.019,1.513,36.979,.517,4.23,6.06,ash,M.plaster)
    outside.box(-47.019,3.926,31.332,.512,1.012,5.987,blue,M.metal)
    letters(outside,'PISCINA CUBIERTA',[-46.732,3.935,31.362],[0,-1],5.184,.615)
  })
  world.attachLandmark(x,z,outside,51,683,.382)
  world.attachLandmark(x,z,pool,37,97,.18,false)
}

export function floridoCourts(world){
  const origin=[1611.455,-72.926,yaw]
  precinct(world,origin,[45,91],[0,0,45,91],/florido/i,null,site=>{
    const {m,city,block,point,step}=site
    for(let i=0;i<4;i++){
      const v=(i-1.5)*22.468
      m.at(pose(0,0,v),()=>playground(m,38.38,20))
      step(0,v,40.59,21.64,.047)
      for(const s of [-1,1]){
        for(const t of [-1,1])block(s*19.219,v+1.502*t,.251,.203,2.079)
        block(s*20.493,v,.174,.198,3.349)
      }
      const [x,z]=point(0,v)
      city.courts.push({id:44,kind:'school',x,z,yaw,s:1,w:19.19,d:10})
    }
    for(let i=0;i<5;i++){
      const v=(i-2)*22.468
      fence(site,[-21.191,v],[-2.169,v],0x346457,ash,false,.188,2.878)
      fence(site,[2.169,v],[21.126,v],0x346457,ash,false,.188,2.878)
      for(const u of [-12.29,12.29])floodlight(site,u,v,10.655,Math.PI*(i%2),2,1)
    }
    for(const s of [-1,1]){
      fence(site,[s*21.747,-44.879],[s*21.747,44.879],0x346457,ash,false,.252,3.474)
    }
  },{survey:[...origin.slice(0,2),1,yaw],distance:426,margin:4})
  // Three transverse courts, plus two in line with Calle Instinción.
  for(const [x,z,a,count] of [[1628.16,-41.876,yaw,3],[1664.36,-70.94,.0383,2]]){
    precinct(world,[x,z,a],[10.61,21.362*count],[0,0,10.61,20.52],/florido/i,null,site=>{
      const glass=new LandmarkMesh()
      glass.at(pose(x,site.y,z,a),()=>{
        for(let i=0;i<count;i++)padel(site,0,(i-(count-1)*.5)*21.469,glass,44)
      })
      if(glass.n)world.attachLandmark(x,z,glass,36,293,.115,false,true)
    },{survey:[x,z,1,a],margin:4,distance:335})
  }
}

export function frontonShell(world,draw){
  // The roof runs along the long wall of the traditional 36 m court.
  const a=-Math.PI*.5-.0256
  const [x,z]=offset([1625.25,-6.89],0,-5.535,a)
  precinct(world,[1625,-7,.088],[37.33,34.07],[0,0,36,12],/andarax/i,57,site=>{
    const {city,m,y,block,point}=site
    const entry=city.entrances.get(57)
    Object.assign(entry,{p:[x,z],face:point(-8.641,3.36),access:point(23.253,3.36),
      pitch:-.064,carAccess:[1602,26.8],roadside:[1625,1.71,-.046]})
    city.courts.push({id:57,kind:'fronton',x,z,yaw:a,s:1,w:18,d:5.18})
    const [hx,hz]=point(0,5.151)
    city.halls.push({name:'Frontón Andarax',x:hx,y,z:hz,w:18.417,d:11.404,h:11.668,floor:.03,sin:Math.sin(a),cos:Math.cos(a)})
    draw(site)
    m.floor(0,.006,10.609,36.64,11.86,0xcac8c0,M.porcelain,[0,0,38,12])
    for(const [u,v,w,d] of [[0,16.371,36.986,.447],[0,-5.968,36.981,.31],[-18.271,10.964,.387,11.395],[18.221,-2.576,.504,6.37],[18.221,11.441,.504,10.021]]){
      block(u,v,w,d,11.92)
      m.box(u,5.148,v,w,12.337,d,ivory,M.plaster)
    }
    m.box(18.214,7.212,3.4,.512,8.314,6.414,white,M.plaster)
    m.box(18.476,4.527,3.418,.347,1.948,8.527,0x235943,M.plaster)
    letters(m,'FRONTÓN ANDARAX',[18.689,4.539,3.471],[0,-1],7.997,.886)
    for(const v of [.464,6.28]){
      m.box(18.278,1.604,v,.756,3.308,.225,steel,M.metal)
      m.box(18.549,2.976,v,.857,.237,.434,ivory,M.light)
    }
    for(let i=0;i<=6;i++){
      const u=(i-3)*6.046
      m.box(u,11.284,5.28,.329,.642,22.545,steel,M.metal)
      m.box(u,10.866,5.175,.248,.199,5.832,white,M.light)
      m.box(u,5.664,14.231,.29,11.569,.234,0x265347,M.metal)
      block(u,14.231,.297,.249,11.21)
      if(i<6){
        m.box(u+3.035,7.988,16.616,5.842,3.489,.254,glass,M.glass)
        m.box(u+3.035,9.266,16.083,5.896,2.405,.295,0xa9d0dc,M.light)
      }
    }
    for(let j=0;j<4;j++)for(let i=0;i<28;i++)if(i!==13 && i!==14){
      const u=(i-13.5)*1.084
      m.box(u,.414+j*.376,7.881+j*.811,.855,.115,.428,red,M.plaster)
    }
    for(let j=0;j<22;j++){
      const v=(j-10.5)*1.048+5.25
      m.box(0,11.772,v,37.75,.282,1.047,j%3?0xb4bdc6:0xd9e1ec,M.metal)
    }
    for(let j=0;j<5;j++)site.tree(-15+7.437*j,-9.484,j%2?'palm':'tree',7.592+j*.62)
    for(const v of [-4.6,-1.7,11.86,14.57])site.tree(20.37,v,'bench',1.73,.1)
  },{survey:[x,z,1,a],margin:5})
}
