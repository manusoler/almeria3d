import { picketFence, slide, swings } from './columpios.js'
import { bar } from './ejercicio.js'
import { M } from './mesh.js'
import { homenaje } from './monolito.js'
import { enfermeria } from './plazas-plan.js'
import { arboles, cartel, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const acero=0x304350,sol=0xf6c84f,mar=0x295499,crema=0xf9ebcc
const nivel=.088
const recta=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]

// Dos velas triangulares a distinta cota. Las costuras de la diagonal
// bajan en el centro y dejan una rendija entre ambas telas.
function toldos({m,prop,h,soffit},x,z){
  const lados=[[-5.7,-6.8,4.657],[5.7,-6.8,5.896],[5.7,6.8,4.724],[-5.7,6.8,5.916]]
  for(const [u,v,t] of lados){
    m.post(x+u,-.191,z+v,t+.537,.092,acero,M.metal,9)
    m.post(x+u,.059,z+v,.648,.125,0x899190,M.metal,9)
    prop(x+u,z+v,.126,t+.359)
  }
  for(const s of [-1,1]){
    const [a,b,c]=s===1?lados.slice(0,3):[lados[2],lados[3],lados[0]]
    const tono=s<0?sol:mar
    const punto=(i,j)=>{
      const u=i/12,v=j/12,t=1-u-v
      const vert=k=>a[k]*t+b[k]*u+c[k]*v
      const curva=1-.271*(t*u+v*u)
      return [x+vert(0)*curva+s*t*v,vert(2)-.82*(t*u+v*u)-.8*v*t+s*.159,z+vert(1)*curva-s*t*v]
    }
    const triangulo=(p,q,r)=>{
      m.tri(p,q,r,tono,M.cloth)
      m.tri(p,r,q,tono,M.cloth)
    }
    for(let i=0;i<12;i++){
      for(const borde of [t=>punto(0,t),t=>punto(t,0),t=>punto(t,12-t)])
        m.tube(borde(i),borde(i+1),.027,.027,crema,M.cloth,5,false)
      for(let j=0;j<12-i;j++){
        const q=punto(i+1,j),r=punto(i,j+1)
        triangulo(punto(i,j),q,r)
        if(i+j<11)triangulo(q,punto(i+1,j+1),r)
      }
    }
  }
  soffit(x,z,11.38,13.58,h(x,z)+4.22)
}

function juegos(site){
  const {city}=site,x=-3.97,z=-.66
  const limite=recta(x,z,5.52,6.61)
  solado(site,limite,0x678739,M.grass,nivel)
  solado(site,rueda(-6.48,.126,2.658,26,4.929),0x2d8195,M.rubber,nivel+.013)
  solado(site,rueda(-1.478,-1.276,2.332,26,4.831),0xd77a48,M.rubber,nivel+.016)
  picketFence(site,limite,nivel,i=>i%2?0:2.435)
  slide(site,-1.426,-2.116,{slats:true,floor:nivel})
  swings(site,-6.57,.412)
  city.swings.at(-2).swingPark='los Jardines de la Enfermería'
  toldos(site,x,z)
}

function calistenia(site){
  const {m,p,city,a,prop,rect,h,y}=site
  const suelo=recta(-3.978,-21.585,5.32,5.316)
  solado(site,suelo,0x487e47,M.grass,nivel)
  ribbon(site,recta(-3.978,-21.585,5.061,5.031),.096,crema,M.paint,nivel+.016,true)
  const poste=(x,z,t)=>{
    m.post(x,-.217,z,t+.398,.087,acero,M.metal,9)
    for(const k of [.087,t-.114])m.post(x,k,z,.176,.108,sol,M.metal,8)
    prop(x,z,.113,t+.179)
  }
  const v=-20.477,u=-6.472,alto=h(u,v)+nivel+bar.axis
  const seat=city.prop('wall',...p(u,v),a,.467,bar.axis+nivel)
  seat.y=y+alto-bar.axis
  seat.exercise=bar
  const barra=v+bar.z
  for(const s of [-1,1]){
    const x=u+s*1.039
    for(const z of [barra,barra-3.489])poste(x,z,alto)
    m.tube([x,alto,barra],[x,alto,barra-3.489],.043,.043,acero,M.metal)
    m.tube([u+s*bar.grip-.124,alto,barra],[u+s*bar.grip+.124,alto,barra],.033,.033,acero,M.rubber)
    // Dos pasamanos de paralelas a distinta distancia del espaldar.
    const r=-1.524+s*.444
    for(const z of [-18.52,-21.628])poste(r,z,1.336)
    m.tube([r,1.337,-18.462],[r,1.337,-21.699],.043,.043,sol,M.metal)
    rect(r,-20.074,.095,3.126,1.342)
  }
  for(let i=0;i<9;i++){
    const z=barra-i*3.489/8
    m.tube([u-1.026,alto,z],[u+1.026,alto,z],.026,.026,sol,M.metal,9)
  }
  for(const x of [-2.633,-.462])poste(x,-24.331,2.35)
  for(let j=0;j<8;j++){
    const k=2.35-j*.257
    m.tube([-2.63,k,-24.331],[-.46,k,-24.331],.028,.028,sol,M.metal,7)
  }
  rect(-1.547,-24.331,2.18,.118,2.431)
  cartel(site,.287,-16.47,-.27,'CALISTENIA','VEGA DE ACÁ',mar)
  vistaBarrio(city,'Nueva Almería',{seat,key:'BarraEnfermeria',description:'Calistenia en los Jardines de la Enfermería',
    access:p(u,v+1.251),face:p(1.293,-22.236),pitch:.04,hour:16.263,
    aliases:['dominadas','ejercicio','barra','Vega de Acá'],
    activityInfo:{group:'games',icon:'exercise',title:'Dominadas en la Vega de Acá',venue:'Jardines de la Enfermería',
      hint:'Sube a la barra y cambia el ritmo de las dominadas.',aliases:'calistenia barra ejercicio gimnasio'}})
}

function jardines(site){
  const {city,tree}=site
  const norte=city.survey?-109:-49,sur=city.survey?105:41
  const eje=-3.97
  const arena=0xe6c79c
  senda(site,[[eje,norte],[eje,-32]],4.186,arena,M.dirt,.016)
  senda(site,[[eje,14],[eje,sur]],4.186,arena,M.dirt,.016)
  solado(site,recta(eje,-8.71,9.163,24.127),0xe2cbae,M.paving,.044)
  ribbon(site,recta(eje,-8.71,8.85,23.813),.27,0xad6b43,M.tile,.056,true)
  for(const z of [-29.17,10.336])senda(site,[[-21.279,z],[12.239,z]],3.185,0xe4c197,M.paving,.061)
  for(const lado of [-1,1]){
    for(let z=norte+5;z<=sur-2;z+=7.017){
      if(Math.abs(z+29)<2.861 || Math.abs(z-10)<2.936)continue
      const u=eje+lado*(11.313+site.rng()*2.318)
      arboles(site,[[u,z,7.665+site.rng()*3.775]],'extendida')
      if(z>17 || z< -35)arboles(site,[[eje+lado*5.448,z,8.481]],'redonda')
    }
    for(const z of [-30.938,-15.155,13.487,34.209])tree(eje+lado*7.72,z,'lamp',5.239)
    for(const z of [-24.883,-18.211,-5.529,1.73,6.581])
      tree(eje+lado*7.913,z,'bench',.887,lado*Math.PI*.5)
    isla(site,rueda(eje+lado*6.418,-12.224,1.983,20,1.942),0x788543,.071)
    flores(site,[eje+lado*6.334,-13.674],[eje+lado*6.334,-10.699],0xe9a343)
    if(city.survey)for(const z of [-97,-79,-61,-43,49,67,85]){
      tree(eje+lado*3.643,z,'bench',.887,lado*Math.PI*.5)
      tree(eje+lado*5.914,z+5.429,'lamp',5.915)
    }
  }
  homenaje(site,-3.931,-11.854)
  calistenia(site)
  juegos(site)
  visita(site,'Nueva Almería','Enfermeria','Jardines de la Enfermería',
    [-7.484,11.06],[-3.544,-1.762],-.088,14.35,['juegos','toldos','Vega de Acá','parque infantil'])
  visita(site,'Nueva Almería','Monolito','Homenaje a la enfermería',
    [.189,-10.711],[-4.486,-11.334],-.152,16.91,['monolito','colegio de enfermería','Vega de Acá'])
}

export function jardinesEnfermeria(world){
  return plaza(world,enfermeria,jardines,world.city.survey?122:62,311)
}
