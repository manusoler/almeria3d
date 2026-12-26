import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random } from './math.js'
import { planoJardin, planoLevante } from './fortress-plan.js'
import { macizoFlor, seto } from './jardineria-alcazaba.js'

const piedra=0xf4debb,barro=0xb9613e

// Caminos laterales de albero. El pavimento y la pisada se quiebran
// sólo al llegar a un cambio de pendiente del terreno.
function paseo(m,city,{p,h,a,inicio,fin},u,t0,t1,ancho,mesetas=[21,inicio,fin]){
  const cortes=[t0,...mesetas.filter(t=>t>t0 && t<t1),t1]
  const medio=(t0+t1)/2
  city.addStep(...p(u,medio),ancho,t1-t0,a,0,(x,v)=>h(medio-v)+.039)
  for(let i=1;i<cortes.length;i++){
    const l=cortes[i-1],r=cortes[i]
    const punto=(x,t)=>[x,h(t)+.039,-t]
    const banda=(x1,x2,color,mat)=>m.quad(punto(x1,l),punto(x2,l),punto(x2,r),punto(x1,r),
      color,mat,[x1/2.566,-r/2.566,x2/2.566,-l/2.566],UP)
    const w=ancho/2
    banda(u-w+.156,u+w-.156,0xecdbc1,M.ashlar)
    for(const s of [-1,1])banda(u+s*(w-.156),u+s*w,barro,M.brick)
  }
}

function huerto(m,city,plano,rng,u,t,w,d,k,flor=false){
  const {p,h,a}=plano
  const b=h(t+d)-.047,x=u+w/2
  if(!city.site(...p(x,t+d/2),w,d,a,0))return
  const y=h(t)-.96,alto=b-y
  city.solid(...p(x,t+d/2),w,d,a,alto)
  const cara=(l,h1,v,det)=>m.quad([l,y,v],[h1,y,v],[h1,b,v],[l,b,v],
    piedra,det?M.stone:M.ashlar,[0,0,(h1-l)/2.52,alto/2.52],[0,0,1],[.671,.671,1,1])
  cara(u,u+w,-t,k%4!==1)
  cara(u,u+w,-t-d,false)
  for(const s of [-1,1]){
    const r=x+s*w/2
    m.quad([r,y,-t],[r,y,-t-d],[r,b,-t-d],[r,b,-t],piedra,M.ashlar,
      [0,0,d/2.91,alto/2.91],[s,0,0])
    m.box(r,b,-t-d/2,.207,.142,d,0xe4c89e,M.marble)
  }
  m.box(x,b,-t,w,.128,.249,0xe9cea0,M.marble)
  m.floor(x,b,-t-d/2,w,d,tint(0x9ca05d,.82+rng()*.16),M.grass)
  const tono=k%2?0x597330:0x54733b
  seto(m,x,b,-t-.49,w-.414,.64,.484+rng()*.271,tono)
  const n=flor?9:5
  for(let i=0;i<n;i++){
    const r=u+.67+(w-1.34)*(i+rng())/n,v=t+1.123+rng()*(d-1.828)
    macizoFlor(m,r,b,-v,.473+rng()*.354,i%3?0xab9cc8:0xe9ac68,rng)
  }
  if(flor)return
  const nArboles=w>10?3:w>7?2:1
  for(let i=0;i<nArboles;i++){
    const r=u+w*(i+.33+rng()*.306)/nArboles,v=t+d*(.339+.377*rng())
    const tipo=k%7===1 && i===0?'palm':k%4===0 && i!==1?'cypress':'tree'
    const altura=(tipo==='palm'?10.324:tipo==='cypress'?7.857:5.174)+rng()*2.75
    const pie=city.prop(tipo,...p(r,v),a,.239,altura)
    pie.y=b
    if(tipo==='tree')pie.copa=['naranjo','extendida','naranjo','estrecha','jacaranda','redonda'][(i+k)%6]
  }
}

export function* bancalesAlcazaba(world){
  const {city}=world,plano=planoJardin(!!city.land.ascent),{p,a,real,inicio,fin}=plano
  const o=p(0,0),eje=pose(o[0],0,o[1],a),m=new LandmarkMesh(),rng=random(1583)
  if(!real){
    // En el croquis el acceso en zigzag ocupa la franja sur. Los
    // huertos y los dos pasos laterales caben al norte de la acequia.
    m.at(eje,()=>{
      paseo(m,city,plano,12.328,inicio,fin,3.396)
      paseo(m,city,plano,24,9,65,3.276)
    })
    for(let i=0;i<8;i++){
      const t=inicio+i*5
      m.at(eje,()=>{
        if(i!==3)huerto(m,city,plano,rng,14.424,t,7.556,4.81,i)
        if(i!==3 && i!==6)huerto(m,city,plano,rng,26.038,t,7.877,4.82,11-i)
      })
      if(i%3===2)yield
    }
    world.attachLandmark(...p(22,37),m,36,392,.133)
    return
  }
  m.at(eje,()=>{
    paseo(m,city,plano,-12.237,24.5,79.18,3.012)
    paseo(m,city,plano,12.623,28.01,74.615,3.209)
    for(let i=0;i<3;i++)huerto(m,city,plano,rng,-9.824,5.721+i*5.083,6.675,4.76,i+1,true)
  })
  yield
  const levante=planoLevante(),[x,z]=levante.p(0,0)
  m.at(pose(x,0,z,levante.a),()=>{
    paseo(m,city,levante,24,4.96,32.14,3.372,[9,21,31])
    for(const u of [14.256,26.317]){
      for(let i=0;i<4;i++){
        huerto(m,city,levante,rng,u,9.628+5.183*i,u>20?10.97:7.715,4.976,i+2,i<2)
      }
    }
  })
  yield
  // La cuña de poniente contiene arbolado sobre terreno natural. El
  // andén de la Estrella cruza por encima de las últimas terrazas.
  for(let i=0;i<7;i++){
    const t=inicio+i*6.034
    m.at(eje,()=>{
      if(i!==3)huerto(m,city,plano,rng,-21.133,t,6.656,5.781,i)
      if(i<5 && i!==2)huerto(m,city,plano,rng,14.578,t+1.623,5.135,5.762,8-i)
    })
    if(i%3===2)yield
  }
  world.attachLandmark(...p(6,43),m,67,479,.116)
}
