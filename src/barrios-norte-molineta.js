import { M, tint } from './mesh.js'
import { TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { libre } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { letters } from './lettering.js'
import { paving, settleGarden } from './suelo.js'
import { pita } from './barrios-norte-torre.js'
import { sendasMolineta } from './barrios-norte-sendas.js'

const caliza=0xe7d5ab,arena=0xceb797,tierra=0xb69267,hierro=0x494237,azul=0x31647a

export function monteBajo(site,u,v,i){
  const {m,p,city,rng,at}=site
  if(city.collision(...p(u,v),.558) || city.net.surface(...p(u,v),.762))return
  at(u,v,i*2.39,()=>{
    m.ellipsoid(.255,-.137,.116,.398,.231,.32,0xd1bb93,M.rock,6,3)
    if(i%4===0)pita(m,.647+rng()*.266,29+i)
    else{
      for(let j=0;j<3;j++){
        m.ellipsoid(j*.266-.392,-.085,rng()*.471,.261+rng()*.163,.257+rng()*.289,.282,
          i%2?0x738346:0x74713c,M.plaster,7,3)
      }
    }
  })
}

function piedras(site,x0,x1,y0,y1,z){
  const {m,rng}=site
  const n=Math.floor((x1-x0)*(y1-y0)*4.37)
  for(let i=0;i<n;i++){
    const x=x0+(x1-x0)*rng(),y=y0+(y1-y0)*rng(),w=.057+rng()*.151,h=.047+rng()*.083
    const c=tint(i%4?0xbb935e:0x8c6441,.736+rng()*.358)
    m.quad([x-w,y-h*.612,z],[x+w*.977,y-h,z],[x+w*.865,y+h*.492,z],[x-w*.77,y+h,z],c,M.plaster,undefined,[0,0,Math.sign(z)])
  }
}

function arcoCanal({m,soffit},x,r,arranque){
  const n=17
  const p=(j,d,s)=>[x+Math.cos(j*Math.PI/n)*d,arranque+Math.sin(j*Math.PI/n)*d,s]
  for(let j=0;j<n;j++){
    const a=p(j,r,1),b=p(j+1,r,1)
    const clave=j===8,espesor=clave?.384:.312
    for(const s of [-1,1]){
      const z=s*.879,c=tint(caliza,clave?1.073:.829+(j%4)*.058)
      const u=p(j,r,z),v=p(j+1,r,z)
      m.quad(v,u,[u[0],3.71,z],[v[0],3.71,z],0xc7b99d,M.stone,[0,0,.127,.477])
      m.quad(p(j+1,r,z*1.082),p(j,r,z*1.082),p(j,r+espesor,z*1.082),p(j+1,r+espesor,z*1.082),c,M.marble)
      m.quad(p(j,r+espesor,z),p(j,r+espesor,z*1.082),p(j+1,r+espesor,z*1.082),p(j+1,r+espesor,z),arena,M.marble)
    }
    m.quad(p(j,r,-.951),p(j+1,r,-.951),p(j+1,r,.951),p(j,r,.951),j%3?arena:caliza,M.ashlar)
    soffit((a[0]+b[0])/2,0,a[0]-b[0],1.902,Math.min(a[1],b[1]))
  }
}

function canal(site){
  const {m,rect,patch,h,rng}=site
  // Cincuenta metros de muro con un pórtico de trece. El cauce queda
  // abierto por arriba y los tres vanos se pueden atravesar por debajo.
  arcoCanal(site,0,1.694,1.667)
  for(const s of [-1,1]){
    arcoCanal(site,4.418*s,1.509,1.667)
    const u=s*2.301
    m.box(u,1.506,0,1.214,4.403,1.757,0xd9c298,M.ashlar)
    rect(u,0,1.215,2.246,3.966)
    for(const z of [-.878,.878]){
      m.post(u,-.764,z,2.189,.604,caliza,M.ashlar,14)
      m.post(u,1.372,z,.172,.685,arena,M.marble,14)
      m.post(u,1.541,z,.126,.709,caliza,M.marble,14)
      m.post(u,1.669,z,.423,.61,caliza,M.marble,14,.264)
    }
    for(const y of [.104,.622,1.204])m.box(u,y,0,1.238,.037,1.779,arena,M.marble)
    m.box(u,1.537,0,1.314,.162,2.007,caliza,M.marble)
    m.box(6.217*s,1.392,0,.583,4.606,1.841,caliza,M.ashlar)
    for(const z of [-1,1]){
      m.box(6.261*s,1.466,.923*z,.447,4.411,.226,caliza,M.marble)
    }
    // El terreno se aproxima a la coronación en los estribos. Apoyar
    // cada tramo en su cota evita faldones suspendidos sobre el barranco.
    for(let i=0;i<9;i++){
      const l=s*(6.498+i*18.502/9),r=l+s*18.502/9
      const yl=h(l,0)-.842,yr=h(r,0)-.842
      for(const k of [-1,1]){
        const z=k*.817
        m.quad([l,yl,z],[r,yr,z],[r,3.721,z],[l,3.721,z],0xbcb594,M.stone,[0,0,.576,1.032],[0,0,k])
        if(Math.max(yl,yr)<3.171)piedras(site,Math.min(l,r)+.088,Math.max(l,r)-.088,Math.max(yl,yr)+.421,3.552,z*1.004)
      }
      if(i===8)m.quad([r,yr,-.816],[r,yr,.816],[r,3.721,.816],[r,3.721,-.816],arena,M.stone)
      rect((l+r)/2,0,Math.abs(r-l),1.647,3.936)
    }
    rect(s*6.217,0,.607,1.879,3.911)
    m.box(0,3.604,.928*s,12.973,.141,.196,caliza,M.marble)
    m.box(0,3.874,s*.628,50,.384,.35,caliza,M.ashlar)
    m.box(0,4.112,s*.628,50,.104,.378,0xd3c2a5,M.marble)
    for(let j=0;j<39;j++)m.box(-24.983+j*1.314,3.948,.811*s,.01,.423,.026,0x897a66,M.plaster)
  }
  m.box(0,3.717,0,50,.128,1.634,0xb7a381,M.marble)
  m.floor(0,3.786,0,50,.915,tierra,M.dirt,[0,0,19,.74])
  const cauce=[[-18.79,-7.72],[-9.37,-12.84],[6.51,-15.459],[16.53,-10.841],[19.267,-2.324],
    [16.578,8.268],[8.614,16.086],[1.592,18.651],[-7.136,19.251],[-14.773,11.215],[-18.757,4.716]]
  paving(site,cauce,0xd4b283,M.dirt,-.057,4.157,[],2.836)
  patch(0,0,2.638,19.387,0xe3ceaa,M.dirt,-.041)
  for(let j=0;j<103;j++){
    const x=46*rng()-23,z=(2.155+rng()*11.687)*(j%2?1:-1)
    if(Math.abs(x)>5.838 || (Math.abs(x)>2.734 && Math.abs(z)>4.875))monteBajo(site,x,z,j)
  }
}

function mirador(site){
  const {m,tree,rect,on,at,prop,patch,rng}=site
  patch(0,0,9.331,4.819,0xd6c4a4,M.dirt,-.063)
  for(let i=-3;i<=3;i++){
    const x=i*1.456
    m.post(...on(x,2.14,-.337),1.178,.068,0x815b38,M.iroko,7)
    if(i===3)continue
    for(const y of [.368,.789])m.tube(on(x,2.14,y),on(x+1.456,2.14,y),.048,.048,0xa4764b,M.iroko,7)
    rect(x+.728,2.14,1.458,.099,.875)
  }
  at(-3.931,.826,Math.PI,()=>{
    m.post(0,-.39,0,2.902,.064,hierro,M.metal,7)
    for(const [j,texto,s] of [[0,'TRES ARCOS',1],[1,'LA CAMPITA',-1]]){
      const y=2.274-j*.416
      m.box(0,y,.048,1.912,.338,.073,azul,M.metal)
      m.tri([s*.956,y+.169,.078],[s*1.218,y,.078],[s*.956,y-.169,.078],azul,M.metal)
      letters(m,texto,[0,y,.097],[1,0],1.787,.222)
    }
  })
  prop(-3.931,.826,.085,2.552)
  tree(2.626,-1.394,'bench',.858,Math.PI)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    monteBajo(site,Math.cos(a)*(5.912+rng()*1.923),Math.sin(a)*(3.31+rng()*1.746),i)
  }
}

export function* molineta(world){
  const {city}=world,x=-127.45,z=-2207.89,a=Math.atan2(-35.18,16.9)
  let tres,campita
  if(libre(city,x,z,50,3.413,a)){
    const {p}=forecourt(world,[x,z,a],canal,35,464)
    tres={key:'TresArcos',description:'La Molineta · Acueducto de los Tres Arcos',
      carAccess:city.survey?[-99.621,-2207.201]:undefined,
      access:p(-3.847,12.656),face:p(.214,0),pitch:-.085,hour:11.237}
  }
  yield
  const first=city.streetProps.length
  if(libre(city,-142.98,-2004.08,10.884,5.458,-.39)){
    const {p}=forecourt(world,[-142.98,-2004.08,-.39],mirador,12,212)
    settleGarden(city,first)
    // La pista más próxima del plano incluido queda aislada de la red
    // de tráfico. En coche se entra desde la rambla por el acceso norte.
    campita={key:'Campita',description:'La Molineta · Camino de la Campita',
      access:p(-.924,-1.002),face:p(.831,24.859),pitch:.118,hour:15.432,
      carAccess:city.survey?[-97.1,-2161.45]:undefined}
  }
  yield
  if(!city.survey)yield* sendasMolineta(world,tres,campita,monteBajo)
  if(tres)vistaBarrio(city,'Los Ángeles',tres)
  if(campita)vistaBarrio(city,'Los Ángeles',campita)
}
