import { shoppingDistrict } from './torre-parque.js'
import { coveredWalk, shoppingBay } from './torre-paseo.js'
import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { offset, pose, TAU, random } from './math.js'
import { forecourt } from './forecourt.js'
import { frontage } from './facade.js'
import { nozzle } from './familias.js'
import { promenade } from './paseantes.js'
import { places } from './almeria.js'
import { torreOrigin, outsideMall } from './torre-plan.js'

const ivory=0xf5f2e7,cream=0xe6e1d3,silver=0xb2b9ba,white=0xfafaf2,teal=0x5b8589,glass=0x3e606d
const rail=0x46525b,ink=0x22252a
const rad=11.571,arc=rad*Math.PI*.25,facadeTop=15.1

// Distance along the facade is the horizontal coordinate of both panels
// and type. Each panel keeps its width as it wraps around the two bends.
function curved(s,h,over=0){
  if(s< -arc)return [-arc-s,h,-40.26-rad-over]
  if(s<arc){
    const phi=(s+arc)/rad
    return [-(rad+over)*Math.sin(phi),h,-40.26-(rad+over)*Math.cos(phi)]
  }
  const end=arc+55.54
  if(s<end)return [-rad-over,h,s-arc-40.26]
  if(s>end+2*arc)return [s-end-2*arc,h,15.28+rad+over]
  const phi=(s-end)/rad
  return [-(rad+over)*Math.cos(phi),h,15.28+(rad+over)*Math.sin(phi)]
}

function videoFront(site){
  const {m}=site
  const finish=5.1+3*arc+55.54
  const edge=[[-arc-17.505,-arc],[-arc,arc],[arc,arc+55.54],[arc+55.54,finish-5.1],[finish-5.1,finish]]
  const poly=[]
  for(const [a,b] of edge){
    const count=Math.ceil((b-a)/2.116)
    for(let i=0;i<count;i++){
      const [x,,z]=curved(a+(b-a)*i/count,0)
      poly.push([x,z])
    }
  }
  poly.push([5.1,26.851],[19.4,25.909],[31.052,-44.086])
  site.volume(poly,-3.525,facadeTop,ink,M.metal,0xb9bcbc)
  const strip=(from,to,lo,hi,d,c,mat,step=1.316)=>{
    const count=Math.ceil((to-from)/step)
    for(let i=0;i<count;i++){
      const a=from+(to-from)*i/count,b=from+(to-from)*(i+1)/count
      const x=curved(a,lo,d),z=curved(b,lo,d)
      m.quad(x,z,curved(b,hi,d),curved(a,hi,d),c,mat,[a,hi,b,lo])
    }
  }
  const rng=random(847422)
  const step=3.012
  for(let i=-9;i<30;i++){
    const a=Math.max(i*step-step*.5,-arc-17.505),b=Math.min(finish,a+step-.061)
    if(b<=a)continue
    strip(a,b,.392,14.879,.075,tint(i%3===0?0xb8b7b2:0xb0bec3,.898+rng()*.135),M.metal)
    for(let k=1;k<16;k++){
      const x=a+(b-a)*k/16
      strip(x,x+.046,.396,14.882,.112,0x848582,M.metal)
    }
    const panel=(low,high,depth,paint,material)=>{
      strip(a,b,low-.105,high+.105,depth-.072,ink,M.metal)
      strip(a+.09,b-.09,low,high,depth,paint,material,.531)
    }
    if(i>=-4&&i<=4){
      const bottom=[1.077,1.319,3.257,4.212,5.352][Math.abs(i)]
      const top=[11.627,13.512,12.41,10.531,9.418][Math.abs(i)]
      panel(bottom,top,.303,white,M.mediaPanel)
    }else{
      const k=(i+15)%5
      const bottom=[7.72,6.037,8.414,5.137,7.835][k]
      const top=[11.374,10.831,13.631,9.431,12.863][k]
      panel(bottom,top,.235,k===0?0x476d79:0x899da3,i>5 && i%4===0?M.mediaPanel:M.window)
      strip(a,b,2.553,2.616,.121,ink,M.metal)
      strip(a,b,12.46,12.539,.121,ink,M.metal)
    }
    const start=curved(a-.043,.194,.151),end=curved(a-.043,14.983,.151)
    m.tube(start,end,.071,.071,ink,M.metal,5)
  }
  const headline=(word,y,height,w)=>letters(m,word,[0,0,0],[-.707,.707],w,height,white,
    (u,v)=>curved(u,y+v,.492),M.signLED)
  headline('TORRECÁRDENAS',8.237,2.114,17.892)
  headline('CENTRO COMERCIAL',6.524,1.018,12.56)
  strip(-arc-17.5,finish,14.809,15.226,.202,rail,M.metal)
  strip(-arc-17.5,finish,.081,.528,.163,rail,M.metal)
}

function plaza(site){
  const {m,y,h,prop,rect,tree,at,patch}=site
  patch(-17.51,-80.166,60.89,47.794,0xe2d8be,M.tile,-.068,5.546)
  patch(6.928,-60.571,35.169,17.473,0xe2d8be,M.tile,-.072)
  patch(-16.085,-9.873,8.231,98.353,0xccc6bc,M.tile)
  const cx=-20.83,cz=-79.8
  const basin=(u,v,r,color)=>{
    at(u,v,0,()=>{
      m.post(0,-.139,0,.117,r,color,M.plaster,44)
      for(let i=0;i<3;i++)m.post(0,-.031-i*.018,0,.018,r-.145-i*.283,i===1?cream:color,M.plaster,40)
    })
  }
  basin(cx,cz,10.26,0xc0b099)
  basin(-14.663,-88.943,6.623,0xc6bdb0)
  basin(-21,-58.56,6.388,0xb5b0aa)
  const level=h(cx,cz)
  m.post(cx,level-.153,cz,.588,2.578,ivory,M.marble,40)
  m.post(cx,level+.397,cz,.083,2.391,teal,M.water,40)
  m.post(cx,level+.29,cz,.174,2.68,silver,M.metal,40)
  prop(cx,cz,2.642,.481)
  nozzle(m,cx,level+.514,cz,5,0,y)
  for(let i=0;i<7;i++){
    const q=i*TAU/7
    nozzle(m,cx+.144*Math.cos(q),level+.511,cz+.144*Math.sin(q),4.63+.151*Math.cos(3*q),.033*i,y)
  }
  // The smaller flush nozzles are safe to cross on foot.
  for(let i=0;i<14;i++){
    const a=i/14*TAU
    const u=cx+4.992*Math.cos(a),v=cz+4.992*Math.sin(a),b=h(u,v)
    m.post(u,b-.047,v,.089,.273,rail,M.metal,12)
    m.post(u,b+.034,v,.015,.226,silver,M.metal,12)
    nozzle(m,u,b+.056,v,4,i,y)
  }
  at(-14.663,-88.943,0,()=>{
    const point=i=>[5.412*Math.cos(i),.373,5.412*Math.sin(i)]
    for(let i=0;i<32;i++){
      const a=2.482+i*4.781/32
      m.tube(point(a),point(a+4.786/32),.399,.402,ivory,M.marble,9)
      if(i%2===0)prop(point(a)[0]-14.663,point(a)[2]-88.943,.538,.75)
    }
  })
  for(const [u,v] of [[-35,-66],[-12.749,-62.663],[7,-93],[-7,-94],[-17,32],[-17,-25]]){
    at(u,v,0,()=>{
      m.post(0,-.498,0,10.034,.112,rail,M.metal,9,.065)
      for(let i=0;i<5;i++){
        const a=i*2.39,b=6.424+i*.727
        const c=Math.cos(a),s=Math.sin(a)
        m.tube([0,b,0],[.642*c,b+.154,.642*s],.078,.077,rail,M.metal,5,false)
        m.ellipsoid(c*.67,b+.13,s*.67,.303,.21,.328,white,M.lamp,7,4)
        m.ellipsoid(c*.708,b+.226,s*.708,.321,.171,.341,rail,M.metal,7,4)
      }
    })
    prop(u,v,.151,9.998)
  }
  // Plinths and low landscape elements stop short of the through path.
  for(const [u,v] of [[-35,-83.3],[-32,-70.97],[-11.53,-90.39],[5.372,-91.64],[-20.86,-57.843]]){
    at(u,v,0,()=>{
      m.post(0,-.272,0,.819,.999,cream,M.marble,18,.866)
      m.ellipsoid(0,.71,0,.901,.553,.93,0x416731,M.grass,10,5)
    })
    prop(u,v,.953,1.08)
  }
  for(const u of [-149,-126,-104,-77,-48,-27,-3,21,44,74])tree(u,-108.5,'tree',6.2)
}


// From the plaza the outside stair ends on a landing facing the screen.
// Its side stringers are solid, while the treads form one continuous slope.
function plazaStair(site){
  const {m,p,a,y,city,rect}=site
  const w=5.822,u=10.72,start=-87.485,rise=6.446,n=36,run=16.09,depth=run/n
  const end=start+run,back=end+2.886
  const floor=-.067
  for(let i=0;i<n;++i){
    const t=floor+(i+1)*rise/n,z=start+(i+.5)*depth
    m.box(u,t*.5-.174,z,w,t+.348,depth+.003,ivory,M.marble)
    m.box(u,t-.014,z-depth*.456,w+.063,.03,.063,rail,M.metal)
    if(i%3===0)for(const d of [-1,1])m.box(u+2.364*d,t-.077,z-depth*.508,.365,.059,.011,white,M.light)
  }
  const top=floor+rise,le=u-w*.5
  const dx=16.286-le,mid=le+dx*.5
  m.box(mid,top*.5-.234,(end+back)*.5,dx,top+.468,back-end,cream,M.plaster)
  m.box(mid,top-.153,(end+back)*.5,dx+.198,.303,back-end+.109,ivory,M.marble)
  city.addStep(...p(u,start+run*.5),w,run+.03,a,y,(l,b)=>floor+rise*Math.min(1,.5+(b+.172)/run))
  city.addStep(...p(mid,(end+back)*.5),dx,back-end+.035,a,y+top)
  const railLine=(x,z,x1,z1,y0,y1)=>{
    const l=Math.hypot(x1-x,z1-z),turn=Math.atan2(z1-z,x1-x)
    const at=(d,h)=>[x+(x1-x)*d,y0+(y1-y0)*d+h,z+(z1-z)*d]
    m.quad(at(0,.044),at(1,.044),at(1,1.13),at(0,1.13),0xa2c2c6,M.balustrade)
    m.tube(at(0,1.15),at(1,1.15),.053,.053,rail,M.metal,6)
    m.tube(at(0,.06),at(1,.06),.078,.078,silver,M.metal,6)
    const n=Math.ceil(l/1.316)
    for(let i=0;i<=n;++i)m.tube(at(i/n,-.09),at(i/n,1.142),.049,.049,silver,M.metal,6)
    rect((x+x1)*.5,(z+z1)*.5,l+.076,.148,top+1.12,turn)
  }
  for(const s of [-1,1])railLine(u+s*w*.5,start,u+s*w*.5,end,floor+.158,top)
  railLine(le,end,le,back,top,top)
  railLine(le,back,16.284,back,top,top)
  railLine(le+w,end,16.284,end,top,top)
  railLine(16.284,end,16.284,back,top,top)
  // Recessed shop windows around the sheltered corner.
  m.at(pose(16.223,0,-85.246,Math.PI*.5),()=>{
    for(let i=0;i<2;++i){
      m.at(pose((i-.5)*9.596,0,0),()=>{
        shoppingBay(m,9.544,0,5.396,i?'RESTAURACIÓN':'CAFÉ',2+i)
      })
    }
    m.box(0,5.704,.357,19.86,.373,.862,silver,M.metal)
  })
  m.at(pose(16.465,0,-70.834,Math.PI*.5),()=>{
    shoppingBay(m,6.835,top,4.873,'CINE YELMO',3)
    m.box(0,top+4.994,.922,7.44,.266,2.025,ivory,M.metal)
    for(let i=-1;i<=1;i++)m.box(i*2.013,top+4.828,1.493,.541,.041,.14,white,M.light)
  })
  rect(16.465,-70.834,.126,6.834,top+5.25)
  m.at(pose(mid,0,back),()=>shoppingBay(m,dx-.11,0,5.531,'RESTAURACIÓN',2))
  m.at(pose(le,0,end+.017,Math.PI*.5),()=>shoppingBay(m,5.519,0,5.048,'CAFÉ',3))
  rect(mid,back+.185,dx,.39,top)
  rect(le-.133,end+.017,.26,5.517,5.37)
}

function canopy(site){
  const {m,prop,soffit}=site
  const c=[[-11.62,-55.65],[-.66,-85.714],[23.265,-75.218],[39.924,-61.113],[35.169,-46.024],[15.71,-50.33]]
  const sky=(x,z,r)=>Array.from({length:32},(_,i)=>[x+r*Math.cos(i*TAU/32),z+r*Math.sin(i*TAU/32)])
  const holes=[sky(8.835,-60.251,3.148),sky(19.73,-55.121,2.071)]
  for(const y of [16.867,17.712])m.polygon(c,y,ivory,M.plaster,5,holes)
  for(const edge of [c,...holes]){
    for(let i=0;i<edge.length;i++){
      const [u,v]=edge[i],[x,z]=edge[(i+1)%edge.length]
      m.quad([u,16.865,v],[x,16.865,z],[x,17.717,z],[u,17.717,v],cream,M.plaster)
      m.tube([u,16.859,v],[x,16.859,z],.081,.081,white,M.lamp,5,false)
    }
  }
  for(const [u,v,a] of [[4.766,-78.548,.573],[3.277,-56.389,.581],[18.387,-70.639,.569]]){
    m.post(u,-.35,v,12.8,.195,ivory,M.metal,10,.126)
    m.post(u,.018,v,.569,.458,silver,M.metal,11)
    for(const s of [-1,1]){
      const [x,z]=offset([u,v],3.7*s,0,a)
      m.tube([u,11.971,v],[x,16.936,z],.146,.107,white,M.metal,8,false)
    }
    prop(u,v,.414,12.413)
  }
  soffit(18.053,-64.149,33.221,18.127,16.83,.409)
}

function exterior(site){
  const {m}=site
  site.volume(outsideMall,-11.88,16.58,0xb7b9b8,M.metal,0xbdbfbc)
  for(let i=0;i<19;++i){
    const from=outsideMall[i+1],to=outsideMall[i]
    frontage(m,from,to,w=>{
      const n=Math.max(2,Math.ceil(w/2.187))
      m.box(0,16.683,.092,w,.808,.342,cream,M.metal)
      m.box(0,13.963,.097,w,.164,.251,white,M.metal)
      m.box(0,5.622,.108,w,.132,.276,rail,M.metal)
      for(let j=0;j<n;j++){
        m.box(((j+.5)/n-.5)*w,5.178,.026,w/n-.032,22.083,.076,j%4?cream:0xddd8cd,M.plaster)
      }
      if(w>12){
        for(let j=0;j<4;j++)m.box(0,7.041+j*1.954,.106,w,.038,.071,silver,M.metal)
        m.box(0,3.519,.142,w-.732,2.427,.126,glass,M.window)
        for(let j=1;j<n;j++)m.box((j/n-.5)*w,3.519,.228,.076,2.465,.113,white,M.metal)
      }
      if([0,6,12,17].includes(i)){
        const sign=['TORRECÁRDENAS','CINE YELMO','MERCADONA','PRIMARK'][[0,6,12,17].indexOf(i)]
        m.box(0,10.384,.179,w*.86,4.873,.419,i===12?0x197e48:ink,M.metal)
        letters(m,sign,[0,10.41,.445],[1,0],w*.81,4.086,white,null,M.backlit)
      }
    })
  }
  for(const [u,v] of [[121,-28],[57,66],[160,32],[114,52],[61,-62],[59,-7],[93,-4]]){
    m.box(u,16.881,v,9.912,3.183,7.481,0xa8aaa6,M.metal)
    for(const s of [-1,1])m.post(u+s*2.503,18.426,v,.307,1.639,rail,M.metal,12)
  }
  videoFront(site)
  canopy(site)
  coveredWalk(site)
}

export function torreCardenas(world){
  const [x,z,a]=torreOrigin,{city}=world
  const p=(u,v)=>offset(torreOrigin,u,v,a)
  const y=city.land.base(x,z)
  city.land.platform(...p(65,-9),82.775,56.941,a,14.072,y)
  city.land.platform(...p(-2.486,-78.827),31.526,22.528,a,10.692,y)
  forecourt(world,torreOrigin,site=>{
    exterior(site)
    plaza(site)
    plazaStair(site)
    shoppingDistrict(site)
    const [px,pz]=p(1.72,-67.433)
    promenade(city,px,y-.062,pz,a+.415,30.166,1.012,[
      [1.73,2,1.365],[10.61,4,1.03],[12.35,3,1.033],[34.86,5,1.106],[51.316,7,1.259],[59.7,1,1.171]
    ])
    city.entrances.set(25,{...places[25],p:p(-6.48,-48.44),access:p(-19.523,-69.447),
      face:p(1.377,-47.42),pitch:-.214,carAccess:p(-39.25,-40.075)})
  },285,977)
}
