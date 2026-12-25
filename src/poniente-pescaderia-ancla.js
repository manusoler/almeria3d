import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { plaza, solado } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const hierro=0x32353a,negro=0x22262b,oxido=0x513f36
const origen=[-1079.726,268,.02],p=(u,v)=>offset(origen,u,v,origen[2])

// Secciones del hierro forjado en el plano del ancla, de la cruz
// a las uñas. Las palmas se abren y adelgazan en el último tercio.
function brazo(m,traza){
  let anterior
  for(let i=0;i<traza.length;i++){
    const [z,y,w,r]=traza[i]
    const a=traza[Math.max(i-1,0)],b=traza[Math.min(i+1,traza.length-1)]
    const ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    const f=(u,v)=>[u*w,y+v*r*Math.cos(ang),z-v*r*Math.sin(ang)]
    const anillo=[f(-1,.614),f(-.611,1),f(.611,1),f(1,.614),f(1,-.614),f(.611,-1),f(-.611,-1),f(-1,-.614)]
    if(anterior)for(let k=0;k<8;k++){
      const j=(k+1)%8
      m.quad(anterior[k],anillo[k],anillo[j],anterior[j],k%2?hierro:0x404346,M.metal)
    }
    anterior=anillo
  }
  for(let i=1;i<7;i++)m.tri(anterior[0],anterior[i],anterior[i+1],oxido,M.metal)
}

function ancla(m){
  // Cepo, caña, chavetas y arganeo. El cepo descansa sobre el taco
  // de piedra y la palma inferior está en contacto con el pavimento.
  m.box(0,.052,-1.351,.337,.215,.475,0x998476,M.stone)
  m.tube([-1.524,.288,-1.353],[1.524,.288,-1.353],.096,.096,hierro,M.metal,12)
  m.at(pose(0,.288,-1.353,0,-.339),()=>{
    m.box(0,0,1.368,.193,.198,2.921,negro,M.metal)
    m.box(0,.099,1.311,.116,.017,2.766,0x404449,M.metal)
    for(const z of [0,2.706]){
      m.box(0,0,z,.267,.255,.327,hierro,M.metal)
      m.tube([-.166,0,z],[.166,0,z],.085,.085,negro,M.metal,8)
    }
    for(const z of [-.199,.186,2.515,2.865])m.box(0,0,z,.243,.254,.073,hierro,M.metal)
    const q=t=>[Math.sin(t)*.187,0,-.483+.294*Math.cos(t)]
    for(let i=0;i<14;i++)m.tube(q(i*TAU/14),q((i+1)*TAU/14),.049,.049,negro,M.metal,6,false)
  })
  brazo(m,[[1.132,1.161,.131,.126],[1.452,1.251,.163,.16],[1.658,1.487,.148,.173],
    [1.617,1.761,.118,.15],[1.44,2.052,.101,.109],[1.201,2.246,.118,.094],
    [.943,2.395,.312,.067],[.626,2.552,.214,.048],[.291,2.701,.021,.012]])
  brazo(m,[[1.147,1.191,.125,.129],[1.499,1.241,.163,.178],[1.658,.995,.153,.143],
    [1.702,.705,.142,.118],[1.687,.516,.306,.088],[1.584,.263,.284,.064],[1.479,-.062,.193,.044]])
}

function isleta(site){
  const {m,h,rect,city,tree}=site
  const real=city.survey
  const isla=[[-1.115,-10.761],[1.327,-10.672],[2.274,.038],[2.279,2.257],
    [2.068,3.319],[1.676,4.099],[.844,4.55],[-.377,4.657],[-1.275,4.269],
    [-1.724,3.574],[-1.853,2.591],[-1.819,.528],[-1.778,-1.56]]
  const alzado=real?.105:.066
  paving(site,isla,0xe3aa91,M.paving,alzado,2.617,[],1.216)
  surface(site,isla,alzado)
  ribbon(site,isla,.173,0xb77a62,M.ashlar,alzado-.047,true,.054)
  const a=Math.atan2(h(0,-1.7)-h(0,1.7),3.4)
  m.at(pose(0,alzado,0,0,a),()=>ancla(m))
  // Tres colisiones cortas para que se pueda caminar entre los brazos,
  // el borde de la isleta y los dos pasos del paseo sin tocar el metal.
  rect(0,-1.368,3.039,.213,.556)
  rect(0,-.198,.271,3.966,1.576)
  rect(0,1.582,.554,.508,1.986)
  rect(.096,-7.428,1.224,4.474,.929)
  for(let i=0;i<8;i++){
    const z=-9.321+i*.547,y=h(.096,z)
    const w=1.173+i*.022
    m.box(.096,y+.194,z,w+.096,.285,.564,0xd4c0a3,M.ashlar,false)
    m.box(.096,y+.583,z,w,.644,.563,tint(0x587134,.903+site.rng()*.139),M.grass,false)
  }
  if(real)return
  solado(site,[[1.32,-3.708],[6.727,-3.708],[7.792,7.672],[-2.551,8.208],[-1.955,3.284],[1.96,2.326]],0xdfceb7,M.tile,.014)
  for(const z of [-3.046,6.617]){
    const t=tree(6.432,z,'tree',6.841)
    if(t)t.copa='redonda'
  }
  tree(5.944,3.629,'bench',.886,Math.PI/2)
}

export function anclaDelMar(world){
  const {city}=world,real=city.survey
  plaza(world,{real:origen,local:origen},isleta,15,209)
  vistaBarrio(city,'La Chanca',{key:'Ancla',description:'El Ancla de Pescadería',
    access:real?p(1.168,3.941):p(4.875,3.241),face:real?p(-1.177,.143):p(0,.339),
    pitch:.11,hour:11.874,carAccess:real?p(-5.43,-12.5):p(-8.28,-2.16)})
}
