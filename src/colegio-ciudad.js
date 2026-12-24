import { M, UP } from './mesh.js'
import { clamp, offset, pose } from './math.js'
import { masonry } from './architecture.js'
import { bars, precinct, sheet } from './precinct.js'
import { letters } from './lettering.js'
import { cooperativeName } from './nueva-plan.js'

const brick=0xe1aa89,white=0xfffaeb,grey=0x9da6a6,cream=0xead8be
const metal=0x677579,glass=0x344c55,green=0x156145,stone=0xd6d2c4
const half=12.83,front=7.84,gate=14.32,left=-15.38,right=13.834,rear=-33.29,landing=1.05

// La fachada del número 40 mira hacia el norte. El terreno desciende
// junto a la medianera hasta la pista, que queda un nivel por debajo.
export function colegioCiudad(world,yard){
  const {city}=world,{cooperative}=city.nueva
  const [x,z,a]=cooperative,level=city.land.base(...offset(cooperative,0,gate,a))+.013
  const fall=clamp(level-city.land.base(...offset(cooperative,0,-24,a)),0,1.32)
  const grade=v=>-fall*clamp(-v/12,0,1)
  precinct(world,cooperative,[30.28,48.37],[0,0,half*2,front*2],null,null,site=>{
    const {point:p,m,step}=site
    schoolhouse(site)
    porch(site)
    approach(site)
    // La calle El Alcázar sigue bajando al este. El suelo de la cancha
    // conserva la misma cota hasta la cara interior del cerramiento.
    const u=(left+right)/2,v=(rear-12)/2
    m.floor(u,-fall+.006,v,right-left,-rear-12,0xe3caa7,M.tile,[0,0,8,6])
    step(u,v,right-left,-rear-12,-fall+.006)
    yard(site,0,-24.647,23.684,14.796,false,0,undefined,{court:0x417d78,key:0x658faf,border:0xbf875e})
    boundary(site)
    if(!city.survey)localGarden(site)
    const carAccess=city.survey?[1097.46,43.97]:[1116.45,41]
    const access=p(0,city.survey?19.52:19.266)
    city.nueva.coop={p,level,grade}
    city.nueva.angles.push(
      {key:'Cooperativa',description:cooperativeName,access,face:p(0,7.5),pitch:-.231,carAccess},
      {key:'PistaCiudad',description:'Pista del Colegio Ciudad de Almería',
        access:p(-7.16,-29.3),face:p(1.37,-14.54),pitch:-.098,carAccess})
  },{anchor:[x,z,1,a],level,grade,margin:4.71,shiftZ:-9.336,shift:-.77})
}

// Series de ventanas con lamas verticales, unas cerradas y otras giradas.
function windows(m,x,y,z,w,open=0){
  sheet(m,x,y,z,w,1.57,metal)
  sheet(m,x,y+.05,z+.022,w-.136,1.43,glass,M.glass)
  const n=Math.round(w/.235)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    if(!open || (i+open)%9<4)sheet(m,u,y+.042,z+.084,w/n-.018,1.476,i%4?white:0xe4e1d6)
    else m.at(pose(u,y+.042,z+.085,-1.24),()=>sheet(m,0,0,0,.207,1.476,white))
  }
  for(const h of [0,1.545])m.box(x,y+h,z+.078,w+.123,.081,.224,0xeee7d7,M.plaster)
}

function schoolhouse({m,block}){
  const w=2*half,high=11.26
  const wall=(l,r,b,f,y,h)=>{
    masonry(m,(l+r)/2,y,(b+f)/2,r-l,h-y,f-b,brick,M.brick,4.02)
    block((l+r)/2,(b+f)/2,r-l,f-b,h)
  }
  wall(-half,half,-front,4.94,-1.94,high)
  wall(-half,-3.04,4.94,front,-.31,high)
  wall(2.94,half,4.94,front,-.31,high)
  masonry(m,-1.256,3.98,6.389,3.608,high-3.98,2.902,brick,M.brick,4.02)
  m.box(-7.935,1.82,front,9.79,4.294,.037,cream,M.plaster)
  m.box(0,high+.085,0,w+.55,.224,2*front+.477,white,M.plaster)
  m.floor(0,high+.206,0,w-.32,2*front-.39,0xb8a995,M.plaster)
  m.box(-.668,11.869,2.467,5.531,1.183,3.475,cream,M.plaster)
  m.box(-.668,12.486,2.467,5.804,.114,3.732,white,M.plaster)
  for(const y of [2.035,5.578,8.982]){
    for(const x of [-10.223,-5.074,6.288,10.563])windows(m,x,y,front+.037,x<0?4.239:3.665,y>7?3:1)
    if(y>4){
      windows(m,-1.287,y,front+.026,2.885,2)
      sheet(m,1.681,y,4.963,1.13,1.241,glass,M.glass)
      m.box(1.635,y,5.031,1.336,.068,.27,white,M.plaster)
    }
  }
  m.at(pose(0,0,-front,Math.PI),()=>{
    for(const x of [-10,-5,0,5,10])for(const y of [1.73,5.416,8.87])windows(m,x,y,.024,4.01,2)
    for(const x of [-7.6,7.6]){
      sheet(m,x,-.734,.029,2.87,2.27,green)
      for(const u of [-.67,.67])sheet(m,x+u,.31,.05,1.059,1.09,glass,M.glass)
    }
  })
  for(const s of [-1,1])m.at(pose(s*half,0,0,-s*Math.PI/2),()=>{
    for(const y of [2.041,5.572,8.988])for(const x of [-4.805,4.805])windows(m,x,y,.028,2.314,1)
  })
}

function porch({m,block,soffit,city,point,y}){
  const label=-1.24
  m.box(label,4.786,7.906,4.42,1.12,.097,0x176659,M.metal)
  letters(m,'COLEGIO COOPERATIVA',[label,5.021,7.965],[1,0],4.19,.401)
  letters(m,'CIUDAD DE ALMERÍA',[label,4.546,7.966],[1,0],4.052,.409)
  m.box(-1.249,3.947,6.384,3.71,.105,3.064,cream,M.plaster)
  soffit(-1.249,6.384,3.71,3.064,3.895)
  m.box(-1.46,2.461,7.516,.352,3.017,.396,cream,M.plaster)
  block(-1.46,7.516,.352,.396,4.02)
  m.box(-.57,3.876,6.815,.418,.063,.361,0xffefcb,M.lamp)
  city.fixture(point(-.57,6.815),y+3.786,.644)
  for(const x of [-1.654,1.28]){
    m.box(x,2.33,4.99,2.222,2.68,.126,green,M.metal)
    for(const s of [-1,1]){
      sheet(m,x+s*.501,1.46,5.072,.924,1.754,glass,M.glass)
      m.box(x+s*.146,2.185,5.153,.038,.462,.137,grey,M.chrome)
    }
    m.at(pose(x,0,5.094),()=>bars(m,1.943,0,1.42,1.85,green,.135))
  }
  const u=3.756,v=7.362
  m.post(u,-.28,v,7.885,1.126,0xd3c5a5,M.plaster,22)
  city.prop('wall',...point(u,v),0,1.116,7.615)
  for(const h of [.884,2.491,4.098,5.705,7.31])m.post(u,h,v,.082,1.147,white,M.metal,22)
  m.box(u,8.92,7.931,2.542,3.15,1.418,0x869b9f,M.metal)
  for(let i=0;i<8;i++)sheet(m,u-1.071+.306*i,7.541,8.66,.274,2.946,i%3?0x9db0b1:0x94a9ac)
  m.box(u,10.52,7.943,2.794,.127,1.687,white,M.plaster)
}

// El recorrido por la rampa y el de los siete peldaños comparten rellano.
// Entre ambos queda un peto bajo para no saltar de una cota a la otra.
function approach({m,city,block,step,point,y,a}){
  m.floor(-.77,.018,10.031,29.03,8.678,0xe5dac7,M.tile,[0,0,9,2.7])
  step(-.77,10.031,29.03,8.678,.018)
  // El umbral enlaza con la acera, que sigue la rasante de la avenida.
  const end=19.52,span=end-gate
  const sidewalk=x=>city.land.base(...point(x,end))-y+(city.survey?.103:-.074)
  const base=(u,v)=>.018+(sidewalk(u)-.018)*clamp((v-gate)/span,0,1)
  const tile=(u,v)=>[u,base(u,v),v]
  for(let i=-3;i<3;i++)m.quad(tile(i,end),tile(i+1,end),tile(i+1,gate),tile(i,gate),
    0xe5dac7,M.tile,[i/3,0,(i+1)/3,span/3],UP)
  city.addStep(...point(0,(end+gate)/2),6,span,a,y,(u,v)=>base(u,v+(end+gate)/2))
  for(const [u,v,w,d] of [[-.037,6.51,5.888,3.225],[-2.2,8.899,1.581,1.679]]){
    m.box(u,.497,v,w,1.106,d,stone,M.marble)
    step(u,v,w,d,landing)
  }
  for(let i=0;i<7;i++){
    const v=8.267+i*.367,h=landing*(7-i)/7
    m.box(.642,h-.587,v,4.114,1.174,.378,0xd4cbbd,M.marble)
    m.box(.642,h+.001,v+.136,4.111,.01,.062,white,M.marble)
    step(.642,v,4.114,.378,h+.005)
  }
  const x0=-11.892,x1=-2.91,w=x1-x0,cx=(x0+x1)/2
  const height=x=>.028+(landing-.028)*clamp((x-x0)/w,0,1)
  const p=(x,z)=>[x,height(x),z]
  m.quad(p(x0,9.74),p(x1,9.74),p(x1,7.85),p(x0,7.85),0x6d8b7b,M.rubber,[0,0,3.5,1],UP)
  city.addStep(...point(cx,8.796),w,1.899,a,y,u=>height(u+cx))
  const z=9.747,len=-1.396-x0
  for(let i=0;i<26;i++){
    const x=x0+(i+.5)*len/26
    masonry(m,x,-.071,z,len/26+.009,height(x)+.145,.192,brick,M.brick,3.964)
  }
  block(x0+len/2,z,len,.205,1.94)
  for(let i=0;i<=36;i++){
    const x=x0+i*len/36
    m.post(x,height(x)+.019,z,.921,.022,green,M.metal,5)
  }
  for(const h of [.153,.912,.985]){
    for(const [l,r] of [[x0,x1],[x1,-1.396]])m.tube([l,height(l)+h,z],[r,height(r)+h,z],.033,.033,green,M.metal,7)
  }
  for(const x of [-1.418,2.801]){
    for(let i=0;i<4;i++)masonry(m,x,-.126,8.238+.673*i,.203,1.674-.284*i,.684,brick,M.brick,4.2)
    block(x,9.24,.215,2.724,1.54)
  }
  m.box(5.916,.51,8.595,5.779,1.019,1.438,grey,M.metal)
  block(5.916,8.595,5.779,1.44,1.031)
  for(let j=0;j<12;j++)sheet(m,5.916,.09+.07*j,9.326,5.7,.035,0x444442)
}

function boundary({m,point,city,a,grade,block,tree,y}){
  // La acera discurre a distinta distancia del colegio en cada plano.
  // Los bordes de la parcela siguen el mismo perfil que los pavimentos.
  for(const [l,r] of [[left,-2.083],[2.083,right]]){
    const x=(l+r)/2,w=r-l,n=Math.floor(w/.244)
    m.at(pose(x,0,gate),()=>{
      masonry(m,0,-.52,0,w,.91,.24,brick,M.brick,4)
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        m.box(u,1.274,0,.065,1.827,.114,grey,M.metal)
      }
      for(const h of [.443,1.958])m.box(0,h,0,w,.057,.091,metal,M.metal)
    })
    block(x,gate,w,.246,2.21)
  }
  for(const s of [-1,1]){
    const x=s*2.08
    m.box(x,1.065,gate,.181,2.199,.186,metal,M.metal)
    m.at(pose(x,0,gate-.913,Math.PI/2),()=>bars(m,1.83,0,.102,1.924,metal,.196))
    block(x,gate-.862,.19,1.916,2.11)
  }
  m.box(2.435,1.352,gate+.151,.555,.516,.116,metal,M.metal)
  sheet(m,2.435,1.154,gate+.219,.455,.348,white)
  letters(m,'40',[2.435,1.331,gate+.225],[1,0],.367,.304,green)
  for(const x of [left,right]){
    const gap=(gate-rear)/20
    for(let i=0;i<20;i++){
      const v=rear+(i+.5)*gap,h=grade(v)
      m.at(pose(x,h,v,Math.PI/2),()=>{
        masonry(m,0,-.924,0,gap+.015,1.569,.19,brick,M.brick,4.26)
        m.box(0,.676,0,gap,.088,.236,stone,M.marble)
        m.box(-gap/2,1.386,0,.09,2.388,.122,metal,M.metal)
        bars(m,gap,0,.69,1.833,grey,.211)
      })
    }
    block(x,(gate+rear)/2,.217,gate-rear,2.51)
  }
  const w=right-left,u=(left+right)/2
  m.at(pose(u,grade(rear),rear),()=>{
    masonry(m,0,-1.522,0,w,3.001,.23,brick,M.brick,4.26)
    bars(m,w,0,1.475,1.05,green,.194)
  })
  block(u,rear,w,.23,2.53)
  for(const x of [-8.65,7.813])tree(x,12.133,'tree',6.311)
  const floor=v=>grade(v)+.012
  for(const x of [left+1.3,right-.453]){
    const w=x<0?2.595:.893
    for(const [b,f] of [[-12,0],[0,7.85]]){
      const p=(u,v)=>[u,floor(v),v],r=x+w/2,l=x-w/2
      m.quad(p(l,f),p(r,f),p(r,b),p(l,b),0xd7bda0,M.tile,[0,0,w/3,(f-b)/3],UP)
      city.addStep(...point(x,(f+b)/2),w,f-b,a,y,(_,v)=>floor(v+(b+f)/2))
    }
  }
}

function localGarden({tree}){
  for(const x of [-22.34,21.476])for(let i=0;i<5;i++){
    const v=8.35-i*10
    tree(x,v,i===2?'palm':'tree',i===2?9.47:7.231)
    if(i===1 || i===3)tree(x-2,v,'bench',1.78,Math.PI/2)
  }
}
