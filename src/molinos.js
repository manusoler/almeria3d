import { powderMagazine } from './polvorin.js'
import { molineros } from './escuela-molinos.js'
import { M } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { arcadeTop, masonry } from './architecture.js'
import { letters } from './lettering.js'
import { bars, precinct, sheet } from './precinct.js'
import { castillo, fatima, ingenio, molino } from './molinos-plan.js'

const lime=0xfff9ec,calc=0xefe9d7,lemon=0xecc270,cream=0xe5c99b
const wood=0x784c35,green=0x1e774c,iron=0x34413f,bronze=0xad8341,dark=0x383c3c

function inset(m,u,y,z,r,h,c){
  sheet(m,u,y,z,r*2,h,c,M.window)
  for(let i=0;i<16;i++){
    const p=t=>[u+r*Math.cos(t*Math.PI/16),y+h+r*Math.sin(t*Math.PI/16),z]
    m.tri([u,y+h,z],p(i),p(i+1),c,M.window)
  }
  for(const s of [-1,1])m.box(u+s*(r+.069),y+h/2,z+.029,.138,h,.162,lemon,M.plaster)
  arcadeTop(m,u,y+h,z-.009,r,y+h+r+.138,0,.136,lime,lemon)
  m.box(u,y,z+.055,r*2+.48,.147,.31,cream,M.marble)
  m.at(pose(u,y,z+.12),()=>bars(m,r*2,0,0,h,iron,.137))
}

function panelDoor(m,x,z,w,h,color,brass=true){
  m.box(x,h*.5,z,w+.14,h+.129,.118,0x293030,M.iroko)
  for(const s of [-1,1]){
    const u=x+s*w*.25
    m.box(u,h*.5,z+.061,w*.5-.022,h,.087,color,M.plaster)
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const v=u+(i-.5)*w*.193,y=h*(j+.5)/3
      m.box(v,y,z+.111,w*.161,h*.238,.041,dark,M.iroko)
      m.box(v,y,z+.133,w*.147,h*.226,.049,color,M.plaster)
    }
    if(brass)m.ellipsoid(x+s*.146,1.121,z+.206,.064,.064,.087,bronze,M.metal)
  }
}

function pediment(m,x,y,z,r,rise,c,t){
  m.tri([x-r,y,z],[x+r,y,z],[x,y+rise,z],c,M.plaster)
  m.box(x,y,z,2*r+.35,.141,.32,t,M.plaster)
  for(const s of [-1,1]){
    const a=Math.atan2(rise,r)
    m.at(pose(x-s*r*.5,y+rise*.5,z,0,0,s*a),()=>{
      m.box(0,0,0,Math.hypot(r,rise)+.14,.161,.358,t,M.plaster)
      m.box(0,.098,0,Math.hypot(r,rise)+.318,.086,.463,c,M.marble)
    })
  }
}

// A party-wall chapel. Real openings under the bell and a shallow projecting
// pediment keep the façade legible from across the square.
function chapel({m,block,part,tree}){
  const half=4.63,d=7.188
  block(0,0,half*2,d*2,8.094)
  m.box(0,3.535,0,half*2,7.99,d*2,lime,M.plaster)
  m.box(0,.343,0,half*2+.096,1.019,d*2+.088,0xd4b890,M.plaster)
  for(const s of [-1,1]){
    m.tri([-half,7.518,d*s],[half,7.518,d*s],[0,9.326,d*s],lime,M.plaster,[0,0,s])
    m.quad([s*(half+.174),7.485,-d],[0,9.352,-d],[0,9.352,d],[s*(half+.174),7.485,d],0xae6040,M.tile,[0,0,4.627,6.97],[.382*s,.924,0])
    m.box(s*(half-.216),3.688,d+.072,.377,7.632,.26,lemon,M.plaster)
    m.box(s*(half-.216),7.412,d+.135,.679,.231,.431,cream,M.plaster)
    m.box(s*1.439,1.787,d+.13,.34,3.708,.356,lemon,M.plaster)
    for(const y of [.785,3.052,3.558])m.box(s*1.439,y,d+.127,.494,.114,.48,cream,M.marble)
    inset(m,s*1.267,5.451,d+.029,.494,1.184,0x485156)
  }
  m.box(0,3.81,d+.117,3.463,.534,.384,lemon,M.plaster)
  m.box(0,3.811,d+.319,3.042,.307,.037,lime,M.marble)
  letters(m,'SAN ANTONIO DE PADUA',[0,3.805,d+.349],[1,0],2.837,.242,0x704027)
  panelDoor(m,0,d+.066,2.407,3.47,green)
  pediment(m,0,4.147,d+.302,1.941,.913,lime,lemon)
  pediment(m,0,7.673,d+.109,4.745,1.839,lime,lemon)
  m.box(0,9.027,d-.073,2.641,1.274,.917,lime,M.plaster)
  m.box(0,9.585,d-.039,2.979,.231,1.141,lemon,M.marble)
  const wall=d+.364
  for(const s of [-1,1]){
    m.box(s*.897,10.297,wall-.399,.532,1.334,.798,lime,M.plaster)
    m.box(s*.897,10.943,wall-.399,.647,.151,.954,lemon,M.plaster)
    m.post(s*1.037,11.816,wall-.452,.267,.119,lemon,M.plaster,8,.066)
    m.ellipsoid(s*1.037,12.129,wall-.452,.118,.123,.118,lemon,M.marble)
  }
  arcadeTop(m,0,10.932,wall,.636,11.752,.799,.162,lime,lemon)
  m.at(pose(0,0,wall-.799,Math.PI),()=>arcadeTop(m,0,10.932,0,.636,11.752,0,.083,lime,lemon))
  for(const s of [-1,1])m.box(.895*s,11.342,wall-.399,.526,.826,.798,lime,M.plaster)
  m.box(0,11.763,wall-.404,2.46,.214,.918,cream,M.marble)
  m.box(0,10.922,wall-.38,1.31,.119,.152,wood,M.iroko)
  m.post(0,10.059,wall-.364,.727,.457,bronze,M.metal,16,.174)
  m.post(0,10.026,wall-.364,.106,.47,0x765633,M.metal,16)
  m.post(0,10.758,wall-.364,.115,.141,iron,M.metal,10)
  m.ellipsoid(0,9.991,wall-.364,.102,.136,.102,iron,M.metal)
  m.box(0,11.936,wall-.364,.566,.303,.552,lemon,M.plaster)
  m.box(0,12.683,wall-.364,.086,1.281,.104,iron,M.metal)
  m.box(0,12.9,wall-.364,.878,.086,.104,iron,M.metal)
  for(const s of [-1,1]){
    const u=s*8.435,h=s<0?6.385:3.547
    part(u,1.79,7.57,9.72,h,m=>{
      m.box(0,h*.5-.237,0,7.57,h+.474,9.72,s<0?0xf9d89d:0xf5edcf,M.plaster)
      m.box(0,h,0,7.697,.195,9.81,cream,M.marble)
      for(const x of [-2.4,2.4])inset(m,x,1.117,4.889,.586,1.147,0x3e5055)
      panelDoor(m,0,4.88,1.696,2.69,0x594e40,false)
      if(s<0)for(const x of [-2.4,0,2.4])inset(m,x,3.939,4.889,.622,1.134,iron)
    })
  }
  for(const [x,z] of [[6.2,11.7],[-8,14.4],[2.5,23.1]]){
    tree(x,z,'tree',6.847)
    tree(x,z+2.86,'bench',1,x*.148)
  }
  tree(-5.71,11.04,'lamp',5.51)
}

export function historicMolinos(world){
  precinct(world,ingenio,[27,15],[0,0,14.799,1.523],/ingenio|azucarera/i,60,azucarera)
  precinct(world,molino,[25,24],[0,0,13.63,13.625],/molino|d[ií]az/i,54,diaz,{distance:796})
  if(world.city.survey)molineros(world,panelDoor)
  else precinct(world,[2242,-556,2.52],[23,19],[0,0,9.135,8.243],/escuela|molinos/i,null,escuela)
  if(world.city.survey)powderMagazine(world)
  else precinct(world,castillo,[48,48],[0,0,40.48,40.48],/castillo|polvor[ií]n|diezmo/i,59,diezmo,{distance:657})
  precinct(world,fatima,[27,26],[0,0,9.26,14.376],/san antonio|ermita|f[aá]tima/i,53,chapel,{distance:686,survey:[2208.125,-551.92,.936,-2.33],margin:6})
  if(world.city.survey){
    const p=world.city.entrances.get(53)
    Object.assign(p,{access:[2221.07,-564.17],face:[2210,-553.742],pitch:-.158,carAccess:[2199.27,-596.916],
      roadside:[2208,-552,-.139],views:{Escuela:{access:[2190.437,-561.957],face:[2189.023,-548.691],pitch:-.218}}})
  }
}

function leaves(m,x,y,z,width,height,seed){
  const r=random(seed)
  for(let i=0;i<36;i++){
    const u=x+(r()-.5)*width,v=z+r()*.54,b=y-height*r()*(1-.46*Math.abs(u-x)/width)
    m.ellipsoid(u,b,v,.35+r()*.346,.357+r()*.487,.457,i%3?0x42642d:0x567136,M.grass,6,3)
    for(let j=0;j<4;j++)m.ellipsoid(u+(r()-.5)*.695,b+(r()-.5)*.712,v+.288,.167,.195,.154,j%2?0xa8143c:0xcc315b,M.plaster,4,2)
  }
}

function diaz({m,city,block,part,point,tree,s}){
  // Stone retaining wall, with a round, slightly tapering mill tower set
  // back from the arched pedestrian entrance. Keep the lattice sails fixed.
  block(0,0,13.63,13.625,3.396)
  masonry(m,0,-.483,0,13.63,3.65,13.625,0xb7af9c,M.stone,5.1)
  m.box(0,3.19,0,13.87,.15,13.91,0xdfc9a7,M.marble)
  m.floor(0,3.304,0,13.669,13.719,0xf6e6cb,M.tile,[0,0,4.2,4.2])
  const p=[]
  for(let j=0;j<32;j++)p.push(point(3.82*Math.cos(TAU*j/32),3.82*Math.sin(TAU*j/32)))
  city.solidShape(p,13.44*s)
  m.post(0,3.3,0,8.52,3.82,0xf1e8ce,M.plaster,38,3.258)
  m.post(0,3.3,0,.796,3.846,0xb7a990,M.plaster,38,3.813)
  m.post(0,11.56,0,.363,3.322,0xd3c49f,M.plaster,38,3.472)
  m.post(0,11.87,0,.277,3.557,0x514132,M.iroko,38)
  m.post(0,12.137,0,2.669,3.567,0x856149,M.iroko,38,.103)
  m.post(0,14.777,0,.304,.114,dark,M.metal)
  for(let j=0;j<31;j++){
    const a=TAU*j/31
    m.tube([3.564*Math.cos(a),12.132,3.564*Math.sin(a)],[0,14.882,0],.065,.017,0x654937,M.iroko,4)
  }
  for(const a of [-.838,.838,1.96,Math.PI,-1.96])m.at(pose(0,0,0,a),()=>{
    m.at(pose(0,8.739,3.495,-0,-.067),()=>{
      sheet(m,0,-.576,0,.84,1.15,0x443d32,M.window)
      for(const u of [-.427,.427])m.box(u,0,.045,.089,1.24,.088,wood,M.iroko)
      for(const y of [-.576,.576])m.box(0,y,.045,.92,.123,.123,wood,M.iroko)
      for(let j=0;j<5;j++)m.box(.052,.213*j-.445,.068,.556,.188,.048,0x875540,M.iroko)
    })
  })
  m.at(pose(0,3.222,3.82),()=>panelDoor(m,0,.017,1.46,2.17,wood,false))
  m.at(pose(0,0,6.879),()=>{
    inset(m,-1.168,.111,.02,1.081,1.822,wood)
    m.box(-1.168,1.017,.204,2.06,1.937,.137,wood,M.iroko)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*.171,h=1.86+Math.sqrt(1.055**2-u*u)
      m.box(-1.168+u,h*.5,.252,.166,h,.085,i%3===0?0x905e41:wood,M.iroko)
    }
    for(const y of [.354,1.89])m.box(-1.168,y,.308,1.93,.079,.049,iron,M.metal)
    for(const u of [-.233,.233])m.ellipsoid(-1.168+u,1.1,.329,.073,.073,.083,bronze,M.metal)
    m.box(1.622,1.766,.063,2.612,.872,.14,cream,M.marble)
    letters(m,'MOLINO DE LOS DÍAZ',[1.622,1.763,.146],[1,0],2.362,.292,0x59432b)
    leaves(m,4.976,3.612,.123,3.576,2.21,843)
    leaves(m,-5.319,3.527,.062,2.422,1.252,682)
  })
  for(let j=0;j<4;j++)m.at(pose(0,3.326,0,Math.PI*.5*j),()=>{
    bars(m,13.51,6.623,0,.865,iron,.259)
    for(let i=-3;i<=3;i++)m.box(i*2.206,.437,6.623,.083,.891,.081,iron,M.metal)
  })
  m.tube([0,11.321,3.154],[0,11.321,4.428],.364,.277,wood,M.iroko,10)
  m.ellipsoid(0,11.321,4.404,.338,.336,.13,iron,M.metal)
  for(let j=0;j<4;j++)m.at(pose(0,11.321,4.19,0,0,.571+j*Math.PI*.5),()=>{
    m.box(0,3.558,0,.22,7.223,.191,0x67432a,M.iroko)
    for(const x of [.633,1.286])m.box(x,4.742,-.068,.068,4.889,.091,wood,M.iroko)
    for(let i=0;i<11;i++)m.box(.611,2.369+.471*i,-.133,1.576,.058,.081,0x745139,M.iroko)
    for(const y of [.457,.894,1.841,5.451])m.box(0,y,0,.242,.062,.214,iron,M.metal)
  })
  for(const u of [-1,1]){
    tree(u*8.227,7.369,'palm',10.568+u*1.126)
    tree(u*11.638,12.176,'tree',6.192)
    tree(u*8.867,14.326,'bench',1,u*1.651)
    tree(u*9.234,-2.962,'tree',7.066)
    part(u*11.61,2.597,8.7,7.79,4.53,m=>{
      masonry(m,0,-.463,0,8.78,4.739,7.792,0xd3c6a9,M.stone)
      m.box(0,4.251,0,8.957,.239,7.912,lime,M.plaster)
      for(const x of [-1.74,1.74])inset(m,x,1.167,3.921,.657,1.198,dark)
    })
  }
}

// The nineteenth-century school turns the corner with a taller, chamfered
// central bay. Each lower wing continues one of the street alignments.
function escuela({m,block,part,free}){
  const plinth=0xc4a17f
  const face=(w,h,central=false)=>{
    m.box(0,h*.5-.273,0,w,h+.546,8.242,calc,M.plaster)
    m.box(0,.334,0,w+.12,1.3,8.34,plinth,M.plaster)
    m.box(0,h-.166,0,w+.34,.33,8.498,cream,M.plaster)
    m.box(0,h+.116,0,w+.15,.241,8.382,lime,M.plaster)
    m.box(0,h+.227,0,w+.33,.122,8.451,0xac6c47,M.plaster)
    const n=central?3:Math.max(3,Math.floor(w/3.15))
    for(const s of [-1,1]){
      m.box((w*.5-.281)*s,h*.5,4.163,.467,h,.173,plinth,M.plaster)
      m.box((w*.5-.284)*s,h-.672,4.231,.587,.146,.218,cream,M.plaster)
    }
    for(let i=0;i<n;i++){
      const u=(i+.5-.5*n)*(w-.615)/n
      if(central && i===1)continue
      inset(m,u,1.317,4.146,.741,2.287,0x354e53)
      sheet(m,u,1.287,4.267,.067,2.851,cream,M.plaster)
    }
    if(!central)return
    panelDoor(m,0,4.192,2.034,3.825,0x344c49)
    for(const s of [-1,1])m.box(s*1.229,2.073,4.225,.283,4.325,.348,plinth,M.plaster)
    m.box(0,4.208,4.263,3.098,.257,.541,cream,M.marble)
    m.box(0,5.472,4.173,6.195,.961,.184,plinth,M.plaster)
    m.box(0,5.472,4.274,5.999,.797,.037,lime,M.marble)
    letters(m,'ESCUELA DE LOS MOLINOS',[0,5.491,4.308],[1,0],5.682,.508,wood)
  }
  const wings=[]
  // Fit each wing independently, since the width between the plaza and
  // nearby service lanes differs on compact map extracts.
  for(const s of [-1,1]){
    const a=-s*(s===1?.681:.916),w=s===1?9.261:16.396
    const u=s*(4.474+w*.5*Math.cos(a))-4.076*Math.sin(-a)
    const v=4.081*(1-Math.cos(a))+s*w*.5*Math.sin(a)
    if(free(u,v,w,8.264,a))wings.push([u,v,w,a])
  }
  block(0,0,9.135,8.242,6.765)
  for(const [u,v,w,a] of wings)part(u,v,w,8.264,5.403,()=>face(w,5.417),a,true)
  face(9.136,6.693,true)
}

function diezmo({m,tree,block,part}){
  const r=random(86814),c=0xd6b681,d=19.637
  // Retain the perimeter, the blocked entrance and the surviving garitas.
  // Uneven wall cap heights reflect the ruin, without filling it with a keep.
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5,u=-d*Math.sin(a),v=d*Math.cos(a)
    block(u,v,40.094,.982,i?3.56:4.19,a)
    m.at(pose(u,0,v,a),()=>{
      for(let j=0;j<10;j++){
        const x=(j-4.5)*4.011
        const height=i===0?4.196-.126*r():3.121+.841*r()
        masonry(m,x,-.499,0,4.015,height+.496,.949,0xe9dfbf,M.stone,5.973)
        m.box(x,height,0,4.015,.15,.992,c,M.plaster)
        if(i===0 && (j===4 || j===5))continue
        for(let l=0;l<3;l++){
          const p=x+(r()-.5)*3.256
          m.box(p,height+.138,0,1.116*r()+.295,r()*.341,.957,r()>.36?cream:0xc9a581,M.plaster)
        }
        m.box(x,height-.643,.492,.102,.434,.062,0x4c3b2e,M.plaster)
      }
      if(i===0){
        masonry(m,0,-.57,.344,5.824,5.47,1.097,0xe8c999,M.ashlar)
        m.box(0,4.928,.376,6.108,.211,1.28,c,M.marble)
        inset(m,0,.076,.914,1.553,2.449,0x4d423a)
        panelDoor(m,0,1.047,2.908,2.927,0x695646,false)
        m.box(0,4.231,1.062,1.53,.842,.212,0xcaab79,M.plaster)
        m.box(0,4.196,1.166,1.224,.603,.121,cream,M.marble)
        m.box(-4.479,2.438,.464,3.112,.859,.094,0x553b2f,M.metal)
        letters(m,'CASTILLO DEL DIEZMO',[-4.479,2.457,.522],[1,0],2.804,.3,lime)
      }
      for(const x of [-12.789,11.31]){
        masonry(m,x,-.471,.327,.614,4.157,.573,c,M.ashlar)
        m.box(x,3.688,.338,.785,.177,.727,0xbf9664,M.plaster)
      }
    })
  }
  for(const x of [-d,d])for(const z of [-d,d]){
    block(x,z,2.021,2.021,5.417)
    m.post(x,-.417,z,3.805,1.149,0xc0a580,M.ashlar,8,1.022)
    m.post(x,3.282,z,.673,1.077,c,M.plaster,8,1.413)
    m.post(x,3.884,z,1.384,1.418,0xd3bc94,M.ashlar,8,1.298)
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4
      m.at(pose(x,0,z,a),()=>sheet(m,0,4.295,1.302,.152,.579,0x433425,M.plaster))
    }
    m.post(x,5.255,z,.186,1.482,c,M.plaster,8)
    m.post(x,5.426,z,.468,1.423,0xb9986c,M.plaster,8,.691)
  }
  for(let i=0;i<66;i++){
    const x=(r()-.5)*36.38,z=(r()-.5)*36.56
    m.ellipsoid(x,.083,z,1.5*r(),1.77*r(),1.25*r(),i%2?0x67693c:0x9e8d4a,M.grass,5,3)
  }
  for(const u of [-12.672,-7.183,9.461,13.245]){
    tree(u,26.716,'tree',6.842)
    tree(u,24.137,'bench',1)
  }
  for(const [u,v] of [[-8.733,8.641],[-7.4,-5.653],[5.41,-6.736],[9.413,4.131]])tree(u,v,'palm',10.462+r()*3.77)
  for(const z of [-13,-5,3,11])part(-23.822,z,7.088,7.93,3.528,m=>{
    m.box(0,1.484,0,7.088,4.279,7.93,0xe9dec6,M.plaster)
    m.box(0,3.633,0,7.291,.173,8.101,calc,M.plaster)
    for(const x of [-2.276,2.276])inset(m,x,1.078,3.99,.645,1.003,iron)
    panelDoor(m,0,4.021,1.421,2.515,wood)
  })
}

function coat(m,x,y,z,city){
  const c=0xe0c9a1,r=0xb29972,d=0x9a835f
  m.box(x,y+.117,z,1.083,.901,.135,r,M.marble)
  m.tri([x-.54,y-.335,z+.067],[x,y-.703,z+.067],[x+.54,y-.335,z+.067],r,M.plaster)
  sheet(m,x,y-.263,z+.076,.876,.744,c,M.marble)
  m.tri([x-.44,y-.264,z+.08],[x,y-.558,z+.08],[x+.44,y-.264,z+.08],c,M.plaster)
  m.box(x,y+.088,z+.09,.124,.779,.098,d,M.plaster)
  m.box(x,y+.086,z+.09,.871,.119,.098,d,M.plaster)
  if(!city){
    for(const s of [-1,1])for(let i=0;i<3;i++)m.box(x+s*(.117+i*.123),y+s*.208+.089,z+.134,.045,.302,.058,d,M.plaster)
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)m.ellipsoid(x+s*(.654-.029*i),y+.331-i*.259,z,.145,.193,.143,c,M.marble,7,3)
    m.ellipsoid(x+s*.531,y+.436,z,.191,.134,.167,c,M.marble,7,3)
  }
  m.box(x,y+.656,z,.934,.126,.19,c,M.marble)
  for(let i=-2;i<=2;i++)m.post(x+i*.183,y+.701,z,.137,.068,c,M.marble,6)
}

function azucarera({m,block,part,tree}){
  const stone=0xefd4aa,t=0xd2b68b,light=0xf5dfb9
  // A low segmental arch with tapered voussoirs, plus two flat-headed
  // pedestrian openings. Only the four piers obstruct the way through.
  const A=2.718,H=3.993,T=1.414,rise=1.136
  const r=(A*A+rise*rise)/(2*rise),b=Math.asin(A/r)
  const p=(j,o,z)=>[(r+o)*Math.sin(j*b),H+rise-r+(r+o)*Math.cos(j*b),z]
  for(let i=0;i<27;i++){
    const u=i/13.5-1,v=(i+1)/13.5-1
    const a=p(u,0,T/2),d=p(v,0,T/2)
    m.quad(a,d,p(v,0,-T/2),p(u,0,-T/2),t,M.marble)
    const len=i===13?.61:.414
    for(const s of [-1,1]){
      const z=s*T*.5,z2=s*(T*.5+(i===13?.237:.154))
      const q=p(u,0,z),w=p(v,0,z)
      m.quad(q,w,[w[0],5.827,z],[q[0],5.827,z],stone,M.ashlar,[u,0,v,1],[0,0,s])
      const c=[light,t,stone,stone,light,t][i%6]
      const e=p(u+.003,len,z2),f=p(v-.003,len,z2)
      m.quad(p(u+.003,0,z2),p(v-.003,0,z2),f,e,c,M.marble)
      m.quad(e,f,p(v,len,z),p(u,len,z),t,M.plaster)
      m.quad(q,w,p(v,0,z2),p(u,0,z2),t,M.plaster)
    }
  }
  for(const s of [-1,1]){
    for(const [x,w,h] of [[3.392,1.349,5.866],[6.774,1.149,4.989]]){
      const u=x*s
      block(u,0,w+.124,1.486,h)
      masonry(m,u,-.276,0,w,h+.276,1.424,stone,M.ashlar,4.9)
      m.box(u,.517,0,w+.214,1.467,1.651,t,M.marble)
      for(const y of [1.223,3.012,h-.111])m.box(u,y,0,w+.314,.174,1.748,light,M.marble)
      for(let j=0;j<4;j++)m.box(u,1.473+j*.428,0,w+.036,.389,1.487,stone,M.marble)
      m.box(u,h+.154,0,w+.201,.241,1.697,t,M.ashlar)
      m.box(u,h+.324,0,w+.363,.133,1.834,light,M.marble)
      m.box(u,h+.523,0,w*.914,.311,1.355,stone,M.ashlar)
      m.box(u,h+.694,0,w*.982,.119,1.399,light,M.marble)
    }
    const u=5.133*s
    masonry(m,u,3.022,0,2.184,2.117,1.363,stone,M.ashlar,4.07)
    m.box(u,3.197,0,2.189,.331,1.592,t,M.marble)
    m.box(u,5.124,0,2.189,.198,1.691,light,M.marble)
    for(const side of [0,Math.PI])m.at(pose(u,0,0,side),()=>coat(m,0,4.127,.753,side===0?s<0:s>0))
    tree(s*9.137,4.274,'palm',10.554)
    tree(s*12.165,9.74,'tree',6.996)
    tree(s*9.538,8.48,'bench',1,-s*Math.PI/2)
    tree(s*10.975,-5.529,'tree',7.744)
  }
  for(const [w,y,h,d,c] of [[6.421,5.854,.241,1.737,t],[6.113,6.115,.324,1.361,stone],[6.334,6.362,.164,1.462,light],[4.143,6.677,.507,1.173,t],[3.541,7.079,.367,1.23,stone],[3.874,7.301,.116,1.329,light]])m.box(0,y,0,w,h,d,c,M.marble)
  for(const a of [0,Math.PI])m.at(pose(0,0,0,a),()=>{
    m.box(0,6.834,.723,2.211,.897,.169,light,M.marble)
    m.box(0,6.837,.819,1.993,.733,.051,stone,M.marble)
    letters(m,'1885',[0,6.856,.873],[1,0],1.798,.673,0x927752)
    for(const s of [-1,1]){
      m.ellipsoid(1.671*s,6.76,.585,.477,.398,.183,light,M.marble,12,6)
      m.ellipsoid(1.671*s,6.76,.743,.213,.194,.079,t,M.marble,10,5)
    }
  })
  part(8.09,2.111,1.831,.168,2.116,()=>{
    m.box(0,.962,0,1.801,2.216,.114,0x54666a,M.metal)
    for(const [i,t] of ['LUGAR DE MEMORIA','HISTÓRICA DE ANDALUCÍA','CÁRCEL DEL INGENIO'].entries())letters(m,t,[0,1.823-i*.189,.073],[1,0],1.623,.153,0xf5f2e7)
    sheet(m,0,.487,.074,1.48,.63,0xe6e1d8,M.plaster)
  },-.348)
}
