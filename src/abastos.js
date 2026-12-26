import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random, TAU } from './math.js'
import { letters } from './lettering.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh, masonry, arcadeTop } from './architecture.js'
import { mercadoCentral } from './mercado-central.js'

const block=0xeed4a9,pale=0xf6e6c6,iron=0x304846,zinc=0x788b86,red=0xc0754d
function abundance(m){
  // Robed figure at the ridge carrying a basket. Dimensions in local metres.
  const col=0xb5b4a1,shade=0x878e80
  m.post(0,0,0,.33,.684,block,M.plaster,8,.596)
  m.post(0,.33,0,1.12,.581,col,M.plaster,10,.342)
  for(let i=0;i<12;i++){
    const c=Math.cos(TAU*i/12),s=Math.sin(TAU*i/12)
    m.tube([.56*c,.36,.56*s],[.25*c,1.71,.25*s],.076,.042,shade,M.plaster,5,false)
  }
  m.ellipsoid(-.04,1.57,0,.353,.557,.32,col,M.plaster)
  m.ellipsoid(-.07,1.98,.082,.406,.324,.282,col,M.plaster)
  m.post(-.067,2.13,.044,.268,.163,col,M.plaster)
  m.ellipsoid(-.114,2.562,.1,.243,.342,.254,col,M.plaster)
  m.ellipsoid(-.129,2.675,0,.27,.273,.245,shade,M.plaster)
  m.ellipsoid(-.077,2.536,.335,.064,.078,.073,col,M.plaster)
  for(const s of [-1,1]){
    m.tube([s*.31,2,.07],[s*.55,1.47,.239],.151,.113,col,M.plaster,7)
    m.tube([s*.55,1.47,.239],[s*.262,1.476,.641],.121,.094,col,M.plaster,7)
  }
  m.post(0,1.31,.53,.392,.237,shade,M.plaster,9,.454)
  m.post(0,1.69,.53,.087,.468,col,M.plaster)
  for(let i=0;i<7;i++)m.ellipsoid(Math.cos(i)*.27,1.783,.53+Math.sin(i)*.267,.128,.142,.118,col,M.plaster,6,4)
}

function fan(m,x,y,z,r,large){
  const n=large?30:14
  const p=(a,d,b=0)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,z+b]
  const rod=(a,b,w)=>m.tube(a,b,w,w,iron,M.metal,5,false)
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    m.tri(p(0,0),p(a,r),p(b,r),i%2?0x597274:0x68828b,M.glass)
    rod(p(a,r,.095),p(b,r,.095),large?.088:.058)
    if(i%2===0)rod(p(a,r*.16,.081),p(a,r,.081),large?.055:.031)
    if(large){
      for(const f of [.18,.51,.81,.94])rod(p(a,r*f,.095),p(b,r*f,.095),.045)
      rod(p(a,r*.51,.094),p(b,.81*r,.094),.036)
      rod(p(b,r*.51,.094),p(a,.81*r,.094),.036)
    }
  }
  m.box(x,y,z+.092,2*r,.139,.18,iron,M.metal)
}

function front(m,main){
  // A semicircular iron fanlight below the stepped stone pediment.
  const r=4.32,top=9.18
  arcadeTop(m,0,4.14,0,r,top,1.6,.48,red,pale,30)
  fan(m,0,4.14,.026,r,true)
  for(const s of [-1,1]){
    masonry(m,s*6.37,-1,0,4.1,10.18,1.68,0xb46a48,M.brick,5)
    for(const j of [4.78,7.88]){
      m.box(s*j,4.25,.875,.71,9.97,.433,block,M.ashlar)
      for(const h of [.88,4.06,4.37,8.73,9.12])m.box(s*j,h,.879,1.05,.212,.742,pale,M.plaster)
    }
    m.box(s*6.31,4.73,.914,1.84,5.24,.088,iron,M.glass)
    for(const j of [-.61,0,.61])m.box(s*6.31+j,4.69,.991,.113,5.47,.119,zinc,M.metal)
    for(const j of [2.4,4.38,6.42,7.31])m.box(s*6.31,j,.996,1.94,.118,.121,iron,M.metal)
    for(const h of [1.32,1.44,2.13,7.91,8.63])m.box(s*6.31,h,1.066,2.35,.143,.126,pale,M.plaster)
    for(let i=0;i<3;i++){
      const u=s*(12.05+(i-1)*2.83)
      m.box(u,2.07,-1.62,2.87,5.89,.44,block,M.ashlar)
      m.box(u,4.62,-1.32,2.35,3.54,.18,0x44616b,M.glass)
      m.box(u,2.91,-1.16,2.63,.215,.27,iron,M.metal)
      m.box(u,4.66,-1.201,.104,3.56,.156,zinc,M.metal)
      m.box(u+s*1.35,3.07,-1.34,.187,6.84,.456,iron,M.metal)
      m.box(u,6.43,-1.272,2.96,.29,.88,zinc,M.metal)
      m.box(u,4.6,-1.18,2.54,.136,.23,iron,M.metal)
    }
    for(const j of [8.14,15.92]){
      const tall=j===8.14
      m.box(s*j,tall?4.4:2.86,tall?.38:-1.55,.91,tall?10.74:7.96,.98,pale,M.ashlar)
      const h=tall?9.8:6.71
      m.box(s*j,h,tall?.41:-1.55,1.36,.33,1.36,block,M.plaster)
      m.at(pose(s*j,h+.15,tall?.41:-1.55),()=>{
        m.post(0,0,0,.47,.312,block,M.plaster,10,.193)
        m.ellipsoid(0,.704,0,.382,.461,.382,pale,M.plaster)
        m.post(0,.94,0,.251,.217,block,M.plaster,10,.436)
      })
    }
    m.tri([s*7.52,9.08,.82],[0,9.08,.82],[0,12.328,.82],red,M.brick)
    for(let i=0;i<6;i++)m.box(s*(6.66-i*1.16),9.38+i*.472,.17,1.186,.88,1.89,block,M.plaster)
    for(const q of [-1,1])m.tube([s*7.89,9.24,q*.873],[0,12.68,q*.873],.214,.214,pale,M.plaster,7)
  }
  m.box(0,9.07,0,16.9,.316,2.08,block,M.plaster)
  m.box(0,12.36,0,1.89,.611,2.28,pale,M.plaster)
  m.ellipsoid(0,10.407,1.061,.898,1.06,.144,pale,M.ashlar)
  m.ellipsoid(0,10.407,1.202,.63,.733,.059,0xb97156,M.plaster)
  m.box(0,10.416,1.25,1.053,.145,.081,stoneColor,M.plaster)
  m.box(0,10.416,1.25,.146,1.21,.081,stoneColor,M.plaster)
  m.box(0,3.867,.221,8.93,1.107,.354,iron,M.metal)
  letters(m,main?'MERCADO CENTRAL':'ALMERÍA',[0,3.91,.427],[1,0],8.3,1.16,0xffedb5)
  m.box(0,3.39,.31,8.91,.075,.92,zinc,M.metal)
  for(const s of [-1,1]) {
    m.box(s*3.638,1.63,.05,1.312,3.39,.114,0x3e555a,M.glass)
    for(const u of [3.001,3.691,4.274])m.box(u*s,1.63,.15,.113,3.4,.15,iron,M.metal)
    m.box(s*3.64,1.07,.158,1.34,.128,.089,pale,M.metal)
  }
  if(main)m.at(pose(0,12.59,.48),()=>abundance(m))
}
const stoneColor=0xeac292

function hall(m){
  m.floor(0,.01,0,31.72,47.02,0xc3b9ab,M.tile,[-5,-8,5,8])
  for(const s of [-1,1]){
    m.at(pose(0,0,s*23.32,s===1?0:Math.PI),()=>front(m,s===1))
    masonry(m,s*15.61,-1,0,.68,4.35,44.22,block,M.ashlar)
    for(let i=0;i<12;i++){
      const v=44.12*((i+.5)/12-.5)
      m.box(s*15.59,4.73,v,.27,3.55,3.66,0x405e69,M.glass)
      m.box(s*15.67,4.34,v,.24,7.77,.172,iron,M.metal)
      m.box(s*15.78,4.86,v,.163,.132,3.87,zinc,M.metal)
      m.box(s*15.73,3.12,v,.171,.29,3.89,zinc,M.metal)
      m.box(s*8,8.34,v,.26,2.51,3.702,0x88a1a1,M.glass)
      m.box(s*8,8.34,v,.52,3.11,.171,iron,M.metal)
    }
    m.box(s*15.77,6.42,0,.82,.391,44.387,iron,M.metal)
    m.box(s*8,9.37,0,.54,.27,46.94,iron,M.metal)
    for(const [a,b,y0,y1] of [[16.46,7.68,6.46,7.33],[8.65,0,9.34,11.91]]){
      const xy=(u,h,v)=>[u*s,h,v]
      for(const [h,c] of [[.012,0x84584a],[-.172,0xa3794d]]){
        m.quad(xy(a,y0+h,22.64),xy(a,y0+h,-22.64),xy(b,y1+h,-22.64),xy(b,y1+h,22.64),c,M.brick,[0,0,12,2.4])
      }
      for(let j=0;j<=16;j++){
        const v=22.69-45.38*j/16
        m.tube(xy(a,y0-.22,v),xy(b,y1-.22,v),.113,.113,iron,M.metal,6,false)
        m.tube(xy(a,y0+.093,v),xy(b,y1+.093,v),.077,.077,0xa1644d,M.plaster,4,false)
      }
    }
  }
  for(let i=-4;i<=4;i++){
    const v=i*5.35
    for(const s of [-1,1]){
      const x=s*7.9
      m.post(x,0,v,9.3,.171,iron,M.metal,9)
      m.post(x,0,v,1.3,.271,zinc,M.metal,8,.219)
      for(const y of [5.59,5.93,6.71,8.72])m.post(x,y,v,.206,.304,zinc,M.metal,8)
      m.tube([x,6.78,v],[s*4.548,9.82,v],.126,.126,iron,M.metal,5)
      m.tube([x,4.65,v],[s*11.662,6.839,v],.126,.126,iron,M.metal,5)
      m.tube([s*7.9,8.91,v],[0,11.29,v],.147,.147,iron,M.metal,5)
      for(let j=0;j<4;j++)m.tube([s*j*1.912,8.82,v],[s*(j+1)*1.912,10.96-j*.576,v],.083,.083,iron,M.metal,4,false)
    }
    m.box(0,8.76,v,16.96,.233,.22,iron,M.metal)
    m.post(0,6.36,v,2.43,.04,iron,M.metal)
    m.post(0,6.25,v,.462,.621,zinc,M.metal,12,.253)
    m.post(0,6.174,v,.136,.517,0xffeed9,M.lamp,12)
  }
}

function stalls(m,street=null,gap=5.04,fila=[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>i*6.13)){
  const products=street?[
    ['Aceitunas',0x5e8034,0x646631,0x815b39],['Naranjas',0xbe562a,0xff9632,0xfe7830],
    ['Tomates',0x267563,0xb31f17,0xe9451a],['Limones',0xb49334,0xedc839,0xefd44b],
    ['Pimientos',0x256746,0x569b38,0xce3320],['Higos',0x784c56,0x89627a,0x989d62]
  ]:[
    ['Frutas',0x375844,0xfd802f,0xe6b039],['Verduras',0x596d36,0x62833c,0x75af57],
    ['Encurtidos',0x8c4c28,0x655932,0xc6a93c],['Hortalizas',0xab3536,0xc22327,0xd94721],
    ['Uvas',0x725172,0x60546e,0xabb641],['Pan',0xbe7948,0xbd6e35,0xd08b4f]
  ]
  const rng=random(33)
  for(const s of [-1,1])for(let i=0;i<fila.length;i++){
    const level=street?street(s,i):0
    m.at(pose(s*gap,level,fila[i],s===1?Math.PI/2:-Math.PI/2),()=>{
    const [label,color,c1,c2]=products[(i+(s===1?0:2))%6]
    m.box(0,.39,0,5.56,1.05,3.12,0xdbd6ce,M.plaster)
    m.box(0,.99,0,5.59,.18,3.21,0xc0c4c4,M.metal)
    m.box(0,.44,1.59,5.48,.828,.094,color,M.metal)
    for(const dir of [-1,1]){
      for(const f of [-1,1])m.post(2.611*dir,.31,1.478*f,3.25,.075,zinc,M.metal,6)
      m.box(0,2.92,1.49*dir,5.59,.95,.195,color,M.metal)
      letters(m,label,[0,3.035,1.618*dir],[dir,0],4.19,.877,pale)
      m.box(0,2.426,1.49*dir,4.85,.098,.091,0xffe6bb,M.lamp)
    }
    m.box(0,3.44,0,5.77,.146,3.62,iron,M.metal)
    if(street){
      m.box(0,3.61,-1.47,6.12,.362,5.92,pale,M.plaster)
      m.box(0,1.66,-3.3,6.03,4.27,1.57,0xfff6df,M.plaster)
      m.box(0,1.21,-4.13,5.26,3.19,.12,0x53756b,M.metal)
      m.box(0,.14,-2.36,5.69,.583,1.14,0xb59475,M.brick)
      for(const dir of [-1,1]) {
        m.box(dir*2.83,1.79,-.67,.164,4.108,4.38,pale,M.plaster)
        m.box(dir*2.84,.58,1.551,.32,1.26,.32,0xad6a4c,M.brick)
      }
      for(let j=0;j<12;j++)m.box(0,.158+j*.229,-4.21,5.25,.04,.05,0x405e56,M.metal)
    }
    for(let j=0;j<9;j++){
      const x=(j-4)*.626,t=j%2?pale:color
      m.quad([x-.314,3.47,1.87],[x+.314,3.47,1.87],[x+.314,4.1,-.38],[x-.314,4.1,-.38],t,M.cloth)
      m.box(x,3.352,1.886,.625,.245,.023,t,M.cloth)
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*1.052
      m.box(x,1.14,.784,1.008,.2,1.49,0x76513a,M.plaster)
      for(let j=0;j<5;j++)for(let k=0;k<4;k++){
        const a=x+(j-2)*.185,b=1.301+rng()*.16,v=1.327-k*.276
        m.ellipsoid(a,b,v,.118,.123,.143,tint(i%2?c2:c1,.78+.29*rng()),M.plaster,5,3)
      }
      m.box(x+.124,1.58,1.354,.39,.255,.022,0x384343,M.metal)
      letters(m,(i+1)+',50',[x+.124,1.589,1.371],[1,0],.332,.184)
    }
    })
  }
}

export function pavia(world){
  const {city}=world,{survey}=city
  if(city.map.source!=='local'&&!survey)return
  const x=survey?-896.13:-896,z=survey?121.91:114,y=city.land.base(x,z),m=new LandmarkMesh()
  const yaw=survey?-1.8345:0,gap=survey?5.59:5.04,pt=(u,v)=>offset([x,z],u,v,yaw)
  if(survey){
    entrance(city,28,[-896,114,0],[x,z,1,yaw])
    Object.assign(city.entrances.get(28),{p:[x,z],access:pt(0,29),face:pt(0,-6),carAccess:[-862.9,95.58],roadside:[x,z,-.022]})
  }
  city.halls.push({name:'Mercado de Pavía',x,y,z,cos:Math.cos(yaw),sin:Math.sin(yaw),w:8.7,d:18,h:4.85})
  m.at(pose(x,y,z,yaw),()=>{
    stalls(m,(s,i)=>{
      const v=(i-2.5)*6.13,level=city.land.base(...pt(s*gap,v))
      const [a,b]=pt(s*(gap+.62),v+Math.sin(i*3+s)*1.46)
      city.solid(...pt(s*(gap+(survey?3.26:1.3)),v),survey?9.73:5.82,5.69,yaw,4)
      if(survey){
        m.box(s*11.54,level-y+1.49,v,4.479,4.29,6.141,0xffefd7,M.plaster)
        m.box(s*10.36,level-y+3.374,v,7.42,.675,6.153,0xd4cabb,M.plaster)
        m.box(s*13.837,level-y+.515,v,.21,1.52,6.159,0x964a34,M.brick)
        m.box(s*13.817,level-y+2.55,v,.11,1.251,4.01,0x31564f,M.window)
        for(let k=-6;k<=6;k++)m.box(s*13.91,level-y+2.54,v+k*.308,.087,1.28,.043,zinc,M.metal)
      }
      city.vendors.push({x:a,z:b,y:level+.176,yaw:yaw-s*TAU*.25,
        style:1+(i+(s===1?1:4))%7,phase:s+i,gait:0,speed:0})
      return level-y
    },gap)
    for(let i=0;i<6;i++){
      const v=(i-2.5)*6.13
      const p=(u,t)=>[u,4.18+.86*(u/6.78)**2-v*.014,v+t]
      for(let j=-9;j<9;j++){
        const u=j*.74,c=(i+j)%2?0xf9edce:0xf0dda8
        m.quad(p(u,-2.185),p(u+.74,-2.185),p(u+.74,2.185),p(u,2.185),c,M.cloth)
        for(const s of [-1,1])m.tube(p(u,2.18*s),p(u+.74,2.18*s),.052,.049,zinc,M.metal,5,false)
      }
      for(const s of [-1,1])for(const t of [-1,1])m.post(s*6.66,3.1,v+t*2.18,2.39,.077,iron,M.metal,7)
      m.post(0,3.91-v*.014,v,.097,.241,0xffe6bf,M.lamp,8)
    }
    for(const dir of [-1,1]){
      for(const s of [-1,1]){
        const u=s*5.72,v=dir*18.49
        m.post(u,-.76,v,5.62,.091,iron,M.metal,10)
        city.prop('wall',...pt(u,v),0,.115,5)
        const h=city.land.base(...pt(u,v))-y
        m.box(s*5.04,1.12+h*.5,v,5.68,5.61-h,.244,0xffecc9,M.plaster)
        m.box(s*5.04,h-.19,v,5.69,2.38,.31,0xb87753,M.brick)
        m.box(s*5.04,h+1.905,v,1.713,1.095,.481,0x235556,M.metal)
        letters(m,s===dir?'FRUTAS':'VERDURAS',[s*5.04,h+2.036,v+dir*.256],[dir,0],1.61,.378,0xfffaeb)
        for(let i=0;i<6;i++)m.ellipsoid(s*5.04+(i-2.5)*.212,h+1.744,v+dir*.26,.088,.092,.03,
          i%2?0xf3b22d:0xc34d33,M.plaster,8,5)
        for(const t of [-1,1]) {
          m.box(s*5.04+t*2.7,1.133+h*.5,v,.348,5.73-h,.462,0xad6a4c,M.brick)
          m.box(s*5.04+t*1.599,h+2.38,v+dir*.197,.134,.451,.15,zinc,M.metal)
          m.box(s*5.04+t*1.599,h+2.368,v+dir*.283,.082,.376,.064,0xffe6bf,M.lamp)
        }
        city.solid(...pt(s*5.04,v),5.67,.35,yaw,4.08)
      }
      m.box(0,4.286,dir*18.59,12.76,1.295,.24,0x215d50,M.metal)
      for(const h of [3.7,4.86])m.box(0,h,dir*18.67,12.54,.05,.22,0xe2c181,M.metal)
      letters(m,'MERCADO DE PAVÍA',[0,4.29,dir*18.756],[dir,0],11.66,1.254,0xfff4d0)
    }
  })
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const [a,b]=pt((survey?16.65:14.25)*s,-14+i*10.88)
    if(!city.collision(a,b,.93)&&!city.net.surface(a,b,.69))city.prop(i%2?'palm':'tree',a,b,0,.26,i%2?7.63:6.62)
  }
  world.attachLandmark(x,z,m,29,235,.81)
}

export function* abastos(world){
  const city=world.city, rotation=.114+Math.PI
  const sidesFit=s=>[-1,1].every(d=>city.site(...offset([122,-38],9.45*d*s,0,rotation),13.1*s,48.9*s,rotation,0))
  const scale=city.map.source==='local'?1:[1,.92,.82,.72,.64].find(sidesFit)
  let site=fitPlot(city,122,-38,32.4,48.95,rotation,/mercado|abastos/i)
  if(scale && (!site || site[2]<scale-.094))site=[122,-38,scale,rotation]
  if(!site)return
  entrance(city,14,[122,-38,rotation],site)
  // Conservar la transformación del antiguo aparcamiento para recuperar
  // partidas. La nave real gira hacia Aguilar de Campoo en esta parcela.
  if(city.survey && city.net.names.has('Calle Circunvalación Ulpiano Díaz'))
    return yield* mercadoCentral(world,front,stalls)
  const [x,z,s,yaw]=site,y=city.land.base(x,z),outer=new LandmarkMesh(),inside=new LandmarkMesh()
  city.halls.push({name:'Mercado Central',x,y,z,cos:Math.cos(yaw),sin:Math.sin(yaw),w:16*s,d:23*s,h:9*s})
  const solid=(u,v,w,d,h)=>{
    const p=offset([x,z],u*s,v*s,yaw)
    city.solid(...p,w*s,d*s,yaw,h*s)
  }
  for(const dir of [-1,1]){
    solid(15.56*dir,0,1.18,44.47,6.9)
    for(const j of [-1,1])solid(9.46*dir,22.86*j,12.95,2.13,10)
    for(let i=0;i<6;i++){
      solid(dir*5.04,(i-2.5)*6.13,3.25,5.61,4)
      if(s<.83)continue
      const [u,v]=offset([x,z],dir*5.55*s,((i-2.5)*6.13+Math.sin(i*2.7)*1.58)*s,yaw)
      city.vendors.push({x:u,z:v,y:city.land.base(u,v)+.014,yaw:yaw-dir*Math.PI/2,
        style:1+(i+(dir===1?3:0))%7,phase:i+dir,gait:0,speed:0})
    }
  }
  for(const [m,fn,r] of [[outer,hall,1260],[inside,stalls,100]]){
    m.at(pose(x,y,z,yaw),()=>fn(m))
    yield
    fitMesh(m,x,y,z,s)
    for(let i=0;i<m.n;i++){
      const k=i*7
      m.floats[k+1]+=city.land.base(m.floats[k],m.floats[k+2])-y
    }
    world.attachLandmark(x,z,m,37,r,.68,m===outer)
    yield
  }
}
