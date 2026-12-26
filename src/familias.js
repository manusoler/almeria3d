import { places } from './almeria.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU, random } from './math.js'
import { arcadeTop,masonry } from './architecture.js'
import { letters } from './lettering.js'
import { promenade } from './paseantes.js'
import { fountain } from './rambla.js'

const white=0xf5f2e7,red=0xc03126,green=0x217052,orange=0xe47a29
const silver=0xd4d8d1,iron=0x4f6169,steel=0x9ca5a1

// Encode height above the water and nozzle order independently. The same
// wave is sampled by both renderers without rebuilding the mesh each frame.
export function fountainUV(m,first,index,level){
  m.edit(first,(data,start,end)=>{
    for(let i=start*7;i<end*7;i+=7){
      data[i+5]=index
      data[i+6]=Math.max(0,data[i+1]-level)
    }
  })
}

export function nozzle(m,x,y,z,h,index,ground){
  const first=m.n
  m.post(x,y,z,h,.061,0xb6e5f1,M.fountain,6,.037)
  m.ellipsoid(x,y+h,z,.076,.139,.071,0xe1f6fc,M.fountain,6,3)
  for(let i=0;i<4;i++){
    const a=2.431*i+index*2
    m.post(x+.084*Math.cos(a),y+h-.218*i,z+.079*Math.sin(a),.073,.022,0xd7eef4,M.fountain,4,.013)
  }
  fountainUV(m,first,index,ground+y)
  m.post(x,y-.018,z,.054,.147,0xace2f5,M.jet,7)
}
function waterway(city,m){
  const base=[1694.15,1008.28],a=-.14261
  const p=(u,v)=>offset(base,u,v,a)
  const [x,z]=p(0,49.12)
  const y=city.land.platform(x,z,9.578,55.55,a,9.75)
  const segments=[[0,16.18],[20.92,60.44],[65.719,98.046]]
  let order=0
  for(const [from,to] of segments){
    const l=to-from
    const [u,v]=p(0,(from+to)/2)
    city.solid(u,v,4.223,l,a,.589)
    m.at(pose(u,y,v,a),()=>{
      m.box(0,.084,0,4.414,.689,l,0xb5ab96,M.ashlar)
      m.box(0,.432,0,4.468,.104,l,0xe7ded0,M.marble)
      m.floor(0,.491,0,4.01,l-.412,0x5ca2af,M.water)
      const n=Math.round(l/2.174)
      for(let j=0;j<n;j++){
        const d=(j+.5-n/2)*l/n
        for(const s of [-1,1]){
          m.post(s*1.531,.487,d,.032,.141,0xffe6bd,M.lamp,7)
          nozzle(m,s*1.113,.494,d,.81+.68*Math.sin(Math.PI*(j+.5)/n),order+s*.3,y)
        }
        nozzle(m,0,.494,d,1.421+1.991*Math.sin(Math.PI*(j+.5)/n),order++,y)
      }
    })
  }
  // The paths cross the watercourse at two miniature plazas.
  for(const d of [18.42,63.14]){
    const [u,v]=p(0,d)
    m.at(pose(u,y,v,a),()=>m.floor(0,.023,0,11.798,4.444,white,M.tile,[0,0,4,1.5]))
    city.addStep(u,v,11.798,4.444,a,y+.028)
  }
  for(const s of [-1,1]){
    const [u,v]=p(4.278*s,49)
    m.at(pose(u,y,v,a),()=>m.floor(0,-.041,0,3.586,103,0xe6e1d7,M.paving,[0,0,1.081,32]))
    city.addStep(u,v,3.496,102.94,a,y-.038)
    for(const d of [4,13,28,38,48,57,72,83,94]){
      const [x,z]=p(s*6.977,d)
      if(!city.collision(x,z,.85) && !city.net.surface(x,z,.865)){
        city.prop('palm',x,z,0,.268,6.35+1.87*Math.sin(d))
        const b=p(s*5.973,d+1.411)
        if(!city.collision(...b,.72))city.prop('bench',...b,a+s*Math.PI/2,.424)
      }
    }
  }
  // Turn in the two gaps between the basins, on the tiled crossings.
  const mid=p(0,40.78)
  promenade(city,mid[0],y-.021,mid[1],a+Math.PI*.5,36.865,3.944,
    [[3.48,1,1.26],[4.82,5,1.28],[25.81,7,1.75],[38.47,6,1.386],[56,2,1.172],[71.12,4,1.81],[84,3,1.265]])
  fountain(city,m,1695.385,995.545,6.39,28)
  return p
}

export function playPark(world,{cinema,sign,slide}){
  const {city}=world,m=new LandmarkMesh()
  const p=waterway(city,m)
  lighthouse(city,m)
  fort(city,m,slide)
  cinema(city,m)
  recycling(city,m,slide)
  planting(city,m)
  sign(city,m,1632.94,1088.84,Math.PI*.5,'PARQUE DE LAS FAMILIAS')
  city.entrances.set(12,{...places[12],p:p(0,49),access:p(-4.29,104.73),face:p(-3.59,54.463),
    carAccess:[1613,1114],roadside:[1688,1072,-.034],pitch:.046,
    views:{Faro:{access:[1674.16,1019.46],face:[1656.5,1009.38],pitch:-.112}}})
  world.attachLandmark(1702,1034,m,150,684,.285)
}

function curvedSlide(city,m,x,z){
  const center=t=>{
    const a=3.47-3.114*t,r=2.032+3.717*(1-(1-t)**3)
    return [-Math.sin(a)*r,1.226+6.977*(.5+.5*Math.cos(t*Math.PI)),Math.cos(a)*r]
  }
  for(let i=0;i<38;i++){
    const a=center(i/38),b=center((i+1)/38)
    m.tube(a,b,.637,.637,0xe7e9e9,M.metal,14,false)
    if(i%5===0){
      m.tube(a,center((i+.378)/38),.667,.667,iron,M.metal,14,false)
      if(i>6 && i<34){
        m.post(a[0],-.16,a[2],a[1]-.34,.075,silver,M.metal,7)
        city.prop('wall',x+a[0],z+a[2],0,.087,a[1])
      }
    }
    if(i>27 && i%4===0)city.prop('wall',x+a[0],z+a[2],0,.611,a[1])
  }
  const [u,h,v]=center(1)
  m.at(pose(u,h,v,-1.207),()=>{
    for(let i=0;i<12;i++){
      const p=(j,d)=>[Math.cos(j*Math.PI/12)*.637,-Math.sin(j*Math.PI/12)*.637-.189*d,d]
      m.quad(p(i,0),p(i+1,0),p(i+1,2.104),p(i,2.104),silver,M.metal)
    }
    m.box(0,-.967,2.023,1.338,.18,.213,silver,M.metal)
  })
}

function lighthouse(city,m){
  const x=1655.94,z=1012.61,y=city.land.platform(x,z-5.3,15.2,16.627,0,6.113)
  city.prop('wall',x,z,0,2.215,10.431)
  city.addStep(x,z-5.3,23.21,23.2,0,y+.016)
  m.at(pose(x,y,z),()=>{
    m.post(0,-.384,-5.3,.394,14.74,0x4595af,M.plaster,58)
    m.post(0,.01,0,.814,5.418,0xa34b2b,M.plaster,48,3.126)
    for(const level of [.803,2.79,4.78,6.752,8.969]){
      const r=level<5?2.24:3.093
      m.post(0,level,0,.168,r,white,M.metal,36)
    }
    const p=(a,h,r=2.171)=>[Math.sin(a)*r,h,Math.cos(a)*r]
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      const u=p(a,0)
      m.post(u[0],.67,u[2],8.394,i%2?.054:.117,white,M.metal,8)
      for(let j=0;j<3;j++){
        const b=a+j*TAU/36,o=p(b,0,2.096)
        m.post(o[0],.86,o[2],8.086,.026,steel,M.metal,4)
        for(let k=0;k<26;k++){
          const h=1+k*.305
          if(i===6 || (h>4.78&&h<6.73))continue
          m.tube(p(b,h,2.096),p(b+TAU/36,h,2.096),.018,.018,steel,M.metal,4,false)
        }
      }
    }
    m.post(0,4.798,0,1.921,2.102,0x119bac,M.metal,32)
    m.post(0,8.934,0,1.311,.895,0x119bac,M.metal,28)
    m.ellipsoid(0,10.24,0,.899,.887,.899,red,M.metal,24,8)
    m.post(0,10.148,0,.108,.914,white,M.metal,27)
    for(let i=0;i<9;i++){
      const [u,h,v]=p(i*TAU/9,10.243,.897)
      m.post(u,h-.072,v,.151,.093,0xffdb9c,M.lamp,7)
    }
    curvedSlide(city,m,x,z)
    for(const [u,v,c] of [[-8.37,2.89,steel],[-4.97,5.924,red],[4.09,2.43,white],[8.93,1.664,red],[9.1,-3.123,silver]]){
      m.post(u,.012,v,.757,.443,c,M.metal,14)
      m.post(u,.744,v,.094,.524,c,M.metal,14)
      m.post(u,.024,v,.095,.624,0xddb879,M.cloth,16)
      city.prop('wall',x+u,z+v,0,.465,.818)
    }
  })
  // Open stern. White slats are separated by the red ribs of the play hull.
  const ha=.392,hx=1656.511,hz=1003.678
  city.solid(hx,hz,11.86,3.978,ha,4.712)
  m.at(pose(hx,y,hz,ha),()=>{
    for(const s of [-1,1]){
      m.post(s*4.137,-.055,0,1.458,.222,iron,M.metal,9)
      m.box(0,1.171,0,11.812,.156,2.173,iron,M.metal)
      m.box(0,2.501,1.641*s,11.981,.112,.341,white,M.plaster)
      for(let i=0;i<92;i++){
        const u=(i-45.5)*.131
        const c=i%23<3?red:i%23<5?orange:white
        const p=(h,t)=>[u+t,h,s*(1.051+(h-1.184)*.371)]
        const h=3.42+.348*(u/6)**2
        m.quad(p(1.186,-.06),p(1.186,.06),p(h,.06),p(h,-.06),c,M.plaster)
      }
      for(const u of [-5.916,-2.047,2.047,5.916]){
        m.post(u,1.227,s*1.225,3.325,.073,iron,M.metal,6)
        m.box(u,4.476,0,.117,.075,2.5,iron,M.metal)
      }
      for(let i=0;i<33;i++)m.post((i-16)*.36,3.471,s*1.856,1.026,.028,white,M.metal,5)
      m.box(0,4.496,s*1.86,11.822,.095,.103,white,M.metal)
    }
  })
}

function fort(city,m,slide){
  const x=1742.174,z=1073.283,a=-.119
  const p=(u,v)=>offset([x,z],u,v,a)
  const y=city.land.platform(x,z,20.2,20.375,a,6.508)
  const r=17.313,inner=5.427,h=5.511
  const slope=d=>d<inner?h:d>=r?0:h*(.5+.5*Math.cos(Math.PI*(d-inner)/(r-inner)))
  city.addStep(x,z,r*2,r*2,a,y+.012,(u,v)=>slope(Math.hypot(u,v)))
  const clay=0xd49d78
  m.at(pose(x,y,z,a),()=>{
    m.post(0,-.418,0,.411,19.81,0xded7c1,M.sand,64)
    const ring=(i,d)=>[Math.cos(i*TAU/72)*d,slope(d),Math.sin(i*TAU/72)*d]
    for(let i=0;i<72;i++)for(let j=0;j<18;j++){
      const d=inner+(r-inner)*j/18,l=inner+(r-inner)*(j+1)/18
      m.quad(ring(i,d),ring(i+1,d),ring(i+1,l),ring(i,l),i%3?0x73a744:0x669842,M.grass,[i/3,j/4,(i+1)/3,(j+1)/4])
    }
    m.post(0,h-.19,0,.19,inner+.024,0x699647,M.grass,44)
    for(const angle of [-1.813,-.974,-.531,.587,1.128]){
      const [u,v]=offset([0,0],0,5.088,angle)
      slide(m,u,h+.312,v,12.499,angle,0xe3e5e3)
      const [cx,cz]=p(...offset([0,0],0,11.337,angle))
      city.addStep(cx,cz,1.29,12.498,a+angle,y+.409,(u,d)=>(h-.086)*(.5-.5*Math.sin(d*Math.PI/12.499)))
    }
    // A wide stepped path from the park to the terrace on the hill.
    for(let j=0;j<36;j++){
      const v=r-.3-(j+.5)*.331
      const level=slope(v)+.129
      m.box(0,level-.243,v,3.073,.486,.338,0x967659,M.plaster)
      m.box(0,level+.029,v+.124,3.133,.054,.081,0xdaaa6b,M.plaster)
      city.addStep(...p(0,v),3.12,.333,a,y+level+.033)
      if(j%3===0)for(const s of [-1,1]){
        m.post(1.47*s,level-.12,v,1.029,.069,red,M.metal,6)
        const b=v-.993
        m.tube([1.47*s,level+.813,v],[1.47*s,slope(b)+.942,b],.043,.044,red,M.metal,7)
      }
    }
    for(const u of [-3.165,3.165]){
      city.solid(...p(u,1.126),2.735,3.183,a,h+3.625)
      masonry(m,u,h-.286,1.126,2.733,3.561,3.157,clay,M.brick)
      for(const s of [-1,1])for(let i=-1;i<=1;i++){
        m.box(u+i*1.04,h+3.518,1.126+1.283*s,.611,.587,.58,clay,M.brick)
        m.box(u+s*1.123,h+3.518,1.126,.516,.587,.691,clay,M.brick)
      }
      for(const j of [-.54,0,.54])m.box(u+j,h+2.037,2.724,.167,.732,.095,0x3e3132,M.plaster)
    }
    for(const s of [-1,1])m.at(pose(0,h,1.206,s===1?0:Math.PI),()=>{
      arcadeTop(m,0,1.653,.497,1.811,3.653,.514,.142,clay,0xeed4b4,21)
      for(let j=-1;j<=1;j++)m.box(j*1.318,3.834,.18,.63,.528,.681,clay,M.brick)
    })
    for(const s of [-1,1]){
      const pos=p(s*5.58,-1.401)
      city.prop('wall',...pos,0,1.78,h+2.71)
      m.post(s*5.58,h-1.11,-1.401,3.441,1.781,0xc98d65,M.brick,16)
      for(let j=0;j<11;j++){
        const [u,v]=offset([s*5.58,-1.401],0,1.427,j*TAU/11)
        m.at(pose(u,h+2.476,v,j*TAU/11),()=>m.box(0,0,0,.547,.578,.672,clay,M.brick))
      }
    }
  })
}

function recycling(city,m,slide){
  const x=1676.28,z=1063.84,a=-.529,y=city.land.platform(x,z,10.39,12.08,a,6.51)
  const lime=0x94b340
  city.solid(x,z,6.662,2.44,a,3.349)
  city.addStep(x,z,15.92,16.76,a,y+.012)
  m.at(pose(x,y,z,a),()=>{
    m.post(0,-.478,0,.481,11.632,0x437687,M.plaster,58)
    m.post(0,.01,6.705,.034,3.076,0xddc18b,M.plaster,32)
    for(let i=0;i<3;i++)m.at(pose(0,0,6.705,i*TAU/3+.223),()=>{
      m.floor(0,.059,-1.658,2.088,.716,lime)
      m.tri([1.51,.059,-1.62],[.77,.059,-2.337],[.77,.059,-.85],lime)
    })
    m.box(0,.361,0,6.716,.511,2.367,0x61746a,M.plaster)
    m.box(-2.187,1.385,0,2.378,1.651,2.46,lime,M.metal)
    for(const s of [-1,1]){
      const v=s*1.229
      m.box(-2.262,1.931,v,1.594,1.145,.096,0x395967,M.glass)
      m.box(-1.399,1.949,v,.208,1.53,.129,lime,M.metal)
      m.box(1.079,1.515,v,4.087,1.686,.099,white,M.plaster)
      for(const u of [-2.235,.911,2.679]){
        m.tube([u,.589,v],[u,.589,v+.128*s],.533,.533,0x283236,M.rubber,14)
        m.tube([u,.589,v+.128*s],[u,.589,v+.134*s],.28,.28,silver,M.metal,14)
      }
      for(const u of [-.817,1.282,3.09])m.box(u,1.744,v,.102,2.396,.146,lime,M.metal)
    }
    m.box(-2.193,2.597,0,2.711,.151,2.674,lime,M.metal)
    m.box(1.147,2.806,0,4.389,.155,2.714,white,M.metal)
    m.box(.591,1.757,1.298,1.372,1.6,.063,0x41574f,M.plaster)
    slide(m,.599,1.628,1.371,3.372,0,white)
    city.solid(...offset([x,z],.597,3,a),1.186,2.837,a,1.566)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*2.378,c=[lime,orange,0x1e6baf,red][i]
      const b=offset([x,z],u,-6.221,a)
      city.solid(...b,1.662,1.3,a,1.51)
      m.box(u,.717,-6.221,1.662,1.451,1.31,c,M.metal)
      m.box(u,1.47,-6.221,1.832,.139,1.365,c,M.metal)
      m.box(u,1.098,-5.535,.996,.351,.091,iron,M.plaster)
      m.box(u,.621,-5.547,.769,.476,.075,white,M.plaster)
      letters(m,['VIDRIO','ENVASES','PAPEL','PILAS'][i],[u,.621,-5.494],[1,0],.683,.188,green)
    }
  })
}

function planting(city,m){
  const rng=random(827)
  for(const [x,z,r,paint] of [[1730.31,979.876,19.829,0xb5b7bc],[1729,960,14.352,0xdfd5c9]]){
    const y=city.land.base(x,z)
    m.post(x,y-.446,z,.461,r,paint,M.plaster,56)
    city.addStep(x,z,r*2,r*2,0,y+.016,(u,v)=>Math.hypot(u,v)<r?0:null)
  }
  for(const [x,z,a] of [[1699,1089,-.146],[1713.17,1088,-.143],[1690.52,1038,-.144],[1704.89,1035,-.153]]){
    const y=city.land.base(x,z)
    m.at(pose(x,y,z,a),()=>{
      m.box(0,.095,0,.998,.381,16.758,0xaaa090,M.ashlar)
      for(let j=0;j<20;j++)m.ellipsoid(0,.246,j*.825-7.89,.58,.539+rng()*.237,.627,tint(0x567439,.774+rng()*.356),M.grass,7,4)
    })
    city.solid(x,z,1.079,16.714,a,.842)
  }
  for(let i=-6;i<=6;i++){
    const x=1708.29+i*10.51,z=1109.49-.094*(x-1708.29)
    if(i===0 || city.collision(x,z,.684) || city.net.surface(x,z,.643))continue
    city.prop('palm',x,z,0,.24,7.23+rng()*1.512)
  }
}
