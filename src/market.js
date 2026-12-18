import { petrol } from './petrol.js'
import { parkingGates } from './parking-gates.js'
import { parkingStands } from './carports.js'
import { mediterraneoStore } from './mediterraneo-store.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh } from './architecture.js'
import { pose, random, offset, TAU } from './math.js'
import { registerRoom } from './rooms.js'
import { hypermarket } from './hypermarket.js'
import { letters } from './lettering.js'

const white=0xf5f2e7,red=0xc02032,blue=0x155090,navy=0x173058,silver=0x979fa1
function storeSign(m,x,y,z,w){
  const h=w/5.93,l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5
  m.box(x,y,z-.162,w+.41,h+.31,.28,white,M.metal)
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],0xffffff,M.decal,[282/1024,760/1024,1021/1024,881/1024])
}
function trolleys(m,x,y,z){
  const wire=0xb3b6b9
  for(let i=0;i<6;i++)m.at(pose(x,y,z+i*.253),()=>{
    for(const s of [-1,1]){
      const u=s*.27
      m.tube([u,.12,.33],[u,1.04,.46],.025,.024,wire,M.chrome,5)
      m.tube([u,.25,.35],[u,.25,-.41],.022,.023,wire,M.chrome,5)
      for(const v of [-.38,.29])m.tube([u-.024,.105,v],[u+.024,.105,v],.092,.092,0x242831,M.rubber)
      for(let j=0;j<4;j++)m.box(u,.56+j*.103,-.058,.02,.02,.843,wire,M.chrome)
      if(!i)for(let j=0;j<9;j++)m.box(u,.713,-.419+j*.093,.018,.35,.018,wire,M.chrome)
    }
    m.box(0,.557,-.024,.545,.021,.84,wire,M.metal)
    m.box(0,1.04,.46,.657,.053,.08,red,M.plaster)
    m.box(0,.82,.328,.429,.113,.039,blue,M.metal)
  })
}
function store(m){
  m.box(0,3.8,0,131.1,14.4,97.14,0xd7d5c9,M.plaster)
  m.box(0,11.02,0,131.89,.38,97.73,white,M.metal)
  m.box(0,10.26,0,131.61,.62,97.46,blue,M.metal)
  for(const s of [-1,1]){
    for(let i=-9;i<=9;i++){
      const v=i*4.86
      m.box(s*65.688,4.52,v,.22,10.64,.25,silver,M.metal)
    }
    for(const v of [-28,0,28])m.box(s*65.75,2,v,.226,5.1,6.06,navy,M.metal)
    m.box(s*65.87,.9,0,.26,1.54,97.6,blue,M.plaster)
    m.at(pose(s*66,7,0,-s*Math.PI/2),()=>storeSign(m,0,0,.12,22))
    for(const v of [-29,-7,15])m.box(s*23,12.19,v,9.7,2.38,4.1,silver,M.metal)
  }
  for(let i=-39;i<=39;i++){
    const u=i*1.65
    m.box(u,5.23,48.72,1.64,9.41,.214,tint(white,Math.abs(i)%2?.91:.94),M.metal)
  }
  m.box(0,2.62,48.91,120,5.43,.12,blue,M.plaster)
  for(const s of [-1,1]){
    const center=32*s
    m.box(center,2.86,49.05,16,5.52,.194,white,M.metal)
    m.quad([center-7.6,.01,49.22],[center+7.6,.01,49.22],[center+7.6,5.05,49.22],[center-7.6,5.05,49.22],0xffffff,M.hyper)
    for(let j=-5;j<=5;j++)m.box(center+j*1.32,2.51,49.32,.08,5.1,.084,0x506273,M.metal)
    m.box(center,5.03,49.56,14.6,.71,.22,navy,M.metal)
    letters(m,s<0?'ENTRADA':'SALIDA',[center,5.02,49.71],[1,0],7,.59,white)
    for(const d of [16,49]){
      const u=s*d
      m.box(u,2.42,49.21,10,5.14,.28,white,M.plaster)
      m.box(u,2.74,49.37,9.54,3.91,.191,d===16?red:blue,M.plaster)
      letters(m,d===16?'3x2':'RECOGIDA',[u,2.8,49.5],[1,0],9,d===16?2.31:1.55)
    }
  }
  m.quad([-9,-.2,49.17],[9,-.2,49.17],[9,5.28,49.17],[-9,5.28,49.17],0xffffff,M.hyper)
  for(let i=-6;i<=6;i++)m.box(i*1.498,2.54,49.22,.051,5.18,.091,0x74818b,M.metal)
  m.box(0,4.75,49.4,12.21,1.066,.32,blue,M.metal)
  letters(m,'BIENVENIDOS',[0,4.73,49.601],[1,0],10.53,.877)
  for(let i=-6;i<=6;i++){
    m.box(i*9.5+4.75,2.17,52.8,.26,7.36,.3,white,M.metal)
    m.box(i*9.5+4.75,1,52.8,.42,2.36,.47,blue,M.plaster)
    m.box(i*9.5,5.46,52.59,3.16,.114,.24,white,M.lamp)
  }
  m.box(0,5.75,50.99,124.83,.48,6.59,white,M.metal)
  m.box(0,5.79,54.32,124.85,.29,.12,blue,M.metal)
  m.box(0,9.54,49.34,48,7.02,1.64,white,M.metal)
  storeSign(m,0,9.45,50.27,37.66)
  for(const s of [-1,1]){
    for(const u of [10.5,11.4,12.3])trolleys(m,s*u,0,50.59)
    for(const u of [9.4,13.54]){
      m.post(s*u,-1,50.57,2.26,.051,silver,M.chrome)
      m.post(s*u,-1,53.42,2.26,.051,silver,M.chrome)
      m.box(s*u,1.17,52,.092,.091,2.93,blue,M.metal)
    }
  }
}
function fillingStation(city,m){
  const x=1887,z=-234,y=city.land.base(x,z)
  m.at(pose(x,y,z),()=>{
    m.box(0,6.04,0,28,1.07,18.86,white,M.metal)
    m.box(0,6.42,0,28.18,.25,18.97,blue,M.metal)
    m.box(0,5.54,0,28.13,.14,18.94,red,M.metal)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*TAU/4),()=>storeSign(m,0,5.98,i%2?14.19:9.579,4.9))
    for(const s of [-1,1])for(const a of [-1,1]){
      const u=7*a,v=5.74*s
      city.solid(x+u,z+v,4.8,1.31,0,5.7)
      m.box(u,.042,v,4.8,.26,1.39,0xc0c1bb,M.plaster)
      m.box(u,2.77,v,.62,5.57,.82,blue,M.metal)
      m.box(u,5.47,v*.61,4.53,.09,.38,0xffe6bc,M.lamp)
      for(const b of [-1,1]){
        m.box(u+1.23*b,.97,v,1.23,1.88,.75,white,M.metal)
        m.box(u+1.23*b,.52,v,1.25,1.02,.78,blue,M.metal)
        m.box(u+1.23*b,1.54,v,1.06,.57,.79,0x293345,M.glass)
        m.box(u+1.23*b,2.07,v,1.31,.24,.89,b>0?0x348957:0x282e38,M.plaster)
        m.tube([u+1.6*b,1.66,v-.45],[u+2.01*b,.28,v-.51],.054,.043,0x333333,M.rubber)
      }
    }
  })
}
function carPark(city,m){
  const r=random(3171),y=(x,z)=>city.land.base(x,z)
  const p=(x,z)=>[x,y(x,z)-.087,z]
  const line=(x,z,w,d,c=0xfffce9)=>m.quad(p(x,z+d),p(x+w,z+d),p(x+w,z),p(x,z),c,M.stripe)
  for(const x of [1650.5,1671.5,1692.5,1713.5]){
    for(const z of [-204,-178,-126,-98]){
      if(city.net.surface(x,z,1.3))continue
      const type=z===-205 || z===-126?'lamp':z===-84?'palm':'tree'
      city.prop(type,x,z,0,type==='lamp'?.13:.31,type==='lamp'?7.63:type==='palm'?9.86:5.48+r()*2)
      m.box(x,y(x,z)-.07,z,1.93,.36,3.54,0xcac7b7,M.plaster)
      m.box(x,y(x,z)+.12,z,1.64,.09,3.25,0x596843,M.grass)
    }
    for(const side of [-1,1]){
      const cx=x+side*3.65
      for(const [a,b] of [[-208,-161],[-144,-86]]){
        const n=Math.floor((b-a)/2.92)
        for(let i=0;i<n;i++){
          const v=a+i*2.92,z=v+1.46
          if(city.net.surface(cx,z,3.33))continue
          line(cx-2.53,v,5.06,.105)
          line(cx-side*2.48,v,.114,2.95)
          if(r()>.292)continue
          if(city.objectAt(cx,z,1.28) || city.buildingAt(cx,z,2.33))continue
          city.prop('parked',cx,z,side*Math.PI/2+(r()<.4?Math.PI:0),1.26,1.53,Math.floor(r()*12))
        }
      }
    }
  }
  for(const z of [-201,-181,-126,-109]){
    for(const x of [1732,1751]){
      if(city.net.surface(x,z,1))continue
      city.prop('lamp',x,z,0,.117,6.8)
      m.at(pose(x,y(x,z),z,Math.PI*.5),()=>{
        m.box(0,2.58,0,.9,.9,.059,white,M.metal)
        m.quad([-.41,2.17,.064],[.41,2.17,.064],[.41,2.99,.064],[-.41,2.99,.064],0xffffff,M.decal,[.755,.13,.995,.37])
      })
    }
  }
  for(const u of [1631,1638]){
    const v=-154-4.1*(u===1638)
    for(const s of [-1,1]){
      const z=v+4.1*s
      if(city.net.surface(u,z,1.2))continue
      m.at(pose(u,y(u,z),z),()=>{
        m.box(0,.71,0,.46,1.79,.4,0xf5c446,M.plaster)
        m.box(0,1.56,0,.51,.38,.43,0x242934,M.glass)
        m.box(0,3.02,0,.112,3.7,.11,white,M.plaster)
        for(let i=0;i<5;i++)m.box(0,1.86+i*.663,0,.123,.325,.141,red,M.plaster)
      })
      city.prop('wall',u,z,0,.29,4.91)
    }
  }
  // Pole signs seen from the north and south carriageways.
  const x=1628,z=-104
  city.prop('wall',x,z,0,.71,16)
  m.post(x,y(x,z)-1,z,14,.48,silver,M.metal,10)
  for(const a of [-.26,Math.PI-.26])
    m.at(pose(x,y(x,z),z,a),()=>{
      storeSign(m,0,13,.44,13.43)
      m.box(0,10.36,.1,9.5,1.83,.38,blue,M.metal)
      letters(m,'P  ·  ENTRADA',[0,10.38,.331],[1,0],8.41,1.09)
    })
}
export function supermarket(world){
  const city=world.city,x=1808,z=-150
  if(city.survey){
    mediterraneoStore(world,storeSign,trolleys)
    parkingStands(world,trolleys)
    parkingGates(world)
    petrol(world,storeSign)
    return
  }
  const site=fitPlot(city,x,z,132,107,Math.PI*.5,/carrefour/i)
  const m=new LandmarkMesh()
  if(site){
    const [a,b,s,yaw]=site,h=city.land.base(...offset([a,b],0,48*s,yaw))-.14
    registerRoom(city,30,site,h,hypermarket(storeSign,trolleys))
    entrance(city,30,[x,z,Math.PI*.5],site)
    m.at(pose(a,h,b,yaw),()=>store(m))
    fitMesh(m,a,h,b,s)
    city.solid(a,b,132*s,98.46*s,yaw,12*s)
    for(let i=-6;i<=6;i++){
      const [u,v]=offset([a,b],(9.5*i+4.75)*s,52.8*s,yaw)
      if(!city.net.surface(u,v,.64))city.prop('wall',u,v,yaw,.24*s,5.5*s)
    }
    for(const d of [-1,1]){
      const [u,v]=offset([a,b],11.32*s*d,51.57*s,yaw)
      if(!city.net.surface(u,v,1.8))city.solid(u,v,3.28*s,2.83*s,yaw,1.3*s)
    }
  }
  if(city.map.source==='local'){
    carPark(city,m)
    fillingStation(city,m)
  }
  if(m.n)world.attachLandmark(x,z,m,242,1100,.34)
}
