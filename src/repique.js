import { mul, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

// Las dos voces comparten la secuencia. El intervalo es el tiempo entre
// extremos opuestos del balanceo, en segundos de simulación.
export const pealPeriod=72
const voices=[
  {offset:1.72,interval:1.069,beats:10,hz:314,r:.596},
  {offset:3.296,interval:.875,beats:12,hz:418,r:.449}
]
const pivot=.33,drop=.782,clapper=.098
export function bellPose(i,time){
  const {offset,interval,beats,r}=voices[i]
  const t=time%pealPeriod-offset,n=t/interval
  const strength=smooth(-1.41,0,n)*(1-smooth(beats-1,beats+1.6,n))
  const phase=n*Math.PI,tilt=.734*strength*Math.cos(phase+.471)
  // El centro de la bola recorre un arco alrededor del enganche. Al
  // golpear, la esfera toca el interior del labio y cambia de lado.
  const limit=Math.asin((r-.078-clapper)/drop)
  const angle=limit*strength*(1-2*Math.abs(n-2*Math.round(n/2)))
  return {tilt,angle}
}

function bronze(r){
  const m=new Mesh(512),wood=0x875033,iron=0x383b38
  m.box(0,.086,0,1.551,.292,.331,wood,M.iroko)
  m.box(0,.315,0,.81,.19,.28,wood,M.iroko)
  m.box(0,.453,0,.581,.112,.23,wood,M.iroko)
  for(const x of [-.274,.274])m.box(x,.143,0,.054,.626,.36,iron,M.metal)
  const lip=pivot+Math.sqrt(drop*drop-(r-.078-clapper)**2)
  const rim=0xd4a35a
  m.loft([[-lip-.074,r,r],[-lip,r-.008,r-.008],[-lip+.128,r*.783,r*.783],
    [-.399,r*.589,r*.589],[-.256,r*.555,r*.555],[-.151,.14,.14]],0xab803e,M.metal,24)
  m.loft([[-lip-.074,r-.042,r-.042],[-lip,r-.078,r-.078],[-.335,r*.428,r*.428]],0x68401e,M.metal,20)
  const edge=(j,r,y)=>[Math.cos(j*TAU/24)*r,y,Math.sin(j*TAU/24)*r]
  for(let i=0;i<24;i++)m.quad(edge(i,r,-lip-.074),edge(i+1,r,-lip-.074),
    edge(i+1,r-.042,-lip-.074),edge(i,r-.042,-lip-.074),rim,M.metal)
  m.post(0,-.343,0,.028,r*.606,rim,M.metal,24)
  m.post(0,-.211,0,.143,.121,iron,M.metal,12)
  return m
}

export function hangBells(world,positions){
  const tongue=new Mesh(128)
  tongue.post(0,-drop-.201,0,drop+.221,.034,0x423e37,M.metal,7)
  tongue.ellipsoid(0,-drop,0,clapper,clapper,clapper,0x554539,M.metal,10,6)
  const [u,,v]=positions[0]
  world.city.bells={x:u,z:v}
  const clappers=positions.map(([x,y,z,yaw],i)=>{
    const body=t=>pose(x,y,z,yaw,bellPose(i,t).tilt)
    world.movingPart(bronze(voices[i].r),x,z,255,body)
    return t=>mul(body(t),pose(0,-pivot,0,0,bellPose(i,t).angle))
  })
  world.movingPart(tongue,u,v,255,...clappers)
}

// Reproduce solo los golpes atravesados desde el último fotograma.
// Teletransportarse o recuperar la partida no debe disparar el repique entero.
export function chimes(sound,sim,last){
  const {time,player,city}=sim
  if(!city?.bells || sim.room || !(time>last) || time-last>.51)return
  const d=Math.hypot(player.x-city.bells.x,player.z-city.bells.z)
  if(d>=178)return
  const gain=(1-smooth(86,178,d))/(1+(d/58)**2)
  for(const {hz,offset,beats,interval} of voices){
    const t=time%pealPeriod-offset,n=Math.floor(t/interval)
    if(n<0 || n>=beats || last>=time-(t-n*interval))continue
    for(const [ratio,level,duration] of [[.504,.061,2.4],[1,.126,3.54],[1.192,.042,2.37],[1.493,.047,1.87],[2.011,.052,1.143],[2.703,.031,.684]])
      sound.hit(hz*ratio,level*gain,duration)
  }
}
