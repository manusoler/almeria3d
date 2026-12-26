import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { bounds, inside, nearest, offset, pose, random } from './math.js'
import { SURFACE } from './terrain.js'
import { giroVela, juntoVela, planoJardin, planoVela } from './fortress-plan.js'
import { macizoFlor } from './jardineria-alcazaba.js'

// Caminos entre frutales al pie de la Vela. El albero se recorta
// sobre el terreno, también en las curvas donde varía la pendiente.
export function sendaHuerta(){
  const {p}=planoJardin(true)
  return [p(-10.56,6.23),p(-18.21,17.74),p(-26.84,30.23),p(-29.957,41.228),
    p(-34.74,53.561),p(-39.617,62.773),juntoVela(-4.638,10.655)]
}

function pavimento(land,via){
  const lados=[[],[]]
  for(let i=0;i<via.length;i++){
    const [x,z]=via[i],[u,v]=via[Math.max(0,i-1)],[a,b]=via[Math.min(via.length-1,i+1)]
    const giro=Math.atan2(a-u,v-b)
    for(let s=0;s<2;s++)lados[s].push(offset([x,z],s?1.441:-1.441,0,giro))
  }
  land.paint([...lados[0],...lados[1].reverse()],SURFACE.plaza)
}

function frutales(m,city,rng,pol,sendas){
  const {x0,x1,z0,z1}=bounds(pol)
  city.land.paint(pol,SURFACE.park)
  let k=0
  for(let l=x0+1.6;l<x1;l+=4.971)for(let t=z0+1.3;t<z1;t+=5.214){
    const x=l+3.327*rng(),z=t+3.356*rng()
    if(!inside(x,z,pol) || city.net.surface(x,z,1.144) || city.collision(x,z,1.582))continue
    if(city.stepAt(x,z)!=null || sendas.some(via=>via.some((q,i)=>i && nearest(x,z,via[i-1],q).d<2.508)))continue
    const tipo=k%12===3?'palm':k%7===1?'cypress':'tree'
    const alto=(tipo==='palm'?10.421:tipo==='cypress'?8.837:4.593)+rng()*2.833
    const pie=city.prop(tipo,x,z,0,.233,alto)
    if(tipo==='tree')pie.copa=['naranjo','extendida','redonda','estrecha','naranjo','jacaranda'][k%6]
    for(let i=0;i<3;i++){
      const u=x+Math.sin(k+i)*1.391,v=z+Math.cos(k+i)*1.394
      macizoFlor(m,u,city.land.base(u,v)-.129,v,.747+rng()*.319,i%2?0xa898bd:0xd9c282,rng)
    }
    k++
  }
}

// Arriates de obra pegados al antiguo lienzo. Los
// bancos se orientan al jardín, fuera del eje de los dos portillos.
function pieMuro(m,city,rng){
  for(const u of [-15.924,6.664,14.993,35.347]){
    const [x,z]=juntoVela(u,3.686),y=city.land.base(x,z)
    if(city.net.surface(x,z,.6) || city.collision(x,z,.69))continue
    city.solid(x,z,3.315,.827,giroVela,.634)
    const planta=city.prop('tree',x,z,giroVela,.097,3.72)
    planta.copa='hibisco'
    planta.y=y+.136
    m.at(pose(x,y,z,giroVela),()=>{
      m.box(0,-.157,0,3.315,.591,.827,0xcca681,M.ashlar)
      m.floor(0,.146,0,3.082,.616,0x715741,M.dirt)
      for(let i=-3;i<=3;i++)
        macizoFlor(m,i*.437,.128,0,.324+rng()*.184,i%2?0xc75349:0xf4856a,rng)
    })
  }
  for(const u of [3.346,10.128,31.577,38.792]){
    const q=juntoVela(u,3.768)
    if(!city.collision(...q,.649) && !city.net.surface(...q,.683))city.prop('bench',...q,giroVela,.452,.913)
  }
}

export function* huertaAlcazaba(world){
  const {city}=world,m=new LandmarkMesh(),rng=random(1442)
  const {p}=planoJardin(true),v=planoVela(),w=juntoVela
  const via=sendaHuerta(),pasos=[via,[v.p(0,0),v.p(0,41)],[w(14.913,6.931),w(15.287,23.7),w(24.948,4.751)]]
  frutales(m,city,rng,[p(-14.62,8),p(-23.067,13.43),p(-41.395,36.92),p(-50.615,54.89),
    p(-41.328,64.515),p(-24.291,70.126),p(-21.613,61.409),p(-21.547,30.684),p(-13.627,24.931)],pasos)
  yield
  frutales(m,city,rng,[w(2.287,12.213),w(34.15,13.677),w(30.36,26.243),w(23.427,25.693)],pasos)
  frutales(m,city,rng,[p(20.331,35.53),p(22.057,33.644),p(39.412,33.792),p(24.146,55.551),p(20.431,59.42)],pasos)
  pavimento(city.land,via)
  pieMuro(m,city,rng)
  world.attachLandmark(...p(-9,57),m,76,315,.137)
}
