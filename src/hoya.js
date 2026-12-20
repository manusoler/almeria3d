import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, along, distance, nearest, offset, TAU } from './math.js'
import { agave } from './nature.js'
import { path, plant } from './landscape.js'

// Mantener un paso continuo por debajo de la muralla. Las acequias
// terminan a ambos lados del camino incluso cuando se cruzan en diagonal.
const paths=[
  [[-440,-185],[-542,-150],3.54],
  [[-516,-132],[-515,-206],2.65],
  [[-474,-141],[-485,-205],2.43],
  [[-533,-185],[-471,-182],2.52]
]
function onPath(city,x,z,pad){
  return city.survey && paths.some(([a,b,w])=>nearest(x,z,a,b).d<w/2+pad)
}

// The agricultural terraces of La Hoya descend between two fortifications.
// A low dry stone wall and its irrigation ditch follow each contour.
function terrace(m,city,r,a,b,irrigated){
  const n=Math.ceil(distance(a,b)/1.3)
  const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(let i=0;i<n;i++){
    const p=along(a,b,(i+.5)/n)
    if(city.net.surface(...p,1.35) || city.collision(...p,.41) || onPath(city,...p,.726))continue
    const length=distance(a,b)/n+.023
    const y=city.land.base(...p)
    m.at(pose(p[0],y,p[1],yaw),()=>{
      // Stepped cap and rough courses on the face looking down the slope.
      m.box(0,-.102,0,length,1.273,.733,0xb99674,M.stone)
      for(let j=0;j<3;j++){
        const color=tint(0xd2b58b,.83+r()*.265)
        const w=.34+r()*.464
        m.box((-length+w)/2,.094+j*.16,.367,w,.144,.111,color,M.plaster)
        m.box(w/2,.081+j*.16,.383,length-w,.156,.118,tint(color,.885),M.plaster)
      }
      m.box(0,.582,.31,length,.111,.175,0xeccba7,M.plaster)
      m.box(0,.582,-.313,length,.111,.199,0xe6c79c,M.plaster)
      m.floor(0,.572,.018,length,.432,irrigated?0x599a88:0x9b8168,irrigated?M.water:M.dirt)
    })
    city.solid(p[0],p[1],length,.661,yaw,.632)
    if(i%2===0){
      const [x,z]=offset(p,.071,-1.05-r()*.576,yaw)
      if(!city.net.surface(x,z,.49) && !onPath(city,x,z,.59))agave(m,x,city.land.base(x,z)-.135,z,.49+r()*.619,r,true)
    }
  }
}
function pool(m,city,x,z,w,d,yaw){
  if(!city.site(x,z,w,d,yaw,0))return
  const y=city.land.base(x,z)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,-.708,0,w,2.38,d,0xc0a37a,M.stone)
    m.floor(0,.515,0,w-.215,d-.198,0x4c9586,M.water)
    for(const s of [-1,1]){
      m.box(s*(w-.315)*.5,.543,0,.33,.2,d,0xe0bb99,M.plaster)
      m.box(0,.543,s*(d-.315)*.5,w-.306,.195,.345,0xe0bb99,M.plaster)
    }
    m.box(w*.35,.739,-d/2,.929,.54,.456,0xb99065,M.plaster)
    m.tube([w*.35,.844,-d/2],[w*.35,.844,.42-d/2],.067,.065,0x4e6759,M.metal,7)
    m.tube([w*.35,.844,.418-d/2],[w*.35,.496,.625-d/2],.064,.043,0xc2f1e7,M.jet,7)
  })
  city.solid(x,z,w,d,yaw,.791)
}
function orchard(m,city,x,z,r){
  if(city.net.surface(x,z,1.74)||city.collision(x,z,1.088) || onPath(city,x,z,.64))return
  const y=city.land.base(x,z),h=1.473+r()*.632
  city.prop('wall',x,z,0,.215,h+1.53)
  m.tube([x,y-.25,z],[x+.156,y+h,z-.272],.224,.156,0x795b3f,M.bark,7)
  const rotation=r()*TAU
  for(let i=0;i<4;i++){
    const theta=i*2.3999+rotation,dx=Math.sin(theta),dz=Math.cos(theta)
    const b=[x+dx*.79,y+h+.268+i*.212,z+dz*.922]
    m.tube([x+.081,y+h*.581,z-.164],b,.162,.083,0x7d6248,M.bark,7)
    const c=tint(0xbbd8aa,.84+r()*.212)
    if(city.survey){
      for(let j=0;j<4;j++){
        const a=theta+j*1.35
        m.ellipsoid(b[0]+Math.cos(a)*.731,b[1]-.31-.436*Math.sin(j),b[2]+Math.sin(a)*.731,
          .077,.086,.077,j===0?0xf9ca53:0xe38927,M.plaster,5,3)
      }
    }
    for(let k=0;k<4;k++){
      const a=k*Math.PI*.25,X=Math.cos(a)*1.532,Z=Math.sin(a)*1.532
      m.quad([b[0]-X,b[1]-1.194,b[2]-Z],[b[0]+X,b[1]-1.194,b[2]+Z],
        [b[0]+X,b[1]+1.252,b[2]+Z],[b[0]-X,b[1]+1.252,b[2]-Z],c,M.tree,[0,0,1,.733],[0,1,0],[.69,.67,1,1])
    }
  }
}
export function hoya(world){
  const {city}=world,m=new LandmarkMesh(),r=random(2023)
  if(city.survey){
    for(const [a,b,w] of paths){
      path(city,m,a,b,w+.239,0xa98351,M.stone,-.072)
      path(city,m,a,b,w,0xe4c49a,M.dirt,-.064)
    }
    for(const [x,z,a] of [[-493,-168.69,-.32],[-506,-164.31,-.32],[-521,-154.91,2.81],[-513,-187,Math.PI/2]]){
      plant(city,x,z,'bench',.84,a)
    }
  }
  pool(m,city,-532,-174,7.8,4.6,-.21)
  pool(m,city,-509,-196,7.8,3.54,.222)
  for(const [a,b,water] of [
    [[-541,-167],[-508,-173],true],[[-539,-159],[-517,-164],false],
    [[-539,-150],[-518,-157],true],[[-540,-143],[-517,-149],false],
    [[-523,-203],[-479,-194],false],[[-534,-196],[-489,-190],true],
    [[-505,-171],[-477,-179],true],[[-511,-163],[-474,-175],false],
    [[-511,-155],[-463,-170],true],[[-493,-151],[-458,-162],false],
    [[-493,-144],[-453,-155],false],[[-501,-138],[-445,-147],true]
  ])terrace(m,city,r,a,b,water)
  for(const [a,b,n] of [
    [[-534,-164],[-515,-168],5],[[-539,-153],[-518,-158],5],
    [[-524,-200],[-482,-191],9],[[-505,-159],[-462,-172],10],
    [[-498,-147],[-458,-158],10],[[-495,-140],[-451,-151],11]
  ])for(let i=0;i<n;i++)orchard(m,city,...along(a,b,i/(n-1)),r)
  world.attachLandmark(-495,-175,m,92,695,.13)
}
