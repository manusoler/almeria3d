import { M, UP, tint } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { planoJardin } from './fortress-plan.js'

const piedra=0xefd4ae,cal=0xf5dfc2,ladrillo=0xd2855c,hierro=0x634637,agua=0x375850

// Tres naves abovedadas, abiertas por el frente excavado. Los
// ladrillos del arranque siguen la rosca de las bóvedas hasta la clave.
function nave(m,rng){
  const n=18,r=.911
  const p=(i,t,z)=>[Math.cos(i*Math.PI/n)*t,.647+Math.sin(i*Math.PI/n)*t*.848,z]
  for(let i=0;i<n;i++){
    const a=i+1
    m.quad(p(i,r,0),p(a,r,0),p(a,r,-3.69),p(i,r,-3.69),
      0xb9896f,M.brick,[0,0,.097,2.28],null,[.93,.93,.21,.21])
    m.quad(p(i,r+.329,0),p(a,r+.329,0),p(a,r+.329,-3.69),p(i,r+.329,-3.69),
      tint(piedra,.83+.14*rng()),M.stone,[0,0,.081,1.43],UP)
    m.quad(p(i,r,0),p(a,r,0),p(a,r+.337,0),p(i,r+.337,0),cal,M.plaster)
    m.quad(p(i+.056,r,.021),p(a-.056,r,.021),p(a-.093,r+.313,.021),p(i+.093,r+.313,.021),
      tint(ladrillo,.76+.42*rng()),M.plaster)
    m.tri([0,.647,-3.68],p(i,r,-3.68),p(a,r,-3.68),0x241d19)
  }
  m.box(0,.271,-3.693,1.868,.753,.079,0x211c17)
  for(const s of [-1,1]){
    m.box(s*1.038,.246,-1.815,.256,.789,3.669,0xbc8a71,M.brick)
    for(let i=0;i<5;i++){
      const u=s*(1.013-rng()*.07),v=.126*i+.11
      m.box(u,v,.63,.319,.121,1.261+rng()*.237,tint(ladrillo,.76+rng()*.47),M.brick)
    }
  }
  m.floor(0,.113,-1.186,1.971,4.939,agua,M.lake)
}

// El pozo está tapado. Los canales y pilas a ras de suelo se ven
// desde el paso junto a la barandilla, delante del aljibe.
function pozo(m){
  m.post(0,0,0,.473,1.162,piedra,M.ashlar,18,1.086)
  m.post(0,.47,0,.082,.923,hierro,M.metal,18)
  for(let i=-5;i<=5;i++){
    const x=i*.16,d=Math.sqrt(.8281-x*x)
    m.box(x,.57,0,.132,.034,2*d,0x342926,M.metal)
  }
  for(let i=0;i<8;i++){
    const punto=t=>[1.456*Math.sin(t*TAU/8),1.171-.147*Math.sin(t*Math.PI)**2,1.456*Math.cos(t*TAU/8)]
    const [x,y,z]=punto(i)
    m.post(x,0,z,y+.074,.031,hierro,M.metal,6)
    for(let k=0;k<6;k++)m.tube(punto(i+k/6),punto(i+(k+1)/6),.013,.013,hierro,M.metal,4,false)
  }
}

function pila(m){
  m.box(0,.155,0,.829,.3,1.081,0xc3a17d,M.ashlar)
  m.floor(0,.308,0,.629,.924,0x926f54,M.dirt)
  for(const s of [-1,1]){
    m.box(s*.35,.357,0,.119,.109,1.041,piedra,M.marble)
    m.box(0,.357,s*.469,.594,.109,.115,piedra,M.marble)
  }
}

function baranda(m,w){
  const n=Math.ceil(w/2.127)
  for(let i=0;i<=n;i++)m.post(w*(i/n-.5),-.092,0,1.087,.026,hierro,M.metal,6)
  for(const y of [.387,.953])m.tube([-w/2,y,0],[w/2,y,0],.024,.024,hierro,M.metal,6)
}

function tapia(m,x,y,z,w,h,d){
  for(const s of [-1,1]){
    m.at(pose(x,y,z+s*d/2,s>0?0:Math.PI),()=>{
      paño(m,0,0,0,w,h,cal,M.stone,[0,0,w/1.82,h/1.82])
    })
    m.at(pose(x+s*w/2,y,z,-s*Math.PI/2),()=>{
      paño(m,0,0,0,d,h,piedra,M.ashlar,[0,0,d/1.82,h/1.82])
    })
  }
  m.floor(x,y+h/2,z,w,d,piedra,M.ashlar,[0,0,w/1.82,d/1.82])
}

export function aljibeAlcazaba(world){
  const {city}=world,{p,a,h,real,culebra}=planoJardin(!!city.land.ascent),m=new LandmarkMesh(),rng=random(871)
  // Las naves abren hacia la bahía, sobre el brazo del itinerario
  // que lleva desde la Torre Redonda hasta la fuente de la Culebra.
  const [x,z]=real?p(10.424,18.386):p(16.422,culebra)
  const y=h(real?13.719:culebra)+.05,giro=real?.358:a
  if(real)city.land.platform(x,z,5.697,3.994,giro,2.658,y-.052)
  city.solid(x,z,11.38,7.931,giro,1.814)
  m.at(pose(x,y,z,giro),()=>{
    m.box(0,-.373,0,11.38,.829,7.931,cal,M.dirt)
    for(let i=-1;i<=1;i++)m.at(pose(1.807+i*2.293,0,.154),()=>nave(m,rng))
    tapia(m,1.82,.365,1.552,7.25,.567,.433)
    tapia(m,1.82,.831,-3.764,7.314,1.856,.401)
    m.at(pose(-3.802,0,-1.982),()=>pozo(m))
    tapia(m,-3.731,.675,.462,3.732,1.416,.354)
    for(let i=0;i<3;i++){
      const u=-4.711+i*1.027
      m.at(pose(u,0,1.454),()=>pila(m))
      m.box(u,.804,.673,.97,.366,.119,ladrillo,M.brick)
      m.box(u,.769,.778,.131,.149,.158,0x543823,M.stone)
    }
    // Restos de los muros y coronación discontinua sobre el depósito.
    for(let i=0;i<37;i++){
      const k=i%11,u=(k-5)*.903+rng()*.21,v=2.845+rng()*.368
      m.at(pose(u,.088,v,i*.865),()=>{
        m.box(0,0,0,.49+rng()*.428,.221+rng()*.402,.536,tint(piedra,.72+rng()*.349),M.stone)
      })
    }
    for(const s of [-1,1]){
      m.at(pose(0,0,s*3.925),()=>baranda(m,11.286))
      m.at(pose(s*5.641,0,0,Math.PI/2),()=>baranda(m,7.85))
    }
    m.box(-.908,.678,3.942,2.084,.517,.077,0x254942,M.metal)
    letters(m,'ALJIBE DEL',[-.908,.784,3.986],[1,0],1.874,.197,cal)
    letters(m,'PRIMER RECINTO',[-.908,.572,3.986],[1,0],1.887,.225,cal)
  })
  world.attachLandmark(x,z,m,11,312,.208)
}
