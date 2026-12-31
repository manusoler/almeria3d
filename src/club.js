import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose } from './math.js'
import { natacion } from './goleta-plan.js'
import { letters } from './lettering.js'
import { precinct, sheet, fence } from './precinct.js'
import { civicBlock, entrySign } from './nueva.js'
import { yard } from './institutos.js'
import { court, seven, floodlight } from './molinos-deporte.js'
import { pitch } from './stadium.js'
import { fitMesh } from './architecture.js'

const ivory=0xf5f2e7,tile=0xf1eddd,blue=0x16478a,sea=0x1588a2,sky=0x77c8dc
const iron=0x889398,mesh=0x285848,lemon=0xffdb46,red=0xc43228

function record(site,kind,u,v,w,d,options={}){
  const [x,z]=site.point(u,v)
  site.city.courts.push({id:65,kind,x,z,w,d,yaw:site.a,s:site.s,...options})
}

// La geometría también sirve para las pistas de los patios privados.
// Sólo el club registra el acceso, la red y el área de juego.
export function pistaPadel(m,pavimento=0x2366a3){
  m.floor(0,.026,0,10.19,20.174,pavimento,M.plaster)
  m.floor(0,.052,0,.052,14.01,ivory,M.stripe)
  for(const s of [-1,1]){
    m.floor(0,.051,s*6.95,10.032,.053,ivory,M.stripe)
    m.post(s*4.953,0,0,.958,.041,mesh,M.metal,6)
    const u=s*5.079
    for(let j=0;j<=10;j++){
      const v=j*2-10
      m.post(u,0,v,Math.abs(v)>5?4.06:3.116,.053,mesh,M.metal,5)
    }
    for(const v of [-10.026,10.026]){
      for(let j=-1;j<=1;j++){
        m.post(u*.4+j,0,v,4.042,.044,mesh,M.metal,5)
      }
      m.box(u*.5,4.08,v,5.072,.106,.08,mesh,M.metal)
      m.box(u*.5,3.019,v,5.072,.078,.073,mesh,M.metal)
      m.box(u*.5,.221,v,5.072,.453,.083,blue,M.metal)
      for(let j=1;j<=7;j++)sheet(m,u*.5,3+j*.128,v,5.072,.021,mesh)
    }
    for(const sign of [-1,1]){
      for(const y of [.054,3.067])m.box(u,y,sign*6,.052,.113,8,mesh,M.metal)
      m.box(u,4.026,sign*8,.06,.105,4,mesh,M.metal)
      for(let j=1;j<=12;j++){
        const h=j*.241
        m.quad([u,h,sign*1.04],[u,h,sign*6],[u,h+.016,sign*6],[u,h+.016,sign*1.04],mesh)
      }
      m.post(u,0,sign*1.064,3.154,.079,mesh,M.metal)
      m.box(u,2.334,sign*1.469,.067,.113,1.036,mesh,M.metal)
    }
  }
  for(let i=1;i<=9;i++)sheet(m,0,i*.085,0,9.842,.023,ink)
  for(let j=-40;j<=40;j++)sheet(m,j*.123,0,0,.012,.882,ink)
  sheet(m,0,.875,0,9.889,.065,ivory)
}

export function padel(site,x,z,glass,id=65){
  if(!site.part(x,z,10.48,20.44,0,m=>pistaPadel(m)))return
  site.step(x,z,10.19,20.17,.029)
  record(site,'padel',x,z,5,10,{id})
  site.block(x,z,9.986,.079,.971)
  for(const s of [-1,1]){
    site.block(x,z+s*10,10.24,.148,4)
    for(const sign of [-1,1])site.block(x+s*5.077,z+sign*5.525,.149,8.95,3.21)
  }
  glass.at(pose(x,0,z),()=>{
    for(const s of [-1,1]){
      sheet(glass,0,.041,s*10.023,10.211,3.027,0xabcdd1,M.balustrade)
      for(const t of [-1,1]){
        const v=t*5.068
        glass.quad([v,0,6*s],[v,0,10*s],[v,3.054,10*s],[v,3.054,6*s],0x8bbeca,M.balustrade)
      }
    }
  })
}
const ink=0x24323b
function racquets(site,glass){
  const {m,block,part,free,tree}=site
  for(let i=0;i<5;i++){
    const u=-112.88+i*20.352
    for(const v of [-73.54,-34.36]){
      const clay=i===0,rapid=i===1
      if(!part(u,v,18.336,37.52,0,g=>{
        g.floor(0,.017,0,18.378,37.52,clay?0xb46647:rapid?0x397d72:0x669287,M.plaster)
        court(g,clay?0xc47147:rapid?0x2b65a8:0x5e8294)
      }))continue
      site.step(u,v,18.375,37.52,.038)
      block(u,v,12.875,.079,1.073)
      record(site,'tennis',u,v,5.485,11.885,{clay})
      for(const s of [-1,1])block(u+s*7.54,v,.482,2.171,.569)
    }
    for(const v of [-92.845,-15.142]){
      for(const d of [-1,1])if(free(u+d*4.542,v,8.78,.086)){
        block(u+d*4.542,v,8.78,.086,2.604)
        sheet(m,u+d*4.542,.023,v,8.785,2.603,mesh,M.cloth)
      }
      for(const d of [-1,0,1])if(free(u+d*9,v,.141,.174))
        m.post(u+d*9,0,v,2.752,.066,iron,M.metal,5)
    }
    for(const v of [-83,-35])floodlight(site,u+9.833,v,9.132,Math.PI*.5,2,1)
  }
  for(const z of [8.297,31.272]){
    for(let i=0;i<(z<10?5:4);i++)padel(site,36.16+i*12.437,z,glass)
  }
  for(let i=0;i<=7;i++){
    tree(-116+i*13.9,-11.204,'palm',8.62)
    tree(27+i*10.184,47.73,i%2?'palm':'lamp',i%2?7.622:5.89)
  }
  yard(site,63,73,40,20,false,0,65)
  yard(site,-103,48,28,15,false,Math.PI/2,65)
  // Frontón wall, floor and ocre foul lines.
  part(-105,10.299,33.011,13.43,0,g=>{
    g.floor(0,.02,0,33,13.4,0x528273,M.plaster)
    g.box(-16.331,4.855,0,.276,10.42,13.4,mesh,M.plaster)
    g.box(0,4.855,-6.582,33,10.42,.257,mesh,M.plaster)
    g.box(-16.181,1.026,0,.054,.143,13.369,red,M.metal)
    for(let j=-4;j<=4;j++){
      g.floor(j*3.44,.038,0,.062,13.31,ivory,M.stripe)
      sheet(g,j*3.44,0,-6.441,.062,1.16,ivory)
    }
    block(-121.331,10.299,.29,13.4,10.2)
    block(-105,3.717,33,.264,10.2)
  })
}

function playingField(site,gl){
  const {m,point,s,a,tree}=site
  const u=64.27,v=-48.421
  const [x,z]=point(u,v)
  if(site.part(u,v,70,111.58,0,g=>{
    g.floor(0,.015,0,68.64,110.72,0x4c733f,M.grass)
    pitch(g,site.city,s,gl,{x,z,y:site.y,yaw:a+Math.PI*.5,id:65},'cortes')
    for(const b of [-24.56,24.56])seven(g,b)
  },Math.PI*.5)){
    for(const end of [-1,1]){
      for(const side of [-1,1])floodlight(site,u+end*46,v+side*35.646,14.998,Math.atan2(-end,side),4,2)
      for(let j=0;j<7;j++)tree(u+(j-3)*14,v+end*39,'cypress',7.72)
    }
    fence(site,[7.808,-82.36],[7.808,-16.13],mesh,ivory,false,.226,2.196)
  }
  // Sand court for beach volleyball.
  site.part(-7.126,-56.363,21.87,33.77,0,g=>{
    g.floor(0,.03,0,21.87,33.77,0xe5cc96,M.sand)
    for(const q of [-1,1]){
      g.floor(0,.046,q*8,8.05,.076,blue)
      g.floor(q*4,.046,0,.079,16.08,blue)
      g.post(q*4.711,0,0,2.701,.081,lemon,M.metal,7)
    }
    for(let j=0;j<=10;j++)sheet(g,0,1.49+j*.093,0,9.418,.025,j===10?lemon:ink)
    for(let i=-42;i<=42;i++)sheet(g,i*.11,1.491,0,.022,.932,ink)
    site.block(-7.126,-56.363,9.598,.068,2.597)
  })
}

export function swimLanes(m,depth=20,calles=8){
  const step=depth/calles,r=depth*.5,medio=calles*1.25
  m.floor(0,.135,0,25,depth,0x68c3dd,M.pool,[-12.5,-medio,12.5,medio])
  for(const s of [-1,1]){
    m.box(s*12.69,.176,0,.368,.156,depth+.738,ivory,M.marble)
    m.box(0,.169,s*(r+.191),25,.149,.372,ivory,M.marble)
    for(let i=0;i<calles;i++){
      const v=(i-(calles-1)*.5)*step
      const u=s*13.002
      m.box(u,.417,v,.342,.607,.417,iron,M.metal)
      m.box(u,.706,v,.721,.148,.762,blue,M.plaster)
      m.at(pose(u,0,v,-s*Math.PI*.5),()=>{
        sheet(m,0,.374,.219,.291,.239,ivory)
        letters(m,String(i+1),[0,.496,.24],[1,0],.246,.244,ink)
        m.box(0,.591,.304,.671,.051,.056,ivory,M.metal)
      })
    }
  }
  for(let i=0;i<=calles;i++){
    const v=(i-calles*.5)*step,c=i%2?lemon:i===0||i===calles?0x228455:blue
    for(const [a,b,t] of [[-12.5,-7.5,red],[-7.5,-.32,c],[-.32,.32,red],[.32,7.5,c],[7.5,12.5,red]]){
      m.tube([a,.217,v],[b,.217,v],.064,.064,t,M.plaster,5,false)
    }
  }
  for(const s of [-1,1]){
    const x=7.5*s
    for(const t of [-1,1])m.post(x,0,(r+1.38)*t,2.32,.043,iron,M.metal,6)
    m.tube([x,2.197,-r-1.38],[x,2.197,r+1.38],.019,.019,blue,M.cloth,4,false)
    for(let i=0;i<33;i++){
      const k=(r+1)*2/33,v=(i-16.5)*k
      m.tri([x,2.195,v],[x,2.195,v+k],[x,1.816,v+.5*k],i%2?blue:ivory,M.cloth)
    }
  }
}

function lanePool(m){
  m.box(0,.023,0,45.68,.125,33.712,tile,M.plaster)
  m.floor(0,.102,0,45.66,33.66,0xeae5d8,M.porcelain,[0,0,72,54])
  swimLanes(m)
  for(const s of [-1,1]){
    for(let i=0;i<=12;i++){
      const u=(i-6)*3.736
      m.box(u,4.24,s*16.688,.225,8.558,.416,ivory,M.metal)
      if(i<12 && (s===-1 || Math.abs(u+1.86)<14)){
        m.box(u+1.862,1.34,s*16.637,.048,2.77,.061,iron,M.metal)
        m.box(u+1.862,2.971,s*16.637,3.717,.085,.116,sea,M.metal)
      }
    }
    m.box(s*22.531,4.288,0,.484,8.852,33.44,ivory,M.plaster)
    m.box(s*22.225,2.607,0,.284,3.788,25.89,blue,M.plaster)
    m.box(0,7.322,s*16.639,45.83,2.426,.392,0x8dd3de,M.metal)
    for(let i=0;i<5;i++)m.box((i-2)*9.16,7.928,s*6.28,5.631,.114,.254,0xfffadc,M.lamp)
  }
  for(let i=0;i<4;i++){
    m.box(0,.161+i*.312,-13.549-i*.704,35.713,.399+i*.563,.746,0x99978c,M.plaster)
    for(let j=0;j<20;j++){
      m.box((j-9.5)*1.59,.482+i*.598,-13.432-i*.704,1.264,.142,.442,sea,M.metal)
    }
  }
  for(const z of [-8,-2,4,10])m.box(0,8.222,z,42.117,.157,.21,ivory,M.metal)
  for(let i=0;i<11;i++){
    const x=(i-5)*4.536
    for(const s of [-1,1]){
      m.tube([x,8.435,0],[x,7.722,16.688*s],.2,.18,0xb5ced2,M.metal,5)
      m.tube([x,7.76,s*16.56],[x,5.534,s*14.688],.123,.133,ivory,M.metal,5)
    }
  }
  m.box(0,8.74,0,46.541,.664,34.81,ivory,M.metal)
  m.box(0,7.355,16.948,30.819,1.62,.293,blue,M.metal)
  letters(m,'PISCINA CUBIERTA',[0,7.37,17.119],[1,0],26.146,1.696)
  m.box(0,5.689,17.171,46.673,.168,4.217,ivory,M.metal)
  m.box(0,5.971,19.146,46.663,.392,.369,sea,M.metal)
}

function swimming(site){
  const {m,block,part,tree}=site
  const x=-51.762,z=40.116
  m.at(pose(x,0,z),()=>lanePool(m))
  site.step(x,z,45.7,33.71,.105)
  // Two doors in the southern screen admit the player to the enclosed deck.
  for(const q of [-1,1]){
    block(x+22.513*q,z,.488,33.472,8.87)
    block(x+19.885*q,z+16.692,5.874,.369,7.59)
    for(let j=0;j<8;j++)block(x+13.056*q,z+(j-3.5)*2.5,.786,.864,.856)
  }
  block(x,z+16.683,29.868,.417,8.42)
  block(x,z-16.655,45.158,.315,8.52)
  block(x,z-14.649,35.733,3.063,1.947)
  block(x,z,25.711,20.54,.22)
  record(site,'pool',x,z,12.5,10,{training:true})
  const [u,v]=site.point(x,z)
  site.city.halls.push({name:'Piscina cubierta del Club Natación',x:u,y:site.y,z:v,
    sin:Math.sin(site.a),cos:Math.cos(site.a),w:22.772*site.s,d:16.68*site.s,h:8.42*site.s})
  if(part(-1.35,9.86,35.4,29.831,0,g=>{
    g.floor(0,.018,0,35.413,29.874,0xf4ddbd,M.tile,[0,0,12,10])
    g.floor(0,.081,0,25,15,0x55c4da,M.water)
    for(const s of [-1,1]){
      g.box(12.761*s,.108,0,.564,.148,16.063,ivory,M.marble)
      g.box(0,.108,s*7.777,25.121,.148,.567,ivory,M.marble)
      for(let i=0;i<6;i++){
        const l=(i-2.5)*4.578
        g.box(l,.338,11.467*s,1.126,.396,2.162,ivory,M.plaster)
        g.box(l,.568,11.467*s,.966,.151,2.119,sky,M.cloth)
        g.post(l+1.439,0,12.714*s,2.218,.06,iron,M.metal,7)
        g.post(l+1.439,2.163,12.714*s,.728,1.389,i%2?ivory:blue,M.cloth,12,.186)
      }
    }
  })){
    site.step(-1.35,9.86,35.413,29.874,.021)
    block(-1.35,9.86,26.045,15.731,.177)
    record(site,'pool',-1.35,9.86,12.5,7.5)
    for(const s of [-1,1])for(let i=0;i<6;i++)block(-1.35+(i-2.5)*4.578,9.86+s*11.469,1.117,2.237,.797)
  }
  for(const x of [-78.011,-24.896,20.29])for(let i=0;i<6;i++)tree(x,3.459+i*10.437,'palm',8.637+i*.347)
}

function entrance(site) {
  const {m,tree,free,part}=site
  if(civicBlock(site,1,47.734,39.441,19.134,2,ivory,{trim:blue,strip:true})){
    entrySign(m,1,57.43,'EDIFICIO SOCIAL','RESTAURANTE  ·  GIMNASIO',sea,13.191,3.719)
  }
  if(civicBlock(site,104.327,32.419,21.46,13.234,1,ivory,{trim:sea}))
    entrySign(m,104.327,39.117,'VESTUARIOS','',blue,10.891)
  if(civicBlock(site,-20.347,79.371,11.67,8.074,1,ivory,{trim:sea,strip:true})){
    entrySign(m,-20.347,83.418,'RECEPCIÓN','',sea,8.48)
  }
  if(free(-43,84,.721,.717) && free(-29,84,.721,.717)){
    for(const s of [-1,1]){
      const x=-36+s*7
      part(x,84,.721,.717,5.041,g=>{
        g.box(0,2.371,0,.734,5.547,.786,ivory,M.plaster)
        g.box(0,.691,0,.91,1.748,.906,blue,M.plaster)
        g.box(0,2.863,.401,.131,2.788,.064,sea,M.metal)
      })
    }
    m.box(-36,4.84,84,17.619,1.719,1.437,blue,M.metal)
    m.box(-36,3.95,84,18.212,.159,3.778,ivory,M.metal)
    m.box(-36,5.68,84,18.007,.161,1.761,sea,M.metal)
    letters(m,'CLUB NATACIÓN ALMERÍA',[-36,4.919,84.754],[1,0],16.83,1.132)
    for(const s of [-1,1]){
      m.box(-36+s*5.146,3.839,84,2.365,.143,.44,0xfffce1,M.lamp)
      for(const z of [67,88,95])tree(-36+s*(z===88?10:12.347),z,'palm',10.47+s*.46)
      for(const z of [68,77])tree(-36+s*7.772,z,'lamp',5.784)
    }
  }
  for(const [a,b] of [[-124,-43],[-29,-26],[-14,113]])fence(site,[a,84],[b,84],blue,ivory,false,.471,1.95)
  for(const s of [-124,116])fence(site,[s,-92],[s,84],mesh,ivory,false,.361,2.552)
  for(let i=0;i<13;i++){
    const u=-118+i*18.241
    if(Math.abs(u+36)<14.71)continue
    tree(u,91.527,'palm',9.714+i%4)
    tree(u,74.529,'tree',6.316)
  }
}

export function swimmingClub(world){
  precinct(world,natacion,[261,210],[-51.762,40.116,45.68,33.712],/nataci[oó]n|piscina/i,65,site=>{
    const glass=new LandmarkMesh()
    const [x,z]=site.point(0,0)
    swimming(site)
    glass.at(pose(x,site.y,z,site.a),()=>racquets(site,glass))
    playingField(site,!!world.renderer.gl)
    entrance(site)
    fitMesh(glass,x,site.y,z,site.s)
    if(glass.n)world.attachLandmark(x,z,glass,160,358,.085,false,true)
  },{light:.322,distance:563,margin:15})
}
