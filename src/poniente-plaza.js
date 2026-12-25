import { LandmarkMesh } from './landmark-mesh.js'
import { M } from './mesh.js'
import { clamp, offset, pose, random } from './math.js'
import { agave } from './nature.js'
import { paving, ribbon, surface } from './suelo.js'
import { plant } from './landscape.js'
import { vistaBarrio } from './vistas-barrio.js'

const origin=[-1234,271],yaw=.14
const p=(x,z)=>offset(origin,x,z,yaw)
const stone=0xd4bfa2,cap=0xf0dfc8,bronze=0x5d584d,sea=0x386975
const axis=3.12,width=7.84,head=1.84,end=15.91

// Los arranques de los tres tramos siguen el cambio de pendiente de la
// ladera. Se deja el último rellano antes del carril bici de la carretera.
function tramos({city,m},top){
  const bottom=city.land.base(...p(axis,end))-.008
  const rise=(top-bottom)/34
  let y=top,z=head
  const tread=(depth,step)=>{
    const v=z+depth/2
    m.box(axis,y-.607,v,width,1.21,depth,stone,M.ashlar)
    m.floor(axis,y,v,width,depth,cap,M.paving,[0,z/2.5,width/2.5,(z+depth)/2.5])
    if(step)m.box(axis,y-.045,z+depth-.012,width+.013,.071,.056,0xc0ad94,M.marble)
    city.addStep(...p(axis,v),width,depth+.0002,yaw,y)
    z+=depth
    if(step)y-=rise
  }
  const rail=(x,z0,y0,z1,y1)=>{
    const n=Math.ceil((z1-z0)/1.07)
    for(let i=0;i<n;i++){
      const t=i/n,h=y0+t*(y1-y0)
      m.post(x,h-.14,z0+t*(z1-z0),1.221,.047,bronze,M.metal,6)
    }
    for(const h of [.481,1.072]){
      const r=h<1?.022:.054
      m.tube([x,y0+h,z0],[x,y1+h,z1],r,r,bronze,M.metal,8,false)
    }
  }
  for(const [steps,until,landing] of [[10,6.59,1.03],[11,11.35,.87],[13,end,0]]){
    const from=z,h=y,d=(until-z)/steps
    for(let i=0;i<steps;i++)tread(d,true)
    for(const s of [-1,1]){
      const x=axis+s*(width*.5-.076)
      rail(x,from,h,z,y)
      if(landing)rail(x,z,y,z+landing,y)
      else m.post(x,y-.154,z,1.23,.047,bronze,M.metal,6)
    }
    if(landing)tread(landing,false)
  }
  tread(.147,false)
  for(const s of [-1,1])city.solid(...p(axis+s*(width*.5-.076),(head+end)/2),.118,end-head,yaw,2.14)
}

function farola({m,city,h},x,z){
  const y=h(x,z),tip=z-.727
  if(city.collision(...p(x,z),.651))return
  city.prop('wall',...p(x,z),yaw,.151,4.478)
  m.tube([x,y-.116,z],[x,y+4.087,tip],.108,.06,0x69767a,M.metal,10)
  m.post(x,y+3.99,tip,.447,.124,0x7d898a,M.metal,15,.468)
  m.post(x,y+4.419,tip,.072,.46,0xffefcf,M.lamp,15,.488)
  m.post(x,y+4.49,tip,.073,.496,0xcac9b8,M.metal,15)
  city.fixture(p(x,tip),y+4.427,.683)
}

function arriate({m,city,h},x,z,tree){
  const y=h(x,z),r=.819
  const o=plant(city,...p(x,z),'tree',tree)
  if(!o)return
  o.copa='redonda'
  o.y=y-.042
  m.post(x,y-.387,z,.384,r,0x9f907d,M.marble,8)
  m.post(x,y-.005,z,.028,r,bronze,M.metal,8)
  m.post(x,y+.018,z,.018,r-.103,0x997c61,M.dirt,8)
  for(let i=0;i<10;i++){
    const t=i*Math.PI/5
    m.ellipsoid(x+.589*Math.sin(t),y+.138,z+.589*Math.cos(t),.189,.096,.173,
      i%3?0x7f9247:0x9ba962,M.grass,6,3)
  }
}

// Terraza abierta por los dos extremos. La barandilla se interrumpe
// en la entrada a la escalera y la acera de Corbeta queda a su cota.
function mirador({city,m,h},l,r){
  const v=head-.152,w=r-l,x=(l+r)/2,y=h(x,v)
  if(!city.site(...p(x,v),w,.388,yaw,0))return
  city.solid(...p(x,v),w,.412,yaw,1.79)
  m.box(x,y-.603,v,w,2.077,.387,stone,M.ashlar)
  m.box(x,y+.472,v,w+.051,.129,.444,cap,M.marble)
  m.box(x,y+.972,v,w,.071,.092,bronze,M.metal)
  const n=Math.ceil(w/1.49)
  for(let i=0;i<=n;i++)m.post(l+.071+i*(w-.142)/n,y+.518,v,.467,.039,bronze,M.metal,6)
  const rng=random(4631)
  for(let i=0;i<n;i++){
    const u=l+(i+.5)*w/n,t=v+.964+rng()*.182
    const floor=city.land.triangleHeight(...p(u,t))-.134
    if(city.collision(...p(u,t),.67) || city.net.surface(...p(u,t),.73))continue
    agave(m,u,floor,t,.469+rng()*.308,rng,true)
  }
}

export function* plazaSanRoque(world){
  const {city}=world
  const m=new LandmarkMesh()
  const top=city.land.base(...p(axis,-.24))+.209
  const h=(x,z)=>{
    const ground=city.land.triangleHeight(...p(x,z))-.049
    const weight=clamp((z+4.71)/4.43,0,1)*clamp((16.43-Math.abs(x-axis))/7.06,0,1)
    return Math.max(ground,ground+(top-ground)*weight)
  }
  const site={city,m,p,h,on:(x,z,d)=>[x,h(x,z)+d,z],y:0,a:yaw}
  const outline=[[-19.02,-4.966],[-1.765,-7.171],[-1.767,-10.726],[16.873,-10.612],
    [16.897,-4.089],[19.736,-3.874],[19.636,head],[-19.014,head]]
  m.at(pose(origin[0],0,origin[1],yaw),()=>{
    paving(site,outline,0xede2d1,M.paving,0,3.985,[],1.418)
    surface(site,outline,0)
    for(const z of [-3.764,-3.417,.785]){
      ribbon(site,[[-18.94,z],[19.491,z]],z===-3.417?.077:.154,z===.785?sea:0xa89784,M.marble,.024)
    }
    for(let i=-4;i<=4;i++)ribbon(site,[[4*i,.762],[4*i,-3.721]],.095,0xb7a58d,M.marble,.014)
    tramos(site,top)
  })
  yield
  m.at(pose(origin[0],0,origin[1],yaw),()=>{
    mirador(site,-12.56,axis-width/2-.151)
    mirador(site,axis+width/2+.151,16.566)
    for(const [u,v,h] of [[-15.612,-2.945,4.37],[-2.702,-5.731,4.21],[10.732,-3.142,4.08],[17.468,-1.052,4.37]])
      arriate(site,u,v,h)
    for(const u of [-12.391,-1.593,7.898,15.913])farola(site,u,.234)
  })
  world.attachLandmark(...origin,m,37,335,.17)
  vistaBarrio(city,'Pescadería',{key:'Escalinata',description:'Escalinata de San Roque',
    access:p(axis-1.09,end-.137),face:p(8.436,-4.21),pitch:-.373})
}
