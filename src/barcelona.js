import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, pose, offset, random } from './math.js'
import { fitMesh, masonry } from './architecture.js'
import { fitPlot, entrance } from './plots.js'
import { antiguaEstacion } from './langle.js'
import { letters } from './lettering.js'

const ivory=0xffeed3,stone=0xcabcaa,frame=0x465059,white=0xfaf8eb
const radius=26.5,depth=9.6,angle=.856
const pt=(a,y,d=0)=>[Math.sin(a)*(radius+d),y,Math.cos(a)*(radius+d)+depth-radius]
function clock(m){
  const y=8.12
  const p=(a,r)=>[Math.sin(a)*r,y+Math.cos(a)*r,9.931]
  for(const [d,r,c] of [[9.55,1.43,stone],[9.73,1.31,frame],[9.824,1.217,white]])
    m.tube([0,y,d],[0,y,d+.091],r,r,c,M.plaster,40)
  for(let i=0;i<60;i++){
    const a=TAU*i/60,w=i%5?.011:.029
    m.tube(p(a,1.15),p(a,i%5?1.073:.905),w,w,frame,M.metal,4)
  }
  m.tube([0,y,9.89],[0,y,10.05],.112,.11,frame,M.metal,12)
}
function terminal(m){
  const w=Math.sin(angle)*radius,z=pt(angle,0)[2]
  masonry(m,0,-1.12,-4.95+z*.5,w*2,12.6,9.9+z,ivory,M.plaster)
  for(const side of [-1,1]){
    for(let i=0;i<8;i++){
      const v=-9.2+1.26*i
      for(const h of [2.4,8.06])m.box(side*w,h,v,.121,2.54,1.06,0x4b6c7d,M.window)
    }
  }
  const spans=32
  for(let i=0;i<spans;i++){
    const a=(i/spans-.5)*angle*2,b=((i+1)/spans-.5)*angle*2,mid=(a+b)*.5
    const n=[Math.sin(mid),0,Math.cos(mid)]
    const wall=(low,top,d,c,mat=M.plaster,from=a,to=b)=>
      m.quad(pt(from,low,d),pt(to,low,d),pt(to,top,d),pt(from,top,d),c,mat,[0,0,.4,(top-low)*.25],n)
    const ledge=(h,t,d,c)=>{
      m.quad(pt(a,h),pt(b,h),pt(b,h,d),pt(a,h,d),stone,M.plaster)
      wall(h,h+t,d,c)
      m.quad(pt(a,h+t,d),pt(b,h+t,d),pt(b,h+t),pt(a,h+t),c,M.plaster)
    }
    wall(-1,11.58,0,ivory)
    wall(-1,.711,.024,stone)
    m.tri([0,11.57,z],pt(b,11.57),pt(a,11.57),stone,M.plaster)
    ledge(11.286,.29,.26,white)
    for(const y of [1.32,6.83]){
      if(y>6 && Math.abs(mid)<.113)continue
      const door=y<2 && Math.abs(mid)<.22
      const low=door?-.04:y
      wall(low,y+2.42,.032,0x2d3941,M.metal)
      wall(low+.061,y+2.342,.067,door?0x51707d:0x49606a,M.window,a+.0019,b-.0019)
      wall(y+1.71,y+1.778,.098,frame,M.metal)
      if(!door)ledge(low-.122,.138,.18,white)
      ledge(y+2.42,.148,.237,white)
      if(!(i%4) && !door){
        m.tube(pt(a,y-.06,.085),pt(a,y+2.57,.085),.121,.122,white,M.plaster,6)
      }
    }
    if(Math.abs(mid)<.665){
      ledge(4.37,.327,2.91,white)
      wall(4.58,4.658,2.935,frame,M.metal)
      if(i%4===2)m.post(...pt(a,-.71,2.024),5.08,.208,stone,M.marble,12)
      if(Math.abs(mid)<.25)wall(4.873,5.917,.044,0x14613d)
    }
  }
  const word='MERCADONA'
  for(let i=0;i<word.length;i++){
    const a=(i-4)*.04
    letters(m,word[i],pt(a,5.39,.103),[Math.cos(a),-Math.sin(a)],1.02,1.26,white)
  }
  clock(m)
}
function station(world){
  const {city}=world,origin=[679,339,-.492]
  const site=fitPlot(city,679,339,40.2,19.82,origin[2],/autobuses|mercadona/i)
  if(!site)return
  const [x,z,s,a]=site,y=city.land.base(x,z),m=new LandmarkMesh()
  entrance(city,27,origin,site)
  m.at(pose(x,y,z,a),()=>terminal(m))
  world.clock(x,y+8.12*s,z,9.974*s,a,1.217*s)
  fitMesh(m,x,y,z,s)
  const w=Math.sin(angle)*radius
  const shape=[[-w,-9.9],[w,-9.9]]
  for(let i=0;i<=16;i++){
    const [u,,v]=pt((.5-i/16)*angle*2,0)
    shape.push([u,v])
  }
  city.solidShape(shape.map(([u,v])=>offset([x,z],u*s,v*s,a)),11.58*s)
  world.attachLandmark(x,z,m,26,870,.65)
}
function fountain(world){
  const {city}=world,x=693,z=373
  if(city.net.surface(x,z,7) || city.buildingAt(x,z,7))return
  const m=new LandmarkMesh(),y=city.land.base(x,z),r=random(4137)
  const clear=!city.net.surface(x,z,11)
  const size=clear?1:.64
  m.at(pose(x,y,z),()=>{
    for(const [h,t,w,mat,c] of [[-.42,.51,11.64,M.marble,0xc3b9ab],[.09,.28,11.31,M.grass,0x769446],
      [.35,.51,8.02,M.marble,0xe2dbcf],[.85,.13,8.21,M.marble,0xfff0d7],[.973,.038,7.77,M.water,0x318eaa]]){
      m.post(0,h,0,t,w,c,mat,56)
    }
    for(let i=0;i<22;i++){
      const a=i/22*TAU
      m.at(pose(0,0,0,a),()=>{
        const water=t=>[0,1.046+12.21*t*(1-t),6.933-5.668*t]
        m.post(0,1,6.933,.23,.102,0x73684e,M.metal,6)
        for(let j=0;j<10;j++)m.tube(water(j/10),water((j+1)/10),.063,.044,0xcdeff7,M.jet,5,false)
        m.ellipsoid(0,1.02,1.34,.27,.112,.358,0xb4e4ee,M.jet,6,3)
      })
    }
    for(let i=0;i<11;i++){
      const a=i/11*TAU,d=.55+r()*.37
      const v=Math.sin(a)*d,u=Math.cos(a)*d
      m.post(v,1,u,3.8+r()*1.218,.164,0xc5efff,M.jet,6,.037)
    }
    for(let i=0;i<150;i++){
      const a=i/150*TAU,v=Math.cos(a),u=Math.sin(a)
      m.ellipsoid(v*9.15,.539,u*9.15,.555,.33,.544,0x4e762e,M.grass,5,3)
      for(let j=0;j<3;j++){
        m.ellipsoid(v*(8.7+r()*.89),.762+r()*.18,u*(8.7+r()*.89),.181,.123,.178,
          i%6<3?0xfa5267:0xfff2ee,M.plaster,4,2)
      }
    }
  })
  fitMesh(m,x,y,z,size)
  city.prop('wall',x,z,0,8.16*size,.99*size)
  world.attachLandmark(x,z,m,13,408,.86)
}
export function barcelona(world){
  if(world.city.survey)return antiguaEstacion(world)
  station(world)
  fountain(world)
}
