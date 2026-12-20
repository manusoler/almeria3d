import { axisHeight, bin, craneMotion, head, hold, reach } from './descarga.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { len2, mul, offset, pose, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { jib, sheave } from './pluma.js'

const iron=0x30414d,blue=0x286183,light=0x498eb3,dark=0x163850
const yellow=0xf5b22f,red=0xc45131,white=0xe6e5d9,glass=0x254655,wire=0x31393c

function foot(m){
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const x=s*5.68,z=d*4.74
      m.box(x,.457,z,3.719,.94,2.214,iron,M.metal)
      m.box(x,1.116,z,3.85,.448,2.38,yellow,M.metal)
      for(let j=-1;j<2;j++)
        m.tube([x+j*1.117,.423,z-1.159],[x+j*1.117,.423,z+1.159],.466,.466,dark,M.rubber,10)
      m.tube([x,1.21,z],[s*3.431,9.992,d*2.99],1.45,.922,blue,M.metal,6)
      m.tube([x,1.495,z],[s*3.762,9.181,-d*3.198],.34,.26,light,M.metal,5)
      m.tube([x,1.392,z],[-s*3.894,9.188,d*3.42],.42,.34,light,M.metal,5)
    }
    m.box(s*4.973,5.49,0,1.565,.89,8.898,blue,M.metal)
    for(const h of [9.18,10.227])m.box(0,h,s*3.872,10.246,.377,1.728,light,M.metal)
    m.box(0,9.728,s*3.872,9.996,1.072,.384,dark,M.metal)
  }
  m.box(0,10.721,0,10.55,.719,9.679,blue,M.metal)
  m.post(0,11.027,0,4.71,4.625,blue,M.metal,16,3.974)
  m.post(0,15.694,0,.957,4.392,iron,M.metal,24)
  for(const h of [11.168,13.988,15.681,16.566])m.post(0,h,0,.293,4.693,light,M.metal,24)
  for(let i=0;i<24;i++)m.at(pose(0,0,0,TAU*i/24),()=>{
    m.box(0,16.147,4.468,.431,.877,.186,yellow,M.metal)
    m.box(0,13.581,4.466,.128,3.981,.236,light,M.metal)
  })
}

// Camión de tres ejes con la caja debajo de la boca de la tolva.
function tipper(m,col){
  m.box(0,.944,-.912,2.139,.471,10.664,iron,M.metal)
  for(const s of [-1,1]){
    for(const z of [-5.644,.884,2.319]){
      const axis=(a,b,r,c)=>m.tube([a*s,.594,z],[b*s,.594,z],r,r,c,M.metal,14)
      axis(.819,1.281,.561,0x243038)
      axis(1.266,1.306,.338,0xaab4b7)
      axis(1.303,1.36,.174,iron)
      for(let j=0;j<7;j++){
        const a=j*TAU/7
        m.box(1.311*s,.594+.249*Math.sin(a),z+.249*Math.cos(a),.023,.067,.067,dark)
      }
    }
    m.box(s*1.194,1.254,1.614,.422,.112,2.936,iron,M.metal)
    m.box(s*1.071,.904,-1.553,.409,.813,2.691,0x788791,M.metal)
    m.box(s*1.292,.96,-1.553,.043,.118,2.357,white,M.metal)
  }
  m.box(0,1.407,0,2.612,.286,8.666,iron,M.metal)
  for(const s of [-1,1]){
    m.box(s*1.207,2.317,0,.118,1.643,8.476,col,M.metal)
    m.box(s*1.23,3.151,0,.254,.142,8.656,yellow,M.metal)
    m.box(0,2.317,s*4.211,2.521,1.643,.134,col,M.metal)
    for(let i=-4;i<=4;i++)m.box(s*1.292,2.29,i*1.016,.087,1.613,.146,tint(col,.73),M.metal)
  }
  m.ellipsoid(0,1.68,0,1.142,1.049,4.109,0xc79755,M.plaster,12,5)
  m.box(0,1.333,-5.631,2.499,1.261,2.417,white,M.metal)
  m.box(0,2.549,-5.631,2.45,1.326,2.368,glass,M.window)
  m.box(0,2.403,-4.731,2.493,1.761,.461,white,M.metal)
  m.box(0,3.268,-5.631,2.557,.246,2.519,col,M.metal)
  m.box(0,1.234,-6.894,1.442,1.074,.167,iron,M.metal)
  for(let j=0;j<5;j++)m.box(0,.927+j*.174,-6.996,1.334,.049,.048,white,M.metal)
  for(const s of [-1,1]){
    m.box(s*1.191,2.396,-6.771,.126,1.584,.146,white,M.metal)
    m.box(s*.942,1.019,-6.886,.345,.216,.135,0xffdb94,M.lamp)
    m.box(s*1.346,2.731,-6.555,.369,.084,.093,dark,M.metal)
    m.box(s*1.508,2.553,-6.555,.162,.477,.224,iron,M.metal)
    m.post(s*1.032,3.394,-5.77,.16,.12,0xff9a22,M.lamp)
  }
}

function hopper(m){
  for(let i=0;i<4;i++)m.at(pose(0,0,0,TAU*i/4),()=>{
    m.quad([-5.46,10.214,5.46],[5.46,10.214,5.46],[1.817,5.13,1.817],[-1.817,5.13,1.817],blue,M.metal)
    m.box(0,11.241,5.46,11.281,2.108,.29,light,M.metal)
    m.box(0,12.284,5.46,11.647,.242,.53,yellow,M.metal)
    m.box(0,9.576,5.17,11.022,.667,.63,dark,M.metal)
    m.box(4.62,4.843,4.62,.867,9.862,.867,blue,M.metal)
    m.box(4.62,.415,4.62,1.371,.894,1.371,iron,M.metal)
    if(i%2)for(const s of [-1,1])
      m.tube([s*4.62,.825,4.62],[s*.148,9.579,5.073],.229,.229,light,M.metal,5)
    for(let j=-2;j<=2;j++)m.tube([j*2.566,12.19,5.682],[j*2.566,9.641,5.682],.088,.112,white,M.metal,5)
    m.box(0,11.095,5.671,3.184,.237,.139,0xffdb9e,M.lamp)
  })
  m.box(0,4.592,0,3.677,1.111,3.677,dark,M.metal)
  m.post(0,3.13,0,.915,.731,iron,M.metal,12,1.125)
  m.box(0,9.877,0,10.277,.418,10.277,0xb6874a,M.plaster)
  m.ellipsoid(0,10.112,0,5.226,.913,5.221,0xd3a85e,M.plaster,12,4)
}

function apron(m){
  // La valla y las bandas del pavimento delimitan el espacio de giro.
  m.floor(0,.026,-7,115.649,36.628,0x596568,M.road,[0,0,13,4])
  for(const side of [-1,1]){
    m.at(pose(side*hold,0,0),()=>foot(m))
    m.at(pose(side*bin[0],0,bin[1]),()=>{
      hopper(m)
      tipper(m,side===1?red:blue)
    })
    for(const z of [-4.74,4.74])m.box(side*hold,.049,z,31.514,.118,.218,iron,M.metal)
    m.box(side*57.62,.048,-7,.193,.047,36.28,yellow)
    for(let i=0;i<10;i++){
      const z=4.041-2.732*i
      m.box(side*40,.048,z,.176,.041,1.718,white)
      m.box(side*54,.048,z,.176,.041,1.718,white)
    }
    // Balizas y proyectores orientados a los dos puestos de trabajo.
    const x=side*9.161
    m.post(x,0,-21.663,15.872,.238,light,M.metal,9,.147)
    m.box(x,15.731,-21.663,2.573,1.21,.659,dark,M.metal)
    for(const d of [-1,1])for(const t of [-1,1])
      m.box(x+.617*d,15.752,-21.663+t*.341,1.141,1.048,.065,0xffebb5,M.lamp)
  }
  function fence(x,z,width,a){
    m.at(pose(x,0,z,a),()=>{
      const n=Math.ceil(width/3.15)
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*width
        m.post(u,-.19,0,1.64,.073,iron,M.metal,7)
        m.box(u,.17,0,.492,.421,.398,white,M.metal)
        if(i%4===0)m.post(u,1.432,0,.092,.102,0xffb352,M.lamp,7)
      }
      for(const h of [.448,1.336])m.box(0,h,0,width,.124,.092,yellow,M.metal)
      m.box(0,.898,0,width,.086,.084,iron,M.metal)
    })
  }
  fence(0,-25.1,115.31,0)
  fence(0,11.38,115.31,0)
  for(const s of [-1,1]){
    fence(s*57.62,-6.8,36.627,Math.PI/2)
    m.at(pose(s*25,.932,-25.243,Math.PI),()=>{
      m.box(0,0,0,5.725,.946,.187,dark,M.metal)
      letters(m,'GRANELES',[0,0,.102],[1,0],5.102,.642,white)
    })
  }
}

// Devuelve el buque y los dos ejes de giro sólo si caben el casco completo,
// los pórticos y la zona de descarga sin invadir la red viaria.
export function terminal(world,afloat){
  const {city}=world,local=city.map.source==='local'
  if(!city.survey && !local)return
  const origin=local?[-788,800]:[-1395,977],yaw=local?.215:.741
  const p=(u,v)=>offset(origin,u,v,yaw),[x,z]=p(0,reach),course=yaw+Math.PI/2
  if(!afloat(city.land,x,z,course,23.2,132) || !city.site(...p(0,-8),116,39,yaw,0))return
  const base=city.land.base(...origin)-.093
  const m=new LandmarkMesh()
  m.at(pose(origin[0],base,origin[1],yaw),()=>apron(m))
  city.solid(...p(0,-6.86),115.242,36.513,yaw,1.443)
  world.attachLandmark(...origin,m,73,3140,.32)
  const cranes=[-1,1].map(side=>{
    const [x,z]=p(side*hold,0)
    city.solid(x,z,13.31,10.95,yaw,16.652)
    city.solid(...p(side*bin[0],bin[1]),11.357,11.357,yaw,12.38)
    return {x,z,base,yaw,side}
  })
  const port=city.districtViews?.get('Puerto de Almería')
  if(port){
    const views=[
      {key:'Carga',access:p(-19,-91),face:p(-12,4),pitch:-.267,description:'Descarga del granelero'},
      {key:'Tolva',access:p(-71.82,-46.237),face:p(-31.66,1),pitch:-.287,description:'Camiones y tolvas'}
    ]
    port.angles.push(...views.filter(v=>!city.collision(...v.access,.42)))
    port.aliases+=' granelero graneles descarga tolvas'
  }
  return {boat:{x,z,yaw:course,kind:'bulk',color:0,phase:3.37},cranes}
}

function machine(detail){
  const m=new Mesh(),heel=axisHeight+3.69,rise=head-heel
  m.post(0,16.58,0,1.799,4.412,dark,M.metal,16)
  m.box(0,axisHeight+.287,-2.059,11.419,1.537,14.481,light,M.metal)
  m.box(0,axisHeight+3.122,-4.186,9.816,4.227,9.567,blue,M.metal)
  m.box(0,axisHeight+5.293,-4.227,10.288,.237,9.803,white,M.metal)
  for(const s of [-1,1]){
    m.box(s*4.988,21.146,-4.345,.189,2.079,6.11,dark,M.metal)
    if(detail)for(let i=0;i<11;i++)m.box(s*5.146,21.181,-7.135+i*.561,.312,2.019,.096,light,M.metal)
    for(const z of [-8.279,3.456])
      m.tube([s*4.179,18.483,z],[s*1.586,37.993,-4.307],.607,.384,light,M.metal,6)
    m.tube([s*1.576,38.426,-4.317],[s*.791,head+.35,reach],.094,.088,wire,M.metal,7)
    m.tube([s*1.576,38.241,-4.415],[s*3.556,21.923,-10.284],.126,.123,wire,M.metal,6)
    sheave(m,s*1.576,37.918,-4.307,.724,iron)
    m.box(s*4.933,18.427,4.281,1.187,.196,.291,0xffd385,M.lamp)
    if(detail){
      for(let j=0;j<7;j++){
        const w=4.114-.38*j
        m.tube([s*w,19.1+j*2.66,-8.13+.54*j],[-s*(w-.38),21.76+j*2.66,-7.59+.54*j],.132,.138,blue,M.metal,5)
      }
      m.box(s*5.553,18.446,-2.198,.078,.164,14.251,white,M.metal)
      m.box(s*5.553,19.61,-2.198,.078,.084,14.251,white,M.metal)
      for(let j=0;j<=7;j++)m.post(s*5.55,18.472,-9.288+j*2.028,1.172,.057,white,M.metal,5)
    }
  }
  m.box(0,37.816,-4.307,4.102,.931,.991,blue,M.metal)
  m.post(0,38.221,-4.307,.524,.27,0xff6241,M.lamp)
  // Contrapeso, garita acristalada y punto de apoyo de la pluma.
  m.box(0,20.301,-10.38,11.033,5.057,3.111,dark,M.metal)
  m.box(0,21.136,-11.996,10.924,.763,.182,yellow,M.metal)
  m.box(0,19.108,-11.997,9.571,.186,.073,0xffda73,M.lamp)
  m.box(-4.071,20.642,4.171,3.415,4.531,4.737,white,M.metal)
  m.box(-4.071,21.073,4.171,3.551,2.582,4.836,glass,M.window)
  m.box(-4.071,22.991,4.171,3.672,.31,5.11,yellow,M.metal)
  m.box(-4.071,22.744,6.589,2.824,.224,.198,0xffdc8c,M.lamp)
  if(detail)for(const x of [-5.768,-4.071,-2.374])m.box(x,21.064,6.642,.111,2.806,.136,white,M.metal)
  m.box(0,19.944,1.168,5.109,3.567,4.921,dark,M.metal)
  m.at(pose(0,heel,0,0,-Math.atan2(rise,reach)),()=>{
    jib(m,Math.hypot(reach,rise),detail?16:9,2.086,.796,yellow,detail)
  })
  for(let i=19;i<m.n*28;i+=28)m.bytes[i]=177
  return m
}

function cables(){
  const m=new Mesh()
  for(const s of [-1,1])for(const d of [-1,1])
    m.tube([s*.796,-1,d*.33],[s*.796,0,d*.33],.069,.069,wire,M.metal,5,false)
  return m
}

function grab(){
  const m=new Mesh()
  m.box(0,2.123,0,2.241,.709,1.12,red,M.metal)
  m.box(0,1.344,0,1.327,1.281,.948,iron,M.metal)
  m.tube([-2.358,0,0],[2.358,0,0],.262,.262,iron,M.metal,9)
  for(const s of [-1,1]){
    sheave(m,s*.796,2.426,0,.389,iron)
    m.tube([s*1.937,0,0],[s*.911,2.112,0],.246,.168,yellow,M.metal,6)
    m.tube([s*2.021,0,0],[s*2.341,0,0],.419,.419,yellow,M.metal,8)
  }
  return m
}

function jaw(){
  const m=new Mesh(),w=2.043
  const shell=[[0,-2.613],[.834,-2.513],[1.588,-2.069],[2.176,-1.336],[2.399,-.595],[1.761,-.338]]
  for(let i=1;i<shell.length;i++){
    const [z,y]=shell[i-1],[b,h]=shell[i]
    m.quad([-w,y,z],[w,y,z],[w,h,b],[-w,h,b],i===1?iron:red,M.metal)
    for(const s of [-1,1])m.tri([w*s,0,0],[w*s,y,z],[w*s,h,b],tint(red,1.06),M.metal)
  }
  for(const s of [-1,1]){
    const x=w*s
    m.tube([x,0,0],[x,-1.31,2.129],.147,.151,yellow,M.metal,6)
    m.tube([x,0,0],[x,-2.513,.729],.139,.137,yellow,M.metal,6)
  }
  for(let i=-3;i<=3;i++)m.box(.59*i,-2.637,.179,.31,.141,.35,iron,M.metal)
  return m
}

function stream(){
  const m=new Mesh()
  for(let i=-6;i<=6;i++){
    const x=i*.233,z=Math.cos(5.96*i)*.186
    m.tube([x,0,z],[x*.86,-1,z*.66],.343,.21,i%2?0xd2a25c:0xdbaf6b,M.plaster,6,false)
  }
  return m
}

function grain(){
  const m=new Mesh()
  for(let i=0;i<48;i++){
    const x=1.583*Math.cos(16.81*i),z=.536*Math.sin(16.81*i)+.092*Math.cos(13.45*i)
    const r=.041+.047*(i%7)/6
    m.tube([x,0,z],[x,-r*(1.67+i%4),z],r,r*.543,i%2?0xebc584:0xbf8c4a,M.plaster,4)
  }
  return m
}

export function drawCranes(cranes,list,cached,eye,time,zoom,low,dx,dz,cutoff){
  const far=low?2130:3140
  for(const crane of cranes){
    const u=crane.x-eye[0],v=crane.z-eye[2],dist=len2(u,v)
    if(dist>far || (dist>151 && u*dx+v*dz<dist*cutoff-64))continue
    const detail=dist<(low?251:481)*zoom
    const {tower,cable,grab:hinge,jaws,release}=craneMotion(crane,time)
    const add=(name,model,make)=>list.push({model,mesh:cached(name,make),far,cast:dist<169})
    add(detail?'crane':'distantCrane',tower,()=>machine(detail))
    add('cables',cable,cables)
    add('grab',hinge,grab)
    for(const model of jaws)add('jaw',model,jaw)
    if(!detail || release<0 || release>3.32)continue
    const fall=t=>.563*t+4.905*t*t
    const top=fall(Math.max(0,release-1.855)),end=Math.min(6.682,fall(release))
    if(end-top>.001){
      const column=mul(hinge,pose(0,-2.066-top,0))
      column[5]=end-top
      add('flow',column,stream)
    }
    for(let i=0;i<20;i++){
      const t=release-i*.099
      if(t<0 || t>1.122)continue
      const drop=pose(.124*Math.sin(i),-2.142-fall(t),.082*Math.cos(i),.125*Math.sin(i*.677))
      add('grain',mul(hinge,drop),grain)
    }
  }
}
