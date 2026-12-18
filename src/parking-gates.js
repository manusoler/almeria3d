import { M, Mesh } from './mesh.js'
import { clamp, offset, pose, smooth } from './math.js'
import { letters } from './lettering.js'

// The axes of the eight aisles at the west side of Carrefour. The mapped
// give-way points mark where vehicles queue, just inside the boundary.
const crossings=[
  [1664.70,-122.27],[1665.24,-137.06],[1666.50,-151.59],[1667.21,-166.29],
  [1668.17,-181.57],[1668.82,-195.94],[1669.59,-210.98],[1670.86,-224.36]
]
const a=Math.PI/2+.0493,dx=Math.sin(a),dz=-Math.cos(a)
const yellow=0xf5b324,red=0xc62930,white=0xfaf8eb,black=0x242a34

function pedestal(m,left,index){
  const u=left?-2.497:2.497,v=left?.034:-.561
  m.box(u,-.064,-.917,.83,.393,2.482,0xb1ada4,M.tile)
  m.post(u,-.238,.323,.37,.413,0xb1ada4,M.tile,11)
  for(const s of [-1,1])m.box(u+s*.39,.124,-.94,.075,.062,2.494,0xecc156,M.stripe)
  m.box(u,.606,v,.362,.966,.349,yellow,M.metal)
  m.box(u,1.089,v,.381,.081,.361,0xffd268,M.metal)
  m.box(u,.189,v,.39,.148,.367,black,M.rubber)
  for(const b of [-1,1]){
    m.box(u,.79,v+b*.176,.25,.175,.04,black,M.metal)
    for(const j of [0,1,2])m.box(u,.849-.045*j,v+b*.2,.184,.018,.012,0x535b62,M.metal)
    m.box(u,.565,v+b*.176,.197,.082,.041,white,M.plaster)
    letters(m,String(index),[u,.561,v+.199*b],[b,0],.125,.073,black)
  }
  if(left){
    m.tube([u,.913,v],[u,.913,.297],.09,.089,black,M.metal,12)
    m.post(u,.13,-1.47,1.27,.063,0x797d80,M.chrome,9)
    m.box(u,1.18,-1.47,.286,.413,.304,0x36383a,M.metal)
    m.box(u,1.211,-1.637,.241,.273,.061,0x0f232a,M.glass)
    m.box(u,1.416,-1.546,.312,.058,.481,yellow,M.metal)
    m.tube([u,1.251,-1.677],[u,1.251,-1.691],.071,.068,0x677278,M.metal,12)
    m.tube([u,1.251,-1.697],[u,1.251,-1.71],.051,.045,0x222936,M.glass,12)
    for(const side of [-.046,.046])m.box(u+side,1.143,-1.692,.048,.026,.018,0xf5dbc8,M.lamp)
  }else{
    m.post(u,.116,-1.568,2.84,.045,0x686b6d,M.metal,8)
    m.box(u,2.718,-1.568,.722,.714,.086,0x154886,M.metal)
    m.box(u,2.126,-1.564,.812,.315,.095,white,M.metal)
    for(const side of [-1,1]){
      letters(m,'P',[u,2.718,-1.568+side*.051],[side,0],.499,.584,white)
      letters(m,side===1?'ENTRADA':'SALIDA',[u,2.119,-1.564+side*.058],[side,0],.723,.157,black)
    }
  }
}

function boom(){
  const m=new Mesh(960)
  m.box(2.353,0,0,4.811,.146,.11,white,M.metal)
  m.box(2.353,-.084,0,4.812,.033,.091,black,M.rubber)
  m.box(2.353,.081,0,4.81,.018,.061,0xefdedd,M.lamp)
  for(let i=0;i<8;i++)m.box(.37+i*.581,0,0,.247,.147,.117,red,M.metal)
  m.box(.062,0,0,.347,.223,.181,red,M.metal)
  m.tube([0,0,.091],[0,0,.132],.078,.075,0xb9b6b2,M.metal,10)
  m.box(4.761,0,0,.056,.166,.133,red,M.rubber)
  return m
}

export function parkingGates(world){
  const {city}=world,m=new Mesh(10672)
  const controls=[]
  for(const [i,[x,z]] of crossings.entries()){
    const y=city.land.base(x,z)
    const p=offset([x,z],-2.497,.223,a)
    if([p,offset([x,z],2.497,0,a)].some(q=>city.net.surface(...q,.138,true) || city.collision(...q,.24)))continue
    for(const s of [-1,1]){
      const c=offset([x,z],s*2.497,-.782,a)
      city.solid(...c,.473,2.021,a,s<0?1.49:2.95)
    }
    m.at(pose(x,y,z,a),()=>{
      pedestal(m,true,i+1)
      pedestal(m,false,i+1)
      m.floor(0,.039,-1.961,3.319,.144,0xf8f8e9,M.stripe)
    })
    controls.push({x,z,pivot:[p[0],y+.913,p[1]],height:0,hold:0})
  }
  world.attachLandmark(1668,-173,m,57,243,.041)
  world.boom=world.renderer.upload(boom())
  city.barriers=controls
}

export function venueGate(world,x,z,turn){
  const {city}=world,y=city.land.base(x,z),m=new Mesh()
  const p=offset([x,z],-2.497,.223,turn)
  for(const s of [-1,1])city.solid(...offset([x,z],s*2.497,-.782,turn),.473,2.021,turn,s<0?1.49:2.95)
  m.at(pose(x,y,z,turn),()=>{
    pedestal(m,true,1)
    pedestal(m,false,1)
    m.floor(0,.039,3.682,3.62,.224,0xf5f1e4,M.stripe)
  })
  world.attachLandmark(x,z,m,6,309,.041)
  if(!world.boom)world.boom=world.renderer.upload(boom())
  city.venueGate={x,z,pivot:[p[0],y+.913,p[1]],height:0,hold:0,turn,dx:Math.sin(turn),dz:-Math.cos(turn)}
}

function nearGate(g,v){
  if(!v)return false
  const x=v.x-g.x,z=v.z-g.z
  const speed=Math.min(40,Math.abs(v.speed||0))
  // Approach only along this aisle. A car on the outside lane should not
  // open the whole row. Look ahead further at speed to avoid clipping.
  const range=7.8+speed*.79
  const u=g.dx??dx,t=g.dz??dz
  return Math.abs(x*u+z*t)<range && Math.abs(z*u-x*t)<3.47
}

export function advanceGates(sim,dt){
  const p=sim.player
  const active=sim.traffic?.enabled && sim.traffic.cars
  const update=g=>{
    if(Math.abs(p.x-g.x)>190 || Math.abs(p.z-g.z)>190){g.hold=g.height=0;return}
    if(nearGate(g,p) || nearGate(g,sim.car) || active && active.some(v=>nearGate(g,v)))g.hold=1.67
    else g.hold=Math.max(0,g.hold-dt)
    g.height=clamp(g.height+dt*(g.hold?1.58:-.88),0,1)
  }
  if(sim.city.venueGate)update(sim.city.venueGate)
  if(sim.city.barriers)for(const g of sim.city.barriers)update(g)
}

export function drawGates(world,items,{eye}){
  const draw=g=>{
    if(Math.abs(eye[0]-g.x)>173 || Math.abs(eye[2]-g.z)>201)return
    const lift=smooth(0,1,g.height)*1.482
    items.push({mesh:world.boom,model:pose(...g.pivot,g.turn??a,0,lift),cast:true})
  }
  if(world.city.venueGate)draw(world.city.venueGate)
  if(world.city.barriers)for(const g of world.city.barriers)draw(g)
}
