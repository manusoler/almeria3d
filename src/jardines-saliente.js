import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { distance, heading, offset, pose, random } from './math.js'
import { cotaJardin, planoLevante } from './fortress-plan.js'
import { macizoFlor, seto } from './jardineria-alcazaba.js'
import { nozzle } from './familias.js'

const y=cotaJardin(0)+.009,caliza=0xebd7b8,agua=0x488984,teja=0xc4704c
const flores=[0xedc4a0,0xcd5864,0xc0adcc,0x9667af,0xe29eb2]

function arbol(city,p,h,porte,a,base=y+.133){
  const tipo=porte==='palm' || porte==='cypress'?porte:'tree'
  const pie=city.prop(tipo,...p,a,.237,h)
  pie.y=base
  if(tipo==='tree')pie.copa=porte
}

function macizo(m,city,rng,centro,a,w,d,tipo,k){
  if(!city.site(...centro,w,d,a,0))return
  const estanque=tipo==='agua',jardin=tipo==='arrayan',borde=estanque?.214:.153
  const h=estanque?.43:.216
  city.solid(...centro,w,d,a,estanque?.47:1.04)
  m.at(pose(centro[0],y,centro[1],a),()=>{
    m.box(0,h/2-.138,0,w,h+.263,d,0xd18d67,M.brick,false)
    m.floor(0,h-.006,0,w-.164,d-.164,estanque?agua:0x856249,estanque?M.lake:M.dirt)
    for(const s of [-1,1]){
      m.box(0,h+.016,s*(d-borde)*.5,w+.08,.087,borde+.072,caliza,M.marble)
      m.box(s*(w-borde)*.5,h+.016,0,borde+.064,.087,d-2*borde,caliza,M.marble)
    }
    if(estanque){
      for(const s of [-1,1]){
        m.post(0,h+.006,s*d*.344,.067,.133,0x907042,M.metal,10)
        m.post(0,h+.061,s*d*.344,.417,.027,0xbce7ed,M.jet,5,.013)
      }
      return
    }
    if(jardin){
      for(const s of [-1,1]){
        seto(m,0,h,s*(d-.944)*.5,w-.37,.622,.803)
        seto(m,s*(w-.944)*.5,h,0,.622,d-1.566,.803)
      }
    }else{
      seto(m,0,h,0,w-.486,d-.426,.314,k%2?0x516c36:0x768137)
    }
    const n=jardin?4:Math.ceil(w*d*.29)
    for(let i=0;i<n;i++){
      const u=(rng()-.5)*(w-(jardin?1.95:.906)),v=(rng()-.5)*(d-(jardin?1.95:.906))
      macizoFlor(m,u,h+(jardin?0:.241),v,.286+rng()*.382,flores[k%5],rng)
    }
  })
  if(jardin && k%4!==2)arbol(city,centro,4.675+rng()*1.426,k%3?'naranjo':'redonda',a,y+h)
}

// Espejos, surtidores y patio cuatripartito. Las calles del crucero
// rodean el vaso central y siguen abiertas por ambos extremos.
function crucero(m,city,rng){
  const inicio=[-579.65,-33.669],fin=[-546.74,-41.803],a=heading(inicio,fin)
  const p=(u,t)=>offset(inicio,u,-t,a),largo=distance(inicio,fin)-1.12
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const t=largo*(k+.5)/4
      macizo(m,city,rng,p(s*3.717,t),a,3.682,5.941,'arrayan',k+(s<0?2:0))
    }
  }
  const centro=largo/2
  m.at(pose(inicio[0],y,inicio[1],a),()=>{
    m.floor(0,.026,-centro,3.396,largo,caliza,M.ashlar,[0,0,1.077,largo/3.2])
    for(const s of [-1,1]){
      const z=-centro+s*(centro/2+.643),d=centro-1.286
      m.floor(0,.041,z,.434,d,agua,M.lake)
      for(const lado of [-1,1])m.box(.31*lado,.052,z,.193,.072,d,0xffedcd,M.marble)
      m.box(0,.11,-centro+s*(centro-.213),1.438,.211,.426,caliza,M.marble)
    }
    m.floor(0,.045,-centro,2.528,2.574,agua,M.lake)
    for(const s of [-1,1]){
      m.box(1.34*s,.091,-centro,.172,.158,2.89,caliza,M.marble)
      for(const lado of [-1,1])m.box(.761*lado,.086,-centro+1.36*s,1.094,.157,.16,caliza,M.marble)
    }
    nozzle(m,0,.045,-centro,.639,503,y)
  })
  const [x,z]=p(0,centro)
  city.solid(x,z,2.813,2.743,a,.213)
  city.fuentesBarrio.push({x,z,index:503})
}

// Los cuatro parterres del extremo oriental quedan entre el paseo de
// la muralla y las dos puertas del edificio del Saliente.
function saliente(m,city,rng){
  const c=[-505.233,-54.39],a=.216
  for(const s of [-1,1])for(const k of [-1,1]){
    macizo(m,city,rng,offset(c,k*5.84,s*3.21,a),a,9.133,2.714,'flores',k+s+2)
  }
  m.at(pose(c[0],y,c[1],a),()=>{
    m.floor(0,.017,0,28.27,2.944,0xffe6c6,M.ashlar,[0,0,8.314,.884])
    for(const s of [-1,1])m.floor(0,.023,s*1.41,28.28,.129,teja,M.brick,[0,0,13.13,.061])
  })
  for(const [x,z,h] of [[-517.36,-58.854,11.41],[-519.97,-59.334,8.619],[-521.87,-56.14,9.75],
    [-517.42,-50.921,9.843],[-488.13,-59.049,7.665]]){
    if(!city.net.surface(x,z,.619) && !city.collision(x,z,.778))arbol(city,[x,z],h,'cypress',0,y)
  }
}

// Bancales oblicuos entre el adarve norte y la acequia de los Espejos.
// Un andén sigue el eje de los arrayanes. Otro cruza hasta el mirador.
function paseo(m,city,rng,t){
  const {p,a}=planoLevante(),o=p(0,t),giro=a-.463
  for(const s of [1,-1]){
    const centro=p(24+s*6.529,t)
    if(t===3.49 || t===-40.21){
      macizo(m,city,rng,centro,a,8.278,6.638,'arrayan',s+2)
    }else{
      for(const k of [-1,0,1]){
        const q=offset(centro,0,k*2.822,a)
        macizo(m,city,rng,q,giro,9.415,1.823,'flores',k+1+Math.round(Math.abs(t)/7))
      }
    }
  }
  if(t===3.49 || t===-40.21)return
  const x=24
  for(const s of [-1,1]){
    const q=offset(o,x+s*1.536,0,a)
    if(!city.collision(...q,.393))arbol(city,q,5.371+rng()*1.527,t< -20?'naranjo':'estrecha',a,y)
  }
}

function anden(m,city,rng){
  const {p,a}=planoLevante(),o=p(24,0)
  m.at(pose(o[0],y,o[1],a),()=>{
    m.floor(0,.016,23.5,2.923,56.89,caliza,M.ashlar,[0,0,1,18.963])
    for(const s of [-1,1])m.floor(1.33*s,.024,23.5,.117,56.899,teja,M.brick,[0,0,.076,34])
  })
  for(const t of [-5.64,-11.59,-17.54])macizo(m,city,rng,p(5.83,t),a,3.129,4.318,'agua',0)
  for(const [x,z,t] of [[-575.19,-53.48,'palm'],[-571.31,-49.88,'naranjo'],[-561.11,-48.895,'palm'],
    [-535.62,-57.25,'palm'],[-541.27,-51.481,'naranjo'],[-548.04,-46.594,'cypress']]){
    if(!city.net.surface(x,z,.8) && !city.collision(x,z,.916))arbol(city,[x,z],t==='palm'?10.528:6.754,t,a,y)
  }
}

export function* jardinesSaliente(world){
  const {city}=world,m=new LandmarkMesh(),rng=random(1725)
  saliente(m,city,rng)
  crucero(m,city,rng)
  yield
  for(const t of [3.49,-7.41,-18.34,-29.28,-40.21]){
    paseo(m,city,rng,t)
    yield
  }
  anden(m,city,rng)
  world.attachLandmark(-541,-55,m,66,473,.143)
}
