import { M, Mesh, tint } from './mesh.js'
import { mul, pose, smooth, TAU } from './math.js'
import { pigeon } from './bandadas.js'

const ecru=0xf5f2e5,black=0x202633,slate=0x424e60
const plumage=[
  [0x9ca5b5,0x646e81,0x344452,0x236260],
  [0x515563,0x343543,0x313442,0x63445c],
  [0xe3ded3,0xba9d85,0x80594b,0x704540],
  [ecru,0xaab5bd,ecru,ecru]
]

// Tronco, cuello y dos tramos por ala. Las posiciones de las muñecas se
// obtienen de la rotación del brazo para no despegar las plumas primarias.
function bird(renderer,index){
  const gull=index===3,[breast,back,head,neck]=plumage[index]
  const body=new Mesh(),face=new Mesh(),legs=new Mesh(),shade=new Mesh()
  const w=gull?.34:.156,d=gull?.305:.154,r=gull?.096:.069
  const bill=gull?0xe9a52a:0x382d33
  body.ellipsoid(0,0,0,r,r*1.216,d,breast,M.cloth,9,6)
  body.ellipsoid(0,r*.36,d*.421,r*.813,r*.806,d*.934,back,M.cloth,9,5)
  for(const s of [-1,1]){
    body.ellipsoid(r*.678*s,0,d*.314,r*.447,r*.902,d*.876,back,M.cloth,8,5)
    for(let i=0;i<2;i++){
      const z=d*(.418+i*.237)
      body.quad([s*r*1.116,-.032,z],[s*r*1.121,-.032,z+.022],
        [s*r*.893,.046,z+.041],[s*r*.884,.046,z+.016],gull?ecru:black)
    }
  }
  for(let j=-3;j<=3;j++){
    const u=j*r*.293,z=d*(1.576-.028*j*j)
    body.quad([u*.33,.017,d*.66],[u*.33+.017,.019,d*.66],[u+.023,.025,z],[u,.023,z],gull?ecru:slate,M.cloth)
  }
  const h=gull?.073:.109,z=gull?-.172:-.056
  face.tube([0,0,0],[0,h,z],.057,.042,neck,M.cloth,9,false)
  face.ellipsoid(0,h,z,gull?.062:.046,gull?.065:.049,gull?.085:.053,head,M.cloth,10,7)
  const tip=gull?-.153:-.087
  face.tube([0,h-.008,z-.028],[0,h-.023,z+tip],.021,.003,bill,M.plaster,6)
  face.ellipsoid(0,h+.002,z-.047,.013,.011,.014,gull?0xffbe40:0xd9cbb9,M.plaster,6,4)
  for(const s of [-1,1]){
    const x=(gull?.059:.044)*s
    face.ellipsoid(x,h+.007,z-.016,.005,.01,.01,0xe68c36,M.plaster,6,4)
    face.ellipsoid(x*1.07,h+.008,z-.017,.004,.006,.006,black,M.glass,6,4)
    if(!gull){
      const f=s*.031
      for(const [a,b] of [[[f,.089,-.014],[f,.048,.019]],[[f,.048,.019],[f,.008,-.007]],
        [[f,.008,-.007],[f+.021,.003,-.052]],[[f,.008,-.007],[f-.021,.003,-.042]],
        [[f,.008,-.007],[f,.003,.022]]])legs.tube(a,b,.006,.004,0xaa5948,M.plaster,4,false)
    }
  }
  shade.shade(0,.009,0,.383,.495,.66)
  const wings=[]
  for(const s of [-1,1]){
    const arm=new Mesh(),hand=new Mesh()
    const c=gull?0xbfc6ce:back
    arm.quad([0,.007,0],[s*w,0,-.071],[s*w,0,.079],[0,0,.152],c,M.cloth)
    for(let j=0;j<7;j++){
      const u=j/7,v=(j+1)/7
      arm.quad([w*u*s,0,.117-u*.071],[w*v*s,0,.117-v*.071],
        [w*v*s,-.013,.191-v*.07],[w*u*s,-.013,.196-u*.07],gull?ecru:slate,M.cloth)
    }
    const point=(u,k)=>{
      const x=w*(1-u*u*.867)
      return [s*x*k,-w*.16*k*k,-.067+u*.181+k*w*.341]
    }
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8
      hand.quad(point(a,0),point(b,0),point(b,.63),point(a,.63),tint(c,1-.029*j),M.cloth)
      hand.quad(point(a,.63),point(b,.63),point(b,.94),point(a,1),black,M.cloth)
      if(gull && j<4)hand.tri(point(a,.918),point(b,.949),point(a,1),ecru,M.cloth)
    }
    wings.push({s,arm:renderer.upload(arm),hand:renderer.upload(hand)})
  }
  return {body:renderer.upload(body),head:renderer.upload(face),wings,w,d,r,legs:gull?null:renderer.upload(legs),
    shade:gull?null:renderer.upload(shade)}
}
export function disposeBirds(world){
  for(const b of world.birds||[]){
    if(!b)continue
    for(const mesh of [b.body,b.head,b.legs,b.shade])if(mesh)world.renderer.free(mesh)
    for(const w of b.wings){world.renderer.free(w.arm);world.renderer.free(w.hand)}
  }
}

function draw(world,items,index,flight,t){
  const gull=index===3,{x,y,z,open,pitch,bank,beat,peck,yaw}=flight
  const birds=world.birds??=[]
  const b=birds[index]??=bird(world.renderer,index)
  const root=pose(x,y+(gull?0:.128),z,yaw,pitch-.089*peck,bank)
  const part=(mesh,model)=>items.push({mesh,model,cast:!gull})
  part(b.body,root)
  const gaze=.616*Math.sin(1.74*t)*Math.sin(3.83*t)*(1-open)
  const stretch=gull?-.193:-.638
  part(b.head,mul(root,pose(0,.023,-b.d*.486,gaze,-1.378*peck+stretch*open,-bank*.83)))
  if(!gull){
    const base=mul(root,pose(0,-.039,-.014,0,-1.39*open))
    part(b.legs,mul(base,pose(0,-.089,.014)))
    if(open<.14)items.push({mesh:b.shade,model:pose(x,y,z,yaw),blend:true})
  }
  if(open<=0)return
  const power=gull?flight.power:1-.63*flight.lift*smooth(-.2,.72,Math.sin(3.15*t))
  const stroke=.147+Math.sin(beat)*power*.981
  const flex=(gull?-.263:-.182)+power*(.498*Math.sin(beat-.91)-.427*Math.sin(beat))
  for(const {s,arm,hand} of b.wings){
    const fold=1-open
    const base=mul(root,pose(b.r*.62*s,.019,-b.d*.359,s*1.393*fold,.29*fold,s*(stroke*open+.195*fold)))
    part(arm,base)
    part(hand,mul(base,pose(s*b.w,0,0,s*.447*(1-open),0,s*flex)))
  }
}

// Altura sobre el mar y radio de giro. El primer grupo sobrevuela el
// tablero del Cable Inglés. Los demás bordean la playa y las dársenas.
const coast=[
  [-34,1037,22.58,23],[-257,1232,13,51],[-544,885,24,76],[-1620,598,17,51],
  [-2522,1402,26,34],[-2462,1311,67,23],[138,953,11,45],[592,1143,19,31],[955,1408,11,46],
  [1211,1625,8,42],[1450,1794,10,37],[1690,1990,9,52],[2094,2374,8,68],
  [2360,2574,9,43],[5401,1458,9,58],[5977,1232,10,63],[6740,920,12,56],
  [6992,637,10,34],[7130,629,9,47]
]
export function drawBirds(world,items,{eye,time=0,hour=15,flights}){
  if(hour<6.57 || hour>21.13)return
  const [x,y,z]=eye
  for(const g of world.city.flocks.scan(x-39,z-39,x+39,z+39)){
    if((g.x-x)**2+(g.z-z)**2+(g.y-y)**2>39**2)continue
    for(const b of g.birds)draw(world,items,b.color,pigeon(b,g,flights?.get(g),time),time+b.seed)
  }
  for(const [u,v,h,r] of coast){
    if((u-x)**2+(v-z)**2+(h-y)**2>(r+167)**2)continue
    for(let i=0;i<4;i++){
      const t=time+i*4.672,a=-TAU/4+t*(6.47+i*.92)/r,radius=r-2.67*i
      const x=u+Math.cos(a)*radius,z=v+Math.sin(a)*radius
      const lift=.82*Math.sin(t*.72)+1.4*Math.cos(a*2)
      const power=.839*smooth(-.61,.64,Math.cos(.933*t))
      draw(world,items,3,{x,y:h+i*.535+lift,z,yaw:a+Math.PI,bank:-.343+.13*Math.cos(a),
        pitch:.067*Math.cos(.72*t),peck:0,open:1,beat:18.613*t,power},t)
    }
  }
}
