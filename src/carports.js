import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose, random } from './math.js'

// Individual banks of the supermarket car park. Endpoints follow the
// staggered boundary along the tilted facade, not a rectangular grid.
const stands=[
  [1676.42,-217.48,1772.06],[1675.81,-203.02,1763.59],
  [1675.06,-188.51,1752.51],[1674.31,-173.72,1734.92],
  [1673.69,-159.06,1730.19],[1672.95,-144.44,1722.37],
  [1672.17,-129.77,1713.35]
]
const slope=.0493,ivory=0xd6d5ca,iron=0x50565c,dark=0x373c41
const yellow=0xf5c03d,white=0xf8f5de,blue=0x12528e

function sign(m,x,y,z,yaw,letter,c){
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,0,0,.79,.726,.092,c,M.metal)
    for(const s of [-1,1]){
      letters(m,letter,[0,.018,.052*s],[s,0],.49,.534,white)
      m.box(0,-.331,.054*s,.751,.031,.011,white,M.metal)
    }
  })
}
export function parkingStands(world,trolleys){
  const city=world.city,r=random(14023)
  const base=(x,z)=>city.land.base(x,z)
  const colors=[0x23518b,0x337560,0x8e3545,0x33557e,0x9e5b28,0x23528a,0x337563]
  for(const [index,[x0,z0,x1]] of stands.entries()){
    const n=Math.round((x1-x0)/2.69),bay=(x1-x0)/n
    const xy=(u,v)=>offset([x0,z0],u,v,slope)
    const p=(u,v,h=0)=>{
      const [x,z]=xy(u,v)
      return [x,base(x,z)+h,z]
    }
    const m=new LandmarkMesh(),letter=String.fromCharCode(65+index)
    const center=index===3
    // La cámara amplia mira por debajo del alero. Altura libre bajo las
    // correas en el canalón y pendiente de las dos aguas hasta el borde.
    const [cx,cz]=xy((x1-x0)*.5,0)
    city.canopies.push({x:cx,z:cz,c:Math.cos(slope),s:Math.sin(slope),w:(x1-x0)*.5,d:5.04,
      h:(center?3.442:3.231)-.373-.16,rise:.373/5.023})
    const mid=[(x0+x1)*.5,z0+(x1-x0)*.025]
    const strip=(u1,v1,u2,v2,c,h=-.032,mat=M.stripe)=>{
      m.quad(p(u1,v2,h),p(u2,v2,h),p(u2,v1,h),p(u1,v1,h),c,mat,[0,0,(u2-u1)*.456,(v2-v1)*.456],[0,1,0])
    }
    for(let i=0;i<n;i++){
      const u1=bay*i,u2=u1+bay,mid=(u1+u2)*.5
      strip(u1,-5.341,u2,5.341,0x9e9c97,-.062,M.road)
      const tone=tint(ivory,.888+.099*r())
      for(const s of [-1,1]){
        const v=5.023*s
        const height=center?3.442:3.231
        // Twin steel rafters slope towards the central rain channel.
        const h=height-.373,top=height+.075
        const a=p(u1,0,h),b=p(u1,v,height),c=p(u2,v,height),d=p(u2,0,h)
        const e=p(u1,0,h+.075),f=p(u1,v,top),g=p(u2,v,top),k=p(u2,0,h+.075)
        m.quad(a,b,c,d,0x96948d,M.metal,[0,0,2,4],[0,-1,0])
        m.quad(e,f,g,k,tone,M.metal,[0,0,2,4],[0,1,0])
        m.quad(p(u1,v,height-.175),f,g,p(u2,v,height-.175),iron,M.metal)
        m.quad(p(u1,v+s*.015,height-.087),p(u1,v+s*.015,top),p(u2,v+s*.015,top),p(u2,v+s*.015,height-.087),center?0x4c4946:tone,M.metal)
        if(!i || i===n-1){
          const u=i?u2:u1
          m.quad(p(u,0,h-.201),p(u,v,height-.172),p(u,v,top),p(u,0,h+.075),iron,M.metal)
        }
        m.tube(p(u1,0,h-.081),p(u1,v,height-.081),.078,.074,iron,M.metal,5)
        // Las correas siguen el plano del faldón y no el terreno de debajo:
        // donde el firme no es plano asomaban sobre la chapa vistas desde el aire.
        for(let j=1;j<=4;j++){
          const t=j/5,at=(from,to)=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t-.019,from[2]+(to[2]-from[2])*t]
          m.tube(at(a,b),at(d,c),.036,.036,iron,M.metal,5,false)
        }
        if(i%4===2)m.tube(p(mid-.686,1.14*s,h-.071),p(mid+.686,1.14*s,h-.071),.044,.044,0xffefd0,M.lamp,7)
        if(center){
          if(i%4===0){
            strip(u1,2.025*s,u1+.22,5.01*s,white)
            strip(u1+1.26,2.025*s,u1+1.485,5.01*s,white)
          }
          continue
        }
        strip(u1-.053,.325*s,u1+.053,5.015*s,white)
        strip(u1,4.954*s,u1+.633,5.036*s,white)
        strip(u2-.633,4.954*s,u2,5.036*s,white)
        const bayCenter=xy(mid,2.721*s)
        if(x0+mid>1728 && index===4 || x0+mid>1722 && index===2)continue
        if(r()>.573)continue
        const yaw=slope+(s<0?Math.PI:0)+(r()<.268?Math.PI:0)+(r()-.5)*.064
        const [u,z]=bayCenter
        if(![0,-1.53,1.53].every(d=>{
          const pt=offset([u,z],0,d,yaw)
          return !city.net.surface(...pt,1.062) && !city.collision(...pt,1.037)
        }))continue
        const o=city.prop('parked',u,z,yaw,1.26,1.53,Math.floor(r()*12))
        o.padHeight=-.051
      }
      if(i%2!==0 && i!==n-1)continue
      const u=i===n-1?u2-.37:u1+.257
      for(const v of center?[-1.956,1.956]:[0]){
        const [x,y,z]=p(u,v)
        if(city.net.surface(x,z,.272) || city.objectAt(x,z,.244) || city.buildingAt(x,z,.21))continue
        if(index===3 && x>1726)continue
        m.at(pose(x,y,z,slope),()=>{
          m.box(0,.117,0,.258,.321,.262,0x656663,M.metal)
          m.box(0,1.482,0,.178,3.073,.161,iron,M.metal)
          m.box(0,.649,0,.187,.117,.174,yellow,M.metal)
          m.box(0,.963,0,.187,.117,.174,yellow,M.metal)
          for(const s of [-1,1]){
            const length=center?2.54:4.71
            m.tube([0,2.26,0],[0,center?3.271:3.089,s*length],.092,.061,dark,M.metal,5)
          }
        })
        city.prop('wall',x,z,slope,.129,3.2)
      }
      if(i%8===0)for(const s of [-1,1]){
        if(center && x0+u>1720)continue
        const [x,y,z]=p(u,s*5.079,3.121)
        sign(m,x,y,z,slope,letter,colors[index])
      }
    }
    if(center){
      for(const s of [-1,1]){
        for(let i=0;i<n;i++){
          strip(i*bay,1.576*s,(i+1)*bay,1.684*s,yellow,.034)
          const u=bay*i
          m.tube(p(u,1.955*s,1.011),p(u+bay,1.955*s,1.011),.033,.033,blue,M.metal,7)
        }
        const u=(x1-x0)-11.74
        for(let j=0;j<2;j++){
          const [x,y,z]=p(u,2.794*s+j*.813*s,.008)
          m.at(pose(x,y,z,slope-Math.PI/2),()=>trolleys(m,0,0,0))
        }
        if(!city.net.surface(...xy(u+1,3.128*s),1.2))city.solid(...xy(u+1,3.128*s),2.659,1.636,slope,1.2)
      }
    }
    world.attachLandmark(...mid,m,(x1-x0)*.5+5,359,.034)
  }
}
