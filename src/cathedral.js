import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU, random, offset } from './math.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh,masonry,arcadeTop } from './architecture.js'
import { registerRoom } from './rooms.js'
import { cathedralHall } from './naves.js'

const block=0xfff9f1, sandstone=0xe1be93, trim=0xf2d9b3, shade=0xb08b66,iron=0x473b32
const wall=(m,x,y,z,w,h,d,c=block)=>masonry(m,x,y,z,w,h,d,c,M.ashlar,4.52)

function pinnacle(m,x,y,z,s=1){
  m.box(x,y+.21*s,z,.54*s,.53*s,.54*s,trim,M.plaster)
  m.post(x,y+.493*s,z,.78*s,.254*s,sandstone,M.plaster,6,.086*s)
  m.ellipsoid(x,y+1.29*s,z,.145*s,.2*s,.145*s,trim,M.plaster,8,5)
}
export function castleCorner(m,x,z,r,h){
  const n=28
  const p=(j,y)=>[x+r*Math.cos(TAU*j/n),y,z+r*Math.sin(TAU*j/n)]
  for(let i=0;i<n;i++){
    const u=TAU*r/4.5/n
    m.quad(p(i+1,-1),p(i,-1),p(i,h),p(i+1,h),block,M.ashlar,[u*i,0,u*(i+1),h/4.5],null,[.7,.7,1,1])
  }
  for(const [a,w,b] of [[.5,.13,.28],[h-2.1,.11,.21],[h-1.82,.16,.12],[h-.14,.22,.33]])
    m.post(x,a,z,b,r+w,sandstone,M.plaster,n,r+w)
  m.post(x,h+.1,z,.23,r+.28,trim,M.plaster,n)
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    m.at(pose(x+(r+.04)*Math.sin(a),0,z+(r+.04)*Math.cos(a),-a),()=>{
      m.box(0,h-1.07,0,.112,.51,.061,0x423325)
      m.box(0,h-2.26,0,.16,.52,.34,shade,M.plaster)
    })
  }
}
function tower(m){
  // The four faces of the open belfry each support two suspended bells.
  wall(m,0,-1,0,11.67,20.56,11.67,0xefe9e2)
  for(const [h,w,d] of [[.9,.25,12.1],[12.35,.24,12.19],[12.71,.16,12.25],[18.79,.24,12.13],[19.17,.43,12.48],[19.6,.18,12.1],[26.66,.35,12.23],[27,.34,12.7],[27.49,.72,12.04],[27.91,.176,12.47]])
    m.box(0,h,0,d,w,d,h>19?trim:sandstone,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*TAU/4),()=>{
    for(const u of [-4.91,0,4.91]){
      wall(m,u,19.5,4.95,1.81,7,1.76)
      for(const h of [19.9,24.18,26.29])m.box(u,h,5.51,2.1,.26,1.17,trim,M.plaster)
      for(const d of [-.57,.57])m.post(u+d,20.03,5.82,4.18,.167,sandstone,M.plaster,9)
      pinnacle(m,u,27.93,5.26,u?1.35:1)
    }
    for(const u of [-2.46,2.46]){
      arcadeTop(m,u,24.17,5.84,1.57,26.57,1.74,.22,sandstone,trim)
      m.box(u,24.02,4.96,3.54,.21,.53,iron,M.metal)
      m.box(u,23.6,4.96,1.36,.74,.57,0x694e37,M.plaster)
      m.post(u,22.64,4.96,.89,.091,iron,M.metal,8)
      const bell=[[20.92,.963],[21.08,1.002],[21.18,.91],[21.25,.78],[21.53,.61],[22.38,.528],[22.71,.433],[22.87,.22],[22.92,.01]]
      m.loft(bell.map(([y,r])=>[y,r,r,u,4.96]),(i+u>0?0x666456:0x82735a),M.metal,18)
      m.post(u,21.1,4.96,.068,.994,0xa18d68,M.metal,18)
      m.post(u,20.43,4.96,.6,.077,iron,M.metal)
      m.ellipsoid(u,20.34,4.96,.182,.218,.182,iron,M.metal)
      for(let j=-2;j<=2;j++)m.box(u+j*.54,27.527,6.072,.162,.291,.11,shade,M.plaster)
    }
    for(const h of [6.8,15.77]){
      m.box(0,h,5.87,.55,1.18,.12,0x403633)
      m.box(0,h-.68,5.91,1.21,.183,.32,trim,M.plaster)
      m.box(0,h+.66,5.91,1.21,.183,.32,trim,M.plaster)
    }
  })
  m.post(0,27.8,0,3.03,.095,iron,M.metal)
  m.box(0,30.03,0,1.86,.159,.158,iron,M.metal)
}
function lancet(m,x,z){
  // Two narrow lights, mullion, trefoil and a circular opening above them.
  for(const u of [x-.462,x+.462]){
    m.box(u,10.69,z,.829,2.56,.158,0x3e4543,M.glass)
    m.tri([u-.419,11.96,z+.084],[u+.419,11.96,z+.084],[u,12.68,z+.084],0x384843,M.glass)
    for(const s of [-1,1]){
      m.post(u+s*.448,9.34,z+.124,2.62,.079,trim,M.plaster,7)
      m.tube([u+s*.448,11.91,z+.124],[u,12.66,z+.124],.08,.054,trim,M.plaster,6)
    }
    m.box(u,10.73,z+.143,.027,2.57,.037,iron,M.metal)
  }
  m.tube([x,12.92,z],[x,12.92,z+.17],.299,.299,0x353934,M.glass,12)
  m.box(x,9.28,z+.127,2.3,.24,.315,trim,M.plaster)
  for(const s of [-1,1]){
    m.tube([x+s,11.9,z+.08],[x,13.61,z+.08],.116,.114,sandstone,M.plaster,7)
    m.box(x+s,10.51,z+.08,.176,2.83,.236,sandstone,M.plaster)
  }
}
function portal(m,main){
  const w=main?11.26:9.84,h=main?19.16:15.81
  wall(m,0,-.8,0,w,h+.7,2.34)
  const base=h*.52
  m.quad([-w/2,-.08,1.19],[w/2,-.08,1.19],[w/2,h,1.19],[-w/2,h,1.19],0xffffff,M.portada)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const u=(.359+i*.08)*s*w
      m.box(u,.68,1.34,.83,1.49,.74,sandstone,M.plaster)
      m.box(u,1.47,1.34,.89,.17,.81,trim,M.plaster)
      m.post(u,1.54,1.39,base-2.12,.359,sandstone,M.plaster,14,.269)
      m.post(u,base-.59,1.39,.42,.338,trim,M.plaster,12,.493)
      m.box(u,base-.11,1.42,.97,.18,.98,sandstone,M.plaster)
      if(main){
        m.post(u,base+.29,1.35,h-base-4.58,.175,sandstone,M.plaster,12,.151)
        m.box(u,h-4.16,1.39,.51,.32,.6,trim,M.plaster)
      }
    }
    m.box(.392*w*s,base+.087,1.42,w*.238,.38,.99,trim,M.plaster)
    m.tube([w*.46*s,h-3.72,1.32],[0,h-.44,1.32],.143,.164,sandstone,M.plaster,6)
    pinnacle(m,w*.43*s,h-.01,0,1.08)
  }
  m.post(0,h-.19,0,2.2,.072,iron,M.metal)
  m.box(0,h+1.33,0,1.36,.126,.118,iron,M.metal)
}
function square(city,m,x,z,yaw){
  const r=random(516)
  if(city.survey){
    const p=(u,v,h=0)=>{
      const [a,b]=offset([x,z],u,v,yaw)
      return [a,city.land.base(a,b)-.027+h,b]
    }
    // Las losas quedan sobre la rasante: se pisa a su altura.
    city.addStep(...offset([x,z],.09,-37.26,yaw),49,34.1,yaw,0,(u,v)=>
      city.land.base(...offset([x,z],.09+u,v-37.26,yaw))-.027)
    for(let i=0;i<16;i++)for(let j=0;j<12;j++){
      const u=-24.41+i*3.06,v=-54.31+j*2.841
      const color=tint(0xfffbef,.953+.047*r())
      m.quad(p(u,v+2.848),p(u+3.066,v+2.848),p(u+3.066,v),p(u,v),color,M.marble,[0,0,1.15,1])
      m.quad(p(u,v+.035,.004),p(u+3.06,v+.035,.004),p(u+3.06,v,.004),p(u,v,.004),0xb5aa9a,M.plaster)
      m.quad(p(u,v+2.841,.004),p(u+.034,v+2.841,.004),p(u+.034,v,.004),p(u,v,.004),0xbdb6a8,M.plaster)
    }
  }else if(city.map.source==='local'){
    const p=(u,v,dy=0)=>[x+u,city.land.base(x+u,z+v)-.028+dy,z+v]
    for(let i=0;i<18;i++)for(let j=0;j<12;j++){
      const u=-36+i*4,v=-57+j*3
      m.quad(p(u,v+3),p(u+4,v+3),p(u+4,v),p(u,v),tint(0xfffefa,.948+.052*r()),M.marble,[0,0,1.3,1])
      m.quad(p(u,v+.033,.004),p(u+4,v+.033,.004),p(u+4,v,.004),p(u,v,.004),0xbeb9ac,M.plaster)
      m.quad(p(u,v+3,.004),p(u+.033,v+3,.004),p(u+.033,v,.004),p(u,v,.004),0xbfb8ab,M.plaster)
    }
  }
  for(const s of [-1,1])for(const u of [5.63,12.9,20.17])for(const row of [-26,-33.5,-39,-51]){
    const target=offset([x,z],s*u,row,yaw)
    for(const delta of [0,-1.7,1.7,-3.3,3.3]){
      const [a,b]=offset(target,0,delta,yaw)
      if(city.net.surface(a,b,.64) || city.buildingAt(a,b,.61) || city.objectAt(a,b,1.15))continue
      const h=17.88+r()*2.75
      city.prop('palm',a,b,0,.235,h)
      m.post(a,city.land.base(a,b)-.119,b,.109,.8,0x645346,M.metal,16)
      break
    }
  }
  for(const u of [-25,-8.6,8.6,25])for(const v of [-30,-53]){
    const site=city.site(...offset([x,z],u,v,yaw),.62,.62,0,4)
    if(site && !city.objectAt(...site,.75))city.prop('lamp',...site,0,.097,4.84)
  }
}
export function cathedral(world){
  const m=new LandmarkMesh(), c=world.city,site=c.survey?[-300.67,196.61,1,.331]:fitPlot(c,-299,192,76,45,0,/catedral|encarnaci[oó]n/i)
  if(!site)return
  const [x,z,scale,yaw]=site
  entrance(c,3,[-299,192,0],site)
  const point=(u,v)=>offset([x,z],u*scale,v*scale,yaw)
  if(c.survey)Object.assign(c.entrances.get(3),{access:point(0,-49.44),face:point(0,-17.67),pitch:-.221,carAccess:[-301.24,109.294]})
  const y=c.land.base(...point(0,-13))-.27
  registerRoom(c,3,site,y,cathedralHall)
  const obstacle=(u,v,w,d,h)=>c.solid(...point(u,v),w*scale,d*scale,yaw,h*scale)
  obstacle(-2,0,59,30,17)
  obstacle(0,-15.86,11.44,4.6,19.5)
  obstacle(-29.53,-14.5,11.83,11.93,28.16)
  obstacle(-32.8,0,5.01,10.22,15.78)
  obstacle(1,17,53,5,11)
  const corners=[[-30,15.26,4.41,16.3],[27,14.06,5.26,17.48],[27.5,-12.84,4.92,16.85],[29.34,0,7.44,17.17]]
  for(const [u,v,r,h] of corners)c.prop('wall',...point(u,v),0,r*scale,h*scale)
  obstacle(36.28,0,1.52,6.12,17.17)
  m.at(pose(x,y,z,yaw),()=>{
    wall(m,-2,-1,0,59,17.73,29.8)
    wall(m,1,-1,17,53,12.8,5.1)
    for(const s of [-1,1]){
      const b=s*14.92
      for(const h of [1.01,14.69,16.53])m.box(-2,h,b,59,.25,.42,sandstone,M.plaster)
      m.box(-2,16.72,b,59,.22,.71,trim,M.plaster)
      for(const u of [-20.17,-12.9,-5.63,5.63,12.9,20.17]){
        wall(m,u,-.7,s*15.54,1.72,17.81,2.13)
        m.box(u,17.15,s*15.54,2.04,.36,2.46,trim,M.plaster)
        m.box(u,14.62,s*15.54,2.03,.22,2.46,sandstone,M.plaster)
        obstacle(u,s*15.54,1.76,2.1,17.1)
      }
    }
    m.at(pose(0,0,0,Math.PI),()=>{
      for(const u of [-23.8,-16.53,-9.265,9.265,16.53])lancet(m,u,14.97)
      for(let j=-14;j<=14;j++)if(Math.abs(j)>3)m.box(j*1.72,15.71,14.992,.125,.571,.135,iron)
    })
    for (const [u,v,r,h] of corners)castleCorner(m,u,v,r,h)
    m.at(pose(0,0,-16,Math.PI),()=>portal(m,true))
    m.at(pose(-32.5,0,0,Math.PI*.5),()=>portal(m,false))
    m.at(pose(-29.53,0,-14.5,0),()=>tower(m))
    // East end of the chapel facing Calle del Cubo.
    m.at(pose(36.36,0,0,-Math.PI*.5),()=>{
      wall(m,0,-.8,0,6.18,17.85,1.41)
      m.box(0,16.76,.73,6.45,.38,.77,trim,M.plaster)
      m.quad([-1.61,4.74,.746],[1.61,4.74,.746],[1.61,7.96,.746],[-1.61,7.96,.746],0xffffff,M.sol)
      lancet(m,0,.72)
    })
  })
  fitMesh(m,x,y,z,scale)
  square(c,m,x,z,yaw)
  world.attachLandmark(x,z,m,97,1700,.72)
}
