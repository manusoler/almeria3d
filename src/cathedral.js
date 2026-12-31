import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU, random, offset } from './math.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh,masonry } from './architecture.js'
import { aEscala } from './fincas.js'
import { agujasCatedral, torreCatedral } from './catedral-torre.js'
import { calleCubo, solLocal } from './catedral-cubo.js'
import { lienzoNorte } from './catedral-norte.js'
import { plazaCatedral } from './catedral-plaza.js'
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
function perdones(m){
  const w=9.84,h=15.81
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
    }
    m.box(.392*w*s,base+.087,1.42,w*.238,.38,.99,trim,M.plaster)
    m.tube([w*.46*s,h-3.72,1.32],[0,h-.44,1.32],.143,.164,sandstone,M.plaster,6)
    pinnacle(m,w*.43*s,h-.01,0,1.08)
  }
  m.post(0,h-.19,0,2.2,.072,iron,M.metal)
  m.box(0,h+1.33,0,1.36,.126,.118,iron,M.metal)
}
function plazaLocal(city,m,x,z,yaw){
  const r=random(516)
  if(city.map.source==='local'){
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

// La sala conserva su sistema local para poder retomar una partida
// dentro. En la cartografía incluida la puerta exterior se abre entre
// los dos contrafuertes medidos, nueve metros al este del eje antiguo.
export function* cathedral(world){
  const c=world.city,real=c.survey
  const site=real?[-300.67,196.61,1,.331]:fitPlot(c,-299,192,76,45,0,/catedral|encarnaci[oó]n/i)
  if(!site)return
  const [x,z,scale,yaw]=site,eje=real?9.17:0
  entrance(c,3,[-299,192,0],site)
  const point=(u,v)=>offset([x,z],u*scale,v*scale,yaw)
  const y=c.land.base(...point(0,-13))-.27
  if(real)Object.assign(c.entrances.get(3),{
    p:point(eje,-42.967),access:point(eje,-53.934),face:point(eje,-16.338),pitch:-.214,
    carAccess:[-301.24,109.294],roadside:[...point(eje,-15.571),-.074]
  })
  registerRoom(c,3,site,y,real?{...cathedralHall,doors:[[eje,-19.86,4.41]]}:cathedralHall)
  const bloque=(u,v,w,d,h,turn=0)=>c.solid(...point(u,v),w*scale,d*scale,yaw+turn,h*scale)
  const muro=(u,v,r,h)=>c.prop('wall',...point(u,v),0,r*scale,h*scale)
  const ilumina=(u,v,h,f)=>c.fixture(point(u,v),y+h*scale,f)
  // También en el plano aproximado la cara del reloj debe sobresalir
  // de la cornisa norte y verse desde la plaza, por debajo de la cubierta.
  const [tx,tz,t]=real?[-32.658,-21.668,1]:[-29.53,-18.7,.811]
  bloque(-2,0,59,30,19.1)
  bloque(tx,tz,14.856*t,14.856*t,28.16*t)
  bloque(-32.8,0,5.01,10.22,15.78)
  bloque(1,17,53,5,11)
  const m=new LandmarkMesh(),origen=pose(x,y,z,yaw)
  m.at(origen,()=>{
    wall(m,-2,-1.7,0,59,20.78,29.8)
    wall(m,1,-1.7,17,53,13.5,5.1)
    for(const h of [1.01,14.69,18.79])m.box(-2,h,14.92,59,.25,.42,sandstone,M.plaster)
    for(const u of [-20.17,-12.9,-5.63,5.63,12.9,20.17]){
      wall(m,u,-.7,15.54,1.72,17.81,2.13)
      m.box(u,17.15,15.54,2.04,.36,2.46,trim,M.plaster)
      m.box(u,14.62,15.54,2.03,.22,2.46,sandstone,M.plaster)
      bloque(u,15.54,1.76,2.1,17.1)
    }
    for(const [u,v,r,h] of [[-30,15.26,4.41,16.3],...real?[]:
      [[27,14.06,5.26,17.48],[27.5,-12.84,4.92,16.85],[29.34,0,7.44,17.17]]]){
      muro(u,v,r,h)
      castleCorner(m,u,v,r,h)
    }
    m.at(pose(-32.5,0,0,Math.PI*.5),()=>perdones(m))
    lienzoNorte(m,bloque,eje,real)
  })
  yield
  m.at(origen,()=>{
    aEscala(m,tx,0,tz,t,()=>torreCatedral(m))
    if(real)calleCubo({m,bloque,muro,ilumina})
    else{
      bloque(36.28,0,1.52,6.12,17.17)
      solLocal(m)
    }
  })
  const reloj=agujasCatedral(world,point(tx,tz),y,yaw,scale*t)
  const centro=point(eje,-40.2)
  c.nochevieja={reloj:{...reloj,lateral:real?-5:5},centro,giro:yaw,ancho:(real?30:35)*scale,fondo:19*scale,
    name:'Plaza de la Catedral',p:centro,access:centro,face:[reloj.x,reloj.z],pitch:-.414,
    carAccess:c.entrances.get(3)?.carAccess}
  fitMesh(m,x,y,z,scale)
  if(!real)plazaLocal(c,m,x,z,yaw)
  world.attachLandmark(x,z,m,97,1700,.72)
  yield
  if(real)yield* plazaCatedral(world,site,eje)
}
