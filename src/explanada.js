import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU, random, len2 } from './math.js'
import { letters } from './lettering.js'
import { fitMesh } from './architecture.js'
import { fitPlot, entrance } from './plots.js'
import { approachGardens } from './glorietas-goleta.js'
import { sportsGardens } from './plaza-palacio.js'
import { entryPlaza } from './plaza-estadio.js'
import { teamShop } from './tienda-estadio.js'
import { parkingEstadio } from './parking-estadio.js'
import { alma, games } from './sports-plan.js'

const ivory=0xf5f2eb,steel=0x9ca8a9,glass=0x4f7180,shade=0x303f47,scarlet=0xb41e29
function balconies(m){
  m.box(0,6.113,0,29.4,14.642,17.4,0xe2e1da,M.plaster)
  m.box(-10.683,7.208,2.77,7.683,15.3,14.285,0xd3d1c9,M.plaster)
  for(const s of [-1,1]){
    m.box(s*14.694,6.91,-2.16,.325,14.75,13.417,ivory,M.plaster)
    for(let i=0;i<18;i++)m.box(s*14.907,7.31,-8.7+i*.627,.31,13.75,.081,ivory,M.metal)
    for(let i=0;i<4;i++){
      const y=1.332+i*3.48
      m.box(-2,y,-8.701,23,2.387,.13,glass,M.glass)
      m.box(14.75*s,y,5.22,.261,2.413,4.963,glass,M.glass)
      m.box(3.43,y,8.739,21.866,2.631,.266,0x345260,M.glass)
    }
  }
  for(let i=0;i<15;i++)m.box(-6.43+1.436*i,6.68,8.971,.179,14.631,.224,0x97a4a8,M.metal)
  for(let i=0;i<25;i++)m.box(-14.67+.329*i,7.619,10.05,.085,14.219,.465,ivory,M.metal)
  // Rounded terraces wrap the two corners. Continuous top and bottom rails
  // follow the outline and give the white volume its characteristic bands.
  for(let f=1;f<=4;f++){
    const y=f*3.481-.43,pts=[[-7.131,11.74]]
    for(let j=0;j<=16;j++){
      const a=TAU*.25*j/16
      pts.push([12.691+3.68*Math.sin(a),8.06+3.68*Math.cos(a)])
    }
    pts.push([16.371,3.664],[14.481,3.664],[14.481,8.585],[-7.131,8.585])
    m.polygon(pts,y+.44,ivory,M.plaster)
    m.polygon(pts,y-.144,0xb7bbb8,M.plaster)
    for(let j=1;j<pts.length;j++){
      const a=pts[j-1],b=pts[j]
      const panel=(low,h,c,mat)=>m.quad([a[0],y+low,a[1]],[b[0],y+low,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],c,mat)
      panel(-.144,.441,ivory,M.plaster)
      if(f<4){
        panel(.443,1.375,0x77949a,M.glass)
        panel(1.379,1.451,ivory,M.metal)
        if(j%2)m.post(a[0],y+.436,a[1],1.006,.032,ivory,M.metal,5)
      }
    }
    if(f<4)for(let j=0;j<14;j++)m.post(-6.6+j*1.41,y+.47,11.735,1.007,.03,steel,M.metal,5)
  }
  m.box(-2,14.85,0,12.641,3.358,10.156,ivory,M.plaster)
  m.box(-10,6.311,10.39,7.096,4.58,.26,0xdbd6c9,M.marble)
  letters(m,'ALMERÍA CIUDAD',[-10,7.288,10.541],[1,0],5.53,.61,shade)
  letters(m,'ESPACIO',[-10,6.419,10.552],[1,0],5.27,.825,0x166891)
  letters(m,'ALMA',[-10,5.178,10.556],[1,0],5.415,1.94,0x194765)
  for(let i=-1;i<=1;i++)m.post(2+i*6.719,0,10.77,3.08,.177,ivory,M.plaster,8)
  for(const s of [-1,1]){
    m.box(s*9.24,.059,14.17,12.185,.79,.407,0xc3b489,M.plaster)
    m.box(s*9.24,2.021,14.17,12.24,.126,.118,shade,M.metal)
    for(let j=0;j<42;j++)m.box(s*(3.25+j*.291),1.277,14.17,.063,1.65,.057,0x6a7477,M.metal)
  }
}
function building(world){
  const city=world.city
  const site=fitPlot(city,alma[0],alma[1],31.14,22.26,alma[2],/espacio alma/i)
  if(!site)return
  entrance(city,39,alma,site)
  const [x,z,s,a]=site,m=new LandmarkMesh(),y=city.land.base(x,z)
  m.at(pose(x,y,z,a),()=>balconies(m))
  city.solid(x,z,s*29.66,s*17.81,a,14.2*s)
  for (const dir of [-1,1]) {
    const p=offset([x,z],s*9.24*dir,14.17*s,a)
    if(city.site(...p,s*12.18,.52,a,0))city.solid(...p,s*12.18,.39,a,2.06*s)
  }
  fitMesh(m,x,y,z,s)
  world.attachLandmark(x,z,m,24,564,.425)
}

function fountain(world){
  const {city}=world,site=city.site(...games,22.4,22.4,0,4)
  if(!site)return
  const [x,z]=site,m=new LandmarkMesh(),y=city.land.platform(x,z,10.18,10.18,0,5)
  m.at(pose(x,y,z),()=>{
    m.post(0,-.441,0,.62,11.72,0xaa9e91,M.plaster,64,11.383)
    m.post(0,.165,0,.326,11.391,ivory,M.marble,72)
    m.post(0,.472,0,.037,10.94,0x237981,M.water,72)
    m.post(0,.5,0,.515,3.226,0x426771,M.marble,48,3.047)
    m.post(0,1.016,0,.131,3.127,ivory,M.marble,48)
    m.post(0,1.14,0,.031,2.993,0x4193a6,M.water,48)
    for(let i=0;i<36;i++){
      const a=i/36*TAU,c=Math.cos(a),s=Math.sin(a)
      const curve=k=>[(9.38-3.57*k)*c,.51+6.46*k*(1-k),(9.38-3.57*k)*s]
      for(let j=0;j<8;j++)m.tube(curve(j/8),curve((j+1)/8),.042,.045,0xc4e5e9,M.jet,5,false)
      m.ellipsoid(c*5.8,.52,s*5.8,.277,.072,.237,0xb1dae2,M.jet,6,3)
      if(i%3===0){
        m.post(1.833*c,1.171,1.833*s,2.457,.093,0xbde2e8,M.jet,6,.053)
        m.post(9.38*c,.513,9.38*s,.072,.146,0x91f5fd,M.lamp,7)
      }
    }
    m.post(0,1.126,0,4.612,.213,0xceebee,M.jet,8,.112)
  })
  city.prop('wall',x,z,0,11.41,.63)
  world.attachLandmark(x,z,m,14,415,.473)
}

function ticketOffice(m) {
  m.box(0,1.674,0,20.61,4.413,6.54,scarlet,M.metal)
  m.box(0,4.155,0,21.04,.675,7.17,0x97202b,M.metal)
  m.box(0,3.825,3.511,21.04,.136,.631,ivory,M.metal)
  letters(m,'TAQUILLAS',[0,4.125,3.603],[1,0],9.2,.738)
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*3.311
    m.box(x,1.581,3.293,2.29,1.396,.147,0x4b5560,M.metal)
    m.box(x,1.614,3.378,2.122,1.212,.073,0x253b40,M.glass)
    m.box(x,1.087,3.486,2.25,.134,.492,0xb7b8b2,M.metal)
    m.box(x,.65,3.319,.838,.783,.106,0x902430,M.metal)
    letters(m,String(i+1),[x,2.811,3.304],[1,0],.73,.864)
    m.box(x+.238,1.592,3.424,.033,1.211,.045,steel,M.metal)
  }
  for(const s of [-1,1]) {
    const x=s*8.97
    for(const z of [6.8,11.48])m.post(x,-.1,z,3.37,.043,steel,M.metal,6)
  }
  for(let i=0;i<19;i++){
    const a=18.41*(i/19-.5),b=a+18.41/19,col=i%2===0?scarlet:ivory
    for(const s of [-1,1]){
      const z=9.194+s*2.821
      m.quad([a,3.121,z],[b,3.121,z],[b,4.143,9.194],[a,4.143,9.194],col,M.cloth)
      panelFringe(m,a,b,z,col)
    }
  }
}
function panelFringe(m,a,b,z,c){
  m.quad([a,2.85,z],[b,2.85,z],[b,3.121,z],[a,3.121,z],c,M.cloth)
}
function storeFront(m) {
  m.box(0,2.215,0,20.67,5.576,7.8,0x97262b,M.metal)
  for(let i=0;i<9;i++){
    const x=(i-4)*2.277
    m.box(x,1.86,3.913,2.181,3.814,.104,0x2d4249,M.glass)
    if(i===4) {
      m.box(x,1.7,4.03,.075,3.29,.109,steel,M.metal)
      m.box(x,1.044,4.05,2.162,.094,.087,steel,M.metal)
    }else if(i%2===0){
      const c=i%4?0x1b4051:0xe9e9df
      m.box(x,2.016,4.004,1.274,2.107,.043,c,M.plaster)
      for(let j=0;j<2;j++)m.box(x-.28+.56*j,2.023,4.044,.292,2.095,.032,scarlet,M.plaster)
      for(const s of [-1,1])m.box(x+s*.706,2.791,4.044,.345,.57,.047,c,M.plaster)
      letters(m,String(i+1),[x,2.192,4.082],[1,0],.993,1.468)
    }
    m.box(x-1.11,1.962,4,.083,3.974,.186,scarlet,M.metal)
  }
  m.box(0,4.616,3.95,21.056,1.606,.84,0xc71d25,M.metal)
  letters(m,'TIENDA OFICIAL   ·   UD ALMERÍA',[0,4.622,4.402],[1,0],19.114,1.234)
  m.box(0,3.776,4.821,21.02,.16,2.35,ivory,M.metal)
}
function booths(world){
  const city=world.city
  for(const [x,z,a,draw] of [[2445,46,1.37,ticketOffice],[2444,-53,1.772,storeFront]]){
    const p=city.site(x,z,21.37,8.13,a,6)
    if(!p)continue
    const m=new LandmarkMesh(),y=city.land.base(...p)
    m.at(pose(p[0],y,p[1],a),()=>draw(m))
    city.solid(...p,20.75,7.93,a,4.97)
    if(draw===ticketOffice)for(const side of [-1,1])for(const v of [6.8,11.48]){
      const q=offset(p,8.97*side,v,a)
      if(!city.net.surface(...q,.55))city.prop('wall',...q,0,.065,3.42)
    }
    world.attachLandmark(...p,m,19,376,.79)
  }
}
function pavement(city,m,p,q,w,colour,y=-.037){
  const len=len2(q[0]-p[0],q[1]-p[1]),dx=(q[1]-p[1])/len,dz=(p[0]-q[0])/len
  const n=Math.max(1,Math.ceil(len/5))
  const at=(i,d)=>{
    const x=p[0]+(q[0]-p[0])*i/n+d*dx,z=p[1]+(q[1]-p[1])*i/n+d*dz
    return [x,city.land.base(x,z)+y,z]
  }
  for(let j=0;j<n;j++){
    m.quad(at(j,-w*.5),at(j,w*.5),at(j+1,w*.5),at(j+1,-w*.5),colour,M.tile,[0,0,w/3.1,len/n/3.1],UP)
  }
}
function approach(world){
  const {city}=world,m=new LandmarkMesh(),r=random(3076)
  const flag=(x,z,a)=>{
    if(city.collision(x,z,.648) || city.net.surface(x,z,.713))return
    const y=city.land.base(x,z)
    city.prop('wall',x,z,0,.089,8.3)
    m.at(pose(x,y,z,a),()=>{
      m.post(0,-.31,0,8.831,.103,steel,M.metal,7,.054)
      m.tube([0,8.291,0],[1.536,8.291,0],.041,.041,steel,M.metal,6)
      const point=(j,k)=>[.061+1.406*j+.126*k*k,8.237-4.45*k,.088*Math.sin(10*j-k*4)+.193*k*k]
      for(let j=0;j<9;j++)for(let k=0;k<4;k++){
        const color=k>1 && (j===2||j===3||j===6||j===7)?ivory:scarlet
        // El travesaño bajo las letras sujeta la parte superior del paño.
        m.quad(point(j/9,(k+1)/4),point((j+1)/9,(k+1)/4),point((j+1)/9,k/4),point(j/9,k/4),
          color,M.linen,[j/9,Math.max(0,k-2),(j+1)/9,Math.max(0,k-1)],[0,0,1])
      }
      letters(m,'UDA',[.789,7.39,.167],[1,0],1.372,.759)
      m.box(.76,6.781,.146,1.218,.041,.046,ivory,M.cloth)
    })
  }
  const verge=(x,z,i,a=0)=>{
    if(city.survey && ((x<2455 && z>7) || x<2414))return
    if(city.collision(x,z,1.22) || city.net.surface(x,z,1.53))return
    const y=city.land.base(x,z)
    city.prop(i%4===0?'tree':'palm',x,z,0,.27,7.65+r()*3)
    m.at(pose(x,y,z,a),()=>{
      m.box(0,-.073,0,2.643,.346,1.997,0xcfc1a6,M.plaster)
      m.box(0,.098,0,2.396,.046,1.811,0x605641,M.dirt)
      for(let s of [-1,1])for(let k=0;k<4;k++){
        const u=(k-1.5)*.49
        m.ellipsoid(u,.145,s*.497,.37,.11+r()*.117,.312,k%3?0x808631:0x5c7028,M.grass,5,3)
      }
    })
  }
  // Alternate warm limestone and graphite pavers in the pedestrian approaches.
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const left=s<0?2429:2645
      const x=left+(i+1)*2.3
      pavement(city,m,[x,-68],[x,61],2.31,i%4===3?0xb7a182:0xe1d2b9)
    }
    for(let i=1;i<=5;i++){
      const z=-4+s*(16.37+i*4.12)
      flag(2431,z,-1.057)
      if(i%2===1){
        const x=2430.21
        if(!city.collision(x,z+1.21,.312))m.post(x,city.land.base(x,z+1.21)-.3,z+1.21,1.147,.091,shade,M.metal,7)
      }
    }
    for(let i=0;i<8;i++){
      const z=-4+s*(11+i*14.61)
      for(const x of [2410,2661]){
        if(x!==2410 || i!==0)verge(x,z,i)
        if((!city.survey || x>2500) && !city.net.surface(x,z+4,2) && !city.collision(x,z+4,1.27))city.prop('lamp',x,z,s*1.57,.14,7.67)
      }
    }
    for(let i=0;i<12;i++){
      const x=2380+21.09*i
      const z=s>0?136.8:-117.51
      if(x>=2460 || s>0)verge(x,z,i)
    }
    for(let i=0;i<14;i++){
      const x=2221+i*8.38,z=249.61-i*2.46
      if(city.survey || Math.abs(x-2288)<23.11)continue
      if(s>0)verge(x,z,i,-.28)
      else if(i%2 && !city.net.surface(x-2,z-.94,1.12) && !city.collision(x-2,z-.94,1.12))city.prop('bench',x-2,z-.94,-.274,.53)
    }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<6;i++)verge(2274+s*(62+i*.66),129+i*14,i)
  }
  if(!city.survey)for(let i=0;i<8;i++){
    const x=2335+11.673*i
    for(let j=0;j<6;j++){
      const z=91+18.511*j
      if(x<2342 && z>102 && z<211)continue
      if(city.net.surface(x,z,3.47) || city.collision(x,z,2.32))continue
      if((j+2*i)%5===0)verge(x,z,i+j)
      else if(j%2===0 && i%4===2)city.prop('lamp',x,z,0,.12,7.35)
    }
  }
  world.attachLandmark(2440,69,m,318,555,.182)
}

export function* sportingPlaza(world){
  building(world)
  yield
  approachGardens(world)
  yield
  if(!world.city.survey)fountain(world)
  if(world.city.survey){
    teamShop(world)
    entryPlaza(world)
    yield
    sportsGardens(world)
    yield
    parkingEstadio(world)
  }else if(world.city.map.source==='local'){
    booths(world)
    approach(world)
  }
}
